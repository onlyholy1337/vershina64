import React from 'react'
import {
  ArrowLeft,
  CalendarDays,
  Camera,
  Gift,
  Inbox,
  Scissors,
  Settings,
  Wrench,
} from 'lucide-react'
import { useAutoStudio, type OwnerTabId } from '../context/AutoStudioContext'
import { BayScheduleTab } from './admin/BayScheduleTab'
import { ContentTab } from './admin/ContentTab'
import { OrdersCrmTab } from './admin/OrdersCrmTab'
import { PhotoEstimatesTab } from './admin/PhotoEstimatesTab'
import { PricingTab } from './admin/PricingTab'
import { PromoTab } from './admin/PromoTab'
import { SettingsTab } from './admin/SettingsTab'

export const OwnerAdminPage: React.FC = () => {
  const {
    studios,
    currentStudio,
    selectStudio,
    ownerTab,
    openOwnerAdmin,
    closeOwnerAdmin,
    newBookingsCount,
    newEstimatesCount,
  } = useAutoStudio()

  const tabs: Array<{
    id: OwnerTabId
    label: string
    icon: React.ComponentType<{ className?: string }>
    badge?: number
  }> = [
    { id: 'schedule', label: 'Сетка боксов', icon: CalendarDays },
    { id: 'estimates', label: 'Оценка по фото', icon: Camera, badge: newEstimatesCount },
    { id: 'crm', label: 'Заказ-наряды', icon: Inbox, badge: newBookingsCount },
    { id: 'promo', label: 'Акция и скидки', icon: Gift },
    { id: 'pricing', label: 'Прайс и классы', icon: Wrench },
    { id: 'content', label: 'Боксы и кейсы', icon: Scissors },
    { id: 'settings', label: 'Настройки и TG', icon: Settings },
  ]

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--ink-primary)' }}>
      {/* Top Operate Header */}
      <header
        className="sticky top-0 z-30 border-b"
        style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="page-wrap flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-testid="admin-back-to-site"
              onClick={closeOwnerAdmin}
              className="btn-machined inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
                borderRadius: 'var(--r-btn)',
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>На сайт</span>
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-sm font-extrabold sm:text-base">
                Кабинет владельца · {currentStudio.name}
              </h1>
              <span
                className="px-2 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  borderRadius: '4px',
                }}
              >
                {currentStudio.city}, {currentStudio.address}
              </span>
            </div>
          </div>

          {studios.length > 1 ? (
            <select
              value={currentStudio.id}
              onChange={(e) => selectStudio(e.target.value)}
              aria-label="Выбор автоцентра"
              className="h-9 border px-3 text-xs font-bold"
              style={{
                backgroundColor: 'var(--bg-primary)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
                borderRadius: 'var(--r-btn)',
              }}
            >
              {studios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.city})
                </option>
              ))}
            </select>
          ) : (
            <div
              className="border px-3 py-1.5 font-mono-tech text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-primary)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
                borderRadius: 'var(--r-btn)',
              }}
            >
              {currentStudio.hoursText} · {currentStudio.phone}
            </div>
          )}
        </div>
      </header>

      {/* 2-Column Operate Workspace: Left Sidebar + Main Content */}
      <div className="page-wrap grid items-start gap-6 py-6 lg:grid-cols-12">
        <aside
          className="border p-2 lg:sticky lg:top-20 lg:col-span-3"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--r-card)',
          }}
        >
          <nav className="flex gap-1 overflow-x-auto no-scrollbar lg:flex-col" aria-label="Разделы кабинета">
            {tabs.map((t) => {
              const Icon = t.icon
              const active = ownerTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`admin-tab-${t.id}`}
                  onClick={() => openOwnerAdmin(t.id)}
                  className="btn-machined flex shrink-0 items-center justify-between gap-2 px-3 py-2.5 text-left text-xs font-bold"
                  style={{
                    backgroundColor: active ? 'var(--bg-contrast)' : 'transparent',
                    color: active ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                    borderRadius: 'var(--r-btn)',
                  }}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{t.label}</span>
                  </span>
                  {t.badge !== undefined && t.badge > 0 && (
                    <span
                      className="px-1.5 py-0.5 font-mono-tech text-[10px] font-extrabold"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-ink)',
                        borderRadius: '4px',
                      }}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </aside>

        <main className="min-w-0 lg:col-span-9">
          {ownerTab === 'schedule' && <BayScheduleTab />}
          {ownerTab === 'estimates' && <PhotoEstimatesTab />}
          {ownerTab === 'crm' && <OrdersCrmTab />}
          {ownerTab === 'promo' && <PromoTab />}
          {ownerTab === 'pricing' && <PricingTab />}
          {ownerTab === 'content' && <ContentTab />}
          {ownerTab === 'settings' && <SettingsTab />}
        </main>
      </div>
    </div>
  )
}
