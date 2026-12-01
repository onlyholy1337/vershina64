import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { DEFAULT_STUDIOS } from '../data/defaultStudios'
import type {
  AutoBookingRecord,
  AutoBookingServiceSummary,
  AutoBookingStatus,
  AutoPresetKind,
  AutoStudioConfig,
  CarClassId,
  PhotoEstimateRecord,
  ThemeId,
} from '../types/auto'
import { formatDuration, formatPrice, slugifyRu } from '../utils/format'
import { computeEndTime, getDateOptions } from '../utils/schedule'

const STUDIOS_STORAGE_KEY = 'vershina64_studios_v1'
const BOOKINGS_STORAGE_KEY = 'vershina64_bookings_v1'
const ESTIMATES_STORAGE_KEY = 'vershina64_estimates_v1'

export interface NewAutoStudioMeta {
  name: string
  presetKind: AutoPresetKind
  subnicheLabel: string
  city: 'Саратов' | 'Энгельс'
  district: string
  address: string
  landmark: string
  phone: string
  whatsappUrl: string
  telegramUrl: string
  maxUrl: string
  vkUrl: string
  rating: number
  reviewsCount: number
}

export interface AutoBookingPrefill {
  serviceIds?: string[]
  carClassId?: CarClassId
  applyPromo?: boolean
  masterName?: string
  dateIso?: string
  dateLabel?: string
  timeSlot?: string
  carModel?: string
  clientName?: string
  clientPhone?: string
  sourceEstimateId?: string
}

export type OwnerTabId =
  | 'schedule'
  | 'crm'
  | 'estimates'
  | 'pricing'
  | 'promo'
  | 'content'
  | 'settings'

interface AutoStudioContextValue {
  studios: AutoStudioConfig[]
  currentStudio: AutoStudioConfig
  currentStudioId: string
  isClientPreviewMode: boolean
  setClientPreviewMode: (val: boolean) => void
  selectStudio: (idOrSlug: string) => void
  updateCurrentStudio: (partial: Partial<AutoStudioConfig>) => void
  createOrLoadLeadPreview: (meta: NewAutoStudioMeta) => AutoStudioConfig
  resetToDefaults: () => void
  exportStudioJson: () => string
  importStudioJson: (jsonStr: string) => { ok: boolean; error?: string }

  bookings: AutoBookingRecord[]
  addBooking: (
    payload: Omit<AutoBookingRecord, 'id' | 'createdAt' | 'status' | 'endTime'> & {
      status?: AutoBookingStatus
      endTime?: string
    }
  ) => Promise<{ record: AutoBookingRecord; telegramSent: boolean }>
  updateBookingStatus: (id: string, status: AutoBookingStatus) => void
  deleteBooking: (id: string) => void

  photoEstimates: PhotoEstimateRecord[]
  addPhotoEstimate: (
    payload: Omit<PhotoEstimateRecord, 'id' | 'createdAt' | 'status' | 'estimatePriceText' | 'estimateDurationText' | 'masterComment'>
  ) => Promise<{ record: PhotoEstimateRecord; telegramSent: boolean }>
  updatePhotoEstimate: (
    id: string,
    partial: Partial<Pick<PhotoEstimateRecord, 'status' | 'estimatePriceText' | 'estimateDurationText' | 'masterComment'>>
  ) => void
  deletePhotoEstimate: (id: string) => void

  sendTelegramTest: (token: string, chatId: string) => Promise<{ ok: boolean; message: string }>
  newBookingsCount: number
  newEstimatesCount: number

  isOwnerAdminOpen: boolean
  ownerTab: OwnerTabId
  openOwnerAdmin: (tab?: OwnerTabId) => void
  closeOwnerAdmin: () => void

  bookingPrefill: AutoBookingPrefill | null
  isBookingOpen: boolean
  openBooking: (prefill?: AutoBookingPrefill) => void
  closeBooking: () => void

