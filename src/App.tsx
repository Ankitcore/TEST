import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { AccountProvider } from './context/AccountContext'
import { useAccount } from './context/useAccount'
import { Header } from './components/Header'
import { HeroSection } from './components/HeroSection'
import { HowItWorksSection } from './components/HowItWorksSection'
import { FeaturesSection } from './components/FeaturesSection'
import { GallerySection } from './components/GallerySection'
import { WhatsNewSection } from './components/WhatsNewSection'
import { FaqSection } from './components/FaqSection'
import { CtaSection } from './components/CtaSection'
import { Footer } from './components/Footer'
import { TourModal } from './components/ActionModal'
import { AuthPage } from './pages/AuthPage'
import { VerifyEmailPage } from './pages/VerifyEmailPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { DashboardPage } from './pages/DashboardPage'
import { SettingsPage } from './pages/SettingsPage'
import { WorkshopPage } from './pages/WorkshopPage'
import { UpdatesPage } from './pages/UpdatesPage'
import { CommunityPage } from './pages/CommunityPage'
import { PrivacyPage } from './pages/PrivacyPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, authLoading, navigate } = useAccount()

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login')
    }
  }, [authLoading, user, navigate])

  if (authLoading) {
    return (
      <div className="min-h-screen bg-wb-bench flex items-center justify-center gap-2 font-brand text-wb-ink">
        <Loader2 className="h-5 w-5 animate-spin text-wb-orange" />
        <span>Checking session…</span>
      </div>
    )
  }

  if (!user) return null
  return <>{children}</>
}

function ConstructaRouter() {
  const { route, navigate, user } = useAccount()
  const [language, setLanguage] = useState('EN')
  const [tourOpen, setTourOpen] = useState(false)

  const handleOpenStart = () => {
    navigate(user ? '/workshop' : '/signup')
  }

  const handleOpenLogin = () => {
    navigate(user ? '/dashboard' : '/login')
  }

  if (route === '/login') {
    return <AuthPage mode="login" />
  }

  if (route === '/signup') {
    return <AuthPage mode="signup" />
  }

  if (route === '/verify-email') {
    return <VerifyEmailPage />
  }

  if (route === '/forgot-password') {
    return <ForgotPasswordPage mode="forgot" />
  }

  if (route === '/reset-password') {
    return <ForgotPasswordPage mode="reset" />
  }

  if (route === '/dashboard' || route === '/account') {
    return (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    )
  }

  if (route === '/settings') {
    return (
      <ProtectedRoute>
        <SettingsPage />
      </ProtectedRoute>
    )
  }

  if (route === '/workshop') {
    return (
      <ProtectedRoute>
        <WorkshopPage />
      </ProtectedRoute>
    )
  }

  if (route === '/updates') {
    return <UpdatesPage />
  }

  if (route === '/community') {
    return <CommunityPage />
  }

  if (route === '/privacy') {
    return <PrivacyPage />
  }

  return (
    <div className="min-h-screen bg-wb-canvas text-wb-ink">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        onOpenStart={handleOpenStart}
        onOpenLogin={handleOpenLogin}
      />

      <main>
        <HeroSection
          onOpenStart={handleOpenStart}
          onOpenTour={() => setTourOpen(true)}
        />
        <HowItWorksSection />
        <FeaturesSection />
        <GallerySection />
        <WhatsNewSection />
        <FaqSection />
        <CtaSection onOpenStart={handleOpenStart} />
      </main>

      <Footer
        language={language}
        onLanguageChange={setLanguage}
        onOpenStart={handleOpenStart}
        onOpenLogin={handleOpenLogin}
      />

      <TourModal open={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  )
}

export function App() {
  return (
    <AccountProvider>
      <ConstructaRouter />
    </AccountProvider>
  )
}

export default App
