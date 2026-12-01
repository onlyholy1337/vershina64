import React, { useMemo, useState } from 'react'
import { Search, Trash2 } from 'lucide-react'
import { useAutoStudio } from '../../context/AutoStudioContext'
import type { AutoBookingStatus } from '../../types/auto'
import { formatPrice } from '../../utils/format'
import { STATUS_META } from './BayScheduleTab'

export const OrdersCrmTab: React.FC = () => {
  const { currentStudio, bookings, updateBookingStatus, deleteBooking, showToast } = useAutoStudio()
  const [filter, setFilter] = useState<AutoBookingStatus | 'all'>('all')
  const [search, setSearch] = useState('')

  const studioBookings = useMemo(
    () => bookings.filter((b) => b.studioId === currentStudio.id && b.source !== 'block'),
    [bookings, currentStudio.id]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return studioBookings.filter((b) => {
      if (filter !== 'all' && b.status !== filter) return false
      if (q && !`${b.id} ${b.carModel} ${b.clientName} ${b.clientPhone}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [studioBookings, filter, search])

  const totalRevenue = studioBookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.totalPrice, 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="border px-2.5 py-1.5 text-xs font-bold"
            style={{
              backgroundColor: filter === 'all' ? 'var(--bg-contrast)' : 'var(--bg-elevated)',
              color: filter === 'all' ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
              borderColor: 'var(--border-subtle)',
              borderRadius: '3px',
            }}
          >
            Все ({studioBookings.length})
          </button>
          {(['new', 'in_bay', 'ready', 'completed', 'cancelled'] as AutoBookingStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className="border px-2.5 py-1.5 text-xs font-bold"
              style={{
                backgroundColor: filter === st ? 'var(--bg-contrast)' : 'var(--bg-elevated)',
                color: filter === st ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                borderColor: 'var(--border-subtle)',
                borderRadius: '3px',
              }}
            >
              {STATUS_META[st].label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono-tech text-xs font-bold">
            Сумма активных: {formatPrice(totalRevenue)}
          </span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 opacity-60" />
            <input
              type="text"
              placeholder="Авто, клиент, телефон..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-52 border pl-8 pr-2 text-xs"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', borderRadius: '4px' }}>
        <table className="w-full min-w-[780px] border-collapse text-xs">
          <thead>
            <tr className="border-b" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <th className="p-3 text-left">Заказ</th>
              <th className="p-3 text-left">Автомобиль и клиент</th>
              <th className="p-3 text-left">Работы</th>
              <th className="p-3 text-left">Пост и дата</th>
              <th className="p-3 text-right">Сумма</th>
              <th className="p-3 text-left">Статус</th>
              <th className="p-3 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {filtered.map((b) => (
              <tr key={b.id}>
                <td className="p-3 font-mono-tech font-bold">{b.id}</td>
                <td className="p-3">
                  <div className="font-bold">{b.carModel} {b.carPlate}</div>
                  <div className="mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                    {b.clientName} · <span className="font-mono-tech">{b.clientPhone}</span>
                  </div>
                </td>
                <td className="p-3 max-w-xs">
                  {b.selectedServices.map((s) => s.title).join(', ') || b.clientComment}
                </td>
                <td className="p-3">
                  <div>{b.bayLabel}</div>
                  <div className="font-mono-tech text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                    {b.dateLabel}, {b.timeSlot}
                  </div>
                </td>
                <td className="p-3 text-right font-mono-tech font-bold">{formatPrice(b.totalPrice)}</td>
                <td className="p-3">
                  <select
                    value={b.status}
                    onChange={(e) => updateBookingStatus(b.id, e.target.value as AutoBookingStatus)}
                    className="h-8 border px-2 text-xs font-bold"
                    style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                  >
                    {Object.entries(STATUS_META).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      deleteBooking(b.id)
                      showToast(`Заказ ${b.id} удалён`)
                    }}
                    aria-label={`Удалить ${b.id}`}
                    className="p-1 opacity-60 hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
