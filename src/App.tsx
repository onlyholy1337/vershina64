import React from 'react'
import { CheckCircle2, SlidersHorizontal } from 'lucide-react'
import { AutoConfigurator } from './components/AutoConfigurator'
import { BeforeAfterSection } from './components/BeforeAfterSection'
import { BookingModal } from './components/BookingModal'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { HeroSection } from './components/HeroSection'
import { OwnerAdminPage } from './components/OwnerAdminPage'
import { PhotoEstimateSection } from './components/PhotoEstimateSection'
import { PortfolioGallerySection } from './components/PortfolioGallerySection'
import { ReviewsAndLocationSection } from './components/ReviewsAndLocationSection'
import { WorkshopAndMastersSection } from './components/WorkshopAndMastersSection'
import { useAutoStudio } from './context/AutoStudioContext'

export const App: React.FC = () => {
  const { currentStudio, isOwnerAdminOpen, openOwnerAdmin, newBookingsCount, newEstimatesCount, toastMessage } = useAutoStudio()
  const unreadTotal = newBookingsCount + newEstimatesCount

  const themeStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--ink-primary)',
    ...(currentStudio.customAccentHex
      ? ({
          '--accent-primary': currentStudio.customAccentHex,
          '--accent-soft': `color-mix(in srgb, ${currentStudio.customAccentHex} 12%, transparent)`,
        } as React.CSSProperties)
      : {}),
  }

  return (
    <div data-theme={currentStudio.themeId} style={themeStyle} className="min-h-screen w-full transition-colors duration-200">
      {isOwnerAdminOpen ? (
        <OwnerAdminPage />
      ) : (
        <>
          <Header />

          <main>
            <HeroSection />
            <AutoConfigurator />
            <PhotoEstimateSection />
            <BeforeAfterSection />
            <PortfolioGallerySection />
            <WorkshopAndMastersSection />
            <ReviewsAndLocationSection />
          </main>

          <Footer />
          <BookingModal />

          <button
            type="button"
            data-testid="open-owner-admin-btn"
            onClick={() => openOwnerAdmin('schedule')}
            className="btn-machined fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-bold shadow-xl sm:bottom-5 sm:left-5"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--accent-primary)',
              color: 'var(--ink-primary)',
              borderRadius: 'var(--r-btn)',
            }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            <span>Кабинет владельца ({unreadTotal})</span>
          </button>
        </>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[60] flex max-w-sm items-center gap-2 border px-4 py-2.5 text-xs font-bold shadow-xl"
          style={{
            backgroundColor: 'var(--bg-contrast)',
            borderColor: 'var(--border-strong)',
            color: 'var(--ink-on-contrast)',
            borderRadius: 'var(--r-btn)',
          }}
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}

export default App
