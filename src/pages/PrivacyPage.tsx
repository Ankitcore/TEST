import { ArrowLeft } from 'lucide-react'
import { useAccount } from '../context/useAccount'

export function PrivacyPage() {
  const { navigate } = useAccount()

  return (
    <div className="min-h-screen bg-wb-canvas text-wb-ink">
      <header className="border-b border-wb-line bg-white h-[76px]">
        <div className="mx-auto flex h-full max-w-[920px] items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-[14px] font-semibold text-wb-ink-2 hover:text-wb-ink cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Constructa</span>
          </button>
          <img
            src="/assets/constructa-logo-cCzVX7nZ.webp"
            alt="Constructa"
            className="h-9 w-auto"
          />
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 sm:px-6 py-16">
        <p className="font-key text-[12px] tracking-[0.14em] text-wb-ink-3 uppercase">
          PRIVACY &amp; TERMS
        </p>
        <h1 className="mt-3 font-brand text-[34px] sm:text-[44px] font-bold tracking-[-0.04em]">
          Privacy &amp; Data Protection
        </h1>
        <div className="mt-6 space-y-4 text-[15.5px] leading-[1.7] text-wb-ink-2">
          <p>
            Constructa stores your account profile, encrypted credentials,
            session tokens, uploaded avatars, and robotics projects in a
            persistent backend database with per-user access control.
          </p>
          <p>
            Private projects are accessible only to your authenticated session.
            You may export your data or permanently delete your account and all
            associated files at any time from Account Settings.
          </p>
          <p>
            © 2026 AtumX Innovations Pvt Ltd · Anna University Incubation,
            Chennai, India.
          </p>
        </div>
      </main>
    </div>
  )
}
