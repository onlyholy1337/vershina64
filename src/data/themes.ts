import type { ThemeId } from '../types/auto'

export interface ThemeDefinition {
  id: ThemeId
  name: string
  shortLabel: string
  description: string
  swatches: [string, string, string]
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'carbon-atelier',
    name: 'Обсидиан и бронза',
    shortLabel: 'Графит / Бронза',
    description: 'Тёмное ателье премиум-класса и кованая бронза',
    swatches: ['#0D0F12', '#F4F4F1', '#C89B54'],
  },
  {
    id: 'mineral-graphite',
    name: 'Минеральный бетон',
    shortLabel: 'Бетон / Красный',
    description: 'Светлый архитектурный бетон и сигнальный красный Brembo',
    swatches: ['#F4F3F0', '#131416', '#B8291E'],
  },
  {
    id: 'weissach-cobalt',
    name: 'Альпийский кобальт',
    shortLabel: 'Сталь / Кобальт',
    description: 'Светлая техническая палитра дилерского уровня СТО',
    swatches: ['#F5F7FA', '#0F141D', '#1D4ED8'],
  },
  {
    id: 'british-racing',
    name: 'Известняк и хвойный',
    shortLabel: 'Камень / Хвойный',
    description: 'Классическая сдержанная палитра гаражного ателье',
    swatches: ['#F3F2EC', '#111914', '#14532D'],
  },
]
