import React, { useMemo, useState } from 'react'
import { Check, Clock, MessageCircle, Plus, ShieldCheck, SlidersHorizontal, Trash2 } from 'lucide-react'
import { useAutoStudio } from '../context/AutoStudioContext'
import {
  SERVICE_CATEGORY_LABELS,
  type CarZoneId,
  type ServiceCategoryId,
} from '../types/auto'
import {
  calculatePromoDiscount,
  computeAdjustedServicePrice,
  formatDuration,
  formatPrice,
} from '../utils/format'
import { CarZoneBlueprint } from './CarZoneBlueprint'

const CATEGORY_ORDER: ServiceCategoryId[] = [
  'ppf',
  'polish',
  'bodywork',
  'paint',
  'maintenance',
  'interior',
]

export const AutoConfigurator: React.FC = () => {
  const {
    currentStudio,
    selectedCarClassId,
    setSelectedCarClassId,
    calculatorSelectedIds,
    setCalculatorSelectedIds,
    calculatorApplyPromo,
    setCalculatorApplyPromo,
    openBooking,
  } = useAutoStudio()

  const defaultCat: ServiceCategoryId | 'all' =
    currentStudio.presetKind === 'bodyshop'
      ? 'paint'
      : currentStudio.presetKind === 'sto'
        ? 'maintenance'
        : 'ppf'

  const [activeCategory, setActiveCategory] = useState<ServiceCategoryId | 'all'>(defaultCat)

  const currentCarClass = useMemo(
    () => currentStudio.carClasses.find((c) => c.id === selectedCarClassId) ?? currentStudio.carClasses[0],
    [currentStudio.carClasses, selectedCarClassId]
  )

  const selectedServices = useMemo(
    () => currentStudio.services.filter((s) => calculatorSelectedIds.includes(s.id)),
    [currentStudio.services, calculatorSelectedIds]
  )

  const activeZones = useMemo(() => {
    const zSet = new Set<CarZoneId>()
    selectedServices.forEach((s) => s.zones.forEach((z) => zSet.add(z)))
    return zSet
  }, [selectedServices])

  const filteredServices = useMemo(() => {
    if (activeCategory === 'all') return currentStudio.services
    return currentStudio.services.filter((s) => s.categoryId === activeCategory)
  }, [currentStudio.services, activeCategory])

  const subtotal = useMemo(
    () =>
      selectedServices.reduce(
        (sum, s) => sum + computeAdjustedServicePrice(s, currentCarClass),
        0
      ),
    [selectedServices, currentCarClass]
  )

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.durationMin, 0),
    [selectedServices]
  )

  const discount = useMemo(
    () =>
      calculatePromoDiscount(
        subtotal,
        calculatorApplyPromo && currentStudio.promoEnabled,
        currentStudio.promoType,
        currentStudio.promoValue
      ),
    [subtotal, calculatorApplyPromo, currentStudio]
  )

  const finalPrice = Math.max(0, subtotal - discount)

  const toggleService = (id: string) => {
    setCalculatorSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleToggleZone = (zone: CarZoneId) => {
    const preferredCats: ServiceCategoryId[] =
      currentStudio.presetKind === 'bodyshop'
        ? ['paint', 'bodywork', 'polish']
        : currentStudio.presetKind === 'sto'
          ? ['maintenance', 'interior', 'polish']
          : ['ppf', 'polish', 'interior']

    const candidates = currentStudio.services.filter((s) => s.zones.includes(zone))
    if (candidates.length === 0) return

    const sorted = [...candidates].sort((a, b) => {
      const aPref = preferredCats.indexOf(a.categoryId)
      const bPref = preferredCats.indexOf(b.categoryId)
      const aScore = (aPref === -1 ? 99 : aPref) * 10 + a.zones.length
      const bScore = (bPref === -1 ? 99 : bPref) * 10 + b.zones.length
      return aScore - bScore
    })

    const target = sorted[0]
    setActiveCategory(target.categoryId)
    setCalculatorSelectedIds((prev) => {
      const zoneSelected = currentStudio.services.filter(
        (s) => prev.includes(s.id) && s.zones.includes(zone)
      )
      if (zoneSelected.length > 0) {
        const dropIds = new Set(zoneSelected.map((x) => x.id))
        return prev.filter((id) => !dropIds.has(id))
      }
      return prev.includes(target.id) ? prev : [...prev, target.id]
    })
  }

  const handleApplyZonePreset = (zones: CarZoneId[]) => {
    if (zones.length === 4 && zones.includes('hood') && zones.includes('headlights')) {
      setActiveCategory('ppf')
      setCalculatorSelectedIds(['srv-ppf-front'])
      return
    }
    if (zones.length >= 7) {
      setActiveCategory('ppf')
      setCalculatorSelectedIds(['srv-ppf-full'])
    }
  }

  const whatsappEstimateHref = useMemo(() => {
    const lines = [
      `Здравствуйте! Расчёт с сайта ${currentStudio.name} (${currentCarClass.label}):`,
      ...selectedServices.map((s) => `• ${s.title} — ${formatPrice(computeAdjustedServicePrice(s, currentCarClass))}`),
      `Итого ориентир: ${formatPrice(finalPrice)} (${formatDuration(totalDuration)})`,
    ].join('\n')
    const base = currentStudio.whatsappUrl || 'https://wa.me/'
    return `${base}${base.includes('?') ? '&' : '?'}text=${encodeURIComponent(lines)}`
  }, [currentStudio, currentCarClass, selectedServices, finalPrice, totalDuration])

  return (
    <section
      id="calculator"
      className="border-b py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="page-wrap">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              className="text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl"
              style={{ color: 'var(--ink-primary)' }}
            >
              Калькулятор работ и зон кузова
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              Выберите класс автомобиля и отметьте нужные зоны на схеме или позиции в прайсе — смета пересчитается автоматически.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {currentStudio.carClasses.map((cls) => {
              const active = cls.id === currentCarClass.id
              return (
                <button
                  key={cls.id}
                  type="button"
                  data-testid={`car-class-${cls.id}`}
                  onClick={() => setSelectedCarClassId(cls.id)}
                  className="btn-machined border px-3 py-2 text-left"
                  style={{
                    backgroundColor: active ? 'var(--bg-contrast)' : 'var(--bg-elevated)',
                    borderColor: active ? 'var(--bg-contrast)' : 'var(--border-subtle)',
                    color: active ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                    borderRadius: 'var(--r-btn)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span>{cls.label.split(' / ')[0]}</span>
                    <span className="font-mono-tech text-[11px] opacity-75">
                      ×{cls.multiplier.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[10px] opacity-75">{cls.examples}</div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-8 grid items-start gap-5 lg:grid-cols-12">
          {/* Left: Precision CAD Car Blueprint */}
          <div className="lg:col-span-4">
            <CarZoneBlueprint
              activeZones={activeZones}
              onToggleZone={handleToggleZone}
              onApplyPreset={handleApplyZonePreset}
              onReset={() => setCalculatorSelectedIds([])}
            />
          </div>

          {/* Center: Photo Service Matrix */}
          <div className="space-y-3 lg:col-span-5">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="btn-machined border px-2.5 py-1.5 text-xs font-semibold"
                style={{
                  backgroundColor: activeCategory === 'all' ? 'var(--bg-contrast)' : 'var(--bg-elevated)',
                  borderColor: activeCategory === 'all' ? 'var(--bg-contrast)' : 'var(--border-subtle)',
                  color: activeCategory === 'all' ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                  borderRadius: 'var(--r-sm)',
                }}
              >
                Все ({currentStudio.services.length})
              </button>
              {CATEGORY_ORDER.map((catId) => {
                const count = currentStudio.services.filter((s) => s.categoryId === catId).length
                if (count === 0) return null
                const active = activeCategory === catId
                return (
                  <button
                    key={catId}
                    type="button"
                    onClick={() => setActiveCategory(catId)}
                    className="btn-machined border px-2.5 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: active ? 'var(--bg-contrast)' : 'var(--bg-elevated)',
                      borderColor: active ? 'var(--bg-contrast)' : 'var(--border-subtle)',
                      color: active ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                      borderRadius: 'var(--r-sm)',
                    }}
                  >
                    {SERVICE_CATEGORY_LABELS[catId]}
                  </button>
                )
              })}
            </div>

            <div className="space-y-2.5">
              {filteredServices.map((srv) => {
                const selected = calculatorSelectedIds.includes(srv.id)
                const price = computeAdjustedServicePrice(srv, currentCarClass)
                return (
                  <button
                    key={srv.id}
                    type="button"
                    data-testid={`service-row-${srv.id}`}
                    onClick={() => toggleService(srv.id)}
                    className="btn-machined flex w-full items-center justify-between gap-3 border p-3 text-left"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: selected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      borderRadius: 'var(--r-card)',
                    }}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <img
                        src={srv.image}
                        alt={srv.title}
                        className="h-16 w-16 shrink-0 object-cover border"
                        style={{ borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold leading-snug" style={{ color: 'var(--ink-primary)' }}>
                            {srv.title}
                          </span>
                          {srv.isPopular && (
                            <span
                              className="px-1.5 py-0.5 text-[10px] font-bold"
                              style={{
                                backgroundColor: 'var(--accent-soft)',
                                color: 'var(--accent-primary)',
                                borderRadius: '4px',
                              }}
                            >
                              Частый выбор
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs leading-snug line-clamp-2" style={{ color: 'var(--ink-secondary)' }}>
                          {srv.materials}
                        </div>
                        <div className="mt-1 font-mono-tech text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                          {formatDuration(srv.durationMin)}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <div className="font-mono-tech text-sm font-extrabold" style={{ color: 'var(--ink-primary)' }}>
                        {formatPrice(price)}
                      </div>
                      <span
                        className="flex h-7 w-7 items-center justify-center border"
                        style={{
                          backgroundColor: selected ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          borderColor: selected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                          color: selected ? 'var(--accent-ink)' : 'var(--ink-primary)',
                          borderRadius: 'var(--r-sm)',
                        }}
                      >
                        {selected ? <Check className="h-4 w-4" strokeWidth={2.2} /> : <Plus className="h-4 w-4" strokeWidth={1.8} />}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right: Sticky Work Order */}
          <div
            className="border p-5 lg:sticky lg:top-20 lg:col-span-3"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              borderRadius: 'var(--r-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.65} style={{ color: 'var(--accent-primary)' }} />
                <h3 className="text-sm font-extrabold" style={{ color: 'var(--ink-primary)' }}>
                  Предварительный расчёт
                </h3>
              </div>
              {selectedServices.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCalculatorSelectedIds([])}
                  aria-label="Очистить расчёт"
                  className="p-1 opacity-65 hover:opacity-100"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.65} />
                </button>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between text-xs" style={{ color: 'var(--ink-secondary)' }}>
              <span>Класс кузова:</span>
              <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {currentCarClass.label.split(' / ')[0]} (×{currentCarClass.multiplier.toFixed(2)})
              </span>
            </div>

            {selectedServices.length === 0 ? (
              <div
                className="mt-4 border border-dashed p-4 text-xs leading-relaxed"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-secondary)',
                  borderRadius: 'var(--r-sm)',
                }}
              >
                Отметьте минимум одну услугу в списке или нажмите на зону кузова слева.
              </div>
            ) : (
              <div className="mt-4 space-y-2.5 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
                {selectedServices.map((s) => (
                  <div key={s.id} className="flex items-start justify-between gap-2 text-xs">
                    <span className="leading-snug" style={{ color: 'var(--ink-primary)' }}>
                      {s.title}
                    </span>
                    <span className="font-mono-tech font-semibold shrink-0" style={{ color: 'var(--ink-primary)' }}>
                      {formatPrice(computeAdjustedServicePrice(s, currentCarClass))}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {currentStudio.promoEnabled && selectedServices.length > 0 && (
              <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={calculatorApplyPromo}
                  onChange={(e) => setCalculatorApplyPromo(e.target.checked)}
                  className="mt-0.5 accent-[var(--accent-primary)]"
                />
                <span>
                  <span className="font-semibold block" style={{ color: 'var(--ink-primary)' }}>
                    Применить акцию: {currentStudio.promoBadge}
                  </span>
                  <span style={{ color: 'var(--ink-secondary)' }}>
                    {currentStudio.promoType === 'gift'
                      ? currentStudio.promoGiftText
                      : discount > 0
                        ? `Экономия ${formatPrice(discount)}`
                        : currentStudio.promoTitle}
                  </span>
                </span>
              </label>
            )}

            <div className="mt-5 space-y-2 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between text-xs" style={{ color: 'var(--ink-secondary)' }}>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.65} />
                  Время в боксе
                </span>
                <span className="font-mono-tech font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  {formatDuration(totalDuration)}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex items-center justify-between text-xs" style={{ color: 'var(--status-ok)' }}>
                  <span>Скидка по акции</span>
                  <span className="font-mono-tech font-semibold">−{formatPrice(discount)}</span>
                </div>
              )}

              <div className="flex items-baseline justify-between pt-1">
                <span className="text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
                  Итого ориентир
                </span>
                <span
                  data-testid="calculator-total-price"
                  className="font-mono-tech text-2xl font-extrabold tracking-tight"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {formatPrice(finalPrice)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={selectedServices.length === 0}
              onClick={() =>
                openBooking({
                  serviceIds: calculatorSelectedIds,
                  carClassId: selectedCarClassId,
                  applyPromo: calculatorApplyPromo,
                })
              }
              className="btn-machined mt-5 w-full py-3 text-sm font-bold disabled:opacity-45"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-ink)',
                borderRadius: 'var(--r-btn)',
              }}
            >
              Забронировать пост по смете
            </button>

            <a
              href={whatsappEstimateHref}
              target="_blank"
              rel="noreferrer"
              className="btn-machined mt-2 flex w-full items-center justify-center gap-1.5 border py-2.5 text-xs font-bold"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
                borderRadius: 'var(--r-btn)',
              }}
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.65} />
              <span>Отправить расчёт в WhatsApp</span>
            </a>

            <div className="mt-3 flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.65} />
              <span>Точная цена фиксируется до заезда в бокс.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
