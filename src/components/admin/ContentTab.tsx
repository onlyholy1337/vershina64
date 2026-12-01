import React, { useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { useAutoStudio } from '../../context/AutoStudioContext'
import { AVAILABLE_LOCAL_IMAGES } from '../../data/defaultStudios'

function readFileDataUrl(file: File, cb: (url: string) => void): void {
  const r = new FileReader()
  r.onload = () => {
    if (typeof r.result === 'string') cb(r.result)
  }
  r.readAsDataURL(file)
}

const ImagePickerField: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({
  label,
  value,
  onChange,
}) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-bold">{label}</span>
      <label className="inline-flex cursor-pointer items-center gap-1 border px-2 py-0.5 text-[10px] font-bold" style={{ borderColor: 'var(--border-subtle)', borderRadius: '2px' }}>
        <ImagePlus className="h-3 w-3" />
        <span>С ПК</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) readFileDataUrl(f, onChange)
          }}
        />
      </label>
    </div>
    <select
      value={AVAILABLE_LOCAL_IMAGES.some((x) => x.url === value) ? value : ''}
      onChange={(e) => {
        if (e.target.value) onChange(e.target.value)
      }}
      className="h-8 w-full border px-2 text-xs"
      style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
    >
      <option value="">Загружено / свой URL</option>
      {AVAILABLE_LOCAL_IMAGES.map((img) => (
        <option key={img.url} value={img.url}>{img.label}</option>
      ))}
    </select>
  </div>
)

export const ContentTab: React.FC = () => {
  const { currentStudio, updateCurrentStudio, showToast } = useAutoStudio()
  const [sub, setSub] = useState<'masters' | 'ba' | 'reviews'>('masters')

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5">
        {[
          { id: 'masters', label: `Мастера и боксы (${currentStudio.masters.length})` },
          { id: 'ba', label: `Кейсы До/После (${currentStudio.beforeAfterCases.length})` },
          { id: 'reviews', label: `Отзывы (${currentStudio.reviews.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSub(t.id as typeof sub)}
            className="border px-3 py-1.5 text-xs font-bold"
            style={{
              backgroundColor: sub === t.id ? 'var(--bg-contrast)' : 'var(--bg-elevated)',
              color: sub === t.id ? 'var(--ink-on-contrast)' : 'var(--ink-primary)',
              borderColor: 'var(--border-subtle)',
              borderRadius: '3px',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {sub === 'masters' && (
        <div className="grid gap-4 md:grid-cols-3">
          {currentStudio.masters.map((m) => (
            <div key={m.id} className="border p-4 space-y-2.5" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '4px' }}>
              <input
                type="text"
                value={m.name}
                onChange={(e) =>
                  updateCurrentStudio({
                    masters: currentStudio.masters.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)),
                  })
                }
                className="h-8 w-full border px-2 text-xs font-bold"
                style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
              />
              <input
                type="text"
                value={m.bayLabel}
                onChange={(e) =>
                  updateCurrentStudio({
                    masters: currentStudio.masters.map((x) => (x.id === m.id ? { ...x, bayLabel: e.target.value } : x)),
                  })
                }
                className="h-8 w-full border px-2 font-mono-tech text-xs"
                style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
              />
              <input
                type="text"
                value={m.role}
                onChange={(e) =>
                  updateCurrentStudio({
                    masters: currentStudio.masters.map((x) => (x.id === m.id ? { ...x, role: e.target.value } : x)),
                  })
                }
                className="h-8 w-full border px-2 text-xs"
                style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
              />
              <ImagePickerField
                label="Фото мастера"
                value={m.avatar}
                onChange={(v) =>
                  updateCurrentStudio({
                    masters: currentStudio.masters.map((x) => (x.id === m.id ? { ...x, avatar: v } : x)),
                  })
                }
              />
            </div>
          ))}
        </div>
      )}

      {sub === 'ba' && (
        <div className="space-y-4">
          {currentStudio.beforeAfterCases.map((c) => (
            <div key={c.id} className="border p-4 space-y-3" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '4px' }}>
              <div className="grid gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  value={c.title}
                  onChange={(e) =>
                    updateCurrentStudio({
                      beforeAfterCases: currentStudio.beforeAfterCases.map((x) =>
                        x.id === c.id ? { ...x, title: e.target.value } : x
                      ),
                    })
                  }
                  className="h-8 border px-2 text-xs font-bold"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
                />
                <input
                  type="text"
                  value={c.carModel}
                  onChange={(e) =>
                    updateCurrentStudio({
                      beforeAfterCases: currentStudio.beforeAfterCases.map((x) =>
                        x.id === c.id ? { ...x, carModel: e.target.value } : x
                      ),
                    })
                  }
                  className="h-8 border px-2 text-xs"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
                />
                <input
                  type="text"
                  value={c.totalPriceText}
                  onChange={(e) =>
                    updateCurrentStudio({
                      beforeAfterCases: currentStudio.beforeAfterCases.map((x) =>
                        x.id === c.id ? { ...x, totalPriceText: e.target.value } : x
                      ),
                    })
                  }
                  className="h-8 border px-2 font-mono-tech text-xs font-bold"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <ImagePickerField
                  label="Фото ДО"
                  value={c.beforeImage}
                  onChange={(v) =>
                    updateCurrentStudio({
                      beforeAfterCases: currentStudio.beforeAfterCases.map((x) =>
                        x.id === c.id ? { ...x, beforeImage: v } : x
                      ),
                    })
                  }
                />
                <ImagePickerField
                  label="Фото ПОСЛЕ"
                  value={c.afterImage}
                  onChange={(v) =>
                    updateCurrentStudio({
                      beforeAfterCases: currentStudio.beforeAfterCases.map((x) =>
                        x.id === c.id ? { ...x, afterImage: v } : x
                      ),
                    })
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'reviews' && (
        <div className="space-y-3">
          {currentStudio.reviews.map((r) => (
            <div key={r.id} className="border p-4 flex items-start justify-between gap-3" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', borderRadius: '4px' }}>
              <div className="space-y-1 text-xs flex-1">
                <div className="font-bold">{r.author} · {r.carModel} ({r.source})</div>
                <textarea
                  rows={2}
                  value={r.text}
                  onChange={(e) =>
                    updateCurrentStudio({
                      reviews: currentStudio.reviews.map((x) => (x.id === r.id ? { ...x, text: e.target.value } : x)),
                    })
                  }
                  className="w-full border p-2 text-xs"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  updateCurrentStudio({ reviews: currentStudio.reviews.filter((x) => x.id !== r.id) })
                  showToast('Отзыв удалён')
                }}
                className="p-1.5 border"
                style={{ borderColor: 'var(--border-subtle)', borderRadius: '2px' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
