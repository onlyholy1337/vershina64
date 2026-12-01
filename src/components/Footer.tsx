import React from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useAutoStudio } from '../context/AutoStudioContext'

export const Footer: React.FC = () => {
  const { currentStudio, openOwnerAdmin } = useAutoStudio()
  const cleanPhoneHref = `tel:${currentStudio.phone.replace(/[^\d+]/g, '')}`

  return (
    <footer
      className="border-t py-10 text-sm"
      style={{
        backgroundColor: 'var(--bg-contrast)',
        borderColor: 'var(--border-strong)',
        color: 'var(--ink-on-contrast)',
      }}
    >
      <div className="page-wrap grid gap-8 md:grid-cols-12">
        <div className="md:col-span-5 space-y-2.5">
          <div className="text-base font-extrabold tracking-tight">{currentStudio.name}</div>
          <div className="text-xs opacity-80 leading-relaxed max-w-sm">
            {currentStudio.subnicheLabel}. {currentStudio.city}, {currentStudio.address}. Работаем с толщиномером, фотоотчётом каждого этапа и гарантией по заказ-наряду.
          </div>
          <div className="pt-1 font-mono-tech text-xs opacity-75">
            {currentStudio.hoursText} · {currentStudio.phone}
          </div>
        </div>

        <div className="md:col-span-4 space-y-2">
          <div className="text-xs font-bold opacity-70">Разделы</div>
          <div className="grid grid-cols-2 gap-y-2 text-xs">
            <a href="#calculator" className="hover:underline">
              Калькулятор работ
            </a>
            <a href="#photo-estimate" className="hover:underline">
              Оценка по фото
            </a>
            <a href="#before-after" className="hover:underline">
              До и после
            </a>
            <a href="#masters" className="hover:underline">
              Мастера и боксы
            </a>
            <a href="#contacts" className="hover:underline">
              Контакты и схема
            </a>
            <a href={cleanPhoneHref} className="hover:underline">
              Позвонить мастеру
            </a>
          </div>
        </div>

        <div className="md:col-span-3 flex flex-col items-start justify-between gap-4 md:items-end">
          <button
            type="button"
            onClick={() => openOwnerAdmin('schedule')}
            className="btn-machined inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-bold"
            style={{
              borderColor: 'color-mix(in srgb, var(--ink-on-contrast) 30%, transparent)',
              color: 'var(--ink-on-contrast)',
              borderRadius: '3px',
            }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.65} />
            <span>Кабинет владельца (CMS)</span>
          </button>

          <div className="text-[11px] opacity-65 md:text-right">
            © {new Date().getFullYear()} {currentStudio.name}. Все расчёты на сайте носят ориентировочный характер до осмотра.
          </div>
        </div>
      </div>
    </footer>
  )
}
