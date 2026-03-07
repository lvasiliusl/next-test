'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { logout } from '@/actions/auth'

interface Props {
  session: {
    user?: { name?: string | null; role?: string | null } | null
  } | null
  platforms: { name: string; icon: string }[]
}

const FEATURES = [
  {
    emoji: '🎮',
    title: 'Всі ігри в одному місці',
    desc: 'Забудь про таблички та нотатки — додай усі свої ігри в одну зручну бібліотеку.',
  },
  {
    emoji: '🛒',
    title: 'Відстеження по платформах',
    desc: 'Steam, PS Store, Xbox, GOG — відмічай на якій платформі куплена кожна гра.',
  },
  {
    emoji: '🔍',
    title: 'Пошук та фільтрація',
    desc: 'Миттєво знаходь потрібну гру серед сотень тайтлів за назвою або платформою.',
  },
  {
    emoji: '📋',
    title: 'Особистий кабінет',
    desc: 'Твоя бібліотека доступна з будь-якого пристрою після входу в акаунт.',
  },
]

import Image from 'next/image'

function PlatformIcon({ icon }: { icon: string }) {
  const isImage = icon.startsWith('data:') || icon.startsWith('http')
  if (isImage) {
    return (
      <div className="w-8 h-8 rounded-md bg-white flex items-center justify-center p-1 shrink-0 shadow-sm">
        <Image
          src={icon}
          alt="platform"
          width={28}
          height={28}
          className="object-contain w-full h-full"
          unoptimized
        />
      </div>
    )
  }
  return <span className="flex items-center justify-center text-xl">{icon}</span>
}

