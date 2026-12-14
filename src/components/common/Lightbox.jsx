import { useCallback, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

/** Full-screen image viewer with keyboard (←/→/Esc) support. */
export function Lightbox({ images, index, onClose, onIndex }) {
  const open = index !== null && index !== undefined
  const prev = useCallback(() => onIndex((index - 1 + images.length) % images.length), [index, images.length, onIndex])
  const next = useCallback(() => onIndex((index + 1) % images.length), [index, images.length, onIndex])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose, prev, next])

  const current = open ? images[index] : null
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-forest-950/95 p-4 backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
          onClick={onClose}
        >
          <button onClick={onClose} aria-label="Close" className="absolute top-5 right-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20">
            <X className="h-6 w-6" />
          </button>
          {images.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); prev() }} aria-label="Previous image" className="absolute left-3 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 md:left-8">
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button onClick={(e) => { e.stopPropagation(); next() }} aria-label="Next image" className="absolute right-3 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 md:right-8">
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <motion.figure key={index} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="max-w-6xl" onClick={(e) => e.stopPropagation()}>
            <img src={current.src} alt={current.title} className="max-h-[80vh] w-auto rounded-2xl object-contain shadow-2xl" />
            <figcaption className="mt-4 flex items-center justify-between gap-4 text-sm text-cream/80">
              <span>{current.title}</span>
              <span className="text-cream/50">{index + 1} / {images.length}</span>
            </figcaption>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
