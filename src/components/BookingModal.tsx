import React, { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Clock, ShieldCheck, X } from 'lucide-react'
import { useAutoStudio } from '../context/AutoStudioContext'
import type { AutoBookingRecord, CarClassId } from '../types/auto'
import {
  calculatePromoDiscount,
  computeAdjustedServicePrice,
  formatDuration,
  formatPhoneMask,
  formatPrice,
} from '../utils/format'
import { findSlotConflict, getBayTimeGrid, getDateOptions } from '../utils/schedule'

export const BookingModal: React.FC = () => {
  const {
    currentStudio,
    isBookingOpen,
    closeBooking,
    bookingPrefill,
    bookings,
    addBooking,
    selectedCarClassId,
    calculatorSelectedIds,
    calculatorApplyPromo,
    updatePhotoEstimate,
    showToast,
  } = useAutoStudio()

  const dateOptions = useMemo(() => getDateOptions(7), [])
  const timeGrid = useMemo(() => getBayTimeGrid(), [])

  const [carClassId, setCarClassId] = useState<CarClassId>(selectedCarClassId)
  const [selectedIds, setSelectedIds] = useState<string[]>(calculatorSelectedIds)
  const [applyPromo, setApplyPromo] = useState(calculatorApplyPromo)
  const [masterName, setMasterName] = useState(currentStudio.masters[0]?.name ?? '')
  const [dateIso, setDateIso] = useState(dateOptions[0].iso)
  const [timeSlot, setTimeSlot] = useState('10:00')
  const [carModel, setCarModel] = useState('')
  const [carPlate, setCarPlate] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [clientComment, setClientComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [createdRecord, setCreatedRecord] = useState<AutoBookingRecord | null>(null)

  useEffect(() => {
    if (!isBookingOpen) return
    setCreatedRecord(null)
    setErrorMsg(null)
    setCarClassId(bookingPrefill?.carClassId ?? selectedCarClassId)
    setSelectedIds(
      bookingPrefill?.serviceIds && bookingPrefill.serviceIds.length > 0
        ? bookingPrefill.serviceIds
        : calculatorSelectedIds.length > 0
          ? calculatorSelectedIds
          : [currentStudio.services[0]?.id].filter(Boolean)
    )
    setApplyPromo(bookingPrefill?.applyPromo ?? calculatorApplyPromo)
    setMasterName(bookingPrefill?.masterName ?? currentStudio.masters[0]?.name ?? '')
    setDateIso(bookingPrefill?.dateIso ?? dateOptions[0].iso)
    setTimeSlot(bookingPrefill?.timeSlot ?? '10:00')
    setCarModel(bookingPrefill?.carModel ?? '')
    setClientName(bookingPrefill?.clientName ?? '')
    setClientPhone(bookingPrefill?.clientPhone ?? '')
    setClientComment('')
  }, [isBookingOpen, bookingPrefill, currentStudio, selectedCarClassId, calculatorSelectedIds, calculatorApplyPromo, dateOptions])

  if (!isBookingOpen) return null

  const currentCarClass =
    currentStudio.carClasses.find((c) => c.id === carClassId) ?? currentStudio.carClasses[0]
  const currentMaster =
    currentStudio.masters.find((m) => m.name === masterName) ?? currentStudio.masters[0]

  const chosenServices = currentStudio.services.filter((s) => selectedIds.includes(s.id))
  const subtotal = chosenServices.reduce(
    (sum, s) => sum + computeAdjustedServicePrice(s, currentCarClass),
    0
  )
  const totalDuration = Math.max(
    60,
    chosenServices.reduce((sum, s) => sum + s.durationMin, 0)
  )
  const discount = calculatePromoDiscount(
    subtotal,
    applyPromo && currentStudio.promoEnabled,
    currentStudio.promoType,
    currentStudio.promoValue
  )
  const finalPrice = Math.max(0, subtotal - discount)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (chosenServices.length === 0) {
      setErrorMsg('Выберите минимум одну услугу для записи.')
      return
    }
    if (!carModel.trim()) {
      setErrorMsg('Укажите марку и модель автомобиля.')
      return
    }
    if (!clientName.trim()) {
      setErrorMsg('Укажите имя для заказ-наряда.')
      return
    }
    if (clientPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Введите корректный контактный номер телефона.')
      return
    }
    if (
      findSlotConflict(
        bookings,
        currentStudio.id,
        currentMaster.name,
        dateIso,
        timeSlot,
        totalDuration
      )
    ) {
      setErrorMsg('Выбранный час уже занят. Выберите другое свободное время.')
      return
    }

    setSubmitting(true)
    const dateLabel = dateOptions.find((d) => d.iso === dateIso)?.shortLabel ?? dateIso
    const res = await addBooking({
      studioId: currentStudio.id,
      studioName: currentStudio.name,
      clientName: clientName.trim(),
      clientPhone,
      carModel: carModel.trim(),
      carPlate: carPlate.trim().toUpperCase(),
      carClassId,
      clientComment: clientComment.trim(),
      selectedServices: chosenServices.map((s) => ({
        id: s.id,
        title: s.title,
        price: computeAdjustedServicePrice(s, currentCarClass),
        durationMin: s.durationMin,
      })),
      discountApplied: discount,
      totalPrice: finalPrice,
      totalDurationMin: totalDuration,
      masterName: currentMaster.name,
      bayLabel: currentMaster.bayLabel,
      dateIso,
      dateLabel,
      timeSlot,
      source: bookingPrefill?.sourceEstimateId ? 'photo_estimate' : 'website',
    })

    if (bookingPrefill?.sourceEstimateId) {
      updatePhotoEstimate(bookingPrefill.sourceEstimateId, { status: 'booked' })
    }

    setSubmitting(false)
    setCreatedRecord(res.record)
    showToast(`Бронь поста ${res.record.id} оформлена`)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Запись на пост"
    >
      <div
        className="relative my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto border p-5 sm:p-6 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-strong)',
          color: 'var(--ink-primary)',
          borderRadius: '4px',
        }}
      >
        <div className="flex items-start justify-between gap-4 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <h2 className="text-lg font-extrabold sm:text-xl">Запись в бокс — {currentStudio.name}</h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {currentStudio.city}, {currentStudio.address}
            </p>
          </div>
          <button
            type="button"
            onClick={closeBooking}
            aria-label="Закрыть окно записи"
            className="flex h-8 w-8 items-center justify-center border"
            style={{ borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {createdRecord ? (
          <div data-testid="booking-confirmation" className="py-6 space-y-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 shrink-0" strokeWidth={1.75} />
              <div>
                <h3 className="text-lg font-extrabold">Пост забронирован</h3>
                <div className="font-mono-tech text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  Заказ-наряд {createdRecord.id}
                </div>
              </div>
            </div>

            <dl className="divide-y border text-xs sm:text-sm" style={{ borderColor: 'var(--border-subtle)', borderRadius: '3px' }}>
              <div className="flex justify-between gap-2 p-3">
                <dt style={{ color: 'var(--ink-secondary)' }}>Автомобиль</dt>
                <dd className="font-bold">{createdRecord.carModel}</dd>
              </div>
              <div className="flex justify-between gap-2 p-3">
                <dt style={{ color: 'var(--ink-secondary)' }}>Пост и мастер</dt>
                <dd className="font-semibold text-right">{createdRecord.bayLabel} · {createdRecord.masterName}</dd>
              </div>
              <div className="flex justify-between gap-2 p-3">
                <dt style={{ color: 'var(--ink-secondary)' }}>Дата и время</dt>
                <dd className="font-mono-tech font-bold">{createdRecord.dateLabel}, {createdRecord.timeSlot}</dd>
              </div>
              <div className="flex justify-between gap-2 p-3">
                <dt style={{ color: 'var(--ink-secondary)' }}>Ориентировочная сумма</dt>
                <dd className="font-mono-tech font-extrabold">{formatPrice(createdRecord.totalPrice)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={closeBooking}
              className="btn-machined w-full py-3 text-sm font-bold"
              style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF', borderRadius: '3px' }}
            >
              Готово
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {/* Car Class + Model */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold mb-1">Класс авто</label>
                <select
                  value={carClassId}
                  onChange={(e) => setCarClassId(e.target.value as CarClassId)}
                  className="h-10 w-full border px-2.5 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                >
                  {currentStudio.carClasses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Марка и модель *</label>
                <input
                  data-testid="booking-car-input"
                  type="text"
                  required
                  placeholder="Например: BMW X5"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  className="h-10 w-full border px-3 text-sm"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Госномер (по желанию)</label>
                <input
                  type="text"
                  placeholder="А777АА64"
                  value={carPlate}
                  onChange={(e) => setCarPlate(e.target.value)}
                  className="h-10 w-full border px-3 font-mono-tech text-sm uppercase"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                />
              </div>
            </div>

            {/* Bay / Master */}
            <div>
              <label className="block text-xs font-bold mb-1.5">Пост и мастер</label>
              <div className="grid gap-2 sm:grid-cols-3">
                {currentStudio.masters.map((m) => {
                  const active = m.name === currentMaster.name
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMasterName(m.name)}
                      className="btn-machined border p-2.5 text-left"
                      style={{
                        backgroundColor: active ? 'var(--bg-contrast)' : 'var(--bg-primary)',
                        borderColor: active ? 'var(--bg-contrast)' : 'var(--border-subtle)',
                        color: active ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                        borderRadius: '3px',
                      }}
                    >
                      <div className="font-mono-tech text-[10px] opacity-80">{m.bayLabel}</div>
                      <div className="mt-0.5 text-xs font-bold">{m.name}</div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Date Picker */}
            <div>
              <label className="block text-xs font-bold mb-1.5">Дата заезда</label>
              <div className="flex flex-wrap gap-1.5">
                {dateOptions.map((d) => {
                  const active = d.iso === dateIso
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setDateIso(d.iso)}
                      className="btn-machined border px-2.5 py-1.5 text-xs font-semibold"
                      style={{
                        backgroundColor: active ? 'var(--bg-contrast)' : 'var(--bg-primary)',
                        borderColor: active ? 'var(--bg-contrast)' : 'var(--border-subtle)',
                        color: active ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                        borderRadius: '3px',
                      }}
                    >
                      {d.shortLabel}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Time Slots with live conflict checking */}
            <div>
              <label className="block text-xs font-bold mb-1.5">
                Время заезда ({currentMaster.bayLabel})
              </label>
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                {timeGrid.map((slot) => {
                  const conflict = findSlotConflict(
                    bookings,
                    currentStudio.id,
                    currentMaster.name,
                    dateIso,
                    slot,
                    totalDuration
                  )
                  const active = timeSlot === slot && !conflict
                  return (
                    <button
                      key={slot}
                      type="button"
                      data-testid={`booking-slot-${slot}`}
                      disabled={Boolean(conflict)}
                      onClick={() => setTimeSlot(slot)}
                      className="btn-machined border py-2 text-center font-mono-tech text-xs font-bold disabled:opacity-40 disabled:line-through"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-primary)',
                        borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        color: active ? '#FFFFFF' : 'var(--ink-primary)',
                        borderRadius: '3px',
                      }}
                      title={conflict ? 'Пост занят или заблокирован в это время' : `Свободно в ${slot}`}
                    >
                      {slot}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Client details */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold mb-1">Ваше имя *</label>
                <input
                  data-testid="booking-name-input"
                  type="text"
                  required
                  placeholder="Алексей"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="h-10 w-full border px-3 text-sm"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Телефон *</label>
                <input
                  data-testid="booking-phone-input"
                  type="tel"
                  required
                  placeholder="+7 (927) 000-00-00"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(formatPhoneMask(e.target.value))}
                  className="h-10 w-full border px-3 font-mono-tech text-sm"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                />
              </div>
            </div>

            {/* Summary */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 border p-3 text-xs"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
            >
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  Услуг: <b>{chosenServices.length}</b> · <span className="font-mono-tech">{formatDuration(totalDuration)}</span>
                </span>
              </div>
              <div className="font-mono-tech text-base font-extrabold">{formatPrice(finalPrice)}</div>
            </div>

            {errorMsg && (
              <div
                className="border p-2.5 text-xs font-semibold"
                style={{
                  borderColor: 'var(--accent-primary)',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  borderRadius: '3px',
                }}
              >
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                <ShieldCheck className="h-3.5 w-3.5" />
                Без предоплаты онлайн
              </span>
              <button
                type="submit"
                data-testid="booking-submit-btn"
                disabled={submitting}
                className="btn-machined px-5 py-2.5 text-sm font-bold disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)', borderRadius: '3px' }}
              >
                {submitting ? 'Сохранение...' : 'Подтвердить бронь поста'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
