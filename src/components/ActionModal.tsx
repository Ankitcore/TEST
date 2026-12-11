import { useEffect } from 'react'
import { X } from 'lucide-react'

interface TourModalProps {
  open: boolean
  onClose: () => void
}

export function TourModal({ open, onClose }: TourModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="1-minute Constructa tour"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[1120px] overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tour video"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-wb-ink shadow-md hover:bg-wb-bench cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
        <video
          src="/hero-video.mp4"
          autoPlay
          controls
          playsInline
          className="block aspect-video w-full bg-black"
        />
      </div>
    </div>
  )
}
