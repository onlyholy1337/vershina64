import React, { useMemo, useState } from 'react'
import { Camera, Gift, MapPin, ShieldCheck, Star, Wrench } from 'lucide-react'
import { useAutoStudio } from '../context/AutoStudioContext'
import { findSlotConflict, getDateOptions } from '../utils/schedule'

const CANDIDATE_SLOTS = ['10:00', '12:00', '14:00', '16:00', '18:00']

export const HeroSection: React.FC = () => {
  const { currentStudio, bookings, openBooking } = useAutoStudio()
  const gallery = currentStudio.heroGallery.length > 0
    ? currentStudio.heroGallery
    : [{ label: 'Бокс', image: currentStudio.heroImage }]

  const [activeSlideIdx, setActiveSlideIdx] = useState(0)
  const currentSlide = gallery[activeSlideIdx] ?? gallery[0]
  const todayIso = useMemo(() => getDateOptions(1)[0].iso, [])

  const firstMaster = currentStudio.masters[0]
  const freeTodaySlots = useMemo(() => {
    if (!firstMaster) return CANDIDATE_SLOTS.slice(0, 4)
    return CANDIDATE_SLOTS.filter(
      (slot) => !findSlotConflict(bookings, currentStudio.id, firstMaster.name, todayIso, slot, 60)
    ).slice(0, 4)
  }, [bookings, currentStudio.id, firstMaster, todayIso])

  const promoBadgeVal =
    currentStudio.promoType === 'fixed_rub'
      ? `−${new Intl.NumberFormat('ru-RU').format(currentStudio.promoValue)} ₽`
      : currentStudio.promoType === 'percent'
        ? `−${currentStudio.promoValue}%`
        : 'Подарок'

  return (
    <section
      className="border-b py-8 sm:py-10 lg:py-12"
      style={{
        backgroundColor: 'var(--bg-primary)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="page-wrap hero-enter grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Factual Badges + H1 + Offer Card + Actions + Spec Strip */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className="inline-flex items-center gap-1.5 border px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-primary)',
                  borderRadius: 'var(--r-sm)',
                }}
              >
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="font-mono-tech font-bold">{currentStudio.rating.toFixed(1)}</span>
                <span style={{ color: 'var(--ink-secondary)' }}>
                  ({currentStudio.reviewsCount} отзывов · Премия 2ГИС 2026)
                </span>
              </span>
              <span
                className="inline-flex items-center gap-1.5 border px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-secondary)',
                  borderRadius: 'var(--r-sm)',
                }}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.65} style={{ color: 'var(--accent-primary)' }} />
                <span>
                  {currentStudio.city}, {currentStudio.district}
                </span>
              </span>
            </div>

            <h1
              className="mt-4 text-3xl font-extrabold leading-[1.09] tracking-[-0.025em] sm:text-4xl lg:text-[2.65rem]"
              style={{ color: 'var(--ink-primary)' }}
            >
              {currentStudio.heroTitle}
            </h1>

            <p
              className="mt-3.5 max-w-xl text-base leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {currentStudio.heroSubtitle}
            </p>

            {/* Rich Interactive Offer Card */}
            {currentStudio.promoEnabled && (
              <div
                data-testid="hero-promo-strip"
                className="mt-5 flex flex-col justify-between gap-4 border p-4 sm:flex-row sm:items-center"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--r-card)',
                }}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-primary)',
                      borderRadius: 'var(--r-btn)',
                    }}
                  >
                    <Gift className="h-5 w-5" strokeWidth={1.65} />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
                        {currentStudio.promoBadge}
                      </span>
                      <span
                        className="px-2 py-0.5 font-mono-tech text-[11px] font-extrabold"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--accent-ink)',
                          borderRadius: '4px',
                        }}
                      >
                        {promoBadgeVal}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-snug" style={{ color: 'var(--ink-secondary)' }}>
                      {currentStudio.promoTitle}
                    </p>
                    <div className="mt-1.5 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      Промокод для приёмщика:{' '}
                      <span
                        className="px-1.5 py-0.5 font-mono-tech font-bold"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--ink-primary)',
                          borderRadius: '4px',
                        }}
                      >
                        {currentStudio.promoCode}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openBooking({ applyPromo: true })}
                  className="btn-machined shrink-0 px-4 py-2.5 text-xs font-bold whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-ink)',
                    borderRadius: 'var(--r-btn)',
                  }}
                >
                  Зафиксировать скидку
                </button>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#calculator"
                className="btn-machined inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold"
                style={{
                  backgroundColor: 'var(--bg-contrast)',
                  color: 'var(--ink-on-contrast)',
                  borderRadius: 'var(--r-btn)',
                }}
              >
                <Wrench className="h-4 w-4" strokeWidth={1.65} />
                <span>Рассчитать стоимость</span>
              </a>

              <a
                href="#photo-estimate"
                className="btn-machined inline-flex items-center justify-center gap-2 border px-5 py-3 text-sm font-bold"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-primary)',
                  borderRadius: 'var(--r-btn)',
                }}
              >
                <Camera className="h-4 w-4" strokeWidth={1.65} />
                <span>Оценить по фото</span>
              </a>
            </div>
          </div>

          {/* 3-Column Guarantee / Spec Strip */}
          <div
            className="mt-7 grid grid-cols-3 gap-4 border-t pt-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <div className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                {currentStudio.heroFact1Label}
              </div>
              <div className="mt-0.5 font-mono-tech text-xs font-bold sm:text-sm" style={{ color: 'var(--ink-primary)' }}>
                {currentStudio.heroFact1Value}
              </div>
            </div>
            <div>
              <div className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                {currentStudio.heroFact2Label}
              </div>
              <div className="mt-0.5 font-mono-tech text-xs font-bold sm:text-sm" style={{ color: 'var(--ink-primary)' }}>
                {currentStudio.heroFact2Value}
              </div>
            </div>
            <div>
              <div className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                {currentStudio.heroFact3Label}
              </div>
              <div className="mt-0.5 font-mono-tech text-xs font-bold sm:text-sm" style={{ color: 'var(--ink-primary)' }}>
                {currentStudio.heroFact3Value}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Landscape Studio Showcase + 3-Photo Switcher + Live Clickable Bay Slots */}
        <div className="lg:col-span-6 space-y-3">
          <div
            className="photo-zoom relative aspect-[16/10] w-full overflow-hidden border"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--r-card)',
            }}
          >
            <img
              src={currentSlide.image}
              alt={`${currentStudio.name} — ${currentSlide.label}`}
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* 3 Thumbnail Switchers */}
          {gallery.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {gallery.map((slide, idx) => {
                  const active = idx === activeSlideIdx
                  return (
                    <button
                      key={slide.label}
                      type="button"
                      data-testid={`hero-gallery-tab-${idx}`}
                      onClick={() => setActiveSlideIdx(idx)}
                      className="btn-machined flex items-center gap-2 border p-1 pr-3 text-xs font-semibold"
                      style={{
                        backgroundColor: active ? 'var(--bg-contrast)' : 'var(--bg-elevated)',
                        borderColor: active ? 'var(--bg-contrast)' : 'var(--border-subtle)',
                        color: active ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                        borderRadius: 'var(--r-btn)',
                      }}
                    >
                      <img
                        src={slide.image}
                        alt={slide.label}
                        className="h-7 w-10 object-cover"
                        style={{ borderRadius: '4px' }}
                      />
                      <span>{slide.label}</span>
                    </button>
                  )
                })}
              </div>
              <span className="font-mono-tech text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                {currentStudio.address}
              </span>
            </div>
          )}

          {/* Live Free Bay Windows Today */}
          <div
            className="flex flex-col gap-3 border p-3.5 sm:flex-row sm:items-center sm:justify-between"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--r-card)',
            }}
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--ink-primary)' }}>
                  Свободные окна сегодня ({currentStudio.city}) · {firstMaster?.bayLabel ?? 'Бокс №1'}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                  Занятые часы в сетке админки автоматически скрываются здесь
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 shrink-0">
              {freeTodaySlots.length > 0 ? (
                freeTodaySlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() =>
                      openBooking({
                        dateIso: todayIso,
                        timeSlot: slot,
                        masterName: firstMaster?.name,
                      })
                    }
                    className="btn-machined border px-2.5 py-1.5 font-mono-tech text-xs font-bold hover:opacity-85"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-primary)',
                      borderRadius: 'var(--r-sm)',
                    }}
                  >
                    {slot}
                  </button>
                ))
              ) : (
                <button
                  type="button"
                  onClick={() => openBooking()}
                  className="btn-machined inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold"
                  style={{
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink-primary)',
                    borderRadius: 'var(--r-sm)',
                  }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Выбрать время на завтра</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