  selectedCarClassId: CarClassId
  setSelectedCarClassId: React.Dispatch<React.SetStateAction<CarClassId>>
  calculatorSelectedIds: string[]
  setCalculatorSelectedIds: React.Dispatch<React.SetStateAction<string[]>>
  calculatorApplyPromo: boolean
  setCalculatorApplyPromo: React.Dispatch<React.SetStateAction<boolean>>

  toastMessage: string | null
  showToast: (msg: string) => void
}

const AutoStudioContext = createContext<AutoStudioContextValue | null>(null)

function buildSeededBookings(): AutoBookingRecord[] {
  const days = getDateOptions(2)
  const today = days[0]
  const tomorrow = days[1]
  const nowIso = new Date().toISOString()

  return [
    {
      id: 'VR-4011',
      createdAt: nowIso,
      studioId: 'vershina-64',
      studioName: 'Вершина',
      clientName: 'Игорь Сергеевич',
      clientPhone: '+7 (927) 412-19-88',
      carModel: 'BMW X5 (G05)',
      carPlate: 'О412ТК64',
      carClassId: 'suv',
      clientComment: 'Доклейка элементов в бронеплёнку + полировка',
      selectedServices: [
        { id: 'srv-ppf-front', title: 'Оклейка зон риска полиуретаном PPF (с разбором)', price: 70200, durationMin: 480 },
      ],
      discountApplied: 3000,
      totalPrice: 67200,
      totalDurationMin: 480,
      masterName: 'Артём Соколов',
      bayLabel: 'Бокс №1 · Оклейка и арматурка',
      dateIso: today.iso,
      dateLabel: 'Сегодня',
      timeSlot: '10:00',
      endTime: '18:00',
      status: 'in_bay',
      source: 'website',
    },
    {
      id: 'VR-4012',
      createdAt: nowIso,
      studioId: 'vershina-64',
      studioName: 'Вершина',
      clientName: 'Максим К.',
      clientPhone: '+7 (937) 805-33-14',
      carModel: 'Hyundai Sonata 2021',
      carPlate: 'К884МН64',
      carClassId: 'sedan',
      clientComment: 'Тонировка задней полусферы Sun Control по акции',
      selectedServices: [
        { id: 'srv-tint-suncontrol', title: 'Тонировка задней полусферы плёнкой Sun Control', price: 5000, durationMin: 120 },
      ],
      discountApplied: 0,
      totalPrice: 5000,
      totalDurationMin: 120,
      masterName: 'Дмитрий Волков',
      bayLabel: 'Бокс №2 · Полировка и керамика',
      dateIso: today.iso,
      dateLabel: 'Сегодня',
      timeSlot: '11:00',
      endTime: '13:00',
      status: 'new',
      source: 'website',
    },
    {
      id: 'VR-4013',
      createdAt: nowIso,
      studioId: 'vershina-64',
      studioName: 'Вершина',
      clientName: 'Елена В.',
      clientPhone: '+7 (927) 619-70-22',
      carModel: 'Geely Monjaro 2024',
      carPlate: '',
      carClassId: 'crossover',
      clientComment: 'Химчистка салона + озонация к выходным',
      selectedServices: [
        { id: 'srv-int-clean', title: 'Детейлинг-химчистка салона', price: 13800, durationMin: 480 },
        { id: 'srv-int-ozone', title: 'Озонация салона (удаление запахов и бактерий)', price: 1000, durationMin: 60 },
      ],
      discountApplied: 0,
      totalPrice: 14800,
      totalDurationMin: 540,
      masterName: 'Сергей Никифоров',
      bayLabel: 'Бокс №3 · Салон и озонация',
      dateIso: tomorrow.iso,
      dateLabel: 'Завтра',
      timeSlot: '10:00',
      endTime: '19:00',
      status: 'new',
      source: 'website',
    },
  ]
}

