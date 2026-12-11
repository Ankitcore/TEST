import { useState } from 'react'
import { X } from 'lucide-react'
import { MARQUEE_ROBOTS } from '../data/siteData'

interface LightboxItem {
  src: string
  alt: string
  caption?: string
}

export function GallerySection() {
  const [lightbox, setLightbox] = useState<LightboxItem | null>(null)

  return (
    <section
      id="constructathon"
      className="bg-white py-20 sm:py-28 border-t border-wb-line/60"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <p className="font-key text-[12px] font-medium tracking-[0.14em] text-wb-ink-3 uppercase">
              CONSTRUCTATHON · 12 SEPT 2026
            </p>
            <h2
              className="mt-3 font-brand font-bold text-wb-ink"
              style={{
                fontSize: 'clamp(32px, 4.2vw, 60px)',
                lineHeight: 1.05,
                letterSpacing: '-0.045em',
              }}
            >
              Our last Constructathon,
              <br />
              in pictures.
            </h2>
          </div>
          <p className="max-w-[400px] text-[15px] sm:text-[16px] leading-[1.6] text-wb-ink-2 lg:text-right">
            Our first build challenge. No templates and no limits: builders
            designed, wired and coded any robot they wanted, in a single day.
          </p>
        </div>

        {/* Bento Mosaic matching exact reference layout */}
        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Top Left: Building a scorpion striker */}
          <figure
            onClick={() =>
              setLightbox({
                src: '/constructathon/build-1.webp',
                alt: 'Building a scorpion robot in Constructa',
                caption: 'Building a scorpion striker',
              })
            }
            className="group relative lg:col-span-4 min-h-[280px] overflow-hidden rounded-[20px] border border-wb-line bg-white cursor-pointer"
          >
            <img
              src="/constructathon/build-1.webp"
              alt="Building a scorpion robot in Constructa"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[12px] font-medium text-wb-ink shadow-sm backdrop-blur-xs">
              Building a scorpion striker
            </figcaption>
          </figure>

          {/* Top Center: Spider + Car + Scorpion wall */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <figure
              onClick={() =>
                setLightbox({
                  src: '/robots/spider.webp',
                  alt: 'Six-legged spider robot',
                })
              }
              className="group relative flex-1 min-h-[190px] overflow-hidden rounded-[20px] border border-wb-line bg-white cursor-pointer"
            >
              <img
                src="/robots/spider.webp"
                alt="Six-legged spider robot"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </figure>

            <div className="grid grid-cols-2 gap-4">
              <figure
                onClick={() =>
                  setLightbox({
                    src: '/robots/car.webp',
                    alt: 'Wheeled car robot',
                  })
                }
                className="group relative aspect-[16/10] overflow-hidden rounded-[18px] border border-wb-line bg-white cursor-pointer"
              >
                <img
                  src="/robots/car.webp"
                  alt="Wheeled car robot"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </figure>
              <figure
                onClick={() =>
                  setLightbox({
                    src: '/constructathon/wall-scorpion.webp',
                    alt: 'Scorpion robot with claws',
                  })
                }
                className="group relative aspect-[16/10] overflow-hidden rounded-[18px] border border-wb-line bg-white cursor-pointer"
              >
                <img
                  src="/constructathon/wall-scorpion.webp"
                  alt="Scorpion robot with claws"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </figure>
            </div>
          </div>

          {/* Top Right: 2x2 robot wall */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-4">
            {[
              { src: '/constructathon/wall-humanoid.webp', alt: 'Humanoid robot' },
              { src: '/constructathon/wall-quad.webp', alt: 'Four-legged robot' },
              { src: '/constructathon/wall-battle.webp', alt: 'Battle bot' },
              { src: '/constructathon/wall-duck.webp', alt: 'Two-legged duck robot' },
            ].map((item) => (
              <figure
                key={item.src}
                onClick={() => setLightbox(item)}
                className="group relative aspect-[4/3] overflow-hidden rounded-[18px] border border-wb-line bg-white cursor-pointer"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </figure>
            ))}
          </div>

          {/* Bottom Row: Wide battle bot designing + Placing an Arduino and a servo */}
          <figure
            onClick={() =>
              setLightbox({
                src: '/constructathon/build-3.webp',
                alt: 'Designing a battle bot in Constructa',
                caption: 'Designing a battle bot',
              })
            }
            className="group relative lg:col-span-8 min-h-[260px] lg:h-[320px] overflow-hidden rounded-[20px] border border-wb-line bg-white cursor-pointer"
          >
            <img
              src="/constructathon/build-3.webp"
              alt="Designing a battle bot in Constructa"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[12px] font-medium text-wb-ink shadow-sm backdrop-blur-xs">
              Designing a battle bot
            </figcaption>
          </figure>

          <figure
            onClick={() =>
              setLightbox({
                src: '/constructathon/build-2.webp',
                alt: 'Placing an Arduino and a servo in Constructa',
                caption: 'Placing an Arduino and a servo',
              })
            }
            className="group relative lg:col-span-4 min-h-[260px] lg:h-[320px] overflow-hidden rounded-[20px] border border-wb-line bg-white cursor-pointer"
          >
            <img
              src="/constructathon/build-2.webp"
              alt="Placing an Arduino and a servo in Constructa"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[12px] font-medium text-wb-ink shadow-sm backdrop-blur-xs">
              Placing an Arduino and a servo
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Bottom Infinite Marquee */}
      <div
        className="mt-12 overflow-hidden py-2"
        aria-label="Robots built in Constructa"
      >
        <div className="wb-marquee flex w-max gap-4">
          {[...MARQUEE_ROBOTS, ...MARQUEE_ROBOTS].map((robot, idx) => (
            <div
              key={`${robot.src}-${idx}`}
              className="h-[116px] w-[154px] shrink-0 overflow-hidden rounded-2xl border border-wb-line bg-white shadow-xs"
            >
              <img
                src={robot.src}
                alt={robot.alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Optional Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-4xl w-full overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close image"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-wb-ink shadow-md hover:bg-wb-bench cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightbox.src}
              alt={lightbox.alt}
              className="max-h-[80vh] w-full object-contain bg-wb-bench"
            />
            {(lightbox.caption || lightbox.alt) && (
              <div className="border-t border-wb-line bg-white px-5 py-3 text-[14px] font-medium text-wb-ink">
                {lightbox.caption ?? lightbox.alt}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
