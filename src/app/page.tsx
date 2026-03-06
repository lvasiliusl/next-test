import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function RootPage() {
  const session = await auth()

  if (session?.user?.role === 'admin') {
    redirect('/dashboard')
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
      <p className="text-zinc-400">Welcome. You do not have admin access.</p>
    </main>
  )
}