import type {
  AutoPresetKind,
  AutoServiceItem,
  AutoStudioConfig,
  CarClassConfig,
  PromoType,
} from '../types/auto'

export function formatPrice(amount: number): string {
  const rounded = Math.round(amount / 100) * 100
  return `${new Intl.NumberFormat('ru-RU').format(rounded)} ₽`
}

export function formatExactPrice(amount: number): string {
  return `${new Intl.NumberFormat('ru-RU').format(Math.round(amount))} ₽`
}

export function formatDuration(minutes: number): string {
  if (minutes <= 0) return '—'
  if (minutes >= 480) {
    const days = Math.max(1, Math.round(minutes / 480))
    if (days === 1) return '1 рабочий день'
    if (days <= 4) return `${days} дня`
    return `${days} дней`
  }
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} мин`
  if (m === 0) return `${h} ч`
  return `${h} ч ${m} мин`
}

export function computeAdjustedServicePrice(service: AutoServiceItem, carClass: CarClassConfig): number {
  return Math.round((service.basePrice * carClass.multiplier) / 100) * 100
}

export function calculatePromoDiscount(
  subtotal: number,
  enabled: boolean,
  promoType: PromoType,
  promoValue: number
): number {
  if (!enabled || subtotal <= 0 || promoType === 'none' || promoType === 'gift') return 0
  if (promoType === 'fixed_rub') return Math.min(subtotal, Math.max(0, promoValue))
  if (promoType === 'percent') return Math.round(((subtotal * Math.min(50, Math.max(0, promoValue))) / 100) / 100) * 100
  return 0
}

export function formatPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  let clean = digits
  if (clean.startsWith('8')) clean = '7' + clean.slice(1)
  if (clean && !clean.startsWith('7')) clean = '7' + clean
  if (!clean) return ''
  const body = clean.slice(1, 11)
  let out = '+7'
  if (body.length > 0) out += ` (${body.slice(0, 3)}`
  if (body.length >= 3) out += ')'
  if (body.length > 3) out += ` ${body.slice(3, 6)}`
  if (body.length > 6) out += `-${body.slice(6, 8)}`
  if (body.length > 8) out += `-${body.slice(8, 10)}`
  return out
}

export function slugifyRu(text: string): string {
  const map: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
    и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
    с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
    ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  }
  return text
    .toLowerCase()
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function buildClientPreviewUrl(studio: AutoStudioConfig): string {
  const url = new URL(window.location.href)
  url.search = ''
  url.searchParams.set('preset', studio.presetKind)
  url.searchParams.set('preview', '1')
  url.searchParams.set('name', studio.name)
  url.searchParams.set('city', studio.city)
  url.searchParams.set('address', studio.address)
  url.searchParams.set('phone', studio.phone)
  url.searchParams.set('rating', studio.rating.toFixed(1))
  url.searchParams.set('reviews', String(studio.reviewsCount))
  url.searchParams.set('theme', studio.themeId)
  return url.toString()
}

export interface OutreachPitchContext {
  studio: AutoStudioConfig
  deadDomain?: string
  siteStatus?: string
  isAdvertiser?: boolean
}

export function buildAutoOutreachPitch(ctx: OutreachPitchContext, variant: 0 | 1 | 2 = 0): string {
  const { studio, deadDomain, siteStatus, isAdvertiser } = ctx
  const demoUrl = buildClientPreviewUrl(studio)

  const hook = deadDomain
    ? `заметил, что ваш домен ${deadDomain} сейчас не открывается — клиенты с карт упираются в ошибку`
    : siteStatus === 'builder_card'
      ? `открыл вашу визитку из карточки в 2ГИС — на телефоне нет удобного калькулятора по зонам и оценки по фото`
      : isAdvertiser
        ? `вижу, что вы активно продвигаетесь в 2ГИС, но трафик с платных кликов упирается в карточку без собственного сайта`
        : `не нашёл в карточке 2ГИС отдельного сайта с калькулятором работ и приёмом заявок`

  const presetLabel: Record<AutoPresetKind, string> = {
    detailing: 'интерактивным выбором зон кузова под бронеплёнку/полировку и расчётом по классу авто',
    bodyshop: 'оценкой кузовного ремонта по 3 фото в мессенджер за 10 минут и калькулятором покраски',
    sto: 'калькулятором ТО/диагностики по классу авто, примерами работ и прямой записью в бокс',
  }

  if (variant === 0) {
    return (
      `Здравствуйте! Смотрел «${studio.name}» (${studio.city}, рейтинг ${studio.rating.toFixed(1)} в 2ГИС) — ${hook}.\n\n` +
      `Собрал рабочий прототип сайта специально под ваш сервис с ${presetLabel[studio.presetKind]} и кабинетом владельца для мастеров-приёмщиков:\n` +
      `${demoUrl}\n\n` +
      `Откройте прямо с телефона. Если формат заходит — подключим ваш домен, зальём ваши фото боксов и настроим отправку фото-заявок сразу в Telegram / MAX.`
    )
  }

  if (variant === 1) {
    return (
      `Добрый день! Посмотрел «${studio.name}» в ${studio.city}е — ${hook}.\n\n` +
      `Сделал живой пример сайта под ваше название и адрес с готовой формой «Оценка по фото» (клиент грузит фото царапины/скола — вам сразу падает заявка в кабинет и мессенджер) и сеткой занятости боксов:\n` +
      `${demoUrl}\n\n` +
      `Посмотрите минуту с телефона — одна заявка с сайта на оклейку или покраску полностью окупает запуск.`
    )
  }

  return (
    `Приветствую! Анализировал автосервисы в ${studio.city}е и зашёл в карточку «${studio.name}» — ${hook}.\n\n` +
    `Набросал готовый сайт именно под ваш профиль (${presetLabel[studio.presetKind]}):\n` +
    `${demoUrl}\n\n` +
    `Гляньте, как смотрится ваш бренд и калькулятор. Если актуально усилить поток с 2ГИС и Яндекса — расскажу условия запуска под ключ.`
  )
}
