import express, { type NextFunction, type Request, type Response } from 'express'
import cookieParser from 'cookie-parser'
import multer from 'multer'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { AVATARS_DIR, THUMBNAILS_DIR, db } from './db.ts'
import {
  evaluatePasswordStrength,
  generateToken,
  hashPassword,
  hashToken,
  isValidEmail,
  isValidUsername,
  verifyPassword,
} from './auth.ts'
import { buildProjectTemplate } from './templates.ts'
import type { ProjectData } from '../src/shared/workshopTypes.ts'

const PORT = Number(process.env.API_PORT || 3001)
const SESSION_COOKIE = 'constructa_session'
const APP_ORIGIN = process.env.APP_ORIGIN || 'http://127.0.0.1:5173'

const app = express()
app.use(express.json({ limit: '4mb' }))
app.use(cookieParser())
app.use('/uploads/avatars', express.static(AVATARS_DIR))
app.use('/uploads/thumbnails', express.static(THUMBNAILS_DIR))

interface ProfileRow {
  id: string
  full_name: string
  username: string
  email: string
  password_hash: string
  avatar_url: string | null
  bio: string
  email_verified: number
  connected_accounts: string
  created_at: string
  updated_at: string
}

interface AuthedRequest extends Request {
  user?: ProfileRow
}

