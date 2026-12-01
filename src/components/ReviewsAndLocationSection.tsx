import React from 'react'
import { Clock, ExternalLink, MapPin, MessageCircle, Phone, Star } from 'lucide-react'
import { useAutoStudio } from '../context/AutoStudioContext'

export const ReviewsAndLocationSection: React.FC = () => {
  const { currentStudio, openBooking } = useAutoStudio()
  const cleanPhoneHref = `tel:${currentStudio.phone.replace(/[^\d+]/g, '')}`

  return (
    <section
      id="contacts"
      className="py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <div className="page-wrap space-y-12">
        {/* Reviews */}
        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                className="text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl"
                style={{ color: 'var(--ink-primary)' }}
              >
                Отзывы автовладельцев
              </h2>
              <p className="mt-1.5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
                Проверенные оценки на картах по результатам выдачи автомобилей.
              </p>
            </div>
            <div
              className="inline-flex items-center gap-3 border px-4 py-2.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                borderRadius: '4px',
              }}
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-mono-tech text-sm font-extrabold" style={{ color: 'var(--ink-primary)' }}>
                {currentStudio.rating.toFixed(1)}
              </span>
              <span className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {currentStudio.reviewsCount} отзывов в 2ГИС · Премия «Лучший детейлинг 2026»
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {currentStudio.reviews.map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between border p-5"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: '4px',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold" style={{ color: 'var(--ink-primary)' }}>
                      {rev.author}
                    </span>
                    <span className="font-mono-tech text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                      {rev.source} · {rev.dateText}
                    </span>
                  </div>
                  <div className="mt-1 font-mono-tech text-[11px] font-semibold" style={{ color: 'var(--accent-primary)' }}>
                    {rev.carModel} — {rev.serviceUsed}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    «{rev.text}»
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Address & Direct Channels */}
        <div
          className="grid gap-6 border p-6 sm:p-8 lg:grid-cols-12"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            borderRadius: '4px',
          }}
        >
          <div className="lg:col-span-7 space-y-4">
            <h2
              className="text-2xl font-extrabold tracking-[-0.025em]"
              style={{ color: 'var(--ink-primary)' }}
            >
              Заезд в боксы и контакты
            </h2>
            <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
              Работаем по предварительной записи, чтобы каждый пост был полностью готов к вашему приезду.
            </p>

            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 text-sm">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.65} style={{ color: 'var(--accent-primary)' }} />
                <div>
                  <div className="font-bold" style={{ color: 'var(--ink-primary)' }}>
                    {currentStudio.city}, {currentStudio.address}
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    {currentStudio.district} · {currentStudio.landmark}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-sm">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.65} style={{ color: 'var(--accent-primary)' }} />
                <div>
                  <div className="font-mono-tech font-bold" style={{ color: 'var(--ink-primary)' }}>
                    {currentStudio.hoursText}
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    По предварительной записи
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <a
                href={currentStudio.gisUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-machined inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-bold"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-primary)', borderRadius: '3px' }}
              >
                <span>Маршрут в 2ГИС</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.65} />
              </a>
              <a
                href={currentStudio.yandexMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-machined inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-bold"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-primary)', borderRadius: '3px' }}
              >
                <span>Яндекс Карты</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.65} />
              </a>
            </div>
          </div>

          <div
            className="flex flex-col justify-between border-t pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <div className="text-xs font-bold" style={{ color: 'var(--ink-secondary)' }}>
                Телефоны студии и предварительной записи
              </div>
              <a
                href={cleanPhoneHref}
                className="mt-1 inline-flex items-center gap-2 font-mono-tech text-xl font-extrabold"
                style={{ color: 'var(--ink-primary)' }}
              >
                <Phone className="h-4 w-4" strokeWidth={1.75} style={{ color: 'var(--accent-primary)' }} />
                <span>{currentStudio.phone}</span>
              </a>
              <div className="mt-1 font-mono-tech text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Городской: <a href="tel:+78452710200" className="underline">+7 (8452) 71-02-00</a>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {currentStudio.vkUrl && (
                  <a
                    href={currentStudio.vkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-machined inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-bold"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-primary)', borderRadius: '3px' }}
                  >
                    <span>ВКонтакте</span>
                  </a>
                )}
                {currentStudio.maxUrl && (
                  <a
                    href={currentStudio.maxUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-machined inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-bold"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-primary)', borderRadius: '3px' }}
                  >
                    <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.65} />
                    <span>MAX</span>
                  </a>
                )}
                {currentStudio.telegramUrl && (
                  <a
                    href={currentStudio.telegramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-machined inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-bold"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-primary)', borderRadius: '3px' }}
                  >
                    <span>Telegram</span>
                  </a>
                )}
                {currentStudio.whatsappUrl && (
                  <a
                    href={currentStudio.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-machined inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-bold"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-primary)', borderRadius: '3px' }}
                  >
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openBooking()}
              className="btn-machined mt-6 w-full py-3 text-sm font-bold"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-ink)',
                borderRadius: '3px',
              }}
            >
              Забронировать время заезда
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
