import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { Button, ImageSlot, Skeleton, LogoMark } from '@/components/ui'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useTilt, useScrollProgress } from '@/hooks/useMotion'
import { cx } from '@/utils/format'

/** Split a headline into two balanced lines for the masked line reveal. */
function twoLines(text) {
  const words = text.split(' ')
  if (words.length < 3) return [text]
  let best = 1
  let diff = Infinity
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length)
    if (d < diff) { diff = d; best = i }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')]
}

/**
 * Hero: an editorial headline beside an arch-shaped image stage framed by a
 * thin ring (the logo's ring). The stage tilts with the pointer and drifts
 * with scroll. Slides (images + alt text) are managed in Admin > Banners.
 * Auto-advance pauses on hover/focus and never runs with reduced motion.
 */
export function HeroSlider({ banners, loading }) {
  const [index, setIndex] = useState(0)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const touch = useRef(null)
  const tilt = useTilt(6)
  const scroll = useScrollProgress()
  const count = banners?.length || 0
  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count])

  useEffect(() => {
    if (!count || reduced || !playing || hovered) return
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 7000)
    return () => clearInterval(t)
  }, [count, reduced, playing, hovered])

  if (loading) return <div className="container-x pt-8"><Skeleton className="h-[70vh] w-full rounded-[2rem]" /></div>
  if (!count) return null
  const b = banners[index]

  return (
    <section
      ref={scroll}
      aria-roledescription="carousel"
      aria-label="Promotions"
      className="relative overflow-hidden"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className="container-x grid items-center gap-12 pb-14 pt-6 sm:pt-12 lg:min-h-[calc(100dvh-var(--header-h)-40px)] lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:pb-20">
        {/* Copy */}
        <div className="relative z-10" aria-live={playing && !reduced ? 'off' : 'polite'}>
          <div key={b.id}>
            {b.eyebrow && <p className="eyebrow animate-fade-in">{b.eyebrow}</p>}
            {index === 0 ? (
              <h1 className="display-xl mt-3 text-aubergine">
                {twoLines(b.title).map((l, i) => <span key={i} className="line-mask"><span style={{ animationDelay: `${120 + i * 110}ms` }}>{l}</span></span>)}
              </h1>
            ) : (
              <h2 className="display-xl mt-3 text-aubergine">
                {twoLines(b.title).map((l, i) => <span key={i} className="line-mask"><span style={{ animationDelay: `${i * 90}ms` }}>{l}</span></span>)}
              </h2>
            )}
            {b.subtitle && <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft animate-fade-up [animation-delay:300ms]">{b.subtitle}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-5 animate-fade-up [animation-delay:420ms]">
              {b.cta && <Button to={b.cta.to} size="lg">{b.cta.label}</Button>}
              <Link to="/shop?concern=pcos-wellness" className="text-[15px] font-semibold text-aubergine underline decoration-berry-400/50 decoration-2 underline-offset-[6px] hover:decoration-berry-500">Explore PCOS wellness</Link>
            </div>
          </div>

          {count > 1 && (
            <div className="mt-12 hidden items-center gap-4 sm:flex">
              <span className="font-display text-lg tabular-nums text-aubergine">{String(index + 1).padStart(2, '0')}<span className="text-plum-300"> / {String(count).padStart(2, '0')}</span></span>
              <div className="flex flex-1 gap-1.5" role="group" aria-label="Choose slide">
                {banners.map((s, i) => (
                  <button key={s.id} type="button" onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === index} className="group relative h-6 flex-1 max-w-16">
                    <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 overflow-hidden rounded bg-plum-200">
                      <span className={cx('block h-full bg-aubergine', i === index ? (playing && !reduced && !hovered ? 'w-full origin-left animate-[progress_7s_linear_both]' : 'w-full') : i < index ? 'w-full' : 'w-0')} />
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                {!reduced && (
                  <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} className="grid size-10 place-items-center rounded-full text-aubergine hover:bg-mist">
                    {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
                  </button>
                )}
                <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="grid size-10 place-items-center rounded-full text-aubergine hover:bg-mist"><ChevronLeft className="size-5" /></button>
                <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="grid size-10 place-items-center rounded-full text-aubergine hover:bg-mist"><ChevronRight className="size-5" /></button>
              </div>
            </div>
          )}
        </div>

        {/* Stage */}
        <div
          className="relative mx-auto w-[74%] max-w-[460px] sm:w-full lg:max-w-[500px]"
          style={{ transform: 'translateY(calc(var(--p, 0) * -60px))' }}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touch.current == null) return
            const dx = e.changedTouches[0].clientX - touch.current
            if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1))
            touch.current = null
          }}
        >
          {/* The ring from the logo, drawn as a thin gradient stroke that turns with scroll */}
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-[9%] size-[118%] text-berry-500" aria-hidden style={{ transform: 'rotate(calc(var(--p, 0) * 140deg - 30deg))' }}>
            <defs>
              <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#9e1c72" stopOpacity="0" />
                <stop offset="0.45" stopColor="#9e1c72" stopOpacity="0.9" />
                <stop offset="1" stopColor="#5a0c3c" stopOpacity="0.15" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="48" fill="none" stroke="url(#ring)" strokeWidth="0.35" />
          </svg>
          <div ref={tilt} className="tilt relative">
            <div className="arch relative aspect-[4/5] overflow-hidden bg-mist shadow-[0_40px_80px_-30px_rgb(63_10_43/0.35)]">
              {banners.map((s, i) => (
                <div key={s.id} aria-hidden={i !== index} className={cx('absolute inset-0 transition-opacity duration-1000', i === index ? 'opacity-100' : 'opacity-0')}>
                  <ImageSlot image={s.image} ratio="h-full" rounded="rounded-none" priority={i === 0} label={i === index ? 'Banner image — add in admin' : false} className="h-full [&>div>span]:top-6 [&>div>span]:bottom-auto" />
                </div>
              ))}
              {/* soft light that follows the pointer */}
              <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(circle_at_var(--mx,30%)_var(--my,20%),rgb(255_255_255/0.45),transparent_45%)]" aria-hidden />
            </div>
            <div className="tilt-pop absolute -bottom-6 -left-3 flex sm:-left-10 items-center gap-3 rounded-2xl bg-white/85 px-4 py-3 shadow-[0_20px_40px_-20px_rgb(63_10_43/0.4)] backdrop-blur-md">
              <LogoMark className="size-9" />
              <p className="text-sm leading-tight text-ink-soft"><span className="block font-semibold text-aubergine">Made for women</span>every phase, every day</p>
            </div>
          </div>
          {count > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2 sm:hidden">
              {banners.map((s, i) => (
                <button key={s.id} type="button" onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === index} className="grid h-8 place-items-center px-1">
                  <span className={cx('block h-1.5 rounded-full transition-all duration-500', i === index ? 'w-7 bg-aubergine' : 'w-1.5 bg-plum-200')} />
                </button>
              ))}
              {!reduced && (
                <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} className="ml-1 grid size-8 place-items-center rounded-full text-aubergine">
                  {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
