import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { FAQ_ITEMS } from '../data/siteData'

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section
      id="faq"
      className="bg-wb-bench py-20 sm:py-28 border-t border-wb-line"
    >
      <div className="mx-auto max-w-[920px] px-4 sm:px-6 lg:px-8">
        <p className="font-key text-[12px] font-medium tracking-[0.14em] text-wb-ink-3 uppercase">
          FAQ
        </p>
        <h2
          className="mt-3 font-brand font-bold text-wb-ink"
          style={{
            fontSize: 'clamp(32px, 4.2vw, 60px)',
            lineHeight: 1.05,
            letterSpacing: '-0.045em',
          }}
        >
          Questions, answered.
        </h2>

        <div className="mt-10 divide-y divide-wb-line overflow-hidden rounded-[20px] border border-wb-line bg-white shadow-sm">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 sm:px-7 py-5 sm:py-6 text-left hover:bg-wb-bench/40 transition-colors cursor-pointer"
                >
                  <span className="text-[16.5px] sm:text-[18px] font-bold text-wb-ink">
                    {item.q}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isOpen
                        ? 'bg-wb-ink text-white'
                        : 'border border-wb-line bg-white text-wb-ink-2'
                    }`}
                  >
                    {isOpen ? (
                      <X className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 sm:px-7 pb-6 pt-0 text-[15.5px] leading-[1.65] text-wb-ink-2">
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
