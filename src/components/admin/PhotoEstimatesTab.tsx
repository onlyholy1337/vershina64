import React, { useMemo, useState } from 'react'
import { CalendarPlus, Check, Copy, Trash2, X } from 'lucide-react'
import { useAutoStudio } from '../../context/AutoStudioContext'
import type { PhotoEstimateRecord, PhotoEstimateStatus } from '../../types/auto'

const EST_STATUS_LABEL: Record<PhotoEstimateStatus, string> = {
  new: 'Ожидает расчёта',
  priced: 'Расчёт отправлен',
  booked: 'Переведена в бокс',
  archived: 'Архив',
}

export const PhotoEstimatesTab: React.FC = () => {
  const {
    currentStudio,
    photoEstimates,
    updatePhotoEstimate,
    deletePhotoEstimate,
    openBooking,
    closeOwnerAdmin,
    showToast,
  } = useAutoStudio()
  const [zoomPhoto, setZoomPhoto] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const items = useMemo(
    () => photoEstimates.filter((e) => e.studioId === currentStudio.id),
    [photoEstimates, currentStudio.id]
  )

  const copyClientReply = async (est: PhotoEstimateRecord) => {
    const price = est.estimatePriceText.trim() || 'уточним после осмотра'
    const dur = est.estimateDurationText.trim() || '1–2 рабочих дня'
    const msg =
      `Здравствуйте, ${est.clientName}! Посмотрели фото по ${est.carModel} (${est.workTypes.join(', ')}).\n` +
      `Предварительная стоимость: ${price}, срок работы в боксе: ${dur}.\n` +
      (est.masterComment ? `Комментарий мастера: ${est.masterComment}\n` : '') +
      `Если удобно — могу забронировать свободный пост на завтра или ближайшие дни.`
    try {
      await navigator.clipboard.writeText(msg)
      setCopiedId(est.id)
      if (est.status === 'new') updatePhotoEstimate(est.id, { status: 'priced' })
      showToast(`Ответ для ${est.replyChannel} скопирован`)
      window.setTimeout(() => setCopiedId((prev) => (prev === est.id ? null : prev)), 2000)
    } catch {
      showToast('Не удалось скопировать')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold">Входящие заявки на оценку по фото</h2>
          <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
            Укажите вилку цены и срок — скопируйте готовый ответ в MAX / Telegram или переведите в запись.
          </p>
        </div>
        <span className="font-mono-tech text-xs font-bold">Всего заявок: {items.length}</span>
      </div>

      {items.length === 0 ? (
        <div className="border p-6 text-center text-sm" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '4px' }}>
          Пока нет заявок на оценку по фото.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((est) => (
            <article
              key={est.id}
              data-testid={`estimate-card-${est.id}`}
              className="border p-4 sm:p-5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: est.status === 'new' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                borderRadius: '4px',
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech text-xs font-extrabold">{est.id}</span>
                    <span className="text-sm font-extrabold">{est.carModel}</span>
                    <span
                      className="px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: est.status === 'new' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        color: est.status === 'new' ? 'var(--accent-primary)' : 'var(--ink-primary)',
                        borderRadius: '2px',
                      }}
                    >
                      {EST_STATUS_LABEL[est.status]}
                    </span>
                  </div>
                  <div className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    {est.clientName} · <span className="font-mono-tech">{est.clientPhone}</span> · Ответ в <b>{est.replyChannel}</b>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={est.status}
                    onChange={(e) => updatePhotoEstimate(est.id, { status: e.target.value as PhotoEstimateStatus })}
                    className="h-8 border px-2 text-xs font-bold"
                    style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                  >
                    {Object.entries(EST_STATUS_LABEL).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => deletePhotoEstimate(est.id)}
                    aria-label={`Удалить ${est.id}`}
                    className="p-1.5 border opacity-65 hover:opacity-100"
                    style={{ borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-12">
                {/* Photos */}
                <div className="lg:col-span-4 flex flex-wrap gap-2">
                  {est.photos.length === 0 ? (
                    <div className="border border-dashed p-3 text-xs w-full" style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-secondary)' }}>
                      Клиент отправил описание без фото
                    </div>
                  ) : (
                    est.photos.map((src, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setZoomPhoto(src)}
                        className="h-24 w-32 overflow-hidden border"
                        style={{ borderColor: 'var(--border-strong)', borderRadius: '3px' }}
                      >
                        <img src={src} alt={`${est.carModel} фото ${idx + 1}`} className="h-full w-full object-cover" />
                      </button>
                    ))
                  )}
                </div>

                {/* Details + Master estimate inputs */}
                <div className="lg:col-span-8 space-y-3 text-xs">
                  <div>
                    <b>Работы:</b> {est.workTypes.join(', ') || 'Осмотр'}
                  </div>
                  {est.comment && (
                    <div style={{ color: 'var(--ink-secondary)' }}>
                      <b>Комментарий клиента:</b> {est.comment}
                    </div>
                  )}

                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Оценка цены (напр. 14 000 – 16 500 ₽)"
                      value={est.estimatePriceText}
                      onChange={(e) => updatePhotoEstimate(est.id, { estimatePriceText: e.target.value })}
                      className="h-9 border px-2.5 font-mono-tech text-xs"
                      style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                    />
                    <input
                      type="text"
                      placeholder="Срок в боксе (напр. 2 дня)"
                      value={est.estimateDurationText}
                      onChange={(e) => updatePhotoEstimate(est.id, { estimateDurationText: e.target.value })}
                      className="h-9 border px-2.5 text-xs"
                      style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Пометка мастера для ответа клиенту..."
                    value={est.masterComment}
                    onChange={(e) => updatePhotoEstimate(est.id, { masterComment: e.target.value })}
                    className="h-9 w-full border px-2.5 text-xs"
                    style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                  />

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => copyClientReply(est)}
                      className="btn-machined inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-bold"
                      style={{ borderColor: 'var(--border-strong)', borderRadius: '3px' }}
                    >
                      {copiedId === est.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>Скопировать ответ для {est.replyChannel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeOwnerAdmin()
                        openBooking({
                          carModel: est.carModel,
                          clientName: est.clientName,
                          clientPhone: est.clientPhone,
                          sourceEstimateId: est.id,
                        })
                      }}
                      className="btn-machined inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold"
                      style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF', borderRadius: '3px' }}
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      <span>Перевести в запись в бокс</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {zoomPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setZoomPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setZoomPhoto(null)}
            className="absolute right-4 top-4 bg-white/15 p-2 text-white"
            style={{ borderRadius: '3px' }}
          >
            <X className="h-5 w-5" />
          </button>
          <img src={zoomPhoto} alt="Увеличенное фото" className="max-h-[88vh] max-w-full object-contain" />
        </div>
      )}
    </div>
  )
}