function FloatingOrb({ className }: { className: string }) {
  return (
    <div
      className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`}
    />
  )
}

function FeatureCard({ emoji, title, desc, index }: { emoji: string; title: string; desc: string; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.15 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${index * 80}ms` }}
      className={`group relative rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-6 flex flex-col gap-3 transition-all duration-700 hover:border-violet-500/40 hover:bg-zinc-900 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/5
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
    >
      <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-2xl group-hover:bg-violet-500/20 transition-colors">
        {emoji}
      </div>
      <h3 className="text-white font-semibold text-lg leading-tight">{title}</h3>
      <p className="text-zinc-400 text-sm leading-relaxed">{desc}</p>
    </div>
  )
}

export default function HomeClient({ session, platforms }: Props) {
  const role = session?.user?.role
  const name = session?.user?.name

  return (
    <div className="min-h-screen bg-zinc-950 text-white overflow-x-hidden">
      {/* ── Ambient orbs ── */}
      <FloatingOrb className="w-[600px] h-[600px] bg-violet-600 -top-64 -left-64" />
      <FloatingOrb className="w-[500px] h-[500px] bg-blue-600 top-1/2 -right-80" />
      <FloatingOrb className="w-[400px] h-[400px] bg-violet-800 bottom-0 left-1/3" />

      {/* ── Header ── */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <span className="text-lg font-bold bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
          MyPlayFolio
        </span>

        <nav className="flex items-center gap-2">
          {!session && (
            <>
              <Link
                href="/login"
                className="rounded-lg border border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800 transition px-4 py-2 text-zinc-300 text-sm"
              >
                Увійти
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-violet-600 hover:bg-violet-500 transition px-4 py-2 text-white font-medium text-sm shadow-lg shadow-violet-500/20"
              >
                Реєстрація
              </Link>
            </>
          )}
          {session && role === 'admin' && (
            <Link
              href="/dashboard"
              className="rounded-lg bg-violet-600 hover:bg-violet-500 transition px-4 py-2 text-white font-medium text-sm"
            >
              Dashboard
            </Link>
          )}
          {session && (
            <form action={logout}>
              <button
                type="submit"
                className="rounded-lg border border-zinc-700 hover:bg-zinc-800 transition px-4 py-2 text-zinc-300 text-sm"
              >
                Вийти
              </button>
            </form>
          )}
        </nav>
      </header>

      {/* ── Hero ── */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-20 pb-24 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs text-violet-300 mb-8 backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          Безкоштовно · Без реклами
        </div>

        <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold leading-tight tracking-tight mb-6">
          Знай{' '}
          <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-violet-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-[shimmer_3s_linear_infinite]">
            які ігри
          </span>
          {' '}у тебе є
        </h1>

        <p className="text-zinc-400 text-lg sm:text-xl leading-relaxed max-w-2xl mb-10">
          {session
            ? `З поверненням, ${name?.split(' ')[0] || 'гравець'}! Твоя бібліотека чекає на тебе.`
            : 'MyPlayFolio — особистий каталог ігор. Відстежуй свою колекцію на всіх платформах в одному місці.'}
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          {!session ? (
            <>
              <Link
                href="/register"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 transition-all px-8 py-3.5 text-white font-semibold text-base shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40 hover:-translate-y-0.5"
              >
                Почати безкоштовно →
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800/50 transition px-8 py-3.5 text-zinc-300 font-medium text-base"
              >
                Увійти в акаунт
              </Link>
            </>
          ) : (
            <Link
              href="/library"
              className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 transition-all px-8 py-3.5 text-white font-semibold text-base shadow-xl shadow-violet-500/25"
            >
              Моя бібліотека →
            </Link>
          )}
        </div>

        {/* Platforms marquee */}
        {platforms.length > 0 && (
          <div className="mt-16 w-full overflow-hidden">
            <p className="text-xs text-zinc-600 uppercase tracking-widest mb-4">Підтримувані платформи</p>
            <div className="flex gap-3 animate-[marquee_20s_linear_infinite]">
              {[...platforms, ...platforms].map((p, i) => (
                <span
                  key={i}
                  className="shrink-0 flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 px-5 py-2.5 text-base font-medium text-zinc-300 whitespace-nowrap"
                >
                  <PlatformIcon icon={p.icon} />
                  {p.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ── Mock UI preview ── */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pb-24">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm overflow-hidden shadow-2xl shadow-black/40">
          {/* Window chrome */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800 bg-zinc-900">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
            <span className="ml-3 text-xs text-zinc-600">myplayfolio.pp.ua / library</span>
          </div>
          {/* Mock library content */}
          <div className="p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center px-3">
                <span className="text-zinc-600 text-sm">🔍 Пошук ігор...</span>
              </div>
              <div className="h-9 w-24 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                <span className="text-zinc-600 text-xs">Платформа ▾</span>
              </div>
            </div>
            {[
              { title: 'Elden Ring', platforms: ['Steam', 'PS5'], cover: '⚔️' },
              { title: 'Cyberpunk 2077', platforms: ['GOG', 'Steam'], cover: '🌆' },
              { title: 'Hades II', platforms: ['Epic Games', 'Steam'], cover: '🔱' },
            ].map((game) => (
              <div key={game.title} className="flex items-center gap-4 rounded-xl bg-zinc-800/50 border border-zinc-700/50 px-4 py-3">
                <div className="w-10 h-10 rounded-lg bg-zinc-700 flex items-center justify-center text-xl shrink-0">
                  {game.cover}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium">{game.title}</p>
                  <div className="flex gap-1.5 mt-1 flex-wrap">
                    {game.platforms.map((p) => (
                      <span key={p} className="text-xs rounded-md bg-violet-500/15 text-violet-300 border border-violet-500/20 px-2 py-0.5">{p}</span>
                    ))}
                  </div>
                </div>
                <div className="text-zinc-600 text-xs shrink-0">✓ Є в колекції</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-24">
        <h2 className="text-center text-3xl sm:text-4xl font-bold mb-3">Все що тобі потрібно</h2>
        <p className="text-center text-zinc-500 mb-12">Простий інструмент без зайвого — лише те, що справді важливо</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} {...f} index={i} />
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      {!session && (
        <section className="relative z-10 max-w-2xl mx-auto px-6 pb-24 text-center">
          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-blue-500/5 p-10 backdrop-blur-sm">
            <h2 className="text-3xl font-bold mb-3">Готовий навести порядок?</h2>
            <p className="text-zinc-400 mb-8">Реєстрація займе хвилину. Безкоштовно і назавжди.</p>
            <Link
              href="/register"
              className="inline-block rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 transition-all px-10 py-3.5 text-white font-semibold text-base shadow-xl shadow-violet-500/25 hover:-translate-y-0.5"
            >
              Створити акаунт →
            </Link>
          </div>
        </section>
      )}

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-zinc-800/50 py-8 flex flex-col items-center justify-center gap-2 text-center text-zinc-600 text-sm">
        <div>
          <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent font-semibold">MyPlayFolio</span>
          {' '}· Твоя ігрова колекція під контролем
        </div>
        <div className="text-xs text-zinc-500">
          Дані про ігри надані{' '}
          <a href="https://rawg.io" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300 transition font-medium">
            RAWG
          </a>
        </div>
      </footer>
    </div>
  )
}
