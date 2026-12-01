import React, { useState } from 'react'
import { CAR_ZONE_LABELS, type CarZoneId } from '../types/auto'

interface CarZoneBlueprintProps {
  activeZones: Set<CarZoneId>
  onToggleZone: (zone: CarZoneId) => void
  onApplyPreset: (zones: CarZoneId[]) => void
  onReset: () => void
}

const ZONE_ORDER: CarZoneId[] = [
  'hood',
  'front_bumper',
  'headlights',
  'front_fenders',
  'doors',
  'roof',
  'rear_bumper',
  'interior',
]

const ZONE_DESCRIPTIONS: Record<CarZoneId, string> = {
  front_bumper: 'Оклейка PPF 200 мкм, окраска в переход, пайка пластика',
  headlights: 'Бронирование плёнкой, шлифовка и полировка оптики',
  hood: 'Оклейка целиком, восстановительная полировка, работы по ДВС',
  front_fenders: 'Защита арок, рихтовка, локальная окраска с переходом',
  doors: 'Зоны под ручками, кромки, шумоизоляция 4 дверей, PDR',
  roof: 'Защита полосы над лобовым и крыши, удаление вмятин от града',
  rear_bumper: 'Погрузочная зона, окраска бампера, 3D сход-развал',
  interior: 'Химчистка с разбором сидений, консервация кожи и пластика',
}

