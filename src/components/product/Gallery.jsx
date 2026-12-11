import { useRef, useState } from 'react'
import { ImageSlot } from '@/components/ui'
import { cx } from '@/utils/format'

/**
 * Product image gallery: swipeable main image (scroll-snap) on mobile,
 * thumbnails below. Images and alt text come from Admin > Products.
 */
export function Gallery({ images = [], name }) {
  const list = images.length ? images : [{ src: '', alt: `${name} — image to be added` }]
  const [active, setActive] = useState(0)
  const track = useRef(null)

  const show = (i) => {
    setActive(i)
    const el = track.current
    if (el) el.scrollTo({ left: el.clientWidth * i, behavior: 'smooth' })
  }
  const onScroll = () => {
    const el = track.current
    if (el) setActive(Math.round(el.scrollLeft / el.clientWidth))
  }

  return (
    <div className="lg:sticky lg:top-[calc(var(--header-h)+16px)]">
      <div className="neo-lg overflow-hidden rounded-[2rem] p-2">
        <div ref={track} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[1.6rem]" aria-label={`${name} images`} tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') show(Math.min(list.length - 1, active + 1))
            if (e.key === 'ArrowLeft') show(Math.max(0, active - 1))
          }}>
          {list.map((img, i) => (
            <div key={i} className="w-full shrink-0 snap-center">
              <ImageSlot image={img} ratio="square" rounded="rounded-[1.6rem]" priority={i === 0} label={i === 0 ? 'Product image — add in admin' : false} />
            </div>
          ))}
        </div>
      </div>
      {list.length > 1 && (
        <div className="mt-4 flex gap-3" role="group" aria-label="Choose image">
          {list.map((img, i) => (
            <button key={i} type="button" onClick={() => show(i)} aria-label={`Show image ${i + 1}`} aria-current={active === i}
              className={cx('w-16 shrink-0 overflow-hidden rounded-2xl p-1 transition sm:w-20', active === i ? 'neo-in ring-2 ring-berry-400' : 'neo-sm opacity-80 hover:opacity-100')}>
              <ImageSlot image={img} ratio="square" rounded="rounded-xl" label={false} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
