import React, { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useAutoStudio } from '../../context/AutoStudioContext'
import {
  SERVICE_CATEGORY_LABELS,
  type AutoServiceItem,
  type ServiceCategoryId,
} from '../../types/auto'
import { formatPrice } from '../../utils/format'

export const PricingTab: React.FC = () => {
  const { currentStudio, updateCurrentStudio, showToast } = useAutoStudio()
  const [newTitle, setNewTitle] = useState('')
  const [newCat, setNewCat] = useState<ServiceCategoryId>('ppf')
  const [newPrice, setNewPrice] = useState(12000)
  const [newDur, setNewDur] = useState(180)

  const updateClassMult = (id: string, mult: number) => {
    updateCurrentStudio({
      carClasses: currentStudio.carClasses.map((c) =>
        c.id === id ? { ...c, multiplier: Math.max(0.8, Math.min(2.5, mult)) } : c
      ),
    })
  }

  const updateService = (id: string, partial: Partial<AutoServiceItem>) => {
    updateCurrentStudio({
      services: currentStudio.services.map((s) => (s.id === id ? { ...s, ...partial } : s)),
    })
  }

  const addNewService = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const defaultImageByCat: Record<ServiceCategoryId, string> = {
      ppf: 'images/hero-detailing.jpg',
      polish: 'images/polish-closeup.jpg',
      bodywork: 'images/hero-bodyshop.jpg',
      paint: 'images/ba-bumper-after.jpg',
      maintenance: 'images/hero-sto.jpg',
      interior: 'images/interior-detail.jpg',
    }
    const item: AutoServiceItem = {
      id: `srv-custom-${Date.now()}`,
      categoryId: newCat,
      zones: ['hood'],
      title: newTitle.trim(),
      durationMin: newDur,
      basePrice: newPrice,
      materials: 'Согласуется при приёмке в бокс',
      description: newTitle.trim(),
      image: defaultImageByCat[newCat],
    }
    updateCurrentStudio({ services: [item, ...currentStudio.services] })
    setNewTitle('')
    showToast('Услуга добавлена в прайс и калькулятор')
  }

  return (
    <div className="space-y-6">
      {/* Car class multipliers */}
      <div className="border p-4 sm:p-5" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '4px' }}>
        <h3 className="text-sm font-extrabold">Коэффициенты классов автомобилей</h3>
        <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
          Базовые цены умножаются на коэффициент выбранного класса в калькуляторе.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {currentStudio.carClasses.map((cls) => (
            <div key={cls.id} className="border p-3" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}>
              <div className="text-xs font-bold">{cls.label}</div>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs" style={{ color: 'var(--ink-secondary)' }}>Множитель:</span>
                <input
                  type="number"
                  step="0.05"
                  min="0.8"
                  max="2.5"
                  value={cls.multiplier}
                  onChange={(e) => updateClassMult(cls.id, parseFloat(e.target.value) || 1)}
                  className="h-8 w-20 border px-2 font-mono-tech text-xs font-bold"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Service */}
      <form
        onSubmit={addNewService}
        className="border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '4px' }}
      >
        <h3 className="text-sm font-extrabold">Добавить позицию в прайс</h3>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            required
            placeholder="Название услуги *"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="h-9 border px-2.5 text-xs sm:col-span-5"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          />
          <select
            value={newCat}
            onChange={(e) => setNewCat(e.target.value as ServiceCategoryId)}
            className="h-9 border px-2 text-xs sm:col-span-3"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          >
            {Object.entries(SERVICE_CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <input
            type="number"
            step="500"
            value={newPrice}
            onChange={(e) => setNewPrice(Number(e.target.value) || 0)}
            className="h-9 border px-2 font-mono-tech text-xs sm:col-span-2"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          />
          <button
            type="submit"
            className="btn-machined inline-flex items-center justify-center gap-1 h-9 px-3 text-xs font-bold sm:col-span-2"
            style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF', borderRadius: '3px' }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Добавить</span>
          </button>
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs" style={{ color: 'var(--ink-secondary)' }}>
          <span>Длительность (мин):</span>
          <input
            type="number"
            step="30"
            value={newDur}
            onChange={(e) => setNewDur(Number(e.target.value) || 60)}
            className="h-7 w-20 border px-2 font-mono-tech text-xs"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
          />
        </div>
      </form>

      {/* Existing services list */}
      <div className="border divide-y" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '4px' }}>
        {currentStudio.services.map((srv) => (
          <div key={srv.id} className="grid items-center gap-3 p-3.5 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <input
                type="text"
                value={srv.title}
                onChange={(e) => updateService(srv.id, { title: e.target.value })}
                className="w-full border px-2 py-1 text-xs font-bold"
                style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
              />
              <div className="mt-1 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                {SERVICE_CATEGORY_LABELS[srv.categoryId]} · Для кроссовера: {formatPrice(srv.basePrice * 1.15)}
              </div>
            </div>
            <div className="sm:col-span-3">
              <label className="text-[10px] block" style={{ color: 'var(--ink-secondary)' }}>Базовая цена (₽)</label>
              <input
                type="number"
                step="500"
                value={srv.basePrice}
                onChange={(e) => updateService(srv.id, { basePrice: Number(e.target.value) || 0 })}
                className="h-8 w-full border px-2 font-mono-tech text-xs font-bold"
                style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[10px] block" style={{ color: 'var(--ink-secondary)' }}>Мин</label>
              <input
                type="number"
                step="30"
                value={srv.durationMin}
                onChange={(e) => updateService(srv.id, { durationMin: Number(e.target.value) || 60 })}
                className="h-8 w-full border px-2 font-mono-tech text-xs"
                style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  updateCurrentStudio({ services: currentStudio.services.filter((x) => x.id !== srv.id) })
                  showToast('Услуга удалена')
                }}
                className="inline-flex items-center gap-1 border px-2.5 py-1.5 text-xs opacity-75 hover:opacity-100"
                style={{ borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
