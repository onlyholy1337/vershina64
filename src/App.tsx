import React from 'react'
import { CheckCircle2 } from 'lucide-react'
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
  const { currentStudio, isOwnerAdminOpen, toastMessage } = useAutoStudio()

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
