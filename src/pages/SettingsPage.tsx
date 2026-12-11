import { useState, type ChangeEvent, type FormEvent } from 'react'
import {
  Camera,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  Trash2,
} from 'lucide-react'
import { useAccount } from '../context/useAccount'
import {
  ApiError,
  apiRequest,
  type UserPreferences,
  type UserProfile,
} from '../lib/api'
import { AppNavbar } from '../components/AppNavbar'

export function SettingsPage() {
  const { user, preferences, googleEnabled, setAuthState, logout } =
    useAccount()

  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [username, setUsername] = useState(user?.username ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')
  const [profileErr, setProfileErr] = useState('')

  const [notificationsEnabled, setNotificationsEnabled] = useState(
    preferences?.notificationsEnabled ?? true
  )
  const [defaultEnv, setDefaultEnv] = useState(
    preferences?.defaultEnv ?? 'earth'
  )
  const [defaultCodeMode, setDefaultCodeMode] = useState(
    preferences?.defaultCodeMode ?? 'cpp'
  )
  const [prefSaved, setPrefSaved] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passMsg, setPassMsg] = useState('')
  const [passErr, setPassErr] = useState('')

  const [avatarUploading, setAvatarUploading] = useState(false)
  const [avatarErr, setAvatarErr] = useState('')

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [deleteErr, setDeleteErr] = useState('')

  if (!user) return null

  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarErr('')
    setAvatarUploading(true)
    try {
      const fd = new FormData()
      fd.append('avatar', file)
      const res = await apiRequest<{ user: UserProfile }>(
        '/api/account/avatar',
        {
          method: 'POST',
          body: fd,
        }
      )
      setAuthState(res.user, preferences)
    } catch (err) {
      setAvatarErr(
        err instanceof ApiError ? err.message : 'Failed to upload avatar.'
      )
    } finally {
      setAvatarUploading(false)
    }
  }

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault()
    setProfileErr('')
    setProfileMsg('')
    setProfileSaving(true)
    try {
      const res = await apiRequest<{ user: UserProfile }>(
        '/api/account/profile',
        {
          method: 'PATCH',
          body: JSON.stringify({ fullName, username, bio }),
        }
      )
      setAuthState(res.user, preferences)
      setProfileMsg('Profile updated.')
    } catch (err) {
      setProfileErr(
        err instanceof ApiError ? err.message : 'Could not update profile.'
      )
    } finally {
      setProfileSaving(false)
    }
  }

  const handleSavePrefs = async (e: FormEvent) => {
    e.preventDefault()
    setPrefSaved('')
    const res = await apiRequest<{ preferences: UserPreferences }>(
      '/api/account/preferences',
      {
        method: 'PATCH',
        body: JSON.stringify({
          notificationsEnabled,
          defaultEnv,
          defaultCodeMode,
        }),
      }
    )
    setAuthState(user, res.preferences)
    setPrefSaved('Preferences saved.')
  }

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault()
    setPassErr('')
    setPassMsg('')
    try {
      await apiRequest('/api/account/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPassMsg('Password changed successfully.')
    } catch (err) {
      setPassErr(
        err instanceof ApiError ? err.message : 'Failed to change password.'
      )
    }
  }

  const handleDeleteAccount = async (e: FormEvent) => {
    e.preventDefault()
    setDeleteErr('')
    try {
      await apiRequest('/api/account', {
        method: 'DELETE',
        body: JSON.stringify({
          password: deletePassword,
          confirmText: deleteConfirmText,
        }),
      })
      await logout()
    } catch (err) {
      setDeleteErr(
        err instanceof ApiError ? err.message : 'Could not delete account.'
      )
    }
  }

  return (
    <div className="min-h-screen bg-wb-bench text-wb-ink">
      <AppNavbar />

      <main className="mx-auto max-w-[920px] px-4 sm:px-6 py-10 space-y-6">
        <div>
          <p className="font-key text-[11px] uppercase tracking-[0.14em] text-wb-ink-3">
            ACCOUNT &amp; PROFILE
          </p>
          <h1 className="mt-1 font-brand text-[30px] font-bold tracking-[-0.03em]">
            Profile &amp; Account Settings
          </h1>
        </div>

        {/* Profile Card + Avatar Upload */}
        <section className="wb-panel p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-wb-line">
            <div className="relative w-20 h-20 shrink-0">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="h-20 w-20 rounded-2xl object-cover border border-wb-line"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-wb-orange font-brand text-[26px] font-bold text-white">
                  {initials}
                </div>
              )}
              <label
                htmlFor="avatar-upload"
                title="Upload profile picture"
                className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border border-wb-line bg-white text-wb-ink shadow-sm hover:bg-wb-bench cursor-pointer"
              >
                {avatarUploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-brand text-[20px] font-bold">
                  {user.fullName}
                </h2>
                {user.emailVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F7EE] px-2.5 py-0.5 font-key text-[11px] font-semibold text-[#1F8F55]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Email verified</span>
                  </span>
                ) : (
                  <span className="rounded-full bg-[#FFF3C4] px-2.5 py-0.5 font-key text-[11px] font-semibold text-wb-ink">
                    Unverified
                  </span>
                )}
              </div>
              <p className="text-[13.5px] text-wb-ink-3 mt-0.5">
                {user.email} · Member since{' '}
                {new Date(user.createdAt).toLocaleDateString()}
              </p>
              {avatarErr && (
                <p className="mt-1 text-[12.5px] text-[#B91C1C]">{avatarErr}</p>
              )}
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14.5px] focus:border-wb-orange focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14.5px] focus:border-wb-orange focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-bold mb-1.5">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell builders what kind of robots you design..."
                className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14.5px] focus:border-wb-orange focus:outline-none"
              />
            </div>

            {profileErr && (
              <p className="text-[13px] font-medium text-[#B91C1C]">
                {profileErr}
              </p>
            )}
            {profileMsg && (
              <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1F8F55]">
                <CheckCircle2 className="h-4 w-4" />
                <span>{profileMsg}</span>
              </p>
            )}

            <div>
              <button
                type="submit"
                disabled={profileSaving}
                className="wb-btn wb-btn-primary h-11 px-6 text-[14.5px]"
              >
                {profileSaving ? 'Saving...' : 'Save profile'}
              </button>
            </div>
          </form>
        </section>

        {/* Preferences & Connected Accounts */}
        <section className="wb-panel p-6 sm:p-8 space-y-6">
          <h2 className="font-brand text-[20px] font-bold">
            Preferences &amp; Connected Accounts
          </h2>

          <form onSubmit={handleSavePrefs} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Default Physics Environment
                </label>
                <select
                  value={defaultEnv}
                  onChange={(e) =>
                    setDefaultEnv(
                      e.target.value as 'earth' | 'moon' | 'mars' | 'zerog'
                    )
                  }
                  className="w-full rounded-xl border border-wb-line bg-white px-3.5 py-2.5 text-[14.5px]"
                >
                  <option value="earth">Earth (9.81 m/s²)</option>
                  <option value="moon">Moon (1.62 m/s²)</option>
                  <option value="mars">Mars (3.71 m/s²)</option>
                  <option value="zerog">Zero-G (0.00 m/s²)</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Preferred Coding Mode
                </label>
                <select
                  value={defaultCodeMode}
                  onChange={(e) =>
                    setDefaultCodeMode(e.target.value as 'cpp' | 'blocks')
                  }
                  className="w-full rounded-xl border border-wb-line bg-white px-3.5 py-2.5 text-[14.5px]"
                >
                  <option value="cpp">Arduino C++</option>
                  <option value="blocks">Block Coding</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-[14px] text-wb-ink-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="h-4 w-4 accent-wb-orange"
              />
              <span>Receive product release &amp; Constructathon notifications</span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="rounded-xl bg-wb-ink px-5 py-2.5 text-[14px] font-bold text-white hover:bg-[#232d28] cursor-pointer"
              >
                Save preferences
              </button>
              {prefSaved && (
                <span className="text-[13px] font-semibold text-[#1F8F55]">
                  {prefSaved}
                </span>
              )}
            </div>
          </form>

          <div className="border-t border-wb-line pt-5 flex items-center justify-between">
            <div>
              <p className="font-bold text-[14.5px]">Google Account</p>
              <p className="text-[13px] text-wb-ink-3">
                {googleEnabled
                  ? user.connectedAccounts?.google
                    ? 'Connected'
                    : 'Available to connect'
                  : 'Google OAuth is not configured on this server'}
              </p>
            </div>
            <span className="rounded-full border border-wb-line bg-wb-bench px-3 py-1 font-key text-[11px] text-wb-ink-3">
              {user.connectedAccounts?.google ? 'Linked' : 'Not linked'}
            </span>
          </div>
        </section>

        {/* Change Password */}
        <section className="wb-panel p-6 sm:p-8">
          <h2 className="font-brand text-[20px] font-bold">Change Password</h2>
          <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[12.5px] font-bold mb-1">
                  Current password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-bold mb-1">
                  New password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-bold mb-1">
                  Confirm new password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14px]"
                />
              </div>
            </div>
            {passErr && (
              <p className="text-[13px] font-medium text-[#B91C1C]">
                {passErr}
              </p>
            )}
            {passMsg && (
              <p className="text-[13px] font-semibold text-[#1F8F55]">
                {passMsg}
              </p>
            )}
            <button
              type="submit"
              className="rounded-xl bg-wb-ink px-5 py-2.5 text-[14px] font-bold text-white hover:bg-[#232d28] cursor-pointer"
            >
              Update password
            </button>
          </form>
        </section>

        {/* Danger Zone: Account Deletion */}
        <section className="rounded-[18px] border border-[#FCA5A5] bg-[#FEF2F2] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#B91C1C] font-brand text-[18px] font-bold">
              <AlertTriangle className="h-5 w-5" />
              <span>Delete Account</span>
            </div>
            <p className="mt-1 text-[13.5px] text-[#7F1D1D]">
              Permanently deletes your profile, preferences, uploaded avatar,
              and all saved robotics projects.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D13B41] px-5 py-2.5 text-[14px] font-bold text-white hover:bg-[#b82e33] cursor-pointer shrink-0"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete account</span>
          </button>
        </section>
      </main>

      {deleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteOpen(false)}
        >
          <div
            className="wb-panel w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-brand text-[20px] font-bold text-[#B91C1C]">
              Confirm Account Deletion
            </h2>
            <p className="mt-2 text-[13.5px] text-wb-ink-2">
              This action is irreversible. Enter your password and type{' '}
              <code className="font-key font-bold">DELETE</code> to proceed.
            </p>
            <form onSubmit={handleDeleteAccount} className="mt-4 space-y-3">
              <input
                type="password"
                required
                placeholder="Your current password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14px]"
              />
              <input
                type="text"
                required
                placeholder="Type DELETE"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14px]"
              />
              {deleteErr && (
                <p className="text-[13px] font-medium text-[#B91C1C]">
                  {deleteErr}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteOpen(false)}
                  className="rounded-xl border border-wb-line px-4 py-2 text-[13.5px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#D13B41] px-4 py-2 text-[13.5px] font-bold text-white hover:bg-[#b82e33] cursor-pointer"
                >
                  Permanently Delete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
