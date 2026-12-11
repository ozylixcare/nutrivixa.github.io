import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Header } from './Header'
import { Footer } from './Footer'
import { BottomNav } from './BottomNav'
import { ChatWidget } from './ChatWidget'
import { PageLoader } from '@/components/ui'
import { useSmoothScroll, scrollToTopNow } from '@/hooks/useMotion'

/** Scroll to top on route change (but not on search-param-only changes). */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    scrollToTopNow()
  }, [pathname])
  return null
}

/** Public storefront shell. */
export function Layout() {
  useSmoothScroll()
  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-full bg-plum-800 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <ScrollToTop />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <BottomNav />
      <ChatWidget />
    </>
  )
}
