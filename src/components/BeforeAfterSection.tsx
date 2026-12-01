import React, { useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { useAutoStudio } from '../context/AutoStudioContext'

export const BeforeAfterSection: React.FC = () => {
  const { currentStudio, openBooking } = useAutoStudio()
  const cases = currentStudio.beforeAfterCases
  const [activeIdx, setActiveIdx] = useState(0)
  const [sliderPct, setSliderPct] = useState(50)
  const trackRef = useRef<HTMLDivElement | null>(null)

  const currentCase = cases[activeIdx] ?? cases[0]
  if (!currentCase) return null

  const updateSliderFromClientX = (clientX: number) => {
    const el = trackRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    setSliderPct(Math.max(4, Math.min(96, Math.round(pct))))
  }

  return (
    <section
      id="before-after"
      className="border-b py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--bg-surface)',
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
              Выполненные работы: до и после
            </h2>
            <p className="mt-2 max-w-2xl text-sm" style={{ color: 'var(--ink-secondary)' }}>
              Потяните ползунок, чтобы сравнить исходное состояние ЛКП и результат после выдачи из бокса.
            </p>
          </div>

          {cases.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {cases.map((c, idx) => {
                const active = idx === activeIdx
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx)
                      setSliderPct(50)
                    }}
                    className="btn-machined border px-3 py-2 text-xs font-bold"
                    style={{
                      backgroundColor: active ? 'var(--bg-contrast)' : 'var(--bg-elevated)',
                      borderColor: active ? 'var(--bg-contrast)' : 'var(--border-subtle)',
                      color: active ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                      borderRadius: '3px',
                    }}
                  >
                    {c.categoryLabel}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div
          className="mt-8 grid items-stretch border lg:grid-cols-12"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            borderRadius: '4px',
          }}
        >
          {/* Left: Interactive Curtain Comparison */}
          <div className="lg:col-span-7 relative select-none">
            <div
              ref={trackRef}
              className="relative aspect-[4/3] w-full overflow-hidden cursor-ew-resize"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                updateSliderFromClientX(e.clientX)
              }}
              onPointerMove={(e) => {
                if (e.buttons === 1) updateSliderFromClientX(e.clientX)
              }}
            >
              {/* After image (full background) */}
              <img
                src={currentCase.afterImage}
                alt={`${currentCase.carModel} — после работ`}
                className="absolute inset-0 h-full w-full object-cover"
              />

              {/* Before image (clipped left side) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
              >
                <img
                  src={currentCase.beforeImage}
                  alt={`${currentCase.carModel} — до работ`}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Divider Bar & Handle */}
              <div
                className="pointer-events-none absolute inset-y-0 w-0.5"
                style={{ left: `${sliderPct}%`, backgroundColor: '#FFFFFF' }}
              >
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Сравнение до и после"
                  aria-valuemin={4}
                  aria-valuemax={96}
                  aria-valuenow={sliderPct}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft') setSliderPct((v) => Math.max(4, v - 5))
                    if (e.key === 'ArrowRight') setSliderPct((v) => Math.min(96, v + 5))
                  }}
                  className="pointer-events-auto absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center border shadow-md"
                  style={{
                    backgroundColor: 'var(--bg-contrast)',
                    borderColor: '#FFFFFF',
                    color: 'var(--ink-on-contrast)',
                    borderRadius: '3px',
                  }}
                >
                  <MoveHorizontal className="h-4 w-4" strokeWidth={1.75} />
                </div>
              </div>

              {/* Clean corner tags */}
              <span
                className="pointer-events-none absolute left-3 top-3 px-2.5 py-1 text-[11px] font-bold"
                style={{ backgroundColor: 'rgba(17,18,20,0.82)', color: '#FFFFFF', borderRadius: '2px' }}
              >
                ДО
              </span>
              <span
                className="pointer-events-none absolute right-3 top-3 px-2.5 py-1 text-[11px] font-bold"
                style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF', borderRadius: '2px' }}
              >
                ПОСЛЕ
              </span>
            </div>
          </div>

          {/* Right: Structured Case Spec Table */}
          <div
            className="flex flex-col justify-between border-t p-5 sm:p-6 lg:col-span-5 lg:border-l lg:border-t-0"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <h3 className="text-lg font-extrabold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                {currentCase.title}
              </h3>
              <div className="mt-1 font-mono-tech text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {currentCase.carModel}
              </div>

              <dl className="mt-5 divide-y border-y text-xs sm:text-sm" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="grid grid-cols-3 gap-2 py-2.5">
                  <dt style={{ color: 'var(--ink-secondary)' }}>Исходное ЛКП</dt>
                  <dd className="col-span-2 font-medium" style={{ color: 'var(--ink-primary)' }}>
                    {currentCase.problemText}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-2.5">
                  <dt style={{ color: 'var(--ink-secondary)' }}>Выполнено</dt>
                  <dd className="col-span-2 font-medium" style={{ color: 'var(--ink-primary)' }}>
                    {currentCase.solutionText}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-2.5">
                  <dt style={{ color: 'var(--ink-secondary)' }}>Материалы</dt>
                  <dd className="col-span-2" style={{ color: 'var(--ink-primary)' }}>
                    {currentCase.materialsText}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-2.5">
                  <dt style={{ color: 'var(--ink-secondary)' }}>Срок и пост</dt>
                  <dd className="col-span-2 font-mono-tech font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {currentCase.durationText} · {currentCase.bayName}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-2.5">
                  <dt style={{ color: 'var(--ink-secondary)' }}>Итог по смете</dt>
                  <dd className="col-span-2 font-mono-tech font-bold" style={{ color: 'var(--ink-primary)' }}>
                    {currentCase.totalPriceText}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => openBooking()}
                className="btn-machined px-4 py-2.5 text-xs font-bold sm:text-sm"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-ink)',
                  borderRadius: '3px',
                }}
              >
                Записаться с таким же авто
              </button>
              <a
                href="#photo-estimate"
                className="btn-machined border px-4 py-2.5 text-xs font-bold sm:text-sm"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                  borderRadius: '3px',
                }}
              >
                Оценить своё повреждение
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
