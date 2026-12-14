import { Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <section className="container-page flex min-h-[70vh] flex-col items-center justify-center pt-24 pb-16 text-center">
      <Compass className="h-14 w-14 text-gold-400" />
      <p className="eyebrow mt-6">404</p>
      <h1 className="mt-2 text-5xl font-semibold text-forest-900">Lost in the mist</h1>
      <p className="mt-3 max-w-md text-ink-500">The page you’re looking for has wandered off the trail. Let’s get you back to the lodge.</p>
      <div className="mt-8 flex gap-3">
        <Button to="/">Back to home</Button>
        <Button to="/rooms" variant="outline">Browse rooms</Button>
      </div>
    </section>
  )
}
