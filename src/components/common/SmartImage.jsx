import { useState } from 'react'
import { Mountain } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * Image with a soft skeleton while loading and a branded fallback if the remote
 * source fails (offline demo, blocked CDN, removed photo).
 */
export function SmartImage({ src, alt, className, imgClassName, eager, ...props }) {
  const [state, setState] = useState('loading')
  return (
    <div className={cn('relative overflow-hidden bg-sand-100', className)}>
      {state === 'loading' && <div className="skeleton absolute inset-0 rounded-none" />}
      {state === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-forest-700 to-forest-900 text-forest-200">
          <Mountain className="h-8 w-8" aria-hidden />
          <span className="px-4 text-center text-xs tracking-wide">{alt}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
          className={cn(
            'h-full w-full object-cover transition-opacity duration-500',
            state === 'loaded' ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
          {...props}
        />
      )}
    </div>
  )
}
