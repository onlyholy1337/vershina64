import React, { useMemo, useState } from 'react'
import { useAutoStudio } from '../context/AutoStudioContext'

export const PortfolioGallerySection: React.FC = () => {
  const { currentStudio, openBooking } = useAutoStudio()
  const [filterCat, setFilterCat] = useState<string>('all')

  const categories = useMemo(() => {
    const map = new Map<string, string>()
    currentStudio.portfolio.forEach((p) => {
      if (!map.has(p.categoryId)) map.set(p.categoryId, p.categoryLabel)
    })
    return Array.from(map.entries())
  }, [currentStudio.portfolio])

  const filtered = useMemo(() => {
    if (filterCat === 'all') return currentStudio.portfolio
    return currentStudio.portfolio.filter((p) => p.categoryId === filterCat)
  }, [currentStudio.portfolio, filterCat])

  if (currentStudio.portfolio.length === 0) return null

  return (
    <section
      id="portfolio"
      className="border-b py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--bg-primary)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="page-wrap">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              className="text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl"
              style={{ color: 'var(--ink-primary)' }}
            >
              Выполненные автомобили из наших боксов
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm" style={{ color: 'var(--ink-secondary)' }}>
              Живые проекты с указанием использованных материалов, срока работы и итоговой стоимости.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCat('all')}
              className="btn-machined border px-3 py-1.5 text-xs font-bold"
              style={{
                backgroundColor: filterCat === 'all' ? 'var(--bg-contrast)' : 'var(--bg-elevated)',
                borderColor: filterCat === 'all' ? 'var(--bg-contrast)' : 'var(--border-subtle)',
                color: filterCat === 'all' ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                borderRadius: 'var(--r-sm)',
              }}
            >
              Все ({currentStudio.portfolio.length})
            </button>
            {categories.map(([catId, label]) => (
              <button
                key={catId}
                type="button"
                onClick={() => setFilterCat(catId)}
                className="btn-machined border px-3 py-1.5 text-xs font-bold"
                style={{
                  backgroundColor: filterCat === catId ? 'var(--bg-contrast)' : 'var(--bg-elevated)',
                  borderColor: filterCat === catId ? 'var(--bg-contrast)' : 'var(--border-subtle)',
                  color: filterCat === catId ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                  borderRadius: 'var(--r-sm)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between overflow-hidden border"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                borderRadius: 'var(--r-card)',
              }}
            >
              <div>
                <div className="photo-zoom aspect-[16/10] w-full overflow-hidden border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <img
                    src={item.image}
                    alt={`${item.carModel} — ${item.title}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-tech font-bold" style={{ color: 'var(--accent-primary)' }}>
                      {item.carModel}
                    </span>
                    <span style={{ color: 'var(--ink-secondary)' }}>{item.durationText}</span>
                  </div>
                  <h3 className="mt-1.5 text-base font-extrabold leading-snug" style={{ color: 'var(--ink-primary)' }}>
                    {item.title}
                  </h3>
                  <div className="mt-2 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    Материалы: {item.materials}
                  </div>
                </div>
              </div>

              <div
                className="flex items-center justify-between border-t px-5 py-3.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="font-mono-tech text-sm font-extrabold" style={{ color: 'var(--ink-primary)' }}>
                  {item.priceText}
                </span>
                <button
                  type="button"
                  onClick={() => openBooking({ serviceIds: [item.serviceId] })}
                  className="btn-machined border px-3 py-1.5 text-xs font-bold"
                  style={{
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink-primary)',
                    borderRadius: 'var(--r-sm)',
                  }}
                >
                  Хочу так же
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
