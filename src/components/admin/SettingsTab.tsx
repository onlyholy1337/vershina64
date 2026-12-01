import React, { useState } from 'react'
import { Check, Copy, Download, RotateCcw, Send, Upload } from 'lucide-react'
import { useAutoStudio } from '../../context/AutoStudioContext'
import { THEMES } from '../../data/themes'
import type { AutoPresetKind } from '../../types/auto'

export const SettingsTab: React.FC = () => {
  const {
    currentStudio,
    updateCurrentStudio,
    sendTelegramTest,
    exportStudioJson,
    importStudioJson,
    resetToDefaults,
    showToast,
  } = useAutoStudio()

  const [tgResult, setTgResult] = useState<string | null>(null)
  const [tgTesting, setTgTesting] = useState(false)
  const [jsonInput, setJsonInput] = useState('')
  const [copied, setCopied] = useState(false)

  const handleTgTest = async () => {
    setTgTesting(true)
    const res = await sendTelegramTest(currentStudio.telegramBotToken, currentStudio.telegramChatId)
    setTgResult(res.message)
    setTgTesting(false)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Studio profile & theme */}
      <div className="lg:col-span-7 border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '4px' }}>
        <h3 className="text-sm font-extrabold">Профиль автоцентра и палитра</h3>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold mb-1">Название сервиса</label>
            <input
              type="text"
              value={currentStudio.name}
              onChange={(e) => updateCurrentStudio({ name: e.target.value })}
              className="h-9 w-full border px-2.5 text-xs font-bold"
              style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Профиль</label>
            <select
              value={currentStudio.presetKind}
              onChange={(e) => updateCurrentStudio({ presetKind: e.target.value as AutoPresetKind })}
              className="h-9 w-full border px-2.5 text-xs"
              style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
            >
              <option value="detailing">Детейлинг и PPF</option>
              <option value="bodyshop">Кузовной ремонт и покраска</option>
              <option value="sto">СТО / диагностика</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Город</label>
            <select
              value={currentStudio.city}
              onChange={(e) => updateCurrentStudio({ city: e.target.value as 'Саратов' | 'Энгельс' })}
              className="h-9 w-full border px-2.5 text-xs"
              style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
            >
              <option value="Саратов">Саратов</option>
              <option value="Энгельс">Энгельс</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Телефон</label>
            <input
              type="text"
              value={currentStudio.phone}
              onChange={(e) => updateCurrentStudio({ phone: e.target.value })}
              className="h-9 w-full border px-2.5 font-mono-tech text-xs"
              style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Адрес и ориентир</label>
            <input
              type="text"
              value={currentStudio.address}
              onChange={(e) => updateCurrentStudio({ address: e.target.value })}
              className="h-9 w-full border px-2.5 text-xs"
              style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1.5">Цветовая тема оформления</label>
          <div className="grid gap-2 sm:grid-cols-2">
            {THEMES.map((t) => {
              const active = currentStudio.themeId === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateCurrentStudio({ themeId: t.id, customAccentHex: undefined })}
                  className="flex items-center gap-2.5 border p-2.5 text-left"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface)' : 'var(--bg-primary)',
                    borderColor: active ? 'var(--border-strong)' : 'var(--border-subtle)',
                    borderRadius: '3px',
                  }}
                >
                  <span
                    className="h-5 w-5 shrink-0 rounded-full border"
                    style={{ background: `linear-gradient(135deg, ${t.swatches[0]} 50%, ${t.swatches[2]} 50%)` }}
                  />
                  <div>
                    <div className="text-xs font-bold">{t.name}</div>
                    <div className="text-[10px]" style={{ color: 'var(--ink-secondary)' }}>{t.shortLabel}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Right: Telegram Webhook & JSON Backup */}
      <div className="lg:col-span-5 space-y-5">
        <div className="border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '4px' }}>
          <h3 className="text-sm font-extrabold">Уведомления в Telegram-бот</h3>
          <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
            Заявки в бокс и фотографии повреждений будут уходить в ваш рабочий чат.
          </p>
          <input
            type="text"
            placeholder="Bot Token (123456:ABC...)"
            value={currentStudio.telegramBotToken}
            onChange={(e) => updateCurrentStudio({ telegramBotToken: e.target.value })}
            className="h-9 w-full border px-2.5 font-mono-tech text-xs"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          />
          <input
            type="text"
            placeholder="Chat ID (например -100123456789)"
            value={currentStudio.telegramChatId}
            onChange={(e) => updateCurrentStudio({ telegramChatId: e.target.value })}
            className="h-9 w-full border px-2.5 font-mono-tech text-xs"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          />
          <button
            type="button"
            disabled={tgTesting}
            onClick={handleTgTest}
            className="btn-machined inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-bold"
            style={{ borderColor: 'var(--border-strong)', borderRadius: '3px' }}
          >
            <Send className="h-3.5 w-3.5" />
            <span>{tgTesting ? 'Отправка...' : 'Отправить тест'}</span>
          </button>
          {tgResult && <div className="text-xs font-semibold">{tgResult}</div>}
        </div>

        <div className="border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '4px' }}>
          <h3 className="text-sm font-extrabold">Экспорт / Импорт конфига</h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(exportStudioJson())
                setCopied(true)
                showToast('JSON скопирован')
                window.setTimeout(() => setCopied(false), 1800)
              }}
              className="btn-machined inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold"
              style={{ borderColor: 'var(--border-strong)', borderRadius: '3px' }}
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>Копировать JSON</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const blob = new Blob([exportStudioJson()], { type: 'application/json' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `${currentStudio.slug}.json`
                a.click()
                URL.revokeObjectURL(url)
              }}
              className="btn-machined inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold"
              style={{ borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Скачать .json</span>
            </button>
          </div>
          <textarea
            rows={3}
            placeholder="Вставьте JSON конфигурации для импорта..."
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            className="w-full border p-2 font-mono-tech text-[11px]"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '3px' }}
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const res = importStudioJson(jsonInput)
                if (!res.ok) showToast(res.error || 'Ошибка импорта')
                else setJsonInput('')
              }}
              className="btn-machined inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold"
              style={{ borderColor: 'var(--border-strong)', borderRadius: '3px' }}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Импортировать</span>
            </button>

            <button
              type="button"
              onClick={resetToDefaults}
              className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Сбросить демо-данные</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