export const CarZoneBlueprint: React.FC<CarZoneBlueprintProps> = ({
  activeZones,
  onToggleZone,
  onApplyPreset,
  onReset,
}) => {
  const [hoveredZone, setHoveredZone] = useState<CarZoneId | null>(null)
  const inspectedZone = hoveredZone ?? (Array.from(activeZones)[0] as CarZoneId | undefined) ?? null

  const zoneFill = (zone: CarZoneId) => {
    if (activeZones.has(zone)) return 'color-mix(in srgb, var(--accent-primary) 34%, transparent)'
    if (hoveredZone === zone) return 'color-mix(in srgb, var(--accent-primary) 18%, transparent)'
    return 'url(#cadBodyGrad)'
  }

  const zoneStroke = (zone: CarZoneId) =>
    activeZones.has(zone) || hoveredZone === zone ? 'var(--accent-primary)' : 'var(--ink-secondary)'

  const zoneStrokeW = (zone: CarZoneId) => (activeZones.has(zone) || hoveredZone === zone ? 2 : 1.25)

  return (
    <div
      className="flex flex-col justify-between border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--border-subtle)',
        borderRadius: 'var(--r-card)',
      }}
    >
      <div>
        <div
          className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h3 className="text-sm font-bold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
            Схема зон автомобиля
          </h3>
          <span className="font-mono-tech text-[11px]" style={{ color: 'var(--accent-primary)' }}>
            {activeZones.size} из 8 зон
          </span>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          Отметьте детали на чертеже или в списке ниже — калькулятор подберёт нужные работы.
        </p>

        {/* Quick Bundles */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onApplyPreset(['hood', 'front_bumper', 'headlights', 'front_fenders'])}
            className="btn-machined border px-2.5 py-1 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-primary)',
              borderRadius: 'var(--r-sm)',
            }}
          >
            Зона риска (передок)
          </button>
          <button
            type="button"
            onClick={() =>
              onApplyPreset(['hood', 'front_bumper', 'headlights', 'front_fenders', 'doors', 'roof', 'rear_bumper'])
            }
            className="btn-machined border px-2.5 py-1 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-primary)',
              borderRadius: 'var(--r-sm)',
            }}
          >
            Весь кузов
          </button>
          <button
            type="button"
            onClick={onReset}
            className="btn-machined border px-2.5 py-1 text-[11px] font-medium"
            style={{
              backgroundColor: 'transparent',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-secondary)',
              borderRadius: 'var(--r-sm)',
            }}
          >
            Сбросить
          </button>
        </div>

        {/* Sculpted Aerodynamic CAD Top-Down Vehicle Silhouette */}
        <div className="mt-3 flex justify-center">
          <svg
            viewBox="0 0 300 470"
            className="w-full max-w-[260px] select-none"
            role="group"
            aria-label="Интерактивная CAD-схема зон автомобиля"
          >
            <defs>
              <linearGradient id="cadBodyGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--bg-surface)" stopOpacity="0.95" />
                <stop offset="100%" stopColor="var(--bg-primary)" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="cadGlassGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--ink-secondary)" stopOpacity="0.16" />
                <stop offset="100%" stopColor="var(--ink-secondary)" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            {/* Technical Calibration Hairlines */}
            <line x1="150" y1="8" x2="150" y2="462" stroke="var(--border-subtle)" strokeDasharray="3 4" strokeWidth="1" />
            <line x1="20" y1="126" x2="280" y2="126" stroke="var(--border-subtle)" strokeDasharray="2 4" strokeWidth="1" />
            <line x1="20" y1="354" x2="280" y2="354" stroke="var(--border-subtle)" strokeDasharray="2 4" strokeWidth="1" />

            {/* Subtle Wheel Arches / Tires */}
            <rect x="33" y="88" width="13" height="62" rx="5" fill="var(--ink-primary)" opacity="0.72" />
            <rect x="254" y="88" width="13" height="62" rx="5" fill="var(--ink-primary)" opacity="0.72" />
            <rect x="33" y="324" width="13" height="62" rx="5" fill="var(--ink-primary)" opacity="0.72" />
            <rect x="254" y="324" width="13" height="62" rx="5" fill="var(--ink-primary)" opacity="0.72" />

            {/* Sculpted Side Mirrors */}
            <path
              d="M 48 158 C 34 156, 26 160, 26 168 C 26 173, 35 174, 48 171 Z"
              fill="var(--bg-surface)"
              stroke="var(--ink-secondary)"
              strokeWidth="1.2"
            />
            <path
              d="M 252 158 C 266 156, 274 160, 274 168 C 274 173, 265 174, 252 171 Z"
              fill="var(--bg-surface)"
              stroke="var(--ink-secondary)"
              strokeWidth="1.2"
            />

            {/* 1. Front Bumper & Splitter */}
            <path
              data-testid="zone-front_bumper"
              role="button"
              tabIndex={0}
              aria-label="Передний бампер"
              aria-pressed={activeZones.has('front_bumper')}
              d="M 60 54 C 76 22, 224 22, 240 54 L 246 72 C 234 62, 214 58, 198 58 L 102 58 C 86 58, 66 62, 54 72 Z"
              fill={zoneFill('front_bumper')}
              stroke={zoneStroke('front_bumper')}
              strokeWidth={zoneStrokeW('front_bumper')}
              className="cursor-pointer transition-colors"
              onMouseEnter={() => setHoveredZone('front_bumper')}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => onToggleZone('front_bumper')}
            />

            {/* 2. Swept LED Headlights */}
            <g
              data-testid="zone-headlights"
              role="button"
              tabIndex={0}
              aria-label="Оптика и фары"
              aria-pressed={activeZones.has('headlights')}
              className="cursor-pointer transition-colors"
              onMouseEnter={() => setHoveredZone('headlights')}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => onToggleZone('headlights')}
            >
              <path
                d="M 52 74 C 60 62, 76 60, 88 62 L 82 88 C 66 90, 52 94, 46 94 Z"
                fill={zoneFill('headlights')}
                stroke={zoneStroke('headlights')}
                strokeWidth={zoneStrokeW('headlights')}
              />
              <path
                d="M 248 74 C 240 62, 224 60, 212 62 L 218 88 C 234 90, 248 94, 254 94 Z"
                fill={zoneFill('headlights')}
                stroke={zoneStroke('headlights')}
                strokeWidth={zoneStrokeW('headlights')}
              />
            </g>

            {/* 3. Sculpted Hood with Power Domes */}
            <path
              data-testid="zone-hood"
              role="button"
              tabIndex={0}
              aria-label="Капот"
              aria-pressed={activeZones.has('hood')}
              d="M 88 60 C 118 54, 182 54, 212 60 L 222 146 C 178 140, 122 140, 78 146 Z"
              fill={zoneFill('hood')}
              stroke={zoneStroke('hood')}
              strokeWidth={zoneStrokeW('hood')}
              className="cursor-pointer transition-colors"
              onMouseEnter={() => setHoveredZone('hood')}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => onToggleZone('hood')}
            />
            {/* Hood power-dome contour lines */}
            <path d="M 110 66 C 106 96, 100 120, 96 140" fill="none" stroke="var(--border-subtle)" strokeWidth="1" className="pointer-events-none" />
            <path d="M 190 66 C 194 96, 200 120, 204 140" fill="none" stroke="var(--border-subtle)" strokeWidth="1" className="pointer-events-none" />

            {/* 4. Flared Front Fenders */}
            <g
              data-testid="zone-front_fenders"
              role="button"
              tabIndex={0}
              aria-label="Передние крылья"
              aria-pressed={activeZones.has('front_fenders')}
              className="cursor-pointer transition-colors"
              onMouseEnter={() => setHoveredZone('front_fenders')}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => onToggleZone('front_fenders')}
            >
              <path
                d="M 46 95 C 58 92, 74 88, 82 88 L 76 154 L 46 158 C 40 132, 40 112, 46 95 Z"
                fill={zoneFill('front_fenders')}
                stroke={zoneStroke('front_fenders')}
                strokeWidth={zoneStrokeW('front_fenders')}
              />
              <path
                d="M 254 95 C 242 92, 226 88, 218 88 L 224 154 L 254 158 C 260 132, 260 112, 254 95 Z"
                fill={zoneFill('front_fenders')}
                stroke={zoneStroke('front_fenders')}
                strokeWidth={zoneStrokeW('front_fenders')}
              />
            </g>

            {/* Panoramic Curved Windshield */}
            <path
              d="M 78 148 C 122 141, 178 141, 222 148 L 210 198 C 172 192, 128 192, 90 198 Z"
              fill="url(#cadGlassGrad)"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
            />

            {/* 5. Sculpted Doors & Rear Quarters */}
            <g
              data-testid="zone-doors"
              role="button"
              tabIndex={0}
              aria-label="Двери и пороги"
              aria-pressed={activeZones.has('doors')}
              className="cursor-pointer transition-colors"
              onMouseEnter={() => setHoveredZone('doors')}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => onToggleZone('doors')}
            >
              <path
                d="M 46 160 L 76 156 L 86 202 L 82 324 L 50 338 C 42 292, 42 208, 46 160 Z"
                fill={zoneFill('doors')}
                stroke={zoneStroke('doors')}
                strokeWidth={zoneStrokeW('doors')}
              />
              <path
                d="M 254 160 L 224 156 L 214 202 L 218 324 L 250 338 C 258 292, 258 208, 254 160 Z"
                fill={zoneFill('doors')}
                stroke={zoneStroke('doors')}
                strokeWidth={zoneStrokeW('doors')}
              />
              <line x1="46" y1="252" x2="82" y2="252" stroke={zoneStroke('doors')} strokeWidth="1" opacity="0.55" />
              <line x1="218" y1="252" x2="254" y2="252" stroke={zoneStroke('doors')} strokeWidth="1" opacity="0.55" />
            </g>

            {/* 6. Tapered Coupe Roof */}
            <path
              data-testid="zone-roof"
              role="button"
              tabIndex={0}
              aria-label="Крыша и стойки"
              aria-pressed={activeZones.has('roof')}
              d="M 90 200 C 128 194, 172 194, 210 200 L 204 322 C 170 326, 130 326, 96 322 Z"
              fill={zoneFill('roof')}
              stroke={zoneStroke('roof')}
              strokeWidth={zoneStrokeW('roof')}
              className="cursor-pointer transition-colors"
              onMouseEnter={() => setHoveredZone('roof')}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => onToggleZone('roof')}
            />

            {/* 7. Interior Cabin Overlay */}
            <rect
              data-testid="zone-interior"
              role="button"
              tabIndex={0}
              aria-label="Салон и багажник"
              aria-pressed={activeZones.has('interior')}
              x="110"
              y="224"
              width="80"
              height="74"
              rx="10"
              fill={zoneFill('interior')}
              stroke={zoneStroke('interior')}
              strokeWidth={zoneStrokeW('interior')}
              strokeDasharray="4 3"
              className="cursor-pointer transition-colors"
              onMouseEnter={() => setHoveredZone('interior')}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={(e) => {
                e.stopPropagation()
                onToggleZone('interior')
              }}
            />
            <text
              x="150"
              y="265"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={activeZones.has('interior') ? 'var(--accent-primary)' : 'var(--ink-secondary)'}
              className="pointer-events-none select-none"
            >
              САЛОН
            </text>

            {/* Tapered Rear Window */}
            <path
              d="M 96 324 C 130 328, 170 328, 204 324 L 214 374 C 174 380, 126 380, 86 374 Z"
              fill="url(#cadGlassGrad)"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
            />

            {/* 8. Rear Bumper & Decklid */}
            <path
              data-testid="zone-rear_bumper"
              role="button"
              tabIndex={0}
              aria-label="Задний бампер и крышка"
              aria-pressed={activeZones.has('rear_bumper')}
              d="M 52 342 L 84 374 C 126 382, 174 382, 216 374 L 248 342 C 254 380, 250 404, 240 420 C 204 440, 96 440, 60 420 C 50 404, 46 380, 52 342 Z"
              fill={zoneFill('rear_bumper')}
              stroke={zoneStroke('rear_bumper')}
              strokeWidth={zoneStrokeW('rear_bumper')}
              className="cursor-pointer transition-colors"
              onMouseEnter={() => setHoveredZone('rear_bumper')}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => onToggleZone('rear_bumper')}
            />
            {/* Taillight bar detail */}
            <path d="M 66 410 C 110 422, 190 422, 234 410" fill="none" stroke="var(--accent-primary)" strokeWidth="2" opacity="0.65" className="pointer-events-none" />

            <text x="150" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill={zoneStroke('hood')} className="pointer-events-none">
              КАПОТ
            </text>
            <text x="150" y="402" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={zoneStroke('rear_bumper')} className="pointer-events-none">
              КОРМА И БАМПЕР
            </text>
          </svg>
        </div>

        {/* Clickable Zone Chips for Fast Touch Selection */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {ZONE_ORDER.map((z) => {
            const active = activeZones.has(z)
            return (
              <button
                key={z}
                type="button"
                onClick={() => onToggleZone(z)}
                onMouseEnter={() => setHoveredZone(z)}
                onMouseLeave={() => setHoveredZone(null)}
                className="btn-machined border px-2 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-primary)' : 'var(--ink-secondary)',
                  borderRadius: 'var(--r-sm)',
                }}
              >
                {CAR_ZONE_LABELS[z]}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-3 border-t pt-3 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
        {inspectedZone ? (
          <div>
            <div className="font-bold" style={{ color: 'var(--ink-primary)' }}>
              {CAR_ZONE_LABELS[inspectedZone]}
            </div>
            <div className="mt-0.5 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
              {ZONE_DESCRIPTIONS[inspectedZone]}
            </div>
          </div>
        ) : (
          <div className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
            Выберите любую зону на схеме или услугу в списке.
          </div>
        )}
      </div>
    </div>
  )
}
