import React from 'react'
import { useAutoStudio } from '../../context/AutoStudioContext'
import type { PromoType } from '../../types/auto'

export const PromoTab: React.FC = () => {
  const { currentStudio, updateCurrentStudio, showToast } = useAutoStudio()

  return (
    <div
      className="max-w-2xl border p-5 sm:p-6 space-y-4"
      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', borderRadius: '4px' }}
    >
      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <h3 className="text-base font-extrabold">Акция на первом экране и в калькуляторе</h3>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
          <input
            type="checkbox"
            checked={currentStudio.promoEnabled}
            onChange={(e) => {
              updateCurrentStudio({ promoEnabled: e.target.checked })
              showToast(e.target.checked ? 'Акция включена' : 'Акция скрыта')
            }}
            className="accent-[var(--accent-primary)]"
          />
          <span>Активна</span>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold mb-1">Тип механики</label>
          <select
            value={currentStudio.promoType}
            onChange={(e) => updateCurrentStudio({ promoType: e.target.value as PromoType })}
            className="h-9 w-full border px-2.5 text-xs"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          >
            <option value="fixed_rub">Фиксированная скидка (₽)</option>
            <option value="percent">Процент от сметы (%)</option>
            <option value="gift">Подарок / услуга бонусом</option>
            <option value="none">Без расчётной скидки</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">
            {currentStudio.promoType === 'percent' ? 'Размер скидки (%)' : 'Размер скидки (₽)'}
          </label>
          <input
            type="number"
            value={currentStudio.promoValue}
            onChange={(e) => updateCurrentStudio({ promoValue: Number(e.target.value) || 0 })}
            className="h-9 w-full border px-2.5 font-mono-tech text-xs"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold mb-1">Заголовок акции на первом экране</label>
        <input
          type="text"
          value={currentStudio.promoTitle}
          onChange={(e) => updateCurrentStudio({ promoTitle: e.target.value })}
          className="h-9 w-full border px-2.5 text-xs"
          style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold mb-1">Короткая подпись в смете</label>
          <input
            type="text"
            value={currentStudio.promoBadge}
            onChange={(e) => updateCurrentStudio({ promoBadge: e.target.value })}
            className="h-9 w-full border px-2.5 text-xs"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Срок действия</label>
          <input
            type="text"
            value={currentStudio.promoExpiresText}
            onChange={(e) => updateCurrentStudio({ promoExpiresText: e.target.value })}
            className="h-9 w-full border px-2.5 text-xs"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold mb-1">Текст подарка (если выбран подарок)</label>
        <input
          type="text"
          value={currentStudio.promoGiftText}
          onChange={(e) => updateCurrentStudio({ promoGiftText: e.target.value })}
          className="h-9 w-full border px-2.5 text-xs"
          style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
        />
      </div>
    </div>
  )
}
