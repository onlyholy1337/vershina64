import React, { useMemo, useState } from 'react'
import { Lock, Plus, Trash2, X } from 'lucide-react'
import { useAutoStudio } from '../../context/AutoStudioContext'
import type { AutoBookingRecord, AutoBookingStatus, CarClassId } from '../../types/auto'
import { computeAdjustedServicePrice, formatPhoneMask, formatPrice } from '../../utils/format'
import { computeEndTime, getBayTimeGrid, getDateOptions, timeToMinutes } from '../../utils/schedule'

export const STATUS_META: Record<AutoBookingStatus, { label: string; bg: string; fg: string }> = {
  new: { label: 'Новая', bg: '#FEE2E2', fg: '#991B1B' },
  in_bay: { label: 'В боксе', bg: '#FEF3C7', fg: '#92400E' },
  ready: { label: 'Готова', bg: '#DBEAFE', fg: '#1E40AF' },
  completed: { label: 'Выдана', bg: '#DCFCE7', fg: '#166534' },
  cancelled: { label: 'Отмена', bg: '#F3F4F6', fg: '#4B5563' },
}

export const BayScheduleTab: React.FC = () => {
  const { currentStudio, bookings, addBooking, updateBookingStatus, deleteBooking, showToast } =
    useAutoStudio()
  const dateOptions = useMemo(() => getDateOptions(7), [])
  const timeGrid = useMemo(() => getBayTimeGrid(), [])
  const [selectedDateIso, setSelectedDateIso] = useState(dateOptions[0].iso)
  const [inspectRecord, setInspectRecord] = useState<AutoBookingRecord | null>(null)
  const [manualSlot, setManualSlot] = useState<{ masterName: string; bayLabel: string; timeSlot: string } | null>(null)
  const [manualForm, setManualForm] = useState({
    mode: 'manual' as 'manual' | 'block',
    clientName: '',
    clientPhone: '',
    carModel: '',
    carClassId: 'crossover' as CarClassId,
    serviceId: currentStudio.services[0]?.id ?? '',
    durationMin: 120,
    comment: '',
  })

  const dayBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.studioId === currentStudio.id && b.dateIso === selectedDateIso && b.status !== 'cancelled'
      ),
    [bookings, currentStudio.id, selectedDateIso]
  )

  const dayRevenue = useMemo(
    () => dayBookings.filter((b) => b.source !== 'block').reduce((s, b) => s + b.totalPrice, 0),
    [dayBookings]
  )

  const getCellBooking = (masterName: string, slot: string): AutoBookingRecord | undefined => {
    const t = timeToMinutes(slot)
    return dayBookings.find((b) => {
      if (b.masterName !== masterName) return false
      const start = timeToMinutes(b.timeSlot)
      const end = timeToMinutes(b.endTime || computeEndTime(b.timeSlot, b.totalDurationMin))
      return t >= start && t < end
    })
  }

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!manualSlot) return
    const dateLabel = dateOptions.find((d) => d.iso === selectedDateIso)?.shortLabel ?? selectedDateIso

    if (manualForm.mode === 'block') {
      await addBooking({
        studioId: currentStudio.id,
        studioName: currentStudio.name,
        clientName: 'Технический перерыв / бронь поста',
        clientPhone: '—',
        carModel: manualForm.comment || 'Закрыто администратором',
        carClassId: 'sedan',
        clientComment: manualForm.comment,
        selectedServices: [],
        discountApplied: 0,
        totalPrice: 0,
        totalDurationMin: manualForm.durationMin,
        masterName: manualSlot.masterName,
        bayLabel: manualSlot.bayLabel,
        dateIso: selectedDateIso,
        dateLabel,
        timeSlot: manualSlot.timeSlot,
        status: 'in_bay',
        source: 'block',
      })
      showToast(`Пост заблокирован на ${manualSlot.timeSlot}`)
    } else {
      const srv = currentStudio.services.find((s) => s.id === manualForm.serviceId) ?? currentStudio.services[0]
      const cls = currentStudio.carClasses.find((c) => c.id === manualForm.carClassId) ?? currentStudio.carClasses[0]
      const price = srv ? computeAdjustedServicePrice(srv, cls) : 0
      await addBooking({
        studioId: currentStudio.id,
        studioName: currentStudio.name,
        clientName: manualForm.clientName.trim() || 'Клиент с телефона',
        clientPhone: manualForm.clientPhone || '—',
        carModel: manualForm.carModel.trim() || 'Авто не указано',
        carClassId: manualForm.carClassId,
        clientComment: manualForm.comment,
        selectedServices: srv ? [{ id: srv.id, title: srv.title, price, durationMin: srv.durationMin }] : [],
        discountApplied: 0,
        totalPrice: price,
        totalDurationMin: srv ? srv.durationMin : manualForm.durationMin,
        masterName: manualSlot.masterName,
        bayLabel: manualSlot.bayLabel,
        dateIso: selectedDateIso,
        dateLabel,
        timeSlot: manualSlot.timeSlot,
        status: 'in_bay',
        source: 'manual',
      })
      showToast('Ручная запись добавлена в сетку')
    }
    setManualSlot(null)
  }

  return (
    <div className="space-y-5">
      {/* Header + Date Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">
            Сетка постов и мастеров (09:00 – 20:00)
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
            Все заявки и ручные блокировки автоматически скрывают занятые часы на сайте. Нажмите на свободный слот, чтобы записать или закрыть пост.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {dateOptions.slice(0, 4).map((d) => {
            const active = d.iso === selectedDateIso
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => setSelectedDateIso(d.iso)}
                className="btn-machined border px-3 py-1.5 text-xs font-bold"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-ink)' : 'var(--ink-primary)',
                  borderRadius: 'var(--r-btn)',
                }}
              >
                {d.shortLabel}
              </button>
            )
          })}
          <input
            type="date"
            aria-label="Выбрать дату"
            value={selectedDateIso}
            onChange={(e) => {
              if (e.target.value) setSelectedDateIso(e.target.value)
            }}
            className="h-8 border px-2 font-mono-tech text-xs"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-primary)',
              borderRadius: 'var(--r-btn)',
            }}
          />
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="border p-3.5" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-card)' }}>
          <div className="text-xs" style={{ color: 'var(--ink-secondary)' }}>Машин на выбранную дату</div>
          <div className="mt-1 font-mono-tech text-xl font-extrabold">
            {dayBookings.filter((b) => b.source !== 'block').length}
          </div>
        </div>
        <div className="border p-3.5" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-card)' }}>
          <div className="text-xs" style={{ color: 'var(--ink-secondary)' }}>План выручки дня</div>
          <div className="mt-1 font-mono-tech text-xl font-extrabold">{formatPrice(dayRevenue)}</div>
        </div>
        <div className="border p-3.5" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-card)' }}>
          <div className="text-xs" style={{ color: 'var(--ink-secondary)' }}>Активных постов</div>
          <div className="mt-1 font-mono-tech text-xl font-extrabold">{currentStudio.masters.length}</div>
        </div>
      </div>

      {/* Interactive Bay Schedule Matrix */}
      <div
        className="overflow-x-auto border"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--r-card)',
        }}
      >
        <table className="w-full min-w-[700px] border-collapse text-xs">
          <thead>
            <tr className="border-b" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <th className="w-20 p-3 text-left font-mono-tech">Время</th>
              {currentStudio.masters.map((m) => (
                <th key={m.id} className="border-l p-3 text-left" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-2.5">
                    <img
                      src={m.avatar}
                      alt={m.name}
                      className="h-8 w-8 shrink-0 rounded-full object-cover object-top border"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                    <div className="min-w-0">
                      <div className="truncate font-bold">{m.name}</div>
                      <div className="truncate text-[11px] font-normal" style={{ color: 'var(--ink-secondary)' }}>
                        {m.bayLabel}
                      </div>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {timeGrid.map((slot) => (
              <tr key={slot} className="divide-x" style={{ borderColor: 'var(--border-subtle)' }}>
                <td className="p-2.5 font-mono-tech font-bold" style={{ color: 'var(--ink-secondary)' }}>
                  {slot}
                </td>
                {currentStudio.masters.map((m) => {
                  const bk = getCellBooking(m.name, slot)
                  if (!bk) {
                    return (
                      <td key={m.id} className="p-1.5">
                        <button
                          type="button"
                          data-testid={`grid-empty-${m.id}-${slot}`}
                          onClick={() => {
                            setManualSlot({ masterName: m.name, bayLabel: m.bayLabel, timeSlot: slot })
                            setManualForm((f) => ({ ...f, mode: 'manual', comment: '', clientName: '', carModel: '' }))
                          }}
                          className="flex h-10 w-full items-center justify-between border px-3 text-[11px] opacity-60 transition-opacity hover:opacity-100"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            borderStyle: 'dashed',
                            borderRadius: 'var(--r-sm)',
                          }}
                        >
                          <span>Свободно</span>
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )
                  }

                  const isBlock = bk.source === 'block'
                  const isStartSlot = bk.timeSlot === slot
                  const endStr = bk.endTime || computeEndTime(bk.timeSlot, bk.totalDurationMin)

                  // Continuation hours render as subtle compact muted bars — NO repeated full cards!
                  if (!isStartSlot) {
                    return (
                      <td key={m.id} className="p-1.5">
                        <button
                          type="button"
                          onClick={() => setInspectRecord(bk)}
                          className="flex h-8 w-full items-center border px-3 text-left text-[11px]"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--ink-muted)',
                            borderRadius: 'var(--r-sm)',
                          }}
                        >
                          <span className="truncate">
                            ↳ занято ({isBlock ? 'блокировка' : bk.carModel}, до {endStr})
                          </span>
                        </button>
                      </td>
                    )
                  }

                  const meta = STATUS_META[bk.status]
                  return (
                    <td key={m.id} className="p-1.5">
                      <button
                        type="button"
                        onClick={() => setInspectRecord(bk)}
                        className="flex w-full flex-col justify-center border p-2.5 text-left"
                        style={{
                          backgroundColor: isBlock ? 'var(--bg-surface)' : 'var(--accent-soft)',
                          borderColor: isBlock ? 'var(--border-strong)' : 'var(--accent-primary)',
                          borderRadius: 'var(--r-sm)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-bold" style={{ color: 'var(--ink-primary)' }}>
                            <span className="font-mono-tech">{bk.timeSlot}–{endStr}</span> · {isBlock ? 'Блокировка поста' : bk.carModel}
                          </span>
                          {!isBlock && (
                            <span
                              className="px-1.5 py-0.5 text-[10px] font-bold shrink-0"
                              style={{ backgroundColor: meta.bg, color: meta.fg, borderRadius: '4px' }}
                            >
                              {meta.label}
                            </span>
                          )}
                        </div>
                        {!isBlock ? (
                          <div className="mt-1 truncate text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                            {bk.clientName} · {bk.clientPhone} · <span className="font-mono-tech font-bold">{formatPrice(bk.totalPrice)}</span>
                          </div>
                        ) : (
                          <div className="mt-1 truncate text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                            {bk.carModel}
                          </div>
                        )}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Manual booking / block modal */}
      {manualSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleManualSubmit}
            className="w-full max-w-md border p-5 space-y-3 shadow-2xl"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', borderRadius: 'var(--r-card)' }}
          >
            <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <h3 className="text-sm font-extrabold">
                {manualSlot.bayLabel} · {manualSlot.timeSlot}
              </h3>
              <button type="button" onClick={() => setManualSlot(null)}><X className="h-4 w-4" /></button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setManualForm((p) => ({ ...p, mode: 'manual' }))}
                className="border py-2 text-xs font-bold"
                style={{
                  backgroundColor: manualForm.mode === 'manual' ? 'var(--bg-contrast)' : 'var(--bg-primary)',
                  color: manualForm.mode === 'manual' ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--r-btn)',
                }}
              >
                Записать клиента
              </button>
              <button
                type="button"
                data-testid="grid-mode-block-btn"
                onClick={() => setManualForm((p) => ({ ...p, mode: 'block' }))}
                className="border py-2 text-xs font-bold inline-flex items-center justify-center gap-1"
                style={{
                  backgroundColor: manualForm.mode === 'block' ? 'var(--bg-contrast)' : 'var(--bg-primary)',
                  color: manualForm.mode === 'block' ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--r-btn)',
                }}
              >
                <Lock className="h-3 w-3" />
                <span>Закрыть слот</span>
              </button>
            </div>

            {manualForm.mode === 'manual' ? (
              <>
                <input
                  type="text"
                  required
                  placeholder="Автомобиль (например: Haval F7) *"
                  value={manualForm.carModel}
                  onChange={(e) => setManualForm((p) => ({ ...p, carModel: e.target.value }))}
                  className="h-9 w-full border px-2.5 text-xs"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Имя клиента *"
                    value={manualForm.clientName}
                    onChange={(e) => setManualForm((p) => ({ ...p, clientName: e.target.value }))}
                    className="h-9 border px-2.5 text-xs"
                    style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
                  />
                  <input
                    type="tel"
                    placeholder="Телефон"
                    value={manualForm.clientPhone}
                    onChange={(e) => setManualForm((p) => ({ ...p, clientPhone: formatPhoneMask(e.target.value) }))}
                    className="h-9 border px-2.5 font-mono-tech text-xs"
                    style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
                  />
                </div>
                <select
                  value={manualForm.serviceId}
                  onChange={(e) => setManualForm((p) => ({ ...p, serviceId: e.target.value }))}
                  className="h-9 w-full border px-2.5 text-xs"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
                >
                  {currentStudio.services.map((s) => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </>
            ) : (
              <>
                <select
                  value={manualForm.durationMin}
                  onChange={(e) => setManualForm((p) => ({ ...p, durationMin: Number(e.target.value) }))}
                  className="h-9 w-full border px-2.5 text-xs"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
                >
                  <option value={60}>Закрыть на 1 час</option>
                  <option value={120}>Закрыть на 2 часа</option>
                  <option value={240}>Закрыть на 4 часа</option>
                  <option value={480}>Закрыть на весь день</option>
                </select>
                <input
                  type="text"
                  placeholder="Причина (например: уборка камеры / машина по страховке)"
                  value={manualForm.comment}
                  onChange={(e) => setManualForm((p) => ({ ...p, comment: e.target.value }))}
                  className="h-9 w-full border px-2.5 text-xs"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
                />
              </>
            )}

            <button
              type="submit"
              data-testid="grid-modal-submit"
              className="btn-machined w-full py-2.5 text-xs font-bold"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)', borderRadius: 'var(--r-btn)' }}
            >
              {manualForm.mode === 'block' ? 'Заблокировать пост' : 'Сохранить запись'}
            </button>
          </form>
        </div>
      )}

      {/* Inspect existing order / block */}
      {inspectRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div
            className="w-full max-w-md border p-5 space-y-3 shadow-2xl"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', borderRadius: 'var(--r-card)' }}
          >
            <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <h3 className="text-sm font-extrabold">
                {inspectRecord.source === 'block' ? 'Блокировка поста' : `Заказ-наряд ${inspectRecord.id}`}
              </h3>
              <button type="button" onClick={() => setInspectRecord(null)}><X className="h-4 w-4" /></button>
            </div>
            <div className="text-xs space-y-1.5">
              <div><b>Авто:</b> {inspectRecord.carModel} {inspectRecord.carPlate}</div>
              <div><b>Клиент:</b> {inspectRecord.clientName} ({inspectRecord.clientPhone})</div>
              <div><b>Пост и время:</b> {inspectRecord.bayLabel} · {inspectRecord.timeSlot}–{inspectRecord.endTime}</div>
              {inspectRecord.source !== 'block' && (
                <div><b>Сумма:</b> <span className="font-mono-tech font-bold">{formatPrice(inspectRecord.totalPrice)}</span></div>
              )}
            </div>

            {inspectRecord.source !== 'block' && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {(['new', 'in_bay', 'ready', 'completed', 'cancelled'] as AutoBookingStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      updateBookingStatus(inspectRecord.id, st)
                      setInspectRecord({ ...inspectRecord, status: st })
                    }}
                    className="border px-2.5 py-1 text-[11px] font-bold"
                    style={{
                      backgroundColor: inspectRecord.status === st ? 'var(--bg-contrast)' : 'var(--bg-primary)',
                      color: inspectRecord.status === st ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: 'var(--r-sm)',
                    }}
                  >
                    {STATUS_META[st].label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                type="button"
                onClick={() => {
                  deleteBooking(inspectRecord.id)
                  setInspectRecord(null)
                  showToast('Запись удалена')
                }}
                className="inline-flex items-center gap-1 border px-3 py-1.5 text-xs font-bold text-red-500"
                style={{ borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Удалить</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
