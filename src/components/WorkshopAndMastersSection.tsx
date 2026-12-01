import React from 'react'
import { CalendarClock, Camera, FileCheck2, Gauge, Lock, Star } from 'lucide-react'
import { useAutoStudio } from '../context/AutoStudioContext'

export const WorkshopAndMastersSection: React.FC = () => {
  const { currentStudio, openBooking } = useAutoStudio()

  const standards = [
    {
      icon: Gauge,
      title: 'Приёмка с толщиномером',
      text: 'Перед работой замеряем лакокрасочное покрытие по всем элементам и фиксируем сколы в акте приёмки.',
    },
    {
      icon: Camera,
      title: 'Фотоотчёт каждого этапа',
      text: 'Отправляем снимки разборки, скрытых повреждений, подготовки и готовой работы в Telegram или MAX.',
    },
    {
      icon: Lock,
      title: 'Охраняемый чистый бокс',
      text: 'Закрытая территория под видеонаблюдением 24/7, стабильный температурный режим и правильный свет.',
    },
    {
      icon: FileCheck2,
      title: 'Заказ-наряд и гарантия',
      text: `Выдаём официальный документ с перечнем материалов и гарантией (${currentStudio.warrantyYears}).`,
    },
  ]

  return (
    <section
      id="masters"
      className="border-b py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--bg-primary)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="page-wrap">
        {/* Workshop Architectural Block */}
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div
              className="photo-zoom h-full min-h-[300px] overflow-hidden border"
              style={{ borderColor: 'var(--border-strong)', borderRadius: '4px' }}
            >
              <img
                src={currentStudio.workshopImage}
                alt={`Рабочая зона и боксы ${currentStudio.name}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <h2
                className="text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl"
                style={{ color: 'var(--ink-primary)' }}
              >
                Оснащение постов и стандарты приёмки
              </h2>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                Работаем без поточности «гаражного потока»: каждый автомобиль закрепляется за профильным мастером и отдельным постом.
              </p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {standards.map((st) => {
                const Icon = st.icon
                return (
                  <div
                    key={st.title}
                    className="border p-4"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: '4px',
                    }}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.65} style={{ color: 'var(--accent-primary)' }} />
                    <h3 className="mt-2.5 text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
                      {st.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                      {st.text}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Masters / Bay Chiefs Grid */}
        <div className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              className="text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl"
              style={{ color: 'var(--ink-primary)' }}
            >
              Мастера и закреплённые боксы
            </h2>
            <span className="font-mono-tech text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Прямая запись к нужному специалисту
            </span>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {currentStudio.masters.map((master) => (
              <article
                key={master.id}
                className="flex flex-col justify-between border"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: '4px',
                }}
              >
                <div>
                  <div className="photo-zoom aspect-[4/3] w-full overflow-hidden border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <img
                      src={master.avatar}
                      alt={`${master.name} — ${master.role}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tech font-semibold" style={{ color: 'var(--accent-primary)' }}>
                        {master.bayLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tech font-bold" style={{ color: 'var(--ink-primary)' }}>
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {master.rating.toFixed(1)}
                      </span>
                    </div>

                    <h3 className="mt-2 text-lg font-extrabold" style={{ color: 'var(--ink-primary)' }}>
                      {master.name}
                    </h3>
                    <div className="text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                      {master.role} · стаж {master.experienceYears} лет
                    </div>

                    <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                      {master.bio}
                    </p>
                  </div>
                </div>

                <div className="border-t p-4 flex items-center justify-between gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-1.5 font-mono-tech text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.65} />
                    <span>{master.todaySlots.slice(0, 2).join(', ') || 'По графику'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBooking({ masterName: master.name })}
                    className="btn-machined border px-3 py-1.5 text-xs font-bold"
                    style={{
                      borderColor: 'var(--border-strong)',
                      color: 'var(--ink-primary)',
                      borderRadius: '3px',
                    }}
                  >
                    Выбрать пост
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
