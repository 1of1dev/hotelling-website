import { Logo } from '@/components/layout/Logo'

export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Logo className="animate-pulse" />
        <div className="h-1 w-32 overflow-hidden rounded-full bg-sand-200">
          <div className="skeleton h-full w-full" />
        </div>
      </div>
    </div>
  )
}
