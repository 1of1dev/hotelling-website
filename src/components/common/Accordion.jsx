import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { cn } from '@/utils/cn'

export function Accordion({ items, className }) {
  const [open, setOpen] = useState(0)
  const baseId = useId()
  return (
    <div className={cn('divide-y divide-sand-200 rounded-3xl border border-sand-200 bg-white', className)}>
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.q}>
            <h3 className="font-sans">
              <button
                id={`${baseId}-h${i}`}
                aria-expanded={isOpen}
                aria-controls={`${baseId}-p${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold text-ink-800 transition hover:text-forest-700"
              >
                {item.q}
                <Plus className={cn('h-5 w-5 shrink-0 text-gold-500 transition-transform duration-300', isOpen && 'rotate-45')} />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${baseId}-p${i}`}
                  role="region"
                  aria-labelledby={`${baseId}-h${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <p className="px-6 pb-5 text-sm leading-relaxed text-ink-500">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
