import React, { useState } from 'react'
import { Menu, Phone, X } from 'lucide-react'
import { useAutoStudio } from '../context/AutoStudioContext'

export const Header: React.FC = () => {
  const { currentStudio, openBooking } = useAutoStudio()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navLinks = [
    { href: '#calculator', label: 'Калькулятор' },
    { href: '#photo-estimate', label: 'Оценка по фото' },
    { href: '#before-after', label: 'До и после' },
    { href: '#portfolio', label: 'Работы' },
    { href: '#masters', label: 'Мастера' },
    { href: '#contacts', label: 'Контакты' },
  ]

  const cleanPhoneHref = `tel:${currentStudio.phone.replace(/[^\d+]/g, '')}`

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-primary) 92%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="page-wrap flex h-16 items-center justify-between gap-4">
        <a href="#" className="flex items-center gap-3 min-w-0">
          {/* Geometric mountain peak mark for Вершина */}
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center border"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--accent-primary)',
              borderRadius: 'var(--r-sm)',
            }}
          >
            <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d="M3.5 21.5L11.5 7.5L16.5 15.5L19.5 11.5L24.5 21.5H3.5Z"
                stroke="var(--accent-primary)"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="min-w-0">
            <span
              className="block truncate text-sm font-extrabold tracking-tight sm:text-base"
              style={{ color: 'var(--ink-primary)' }}
            >
              {currentStudio.name}
            </span>
            <span
              className="block truncate text-[11px]"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {currentStudio.subnicheLabel} · {currentStudio.address}
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Основная навигация">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium transition-colors hover:opacity-75 whitespace-nowrap"
              style={{ color: 'var(--ink-primary)' }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={cleanPhoneHref}
            className="hidden items-center gap-1.5 font-mono-tech text-xs font-semibold whitespace-nowrap md:inline-flex"
            style={{ color: 'var(--ink-primary)' }}
          >
            <Phone className="h-3.5 w-3.5" strokeWidth={1.65} />
            <span>{currentStudio.phone}</span>
          </a>

          <button
            type="button"
            onClick={() => openBooking()}
            className="btn-machined hidden px-4 py-2 text-xs font-bold sm:inline-flex sm:text-sm whitespace-nowrap"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-ink)',
              borderRadius: '3px',
            }}
          >
            Записаться в бокс
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center border lg:hidden"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-primary)',
              borderRadius: '3px',
            }}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" strokeWidth={1.65} /> : <Menu className="h-5 w-5" strokeWidth={1.65} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          className="border-t px-4 py-4 lg:hidden"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 text-sm font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <a
                href={cleanPhoneHref}
                className="font-mono-tech text-sm font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                {currentStudio.phone}
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  openBooking()
                }}
                className="btn-machined w-full py-2.5 text-sm font-bold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: '#FFFFFF',
                  borderRadius: '3px',
                }}
              >
                Записаться в бокс
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
