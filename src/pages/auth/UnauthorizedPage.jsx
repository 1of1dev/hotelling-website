import { useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { RoleSwitcher } from '@/components/layout/RoleSwitcher'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ROLE_META } from '@/data/mockUsers'

export default function UnauthorizedPage() {
  useDocumentTitle('Access restricted')
  const { user } = useAuth()
  const { state } = useLocation()
  return (
    <section className="container-page flex min-h-[75vh] max-w-3xl flex-col items-center justify-center pt-28 pb-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600"><ShieldAlert className="h-8 w-8" /></span>
      <h1 className="mt-6 text-4xl font-semibold text-forest-900 md:text-5xl">This area is for another role</h1>
      <p className="mt-3 max-w-lg text-ink-500">
        {user ? <>You’re signed in as <strong>{ROLE_META[user.role].label}</strong>, which can’t open <code className="rounded bg-sand-100 px-1">{state?.from || 'that page'}</code>.</> : 'Please sign in to continue.'} Switch to a demo role with access:
      </p>
      <div className="mt-8 w-full"><RoleSwitcher /></div>
      {user && <Button to={ROLE_META[user.role].home} variant="outline" className="mt-6">Go to my area</Button>}
    </section>
  )
}
