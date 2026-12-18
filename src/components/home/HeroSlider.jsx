import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { Button, ImageSlot, Skeleton } from '@/components/ui'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cx } from '@/utils/format'

/**
 * Promotional hero slider. Banner images and alt text are managed in
 * the store catalogue. Auto-advances every 6s, pauses on hover/focus, and
 * never auto-plays for visitors who prefer reduced motion.
 */
export function HeroSlider({ banners, loading }) {
  const [index, setIndex] = useState(0)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const touch = useRef(null)
  const count = banners?.length || 0

  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count])

  useEffect(() => {
    if (!count || reduced || !playing || hovered) return
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 6000)
    return () => clearInterval(t)
  }, [count, reduced, playing, hovered])

  if (loading) return <div className="container-x pt-4"><Skeleton className="aspect-[16/9] w-full rounded-[2rem] lg:aspect-[21/9]" /></div>
  if (!count) return null

  return (
    <section aria-roledescription="carousel" aria-label="Promotions" className="container-x pt-4">
      <div
        className="flat relative overflow-hidden rounded-[2rem]"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current == null) return
          const dx = e.changedTouches[0].clientX - touch.current
          if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1))
          touch.current = null
        }}
      >
        <div className="flex transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)]" style={{ transform: `translateX(-${index * 100}%)` }}>
          {banners.map((b, i) => (
            <div
              key={b.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={i !== index}
              className="relative w-full shrink-0"
            >
              <ImageSlot image={b.image} ratio="banner" rounded="rounded-none" priority={i === 0} label="Banner image coming soon" />
              <div className="px-5 pb-5 pt-4 sm:absolute sm:inset-0 sm:flex sm:items-center sm:p-8 lg:p-16">
                <div className="sm:max-w-md sm:border sm:border-plum-800/10 sm:bg-white sm:rounded-3xl sm:p-6 sm:shadow-[var(--shadow-glass)] lg:max-w-lg lg:p-8">
                  {b.eyebrow && <p className="eyebrow">{b.eyebrow}</p>}
                  {i === 0 ? (
                    <h1 className="mt-2 text-2xl leading-tight sm:text-3xl lg:text-5xl">{b.title}</h1>
                  ) : (
                    <h2 className="mt-2 text-2xl leading-tight sm:text-3xl lg:text-5xl">{b.title}</h2>
                  )}
                  {b.subtitle && <p className="mt-2 hidden text-ink-soft sm:block lg:mt-3 lg:text-lg">{b.subtitle}</p>}
                  {b.cta && (
                    <Button to={b.cta.to} className="mt-4 lg:mt-5" tabIndex={i === index ? 0 : -1}>
                      {b.cta.label}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {count > 1 && (
          <div className="absolute right-3 top-3 flex gap-1.5 sm:right-6 sm:top-6 sm:gap-2">
            {!reduced && (
              <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} className="neo-sm grid size-8 place-items-center rounded-full text-plum-800 sm:size-10">
                {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
              </button>
            )}
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="neo-sm grid size-8 place-items-center rounded-full text-plum-800 sm:size-10">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="neo-sm grid size-8 place-items-center rounded-full text-plum-800 sm:size-10">
              <ChevronRight className="size-5" />
            </button>
          </div>
        )}
      </div>
      {count > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index}
              className={cx('h-2.5 rounded-full transition-all', i === index ? 'w-8 bg-berry-600' : 'w-2.5 bg-plum-200 hover:bg-plum-300')}
            />
          ))}
        </div>
      )}
    </section>
  )
}