function sanitizeProfile(row: ProfileRow) {
  return {
    id: row.id,
    fullName: row.full_name,
    username: row.username,
    email: row.email,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    emailVerified: Boolean(row.email_verified),
    connectedAccounts: JSON.parse(row.connected_accounts || '{}'),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function getPreferences(userId: string) {
  const pref = db
    .prepare(
      'SELECT theme, notifications_enabled, default_env, default_code_mode, updated_at FROM user_preferences WHERE user_id = ?'
    )
    .get(userId) as
    | {
        theme: string
        notifications_enabled: number
        default_env: string
        default_code_mode: string
        updated_at: string
      }
    | undefined

  return pref
    ? {
        theme: pref.theme,
        notificationsEnabled: Boolean(pref.notifications_enabled),
        defaultEnv: pref.default_env,
        defaultCodeMode: pref.default_code_mode,
        updatedAt: pref.updated_at,
      }
    : {
        theme: 'light',
        notificationsEnabled: true,
        defaultEnv: 'earth',
        defaultCodeMode: 'cpp',
        updatedAt: new Date().toISOString(),
      }
}

function createSession(res: Response, userId: string, rememberMe: boolean) {
  const { raw, hash } = generateToken()
  const now = new Date()
  const maxAgeMs = rememberMe
    ? 30 * 24 * 60 * 60 * 1000
    : 24 * 60 * 60 * 1000
  const expiresAt = new Date(now.getTime() + maxAgeMs).toISOString()

  db.prepare(
    'INSERT INTO sessions (id, user_id, token_hash, remember_me, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    crypto.randomUUID(),
    userId,
    hash,
    rememberMe ? 1 : 0,
    expiresAt,
    now.toISOString()
  )

  res.cookie(SESSION_COOKIE, raw, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(rememberMe ? { maxAge: maxAgeMs } : {}),
  })
}

function getUserFromSession(req: Request): ProfileRow | null {
  const raw = req.cookies?.[SESSION_COOKIE]
  if (!raw || typeof raw !== 'string') return null
  const tokenHash = hashToken(raw)
  const row = db
    .prepare(
      `SELECT p.*, s.expires_at AS session_expires_at
       FROM sessions s
       JOIN profiles p ON p.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as (ProfileRow & { session_expires_at: string }) | undefined

  if (!row) return null
  if (new Date(row.session_expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash)
    return null
  }
  return row
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = getUserFromSession(req)
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' })
    return
  }
  req.user = user
  next()
}

function queueEmail(
  toEmail: string,
  subject: string,
  textBody: string,
  actionUrl: string,
  kind: 'email_verify' | 'password_reset'
) {
  db.prepare(
    'INSERT INTO outbox_emails (id, to_email, subject, text_body, action_url, kind, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    crypto.randomUUID(),
    toEmail.toLowerCase(),
    subject,
    textBody,
    actionUrl,
    kind,
    new Date().toISOString()
  )
}

function saveThumbnailFile(projectId: string, dataUrl?: string): string | null {
  if (!dataUrl || typeof dataUrl !== 'string') return null
  const match = dataUrl.match(/^data:image\/(png|webp|jpeg);base64,([A-Za-z0-9+/=]+)$/)
  if (!match) return null
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1]
  const buf = Buffer.from(match[2], 'base64')
  if (buf.length > 1024 * 1024) return null
  const fileName = `${projectId}-${Date.now()}.${ext}`
  fs.writeFileSync(path.join(THUMBNAILS_DIR, fileName), buf)
  return `/uploads/thumbnails/${fileName}`
}

// Avatar upload config
const avatarUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, AVATARS_DIR),
    filename: (_req, file, cb) => {
      const ext =
        file.mimetype === 'image/png'
          ? '.png'
          : file.mimetype === 'image/webp'
          ? '.webp'
          : '.jpg'
      cb(null, `avatar-${crypto.randomUUID()}${ext}`)
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (
      ['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype)
    ) {
      cb(null, true)
    } else {
      cb(new Error('Only PNG, JPEG, or WEBP images up to 2MB are allowed.'))
    }
  },
})

// ==================== AUTH ROUTES ====================

app.get('/api/auth/providers', (_req, res) => {
  res.json({
    googleEnabled: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ),
  })
})

app.post('/api/auth/register', (req, res) => {
  const {
    fullName,
    username,
    email,
    password,
    confirmPassword,
    termsAccepted,
  } = req.body ?? {}

  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    res.status(400).json({ error: 'Please enter your full name.' })
    return
  }
  if (!username || typeof username !== 'string' || !isValidUsername(username)) {
    res.status(400).json({
      error: 'Username must be 3–24 characters using letters, numbers, or underscores.',
    })
    return
  }
  if (!email || typeof email !== 'string' || !isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' })
    return
  }
  if (typeof password !== 'string') {
    res.status(400).json({ error: 'Password is required.' })
    return
  }
  const strength = evaluatePasswordStrength(password)
  if (!strength.valid) {
    res.status(400).json({ error: strength.reason })
    return
  }
  if (password !== confirmPassword) {
    res.status(400).json({ error: 'Passwords do not match.' })
    return
  }
  if (!termsAccepted) {
    res.status(400).json({
      error: 'You must agree to the Terms and Privacy Policy.',
    })
    return
  }

  const cleanEmail = email.trim().toLowerCase()
  const cleanUsername = username.trim()

  const existingEmail = db
    .prepare('SELECT id FROM profiles WHERE email = ?')
    .get(cleanEmail)
  if (existingEmail) {
    res.status(409).json({
      error: 'An account with this email address already exists.',
    })
    return
  }

  const existingUsername = db
    .prepare('SELECT id FROM profiles WHERE username = ?')
    .get(cleanUsername)
  if (existingUsername) {
    res.status(409).json({ error: 'That username is already taken.' })
    return
  }

  const now = new Date().toISOString()
  const userId = crypto.randomUUID()
  const passwordHash = hashPassword(password)

  db.prepare(
    `INSERT INTO profiles (id, full_name, username, email, password_hash, bio, email_verified, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, '', 0, ?, ?)`
  ).run(userId, fullName.trim(), cleanUsername, cleanEmail, passwordHash, now, now)

  db.prepare(
    `INSERT INTO user_preferences (id, user_id, theme, notifications_enabled, default_env, default_code_mode, updated_at)
     VALUES (?, ?, 'light', 1, 'earth', 'cpp', ?)`
  ).run(crypto.randomUUID(), userId, now)

  const { raw, hash } = generateToken()
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  db.prepare(
    `INSERT INTO verification_tokens (id, user_id, token_hash, type, expires_at, created_at)
     VALUES (?, ?, ?, 'email_verify', ?, ?)`
  ).run(crypto.randomUUID(), userId, hash, expiresAt, now)

  const origin = req.headers.origin || APP_ORIGIN
  const verifyUrl = `${origin}/verify-email?token=${raw}`
  queueEmail(
    cleanEmail,
    'Verify your Constructa account',
    `Hi ${fullName.trim()}, click this link to verify your Constructa email address: ${verifyUrl}`,
    verifyUrl,
    'email_verify'
  )

  res.status(201).json({
    ok: true,
    email: cleanEmail,
    message:
      'Account created. Please verify your email address before signing in.',
  })
})

app.post('/api/auth/verify-email', (req, res) => {
  const token = String(req.body?.token || '').trim()
  if (!token) {
    res.status(400).json({ error: 'Verification token is missing.' })
    return
  }

  const tokenHash = hashToken(token)
  const record = db
    .prepare(
      `SELECT id, user_id, expires_at, used_at
       FROM verification_tokens
       WHERE token_hash = ? AND type = 'email_verify'`
    )
    .get(tokenHash) as
    | { id: string; user_id: string; expires_at: string; used_at: string | null }
    | undefined

  if (!record) {
    res.status(400).json({ error: 'Invalid verification token.' })
    return
  }
  if (record.used_at) {
    res.status(400).json({ error: 'This verification link has already been used.' })
    return
  }
  if (new Date(record.expires_at).getTime() <= Date.now()) {
    res.status(400).json({ error: 'This verification link has expired.' })
    return
  }

  const now = new Date().toISOString()
  db.prepare('UPDATE profiles SET email_verified = 1, updated_at = ? WHERE id = ?').run(
    now,
    record.user_id
  )
  db.prepare('UPDATE verification_tokens SET used_at = ? WHERE id = ?').run(
    now,
    record.id
  )

  const profile = db
    .prepare('SELECT * FROM profiles WHERE id = ?')
    .get(record.user_id) as ProfileRow
  createSession(res, profile.id, true)

  res.json({
    ok: true,
    user: sanitizeProfile(profile),
    preferences: getPreferences(profile.id),
  })
})

app.post('/api/auth/resend-verification', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' })
    return
  }

  const profile = db
    .prepare('SELECT * FROM profiles WHERE email = ?')
    .get(email) as ProfileRow | undefined

  if (profile && !profile.email_verified) {
    const { raw, hash } = generateToken()
    const now = new Date().toISOString()
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    db.prepare(
      `INSERT INTO verification_tokens (id, user_id, token_hash, type, expires_at, created_at)
       VALUES (?, ?, ?, 'email_verify', ?, ?)`
    ).run(crypto.randomUUID(), profile.id, hash, expiresAt, now)

    const origin = req.headers.origin || APP_ORIGIN
    const verifyUrl = `${origin}/verify-email?token=${raw}`
    queueEmail(
      profile.email,
      'Verify your Constructa account',
      `Hi ${profile.full_name}, verify your Constructa email address: ${verifyUrl}`,
      verifyUrl,
      'email_verify'
    )
  }

  res.json({
    ok: true,
    message: 'If that email exists and is unverified, a new verification link was sent.',
  })
})

app.post('/api/auth/login', (req, res) => {
  const { identifier, password, rememberMe } = req.body ?? {}
  if (!identifier || typeof identifier !== 'string' || !password || typeof password !== 'string') {
    res.status(400).json({ error: 'Email/username and password are required.' })
    return
  }

  const clean = identifier.trim()
  const profile = db
    .prepare('SELECT * FROM profiles WHERE email = ? OR username = ?')
    .get(clean.toLowerCase(), clean) as ProfileRow | undefined

  if (!profile || !verifyPassword(password, profile.password_hash)) {
    res.status(401).json({ error: 'Incorrect email/username or password.' })
    return
  }

  if (!profile.email_verified) {
    res.status(403).json({
      error: 'Please verify your email address before signing in.',
      code: 'EMAIL_NOT_VERIFIED',
      email: profile.email,
    })
    return
  }

  createSession(res, profile.id, Boolean(rememberMe))
  res.json({
    ok: true,
    user: sanitizeProfile(profile),
    preferences: getPreferences(profile.id),
  })
})

app.post('/api/auth/logout', (req, res) => {
  const raw = req.cookies?.[SESSION_COOKIE]
  if (raw && typeof raw === 'string') {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(raw))
  }
  res.clearCookie(SESSION_COOKIE, { path: '/' })
  res.json({ ok: true })
})

app.get('/api/auth/me', (req, res) => {
  const user = getUserFromSession(req)
  if (!user) {
    res.json({ authenticated: false, user: null, preferences: null })
    return
  }
  res.json({
    authenticated: true,
    user: sanitizeProfile(user),
    preferences: getPreferences(user.id),
  })
})

app.post('/api/auth/forgot-password', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' })
    return
  }

  const profile = db
    .prepare('SELECT * FROM profiles WHERE email = ?')
    .get(email) as ProfileRow | undefined

  if (profile) {
    const { raw, hash } = generateToken()
    const now = new Date().toISOString()
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString()
    db.prepare(
      `INSERT INTO verification_tokens (id, user_id, token_hash, type, expires_at, created_at)
       VALUES (?, ?, ?, 'password_reset', ?, ?)`
    ).run(crypto.randomUUID(), profile.id, hash, expiresAt, now)

    const origin = req.headers.origin || APP_ORIGIN
    const resetUrl = `${origin}/reset-password?token=${raw}`
    queueEmail(
      profile.email,
      'Reset your Constructa password',
      `Reset your Constructa password (valid for 30 minutes): ${resetUrl}`,
      resetUrl,
      'password_reset'
    )
  }

  res.json({
    ok: true,
    message:
      'If an account matches that email, a password reset link has been sent.',
  })
})

app.post('/api/auth/reset-password', (req, res) => {
  const { token, password, confirmPassword } = req.body ?? {}
  if (!token || typeof token !== 'string') {
    res.status(400).json({ error: 'Reset token is missing.' })
    return
  }
  if (typeof password !== 'string') {
    res.status(400).json({ error: 'New password is required.' })
    return
  }
  const strength = evaluatePasswordStrength(password)
  if (!strength.valid) {
    res.status(400).json({ error: strength.reason })
    return
  }
  if (password !== confirmPassword) {
    res.status(400).json({ error: 'Passwords do not match.' })
    return
  }

  const tokenHash = hashToken(token.trim())
  const record = db
    .prepare(
      `SELECT id, user_id, expires_at, used_at
       FROM verification_tokens
       WHERE token_hash = ? AND type = 'password_reset'`
    )
    .get(tokenHash) as
    | { id: string; user_id: string; expires_at: string; used_at: string | null }
    | undefined

  if (!record) {
    res.status(400).json({ error: 'Invalid password reset token.' })
    return
  }
  if (record.used_at) {
    res.status(400).json({ error: 'This reset token has already been used.' })
    return
  }
  if (new Date(record.expires_at).getTime() <= Date.now()) {
    res.status(400).json({ error: 'This reset token has expired.' })
    return
  }

  const now = new Date().toISOString()
  db.prepare('UPDATE profiles SET password_hash = ?, updated_at = ? WHERE id = ?').run(
    hashPassword(password),
    now,
    record.user_id
  )
  db.prepare('UPDATE verification_tokens SET used_at = ? WHERE id = ?').run(
    now,
    record.id
  )
  // Revoke existing sessions on password reset
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(record.user_id)

  res.json({
    ok: true,
    message: 'Password updated successfully. You can now sign in.',
  })
})

// Dev mailbox inspector when SMTP is not configured
app.get('/api/dev-mail', (req, res) => {
  if (process.env.NODE_ENV === 'production' || process.env.SMTP_HOST) {
    res.status(404).json({ error: 'Not available.' })
    return
  }
  const email = String(req.query.email || '').trim().toLowerCase()
  if (!email) {
    res.json({ messages: [] })
    return
  }
  const messages = db
    .prepare(
      'SELECT id, to_email, subject, text_body, action_url, kind, created_at FROM outbox_emails WHERE to_email = ? ORDER BY created_at DESC LIMIT 10'
    )
    .all(email)
  res.json({ messages })
})

// ==================== ACCOUNT & PROFILE ROUTES ====================

app.patch('/api/account/profile', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const { fullName, username, bio } = req.body ?? {}

  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    res.status(400).json({ error: 'Full name must be at least 2 characters.' })
    return
  }
  if (!username || typeof username !== 'string' || !isValidUsername(username)) {
    res.status(400).json({
      error: 'Username must be 3–24 letters, numbers, or underscores.',
    })
    return
  }

  const cleanUsername = username.trim()
  const conflict = db
    .prepare('SELECT id FROM profiles WHERE username = ? AND id != ?')
    .get(cleanUsername, user.id)
  if (conflict) {
    res.status(409).json({ error: 'That username is already taken.' })
    return
  }

  const now = new Date().toISOString()
  db.prepare(
    'UPDATE profiles SET full_name = ?, username = ?, bio = ?, updated_at = ? WHERE id = ?'
  ).run(fullName.trim(), cleanUsername, String(bio ?? '').trim(), now, user.id)

  const updated = db
    .prepare('SELECT * FROM profiles WHERE id = ?')
    .get(user.id) as ProfileRow
  res.json({ ok: true, user: sanitizeProfile(updated) })
})

app.patch('/api/account/preferences', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const { theme, notificationsEnabled, defaultEnv, defaultCodeMode } = req.body ?? {}
  const now = new Date().toISOString()

  db.prepare(
    `UPDATE user_preferences
     SET theme = COALESCE(?, theme),
         notifications_enabled = COALESCE(?, notifications_enabled),
         default_env = COALESCE(?, default_env),
         default_code_mode = COALESCE(?, default_code_mode),
         updated_at = ?
     WHERE user_id = ?`
  ).run(
    theme ?? null,
    typeof notificationsEnabled === 'boolean' ? (notificationsEnabled ? 1 : 0) : null,
    defaultEnv ?? null,
    defaultCodeMode ?? null,
    now,
    user.id
  )

  res.json({ ok: true, preferences: getPreferences(user.id) })
})

app.post(
  '/api/account/avatar',
  requireAuth,
  (req: AuthedRequest, res: Response, next: NextFunction) => {
    avatarUpload.single('avatar')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err.message })
        return
      }
      next()
    })
  },
  (req: AuthedRequest, res: Response) => {
    const user = req.user!
    if (!req.file) {
      res.status(400).json({ error: 'No image file uploaded.' })
      return
    }
    const avatarUrl = `/uploads/avatars/${req.file.filename}`
    const now = new Date().toISOString()
    db.prepare('UPDATE profiles SET avatar_url = ?, updated_at = ? WHERE id = ?').run(
      avatarUrl,
      now,
      user.id
    )
    const updated = db
      .prepare('SELECT * FROM profiles WHERE id = ?')
      .get(user.id) as ProfileRow
    res.json({ ok: true, avatarUrl, user: sanitizeProfile(updated) })
  }
)

app.post('/api/account/change-password', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const { currentPassword, newPassword, confirmPassword } = req.body ?? {}
  if (!currentPassword || !verifyPassword(String(currentPassword), user.password_hash)) {
    res.status(400).json({ error: 'Current password is incorrect.' })
    return
  }
  if (typeof newPassword !== 'string') {
    res.status(400).json({ error: 'New password is required.' })
    return
  }
  const strength = evaluatePasswordStrength(newPassword)
  if (!strength.valid) {
    res.status(400).json({ error: strength.reason })
    return
  }
  if (newPassword !== confirmPassword) {
    res.status(400).json({ error: 'New passwords do not match.' })
    return
  }

  db.prepare('UPDATE profiles SET password_hash = ?, updated_at = ? WHERE id = ?').run(
    hashPassword(newPassword),
    new Date().toISOString(),
    user.id
  )
  res.json({ ok: true, message: 'Password updated successfully.' })
})

app.delete('/api/account', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const { password, confirmText } = req.body ?? {}
  if (confirmText !== 'DELETE') {
    res.status(400).json({ error: 'Please type DELETE to confirm account deletion.' })
    return
  }
  if (!password || !verifyPassword(String(password), user.password_hash)) {
    res.status(403).json({ error: 'Incorrect password.' })
    return
  }

  // Delete avatar file if stored locally
  if (user.avatar_url?.startsWith('/uploads/avatars/')) {
    const filePath = path.join(AVATARS_DIR, path.basename(user.avatar_url))
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
  }

  db.prepare('DELETE FROM profiles WHERE id = ?').run(user.id)
  res.clearCookie(SESSION_COOKIE, { path: '/' })
  res.json({ ok: true })
})

// ==================== PROJECTS & VERSIONS ROUTES ====================

interface ProjectRow {
  id: string
  user_id: string
  project_name: string
  description: string
  thumbnail_url: string | null
  project_data: string
  status: 'draft' | 'completed'
  is_public: number
  likes_count: number
  created_at: string
  updated_at: string
  last_opened_at: string
}

function serializeProject(row: ProjectRow) {
  return {
    id: row.id,
    userId: row.user_id,
    projectName: row.project_name,
    description: row.description,
    thumbnailUrl: row.thumbnail_url,
    projectData: JSON.parse(row.project_data) as ProjectData,
    status: row.status,
    isPublic: Boolean(row.is_public),
    likesCount: row.likes_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastOpenedAt: row.last_opened_at,
  }
}

app.get('/api/projects', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const q = String(req.query.q || '').trim().toLowerCase()
  const sort = String(req.query.sort || 'recent')
  const status = String(req.query.status || 'all')

  const rows = db
    .prepare('SELECT * FROM projects WHERE user_id = ?')
    .all(user.id) as unknown as ProjectRow[]

  const filtered = rows
    .filter((r) => {
      if (status !== 'all' && r.status !== status) return false
      if (!q) return true
      return (
        r.project_name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      )
    })
    .sort((a, b) => {
      if (sort === 'name') {
        return a.project_name.localeCompare(b.project_name)
      }
      if (sort === 'created') {
        return b.created_at.localeCompare(a.created_at)
      }
      return b.updated_at.localeCompare(a.updated_at)
    })

  res.json({
    projects: filtered.map(serializeProject),
    stats: {
      total: rows.length,
      drafts: rows.filter((r) => r.status === 'draft').length,
      completed: rows.filter((r) => r.status === 'completed').length,
      lastEdited:
        rows
          .slice()
          .sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]
          ?.updated_at ?? null,
    },
  })
})

app.post('/api/projects', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const {
    projectName,
    description,
    template = 'crawler',
    projectData,
  } = req.body ?? {}

  const cleanName =
    typeof projectName === 'string' && projectName.trim()
      ? projectName.trim()
      : 'Untitled Robot'
  const data: ProjectData =
    projectData && typeof projectData === 'object'
      ? projectData
      : buildProjectTemplate(template)

  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  db.prepare(
    `INSERT INTO projects (id, user_id, project_name, description, project_data, status, is_public, created_at, updated_at, last_opened_at)
     VALUES (?, ?, ?, ?, ?, 'draft', 0, ?, ?, ?)`
  ).run(
    id,
    user.id,
    cleanName,
    String(description ?? '').trim(),
    JSON.stringify(data),
    now,
    now,
    now
  )

  db.prepare(
    `INSERT INTO project_versions (id, project_id, version_number, project_data, note, created_at)
     VALUES (?, ?, 1, ?, 'Initial version', ?)`
  ).run(crypto.randomUUID(), id, JSON.stringify(data), now)

  const created = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(id) as unknown as ProjectRow
  res.status(201).json({ project: serializeProject(created) })
})

app.get('/api/projects/:id', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const row = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(req.params.id) as unknown as ProjectRow | undefined

  if (!row) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  if (row.user_id !== user.id) {
    res.status(403).json({ error: 'You do not have access to this private project.' })
    return
  }

  const now = new Date().toISOString()
  db.prepare('UPDATE projects SET last_opened_at = ? WHERE id = ?').run(now, row.id)

  const versions = db
    .prepare(
      'SELECT id, version_number, project_data, note, created_at FROM project_versions WHERE project_id = ? ORDER BY version_number DESC LIMIT 20'
    )
    .all(row.id) as {
    id: string
    version_number: number
    project_data: string
    note: string
    created_at: string
  }[]

  res.json({
    project: serializeProject({ ...row, last_opened_at: now }),
    versions: versions.map((v) => ({
      id: v.id,
      versionNumber: v.version_number,
      projectData: JSON.parse(v.project_data) as ProjectData,
      note: v.note,
      createdAt: v.created_at,
    })),
  })
})

app.patch('/api/projects/:id', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const row = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(req.params.id) as unknown as ProjectRow | undefined

  if (!row) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  if (row.user_id !== user.id) {
    res.status(403).json({ error: 'You do not have permission to edit this project.' })
    return
  }

  const {
    projectName,
    description,
    status,
    isPublic,
    projectData,
    thumbnailDataUrl,
    createVersion,
    versionNote,
  } = req.body ?? {}

  const now = new Date().toISOString()
  const nextName =
    typeof projectName === 'string' && projectName.trim()
      ? projectName.trim()
      : row.project_name
  const nextDesc =
    typeof description === 'string' ? description.trim() : row.description
  const nextStatus =
    status === 'completed' || status === 'draft' ? status : row.status
  const nextPublic =
    typeof isPublic === 'boolean' ? (isPublic ? 1 : 0) : row.is_public
  const nextDataStr =
    projectData && typeof projectData === 'object'
      ? JSON.stringify(projectData)
      : row.project_data
  const newThumb = saveThumbnailFile(row.id, thumbnailDataUrl) ?? row.thumbnail_url

  db.prepare(
    `UPDATE projects
     SET project_name = ?, description = ?, status = ?, is_public = ?, project_data = ?, thumbnail_url = ?, updated_at = ?
     WHERE id = ? AND user_id = ?`
  ).run(
    nextName,
    nextDesc,
    nextStatus,
    nextPublic,
    nextDataStr,
    newThumb,
    now,
    row.id,
    user.id
  )

  if (createVersion) {
    const latest = db
      .prepare(
        'SELECT MAX(version_number) AS max_ver FROM project_versions WHERE project_id = ?'
      )
      .get(row.id) as { max_ver: number | null }
    const nextVer = (latest?.max_ver ?? 0) + 1
    db.prepare(
      `INSERT INTO project_versions (id, project_id, version_number, project_data, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      row.id,
      nextVer,
      nextDataStr,
      String(versionNote || `Saved v${nextVer}`),
      now
    )
  }

  const updated = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(row.id) as unknown as ProjectRow
  const versions = db
    .prepare(
      'SELECT id, version_number, project_data, note, created_at FROM project_versions WHERE project_id = ? ORDER BY version_number DESC LIMIT 20'
    )
    .all(row.id) as {
    id: string
    version_number: number
    project_data: string
    note: string
    created_at: string
  }[]

  res.json({
    project: serializeProject(updated),
    versions: versions.map((v) => ({
      id: v.id,
      versionNumber: v.version_number,
      projectData: JSON.parse(v.project_data) as ProjectData,
      note: v.note,
      createdAt: v.created_at,
    })),
  })
})