function buildSeededEstimates(): PhotoEstimateRecord[] {
  const nowIso = new Date().toISOString()
  return [
    {
      id: 'EST-804',
      createdAt: nowIso,
      studioId: 'vershina-64',
      studioName: 'Вершина',
      clientName: 'Андрей К.',
      clientPhone: '+7 (927) 551-20-48',
      carModel: 'Toyota RAV4 2022',
      workTypes: ['Оклейка плёнкой PPF', 'Полировка фар и защита'],
      comment: 'Нужно оклеить переднюю часть с разбором и отполировать фары перед зимними трассами.',
      replyChannel: 'Telegram',
      photos: ['images/ba-bumper-before.jpg'],
      status: 'new',
      estimatePriceText: '56 000 – 62 000 ₽',
      estimateDurationText: '1,5 рабочих дня',
      masterComment: '',
    },
    {
      id: 'EST-803',
      createdAt: nowIso,
      studioId: 'vershina-64',
      studioName: 'Вершина',
      clientName: 'Денис П.',
      clientPhone: '+7 (937) 210-94-11',
      carModel: 'Mercedes-Benz E-Class W213',
      workTypes: ['Восстановительная полировка', 'Керамика на кузов'],
      comment: 'Тёмный лак в паутинке после щёточных моек. Хочу подготовить к зиме и закрыть керамикой.',
      replyChannel: 'MAX',
      photos: ['images/ba-polish-before.jpg'],
      status: 'priced',
      estimatePriceText: '36 000 – 40 000 ₽',
      estimateDurationText: '2 рабочих дня',
      masterComment: 'Необходим замер толщиномером на приёмке, делаем мягкую коррекцию и керамику в 2 слоя.',
    },
  ]
}

function cloneStudioPreset(base: AutoStudioConfig, meta: NewAutoStudioMeta): AutoStudioConfig {
  const idBase = slugifyRu(meta.name) || 'auto-client'
  const id = `${idBase}-${meta.presetKind}`
  const headlineByKind: Record<AutoPresetKind, string> = {
    detailing: `Детейлинг, бронеплёнка PPF и полировка в ${meta.city}е`,
    bodyshop: `Кузовной ремонт и покраска авто в ${meta.city}е`,
    sto: `Автосервис, диагностика и ТО в ${meta.city}е`,
  }
  const heroImgByKind: Record<AutoPresetKind, string> = {
    detailing: 'images/hero-detailing.jpg',
    bodyshop: 'images/hero-bodyshop.jpg',
    sto: 'images/hero-sto.jpg',
  }

  return {
    ...base,
    id,
    slug: idBase,
    presetKind: meta.presetKind,
    name: meta.name.trim(),
    subnicheLabel: meta.subnicheLabel.trim() || base.subnicheLabel,
    city: meta.city,
    district: meta.district || base.district,
    address: meta.address.trim() || base.address,
    landmark: meta.landmark.trim() || `${meta.city}, удобный заезд с улицы`,
    phone: meta.phone.trim() || base.phone,
    whatsappUrl: meta.whatsappUrl || base.whatsappUrl,
    telegramUrl: meta.telegramUrl || base.telegramUrl,
    maxUrl: meta.maxUrl || base.maxUrl,
    vkUrl: meta.vkUrl || base.vkUrl,
    rating: meta.rating || 4.9,
    reviewsCount: meta.reviewsCount || 48,
    heroTitle: headlineByKind[meta.presetKind],
    heroFact2Value: `${(meta.rating || 4.9).toFixed(1)} · ${meta.reviewsCount || 48} отзывов`,
    heroImage: heroImgByKind[meta.presetKind],
    heroGallery: [
      {
        label: base.heroGallery?.[0]?.label || 'Основной бокс',
        image: heroImgByKind[meta.presetKind],
      },
      ...(base.heroGallery?.slice(1) || []),
    ],
  }
}

