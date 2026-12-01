import React, { useState } from 'react'
import { Camera, CheckCircle2, ImagePlus, MessageSquare, Send, Shield, X } from 'lucide-react'
import { useAutoStudio } from '../context/AutoStudioContext'
import type { ReplyChannel } from '../types/auto'
import { formatPhoneMask } from '../utils/format'

const WORK_TYPE_OPTIONS = [
  'Локальный ремонт и окраска',
  'Оклейка плёнкой PPF',
  'Полировка / удаление царапин',
  'Удаление вмятин (PDR)',
  'Ремонт / пайка бампера',
  'Слесарный ремонт / ТО',
]

const REPLY_CHANNELS: ReplyChannel[] = ['MAX', 'Telegram', 'WhatsApp', 'Звонок']

function compressImageToDataUrl(file: File, maxDim = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '')
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = reject
      if (typeof reader.result === 'string') img.src = reader.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const PhotoEstimateSection: React.FC = () => {
  const { currentStudio, addPhotoEstimate, showToast } = useAutoStudio()
  const [photos, setPhotos] = useState<string[]>([])
  const [carModel, setCarModel] = useState('')
  const [workTypes, setWorkTypes] = useState<string[]>(
    currentStudio.presetKind === 'bodyshop'
      ? ['Локальный ремонт и окраска']
      : currentStudio.presetKind === 'detailing'
        ? ['Оклейка плёнкой PPF']
        : ['Слесарный ремонт / ТО']
  )
  const [comment, setComment] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [replyChannel, setReplyChannel] = useState<ReplyChannel>('MAX')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [submittedId, setSubmittedId] = useState<string | null>(null)

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const room = Math.max(0, 3 - photos.length)
    const slice = Array.from(files).slice(0, room)
    const encoded = await Promise.all(slice.map((f) => compressImageToDataUrl(f)))
    setPhotos((prev) => [...prev, ...encoded.filter(Boolean)].slice(0, 3))
  }

  const toggleWorkType = (label: string) => {
    setWorkTypes((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    if (!carModel.trim()) {
      setErrorMsg('Укажите марку и модель автомобиля (например, Geely Monjaro 2024).')
      return
    }
    const phoneDigits = clientPhone.replace(/\D/g, '')
    if (phoneDigits.length < 10) {
      setErrorMsg('Введите корректный номер телефона для отправки расчёта.')
      return
    }
    setSubmitting(true)
    const res = await addPhotoEstimate({
      studioId: currentStudio.id,
      studioName: currentStudio.name,
      clientName: clientName.trim() || 'Клиент с сайта',
      clientPhone,
      carModel: carModel.trim(),
      workTypes,
      comment: comment.trim(),
      replyChannel,
      photos,
    })
    setSubmitting(false)
    setSubmittedId(res.record.id)
    showToast(`Заявка ${res.record.id} отправлена мастеру`)
  }

  const resetForm = () => {
    setSubmittedId(null)
    setPhotos([])
    setCarModel('')
    setComment('')
    setClientName('')
    setClientPhone('')
    setErrorMsg(null)
  }

  return (
    <section
      id="photo-estimate"
      className="border-b py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--bg-primary)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="page-wrap grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Operational explanation */}
        <div className="lg:col-span-5">
          <h2
            className="text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl"
            style={{ color: 'var(--ink-primary)' }}
          >
            Оценка работ по фото за 10 минут
          </h2>
          <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Не нужно ехать через весь город просто на осмотр. Пришлите 1–3 фотографии повреждения или кузова — старший мастер оценит объём, срок в боксе и назовёт цену прямо в мессенджер.
          </p>

          {/* Sequential workflow steps (genuine 1 -> 2 -> 3 order) */}
          <ol className="mt-6 space-y-4 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
            <li className="flex items-start gap-3">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center font-mono-tech text-xs font-bold"
                style={{
                  backgroundColor: 'var(--bg-contrast)',
                  color: 'var(--ink-on-contrast)',
                  borderRadius: '2px',
                }}
              >
                1
              </span>
              <div className="text-xs sm:text-sm">
                <div className="font-bold" style={{ color: 'var(--ink-primary)' }}>
                  Загрузите фото детали при дневном свете
                </div>
                <div className="mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                  Подойдёт общий план элемента и 1 крупный снимок скола, вмятины или притёртости.
                </div>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center font-mono-tech text-xs font-bold"
                style={{
                  backgroundColor: 'var(--bg-contrast)',
                  color: 'var(--ink-on-contrast)',
                  borderRadius: '2px',
                }}
              >
                2
              </span>
              <div className="text-xs sm:text-sm">
                <div className="font-bold" style={{ color: 'var(--ink-primary)' }}>
                  Мастер делает расчёт за 10–15 минут
                </div>
                <div className="mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                  Определяем технологию: локальный переход, PDR без окраса, полировка или замена.
                </div>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center font-mono-tech text-xs font-bold"
                style={{
                  backgroundColor: 'var(--bg-contrast)',
                  color: 'var(--ink-on-contrast)',
                  borderRadius: '2px',
                }}
              >
                3
              </span>
              <div className="text-xs sm:text-sm">
                <div className="font-bold" style={{ color: 'var(--ink-primary)' }}>
                  Получаете смету и ближайшие окна бокса
                </div>
                <div className="mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                  Отвечаем в MAX, Telegram или WhatsApp без назойливых звонков.
                </div>
              </div>
            </li>
          </ol>

          <div
            className="mt-6 flex items-start gap-2.5 border p-3.5 text-xs"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderRadius: '4px',
            }}
          >
            <Shield className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.65} style={{ color: 'var(--accent-primary)' }} />
            <span style={{ color: 'var(--ink-secondary)' }}>
              Предварительная цена фиксируется в заказ-наряде. Изменение стоимости возможно только при выявлении скрытых дефектов под бампером после согласования с вами по фото.
            </span>
          </div>
        </div>

        {/* Right: Working Multi-Photo Upload & Estimate Form */}
        <div
          className="border p-5 sm:p-6 lg:col-span-7"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            borderRadius: '4px',
          }}
        >
          {submittedId ? (
            <div data-testid="photo-estimate-success" className="space-y-5 py-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-8 w-8 shrink-0 text-emerald-500" strokeWidth={1.75} />
                <div>
                  <h3 className="text-lg font-extrabold" style={{ color: 'var(--ink-primary)' }}>
                    Заявка на оценку принята — {submittedId}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--ink-secondary)' }}>
                    Мастер уже изучает снимки и пришлёт смету в <strong>{replyChannel}</strong> на номер{' '}
                    <span className="font-mono-tech">{clientPhone}</span>.
                  </p>
                </div>
              </div>

              <dl
                className="divide-y border text-xs"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
              >
                <div className="flex justify-between gap-2 p-3">
                  <dt style={{ color: 'var(--ink-secondary)' }}>Автомобиль</dt>
                  <dd className="font-bold" style={{ color: 'var(--ink-primary)' }}>{carModel}</dd>
                </div>
                <div className="flex justify-between gap-2 p-3">
                  <dt style={{ color: 'var(--ink-secondary)' }}>Запрошенные работы</dt>
                  <dd className="font-medium text-right" style={{ color: 'var(--ink-primary)' }}>
                    {workTypes.join(', ') || 'Осмотр'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 p-3">
                  <dt style={{ color: 'var(--ink-secondary)' }}>Прикреплено фото</dt>
                  <dd className="font-mono-tech font-bold" style={{ color: 'var(--ink-primary)' }}>
                    {photos.length} шт.
                  </dd>
                </div>
              </dl>

              {photos.length > 0 && (
                <div className="flex gap-2">
                  {photos.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`Отправленное фото ${i + 1}`}
                      className="h-16 w-24 object-cover border"
                      style={{ borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
                    />
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={resetForm}
                className="btn-machined border px-4 py-2.5 text-xs font-bold"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                  borderRadius: 'var(--r-btn)',
                }}
              >
                Отправить ещё один расчёт
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4" strokeWidth={1.65} style={{ color: 'var(--accent-primary)' }} />
                  <h3 className="text-sm font-extrabold" style={{ color: 'var(--ink-primary)' }}>
                    Форма экспресс-оценки
                  </h3>
                </div>
                <span className="font-mono-tech text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                  до 3 фото
                </span>
              </div>

              {/* Photo Dropzone & Previews */}
              <div>
                <div className="grid grid-cols-3 gap-2.5">
                  {photos.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-[4/3] overflow-hidden border"
                      style={{ borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
                    >
                      <img src={src} alt={`Фото повреждения ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotos((p) => p.filter((_, i) => i !== idx))}
                        aria-label={`Удалить фото ${idx + 1}`}
                        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center bg-black/75 text-white"
                        style={{ borderRadius: '2px' }}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}

                  {photos.length < 3 && (
                    <label
                      className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1.5 border border-dashed p-2 text-center transition-colors hover:opacity-80"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--ink-secondary)',
                        borderRadius: '3px',
                      }}
                    >
                      <ImagePlus className="h-5 w-5" strokeWidth={1.65} style={{ color: 'var(--accent-primary)' }} />
                      <span className="text-[11px] font-semibold">Добавить фото</span>
                      <input
                        data-testid="photo-estimate-file-input"
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => handleFiles(e.target.files)}
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Car Model + Client Name */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="est-car" className="block text-xs font-bold mb-1" style={{ color: 'var(--ink-primary)' }}>
                    Марка, модель и год авто *
                  </label>
                  <input
                    id="est-car"
                    data-testid="photo-estimate-car-input"
                    type="text"
                    required
                    placeholder="Например: Kia K5 2022"
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    className="h-10 w-full border px-3 text-sm"
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-primary)',
                      borderRadius: '3px',
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="est-phone" className="block text-xs font-bold mb-1" style={{ color: 'var(--ink-primary)' }}>
                    Телефон для ответа *
                  </label>
                  <input
                    id="est-phone"
                    data-testid="photo-estimate-phone-input"
                    type="tel"
                    required
                    placeholder="+7 (927) 000-00-00"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(formatPhoneMask(e.target.value))}
                    className="h-10 w-full border px-3 font-mono-tech text-sm"
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-primary)',
                      borderRadius: '3px',
                    }}
                  />
                </div>
              </div>

              {/* Work types */}
              <div>
                <div className="text-xs font-bold mb-1.5" style={{ color: 'var(--ink-primary)' }}>
                  Что требуется сделать
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {WORK_TYPE_OPTIONS.map((opt) => {
                    const active = workTypes.includes(opt)
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleWorkType(opt)}
                        className="btn-machined border px-2.5 py-1.5 text-xs font-semibold"
                        style={{
                          backgroundColor: active ? 'var(--bg-contrast)' : 'var(--bg-primary)',
                          borderColor: active ? 'var(--bg-contrast)' : 'var(--border-subtle)',
                          color: active ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
                          borderRadius: '3px',
                        }}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Name + Reply Channel */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="est-name" className="block text-xs font-bold mb-1" style={{ color: 'var(--ink-primary)' }}>
                    Ваше имя
                  </label>
                  <input
                    id="est-name"
                    type="text"
                    placeholder="Как к вам обращаться"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="h-10 w-full border px-3 text-sm"
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-primary)',
                      borderRadius: '3px',
                    }}
                  />
                </div>
                <div>
                  <div className="block text-xs font-bold mb-1" style={{ color: 'var(--ink-primary)' }}>
                    Куда прислать расчёт
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {REPLY_CHANNELS.map((ch) => {
                      const active = replyChannel === ch
                      return (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => setReplyChannel(ch)}
                          className="btn-machined h-10 border px-1 text-[11px] font-bold"
                          style={{
                            backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-primary)',
                            borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                            color: active ? '#FFFFFF' : 'var(--ink-primary)',
                            borderRadius: '3px',
                          }}
                        >
                          {ch}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="est-comment" className="block text-xs font-bold mb-1" style={{ color: 'var(--ink-primary)' }}>
                  Комментарий (детали, пожелания)
                </label>
                <textarea
                  id="est-comment"
                  rows={2}
                  placeholder="Например: нужно успеть до пятницы, трещин нет"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full border p-2.5 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-primary)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-primary)',
                    borderRadius: '3px',
                  }}
                />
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

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.65} />
                  Заявка попадает напрямую мастеру-приёмщику
                </span>
                <button
                  type="submit"
                  data-testid="photo-estimate-submit"
                  disabled={submitting}
                  className="btn-machined inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-ink)',
                    borderRadius: '3px',
                  }}
                >
                  <Send className="h-4 w-4" strokeWidth={1.65} />
                  <span>{submitting ? 'Отправка...' : 'Отправить фото мастеру'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
