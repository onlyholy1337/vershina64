export type ThemeId =
  | 'carbon-atelier'
  | 'mineral-graphite'
  | 'weissach-cobalt'
  | 'british-racing'

export type AutoPresetKind = 'detailing' | 'bodyshop' | 'sto'

export type CarClassId = 'sedan' | 'crossover' | 'suv' | 'commercial'

export type CarZoneId =
  | 'hood'
  | 'front_bumper'
  | 'headlights'
  | 'front_fenders'
  | 'doors'
  | 'roof'
  | 'rear_bumper'
  | 'interior'

export type ServiceCategoryId =
  | 'ppf'
  | 'polish'
  | 'bodywork'
  | 'paint'
  | 'maintenance'
  | 'interior'

export const SERVICE_CATEGORY_LABELS: Record<ServiceCategoryId, string> = {
  ppf: 'Защита плёнкой PPF',
  polish: 'Полировка и керамика',
  bodywork: 'Кузовной ремонт',
  paint: 'Покраска в камере',
  maintenance: 'Диагностика и ТО',
  interior: 'Салон и шумоизоляция',
}

export const CAR_ZONE_LABELS: Record<CarZoneId, string> = {
  hood: 'Капот',
  front_bumper: 'Передний бампер',
  headlights: 'Оптика и фары',
  front_fenders: 'Передние крылья',
  doors: 'Двери и пороги',
  roof: 'Крыша и стойки',
  rear_bumper: 'Задний бампер и крышка',
  interior: 'Салон и багажник',
}

export type PromoType = 'fixed_rub' | 'percent' | 'gift' | 'none'

export interface CarClassConfig {
  id: CarClassId
  label: string
  examples: string
  multiplier: number
}

export interface AutoServiceItem {
  id: string
  categoryId: ServiceCategoryId
  zones: CarZoneId[]
  title: string
  durationMin: number
  basePrice: number
  materials: string
  description: string
  image: string
  isPopular?: boolean
}

export interface HeroGallerySlide {
  label: string
  image: string
}

export interface AutoPortfolioItem {
  id: string
  title: string
  carModel: string
  categoryId: ServiceCategoryId
  categoryLabel: string
  serviceId: string
  durationText: string
  priceText: string
  materials: string
  image: string
}

export interface BeforeAfterCase {
  id: string
  title: string
  carModel: string
  categoryLabel: string
  bayName: string
  durationText: string
  materialsText: string
  totalPriceText: string
  problemText: string
  solutionText: string
  beforeImage: string
  afterImage: string
}

export interface BayMasterProfile {
  id: string
  name: string
  role: string
  bayLabel: string
  experienceYears: number
  specialty: string
  bio: string
  avatar: string
  rating: number
  reviewsCount: number
  todaySlots: string[]
}

export interface AutoReviewItem {
  id: string
  author: string
  carModel: string
  dateText: string
  source: '2ГИС' | 'Яндекс Карты'
  rating: number
  serviceUsed: string
  text: string
}

export interface AutoBookingServiceSummary {
  id: string
  title: string
  price: number
  durationMin: number
}

export type AutoBookingStatus = 'new' | 'in_bay' | 'ready' | 'completed' | 'cancelled'
export type AutoBookingSource = 'website' | 'manual' | 'block' | 'photo_estimate'

export interface AutoBookingRecord {
  id: string
  createdAt: string
  studioId: string
  studioName: string
  clientName: string
  clientPhone: string
  carModel: string
  carPlate?: string
  carClassId: CarClassId
  clientComment: string
  selectedServices: AutoBookingServiceSummary[]
  discountApplied: number
  totalPrice: number
  totalDurationMin: number
  masterName: string
  bayLabel: string
  dateIso: string
  dateLabel: string
  timeSlot: string
  endTime: string
  status: AutoBookingStatus
  source: AutoBookingSource
}

export type ReplyChannel = 'MAX' | 'Telegram' | 'WhatsApp' | 'Звонок'
export type PhotoEstimateStatus = 'new' | 'priced' | 'booked' | 'archived'

export interface PhotoEstimateRecord {
  id: string
  createdAt: string
  studioId: string
  studioName: string
  clientName: string
  clientPhone: string
  carModel: string
  workTypes: string[]
  comment: string
  replyChannel: ReplyChannel
  photos: string[]
  status: PhotoEstimateStatus
  estimatePriceText: string
  estimateDurationText: string
  masterComment: string
}

export interface AutoStudioConfig {
  id: string
  slug: string
  presetKind: AutoPresetKind
  name: string
  subnicheLabel: string
  themeId: ThemeId
  customAccentHex?: string
  city: 'Саратов' | 'Энгельс'
  district: string
  address: string
  landmark: string
  hoursText: string
  phone: string
  whatsappUrl: string
  telegramUrl: string
  maxUrl: string
  vkUrl: string
  gisUrl: string
  yandexMapsUrl: string
  rating: number
  reviewsCount: number
  heroTitle: string
  heroSubtitle: string
  heroFact1Label: string
  heroFact1Value: string
  heroFact2Label: string
  heroFact2Value: string
  heroFact3Label: string
  heroFact3Value: string
  heroImage: string
  heroGallery: HeroGallerySlide[]
  workshopImage: string
  warrantyYears: string
  promoEnabled: boolean
  promoType: PromoType
  promoValue: number
  promoGiftText: string
  promoCode: string
  promoBadge: string
  promoTitle: string
  promoDescription: string
  promoExpiresText: string
  carClasses: CarClassConfig[]
  services: AutoServiceItem[]
  portfolio: AutoPortfolioItem[]
  beforeAfterCases: BeforeAfterCase[]
  masters: BayMasterProfile[]
  reviews: AutoReviewItem[]
  telegramBotToken: string
  telegramChatId: string
}

export interface AutoParsedLead {
  id: string
  name: string
  niche: 'detailing' | 'bodyshop' | 'sto'
  nicheLabel: string
  siteStatus: string
  siteStatusLabel: string
  deadDomain: string
  city: string
  address: string
  phone: string
  rating: number
  reviews: number
  isAdvertiser: boolean
  legalName: string
  telegramUrl: string
  whatsappUrl: string
  vkUrl: string
  maxUrl: string
  hasMax: boolean
}