function readQueryOverride(baseList: AutoStudioConfig[]): {
  overrideStudio: AutoStudioConfig | null
  previewMode: boolean
  activeId: string
} {
  if (typeof window === 'undefined') {
    return { overrideStudio: null, previewMode: false, activeId: baseList[0].id }
  }
  const params = new URLSearchParams(window.location.search)
  const presetParam = (params.get('preset') || '').toLowerCase() as AutoPresetKind | ''
  const previewMode = params.get('preview') === '1'
  const customName = params.get('name')
  const customCity = params.get('city')
  const customAddress = params.get('address')
  const customPhone = params.get('phone')
  const customRating = params.get('rating')
  const customReviews = params.get('reviews')
  const customTheme = params.get('theme') as ThemeId | null

  const matchedBase =
    baseList.find((s) => s.presetKind === presetParam) ||
    baseList.find((s) => s.id === presetParam || s.slug === presetParam) ||
    baseList[0]

  if (!customName && !previewMode && !presetParam) {
    return { overrideStudio: null, previewMode: false, activeId: baseList[0].id }
  }

  const cityNormalized: 'Саратов' | 'Энгельс' =
    customCity && customCity.toLowerCase().includes('энгельс') ? 'Энгельс' : 'Саратов'

  const baseForClone = matchedBase
  const parsedRating = customRating ? parseFloat(customRating) : baseForClone.rating
  const parsedReviews = customReviews ? parseInt(customReviews, 10) : baseForClone.reviewsCount

  if (customName) {
    const cloned = cloneStudioPreset(baseForClone, {
      name: customName,
      presetKind: presetParam || baseForClone.presetKind,
      subnicheLabel: baseForClone.subnicheLabel,
      city: cityNormalized,
      district: baseForClone.district,
      address: customAddress || baseForClone.address,
      landmark: baseForClone.landmark,
      phone: customPhone || baseForClone.phone,
      whatsappUrl: baseForClone.whatsappUrl,
      telegramUrl: baseForClone.telegramUrl,
      maxUrl: baseForClone.maxUrl,
      vkUrl: baseForClone.vkUrl,
      rating: Number.isFinite(parsedRating) ? parsedRating : baseForClone.rating,
      reviewsCount: Number.isFinite(parsedReviews) ? parsedReviews : baseForClone.reviewsCount,
    })
    if (customTheme) cloned.themeId = customTheme
    return { overrideStudio: cloned, previewMode, activeId: cloned.id }
  }

  const updatedBase = customTheme ? { ...matchedBase, themeId: customTheme } : matchedBase
  return {
    overrideStudio: customTheme ? updatedBase : null,
    previewMode,
    activeId: updatedBase.id,
  }
}