app.post('/api/projects/:id/restore/:versionId', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const row = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(req.params.id) as unknown as ProjectRow | undefined
  if (!row || row.user_id !== user.id) {
    res.status(403).json({ error: 'Unauthorized.' })
    return
  }

  const ver = db
    .prepare('SELECT * FROM project_versions WHERE id = ? AND project_id = ?')
    .get(req.params.versionId, row.id) as
    | { id: string; version_number: number; project_data: string }
    | undefined
  if (!ver) {
    res.status(404).json({ error: 'Version not found.' })
    return
  }

  const now = new Date().toISOString()
  const latest = db
    .prepare('SELECT MAX(version_number) AS max_ver FROM project_versions WHERE project_id = ?')
    .get(row.id) as { max_ver: number | null }
  const nextVer = (latest?.max_ver ?? 0) + 1

  db.prepare('UPDATE projects SET project_data = ?, updated_at = ? WHERE id = ?').run(
    ver.project_data,
    now,
    row.id
  )
  db.prepare(
    `INSERT INTO project_versions (id, project_id, version_number, project_data, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    row.id,
    nextVer,
    ver.project_data,
    `Restored from v${ver.version_number}`,
    now
  )

  const updated = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(row.id) as unknown as ProjectRow
  res.json({ project: serializeProject(updated) })
})

app.post('/api/projects/:id/duplicate', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const row = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(req.params.id) as unknown as ProjectRow | undefined

  if (!row) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  if (row.user_id !== user.id) {
    res.status(403).json({ error: 'Unauthorized.' })
    return
  }

  const newId = crypto.randomUUID()
  const now = new Date().toISOString()
  db.prepare(
    `INSERT INTO projects (id, user_id, project_name, description, project_data, status, is_public, created_at, updated_at, last_opened_at)
     VALUES (?, ?, ?, ?, ?, 'draft', 0, ?, ?, ?)`
  ).run(
    newId,
    user.id,
    `${row.project_name} (Copy)`,
    row.description,
    row.project_data,
    now,
    now,
    now
  )
  db.prepare(
    `INSERT INTO project_versions (id, project_id, version_number, project_data, note, created_at)
     VALUES (?, ?, 1, ?, 'Duplicated project', ?)`
  ).run(crypto.randomUUID(), newId, row.project_data, now)

  const created = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(newId) as unknown as ProjectRow
  res.status(201).json({ project: serializeProject(created) })
})

app.delete('/api/projects/:id', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const row = db
    .prepare('SELECT id, user_id, thumbnail_url FROM projects WHERE id = ?')
    .get(req.params.id) as
    | { id: string; user_id: string; thumbnail_url: string | null }
    | undefined
  if (!row) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  if (row.user_id !== user.id) {
    res.status(403).json({ error: 'Unauthorized.' })
    return
  }
  db.prepare('DELETE FROM projects WHERE id = ? AND user_id = ?').run(row.id, user.id)
  res.json({ ok: true })
})

// ==================== COMMUNITY & NEWSLETTER ROUTES ====================

app.get('/api/community', (req, res) => {
  const user = getUserFromSession(req)
  const sort = String(req.query.sort || 'liked')
  const q = String(req.query.q || '').trim().toLowerCase()

  const orderClause =
    sort === 'newest' ? 'p.updated_at DESC' : 'p.likes_count DESC, p.updated_at DESC'

  const rows = db
    .prepare(
      `SELECT p.*, pr.full_name AS maker_name, pr.username AS maker_username
       FROM projects p
       JOIN profiles pr ON pr.id = p.user_id
       WHERE p.is_public = 1
       ORDER BY ${orderClause}`
    )
    .all() as (ProjectRow & { maker_name: string; maker_username: string })[]

  const likedIds = new Set<string>()
  if (user) {
    const likes = db
      .prepare('SELECT project_id FROM project_likes WHERE user_id = ?')
      .all(user.id) as { project_id: string }[]
    likes.forEach((l) => likedIds.add(l.project_id))
  }

  const builds = rows
    .filter((r) => {
      if (!q) return true
      return (
        r.project_name.toLowerCase().includes(q) ||
        r.maker_name.toLowerCase().includes(q) ||
        r.maker_username.toLowerCase().includes(q)
      )
    })
    .map((r) => ({
      id: r.id,
      title: r.project_name,
      description: r.description,
      maker: r.maker_name,
      username: r.maker_username,
      likes: r.likes_count,
      likedByMe: likedIds.has(r.id),
      updatedAt: r.updated_at,
      projectData: JSON.parse(r.project_data) as ProjectData,
    }))

  res.json({ builds })
})

app.post('/api/community/:id/like', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const project = db
    .prepare('SELECT id, is_public, likes_count FROM projects WHERE id = ?')
    .get(req.params.id) as
    | { id: string; is_public: number; likes_count: number }
    | undefined
  if (!project || !project.is_public) {
    res.status(404).json({ error: 'Public build not found.' })
    return
  }

  const existing = db
    .prepare('SELECT 1 FROM project_likes WHERE user_id = ? AND project_id = ?')
    .get(user.id, project.id)

  if (existing) {
    db.prepare('DELETE FROM project_likes WHERE user_id = ? AND project_id = ?').run(
      user.id,
      project.id
    )
    db.prepare('UPDATE projects SET likes_count = MAX(0, likes_count - 1) WHERE id = ?').run(
      project.id
    )
    res.json({ liked: false, likes: Math.max(0, project.likes_count - 1) })
  } else {
    db.prepare(
      'INSERT INTO project_likes (user_id, project_id, created_at) VALUES (?, ?, ?)'
    ).run(user.id, project.id, new Date().toISOString())
    db.prepare('UPDATE projects SET likes_count = likes_count + 1 WHERE id = ?').run(
      project.id
    )
    res.json({ liked: true, likes: project.likes_count + 1 })
  }
})

app.post('/api/community/:id/clone', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  const project = db
    .prepare('SELECT * FROM projects WHERE id = ? AND is_public = 1')
    .get(req.params.id) as unknown as ProjectRow | undefined
  if (!project) {
    res.status(404).json({ error: 'Public build not found.' })
    return
  }

  const newId = crypto.randomUUID()
  const now = new Date().toISOString()
  db.prepare(
    `INSERT INTO projects (id, user_id, project_name, description, project_data, status, is_public, created_at, updated_at, last_opened_at)
     VALUES (?, ?, ?, ?, ?, 'draft', 0, ?, ?, ?)`
  ).run(
    newId,
    user.id,
    `${project.project_name} (Remix)`,
    project.description,
    project.project_data,
    now,
    now,
    now
  )
  db.prepare(
    `INSERT INTO project_versions (id, project_id, version_number, project_data, note, created_at)
     VALUES (?, ?, 1, ?, 'Cloned from Community', ?)`
  ).run(crypto.randomUUID(), newId, project.project_data, now)

  const created = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(newId) as unknown as ProjectRow
  res.status(201).json({ project: serializeProject(created) })
})

app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const idea = String(req.body?.idea || '').trim()
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' })
    return
  }
  db.prepare(
    'INSERT INTO newsletter_leads (id, email, robot_idea, created_at) VALUES (?, ?, ?, ?)'
  ).run(crypto.randomUUID(), email, idea, new Date().toISOString())
  res.status(201).json({ ok: true, message: 'Subscribed to Constructa updates.' })
})

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Constructa API server listening on http://127.0.0.1:${PORT}`)
})