async function postTelegramText(token: string, chatId: string, text: string): Promise<boolean> {
  if (!token.trim() || !chatId.trim()) return false
  try {
    const res = await fetch(`https://api.telegram.org/bot${token.trim()}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId.trim(),
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    })
    return res.ok
  } catch {
    return false
  }
}

export const AutoStudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialData = useMemo(() => {
    let loadedStudios: AutoStudioConfig[] = DEFAULT_STUDIOS
    try {
      const saved = localStorage.getItem(STUDIOS_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) loadedStudios = parsed
      }
    } catch {
      // ignore corrupted storage
    }

    const q = readQueryOverride(loadedStudios)
    if (q.overrideStudio) {
      const idx = loadedStudios.findIndex((s) => s.id === q.overrideStudio!.id)
      if (idx >= 0) {
        loadedStudios = loadedStudios.map((s, i) => (i === idx ? q.overrideStudio! : s))
      } else {
        loadedStudios = [q.overrideStudio, ...loadedStudios]
      }
    }

    let loadedBookings: AutoBookingRecord[] = buildSeededBookings()
    try {
      const savedB = localStorage.getItem(BOOKINGS_STORAGE_KEY)
      if (savedB) {
        const parsed = JSON.parse(savedB)
        if (Array.isArray(parsed)) loadedBookings = parsed
      }
    } catch {
      // ignore
    }

    let loadedEstimates: PhotoEstimateRecord[] = buildSeededEstimates()
    try {
      const savedE = localStorage.getItem(ESTIMATES_STORAGE_KEY)
      if (savedE) {
        const parsed = JSON.parse(savedE)
        if (Array.isArray(parsed)) loadedEstimates = parsed
      }
    } catch {
      // ignore
    }

    return {
      studios: loadedStudios,
      activeId: q.activeId,
      previewMode: q.previewMode,
      bookings: loadedBookings,
      estimates: loadedEstimates,
    }
  }, [])

  const [studios, setStudios] = useState<AutoStudioConfig[]>(initialData.studios)
  const [currentStudioId, setCurrentStudioId] = useState<string>(initialData.activeId)
  const [isClientPreviewMode, setClientPreviewMode] = useState<boolean>(initialData.previewMode)
  const [bookings, setBookings] = useState<AutoBookingRecord[]>(initialData.bookings)
  const [photoEstimates, setPhotoEstimates] = useState<PhotoEstimateRecord[]>(initialData.estimates)

  const [isOwnerAdminOpen, setOwnerAdminOpen] = useState(false)
  const [ownerTab, setOwnerTab] = useState<OwnerTabId>('schedule')
  const [isBookingOpen, setBookingOpen] = useState(false)
  const [bookingPrefill, setBookingPrefill] = useState<AutoBookingPrefill | null>(null)

  const [selectedCarClassId, setSelectedCarClassId] = useState<CarClassId>('crossover')
  const [calculatorSelectedIds, setCalculatorSelectedIds] = useState<string[]>(['srv-ppf-front'])
  const [calculatorApplyPromo, setCalculatorApplyPromo] = useState(true)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const currentStudio = useMemo(
    () => studios.find((s) => s.id === currentStudioId) || studios[0],
    [studios, currentStudioId]
  )

  useEffect(() => {
    try {
      localStorage.setItem(STUDIOS_STORAGE_KEY, JSON.stringify(studios))
    } catch {
      // ignore quota
    }
  }, [studios])

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings))
    } catch {
      // ignore quota
    }
  }, [bookings])

  useEffect(() => {
    try {
      localStorage.setItem(ESTIMATES_STORAGE_KEY, JSON.stringify(photoEstimates))
    } catch {
      // ignore quota
    }
  }, [photoEstimates])

  // Sync default selected service when preset changes
  useEffect(() => {
    if (currentStudio.presetKind === 'detailing') {
      setCalculatorSelectedIds(['srv-ppf-front'])
    } else if (currentStudio.presetKind === 'bodyshop') {
      setCalculatorSelectedIds(['srv-body-bumper'])
    } else {
      setCalculatorSelectedIds(['srv-sto-diag', 'srv-sto-to'])
    }
    document.title = `${currentStudio.name} — ${currentStudio.subnicheLabel} (${currentStudio.city})`
  }, [currentStudio.id, currentStudio.name, currentStudio.presetKind, currentStudio.subnicheLabel, currentStudio.city])

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg)
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev))
    }, 2400)
  }, [])

  const selectStudio = useCallback((idOrSlug: string) => {
    const found = studios.find((s) => s.id === idOrSlug || s.slug === idOrSlug)
    if (found) setCurrentStudioId(found.id)
  }, [studios])

  const updateCurrentStudio = useCallback(
    (partial: Partial<AutoStudioConfig>) => {
      setStudios((prev) => prev.map((s) => (s.id === currentStudio.id ? { ...s, ...partial } : s)))
    },
    [currentStudio.id]
  )

  const createOrLoadLeadPreview = useCallback(
    (meta: NewAutoStudioMeta): AutoStudioConfig => {
      const base = studios.find((s) => s.presetKind === meta.presetKind) || studios[0]
      const cloned = cloneStudioPreset(base, meta)
      setStudios((prev) => {
        const exists = prev.some((x) => x.id === cloned.id)
        return exists ? prev.map((x) => (x.id === cloned.id ? cloned : x)) : [cloned, ...prev]
      })
      setCurrentStudioId(cloned.id)
      showToast(`Загружен прототип для «${cloned.name}»`)
      return cloned
    },
    [studios, showToast]
  )

  const resetToDefaults = useCallback(() => {
    localStorage.removeItem(STUDIOS_STORAGE_KEY)
    localStorage.removeItem(BOOKINGS_STORAGE_KEY)
    localStorage.removeItem(ESTIMATES_STORAGE_KEY)
    setStudios(DEFAULT_STUDIOS)
    setCurrentStudioId(DEFAULT_STUDIOS[0].id)
    setBookings(buildSeededBookings())
    setPhotoEstimates(buildSeededEstimates())
    showToast('Настройки и демо-данные сброшены к эталонным')
  }, [showToast])

  const exportStudioJson = useCallback(() => JSON.stringify(currentStudio, null, 2), [currentStudio])

  const importStudioJson = useCallback(
    (jsonStr: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonStr) as AutoStudioConfig
        if (!parsed || typeof parsed.name !== 'string' || !Array.isArray(parsed.services)) {
          return { ok: false, error: 'Неверная структура JSON автостудии' }
        }
        updateCurrentStudio(parsed)
        showToast('Конфигурация импортирована')
        return { ok: true }
      } catch {
        return { ok: false, error: 'Ошибка синтаксиса JSON' }
      }
    },
    [updateCurrentStudio, showToast]
  )

  const addBooking = useCallback(
    async (
      payload: Omit<AutoBookingRecord, 'id' | 'createdAt' | 'status' | 'endTime'> & {
        status?: AutoBookingStatus
        endTime?: string
      }
    ): Promise<{ record: AutoBookingRecord; telegramSent: boolean }> => {
      const id = `AV-${Math.floor(4100 + Math.random() * 5800)}`
      const record: AutoBookingRecord = {
        ...payload,
        id,
        createdAt: new Date().toISOString(),
        status: payload.status ?? 'new',
        endTime: payload.endTime ?? computeEndTime(payload.timeSlot, payload.totalDurationMin),
      }
      setBookings((prev) => [record, ...prev])

      if (payload.source !== 'block' && currentStudio.telegramBotToken && currentStudio.telegramChatId) {
        const srvText = payload.selectedServices
          .map((s: AutoBookingServiceSummary) => `• ${s.title} (${formatPrice(s.price)})`)
          .join('\n')
        const msg =
          `<b>Новая запись в бокс (${currentStudio.name})</b>\n` +
          `Заказ-наряд: <code>${id}</code>\n` +
          `Авто: <b>${payload.carModel || 'Не указано'}</b>\n` +
          `Клиент: ${payload.clientName} (${payload.clientPhone})\n` +
          `Время: ${payload.dateLabel}, ${payload.timeSlot} · ${payload.bayLabel}\n` +
          `${srvText}\n` +
          `Итого: <b>${formatPrice(payload.totalPrice)}</b> (${formatDuration(payload.totalDurationMin)})`
        const telegramSent = await postTelegramText(
          currentStudio.telegramBotToken,
          currentStudio.telegramChatId,
          msg
        )
        return { record, telegramSent }
      }

      return { record, telegramSent: false }
    },
    [currentStudio]
  )

  const updateBookingStatus = useCallback((id: string, status: AutoBookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)))
  }, [])

  const deleteBooking = useCallback((id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id))
  }, [])

  const addPhotoEstimate = useCallback(
    async (
      payload: Omit<
        PhotoEstimateRecord,
        'id' | 'createdAt' | 'status' | 'estimatePriceText' | 'estimateDurationText' | 'masterComment'
      >
    ): Promise<{ record: PhotoEstimateRecord; telegramSent: boolean }> => {
      const id = `EST-${Math.floor(810 + Math.random() * 900)}`
      const record: PhotoEstimateRecord = {
        ...payload,
        id,
        createdAt: new Date().toISOString(),
        status: 'new',
        estimatePriceText: '',
        estimateDurationText: '',
        masterComment: '',
      }
      setPhotoEstimates((prev) => [record, ...prev])

      let telegramSent = false
      if (currentStudio.telegramBotToken && currentStudio.telegramChatId) {
        const msg =
          `<b>Заявка на оценку по фото (${currentStudio.name})</b>\n` +
          `Заявка: <code>${id}</code>\n` +
          `Авто: <b>${payload.carModel}</b>\n` +
          `Работы: ${payload.workTypes.join(', ') || 'Консультация'}\n` +
          `Клиент: ${payload.clientName || 'Клиент'} · ${payload.clientPhone}\n` +
          `Ответить в: <b>${payload.replyChannel}</b>\n` +
          `Фото прикреплено: ${payload.photos.length} шт.\n` +
          (payload.comment ? `Комментарий: ${payload.comment}` : '')
        telegramSent = await postTelegramText(
          currentStudio.telegramBotToken,
          currentStudio.telegramChatId,
          msg
        )
      }
      return { record, telegramSent }
    },
    [currentStudio]
  )

  const updatePhotoEstimate = useCallback(
    (
      id: string,
      partial: Partial<Pick<PhotoEstimateRecord, 'status' | 'estimatePriceText' | 'estimateDurationText' | 'masterComment'>>
    ) => {
      setPhotoEstimates((prev) => prev.map((e) => (e.id === id ? { ...e, ...partial } : e)))
    },
    []
  )

  const deletePhotoEstimate = useCallback((id: string) => {
    setPhotoEstimates((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const sendTelegramTest = useCallback(
    async (token: string, chatId: string): Promise<{ ok: boolean; message: string }> => {
      if (!token.trim() || !chatId.trim()) {
        return { ok: false, message: 'Укажите Bot Token и Chat ID' }
      }
      const ok = await postTelegramText(
        token,
        chatId,
        `Тестовое уведомление от <b>${currentStudio.name}</b> (${currentStudio.city}). Заявки в бокс и оценка по фото подключены.`
      )
      return ok
        ? { ok: true, message: 'Сообщение отправлено в Telegram' }
        : { ok: false, message: 'Telegram API отклонил запрос (проверьте токен и Chat ID)' }
    },
    [currentStudio.name, currentStudio.city]
  )

  const newBookingsCount = useMemo(
    () => bookings.filter((b) => b.studioId === currentStudio.id && b.status === 'new').length,
    [bookings, currentStudio.id]
  )

  const newEstimatesCount = useMemo(
    () => photoEstimates.filter((e) => e.studioId === currentStudio.id && e.status === 'new').length,
    [photoEstimates, currentStudio.id]
  )

  const openOwnerAdmin = useCallback((tab: OwnerTabId = 'schedule') => {
    setOwnerTab(tab)
    setOwnerAdminOpen(true)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const closeOwnerAdmin = useCallback(() => {
    setOwnerAdminOpen(false)
  }, [])

  const openBooking = useCallback((prefill?: AutoBookingPrefill) => {
    setBookingPrefill(prefill ?? null)
    setBookingOpen(true)
  }, [])

  const closeBooking = useCallback(() => {
    setBookingOpen(false)
  }, [])

  const value: AutoStudioContextValue = {
    studios,
    currentStudio,
    currentStudioId: currentStudio.id,
    isClientPreviewMode,
    setClientPreviewMode,
    selectStudio,
    updateCurrentStudio,
    createOrLoadLeadPreview,
    resetToDefaults,
    exportStudioJson,
    importStudioJson,
    bookings,
    addBooking,
    updateBookingStatus,
    deleteBooking,
    photoEstimates,
    addPhotoEstimate,
    updatePhotoEstimate,
    deletePhotoEstimate,
    sendTelegramTest,
    newBookingsCount,
    newEstimatesCount,
    isOwnerAdminOpen,
    ownerTab,
    openOwnerAdmin,
    closeOwnerAdmin,
    bookingPrefill,
    isBookingOpen,
    openBooking,
    closeBooking,
    selectedCarClassId,
    setSelectedCarClassId,
    calculatorSelectedIds,
    setCalculatorSelectedIds,
    calculatorApplyPromo,
    setCalculatorApplyPromo,
    toastMessage,
    showToast,
  }

  return <AutoStudioContext.Provider value={value}>{children}</AutoStudioContext.Provider>
}

export function useAutoStudio(): AutoStudioContextValue {
  const ctx = useContext(AutoStudioContext)
  if (!ctx) throw new Error('useAutoStudio must be used inside AutoStudioProvider')
  return ctx
}
