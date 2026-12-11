import { useState } from 'react'
import { MessageSquarePlus, BadgeCheck } from 'lucide-react'
import { Button, Modal, Input, Textarea, StarInput, Stars, FormAlert, PlaceholderChip, EmptyState } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { catalogService } from '@/services'
import { rules, validate } from '@/utils/validation'
import { formatDate } from '@/utils/format'

export function RatingBreakdown({ summary }) {
  const max = Math.max(1, ...summary.breakdown.map((b) => b.count))
  return (
    <div className="flat rounded-3xl p-6">
      <div className="flex items-end gap-3">
        <span className="font-display text-5xl font-bold text-plum-900">{summary.average.toFixed(1)}</span>
        <div className="pb-1">
          <Stars value={summary.average} size="lg" />
          <p className="text-sm text-ink-soft">{summary.count} review{summary.count === 1 ? '' : 's'}</p>
        </div>
      </div>
      {summary.placeholder && summary.count > 0 && <p className="mt-3"><PlaceholderChip>Placeholder reviews</PlaceholderChip></p>}
      <ul className="mt-5 space-y-2">
        {summary.breakdown.map((b) => (
          <li key={b.star} className="flex items-center gap-3 text-sm">
            <span className="w-10 text-ink-soft">{b.star} star</span>
            <span className="neo-in h-2.5 flex-1 overflow-hidden rounded-full" role="img" aria-label={`${b.count} ${b.star}-star reviews`}>
              <span className="block h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500" style={{ width: `${(b.count / max) * 100}%` }} />
            </span>
            <span className="w-6 text-right text-ink-soft">{b.count}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ReviewForm({ productId, onDone }) {
  const { user } = useAuth()
  const [v, setV] = useState({ rating: 0, title: '', body: '', name: user?.name || '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ loading: false, error: '', done: '' })
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    const errs = validate(v, {
      rating: [(r) => (r ? '' : 'Please choose a rating')],
      title: [rules.required('Add a short title')],
      body: [rules.required('Tell us about your experience'), rules.minLength(20, 'Please write at least 20 characters')],
      name: [rules.required('Enter your name')],
    })
    setErrors(errs)
    if (Object.keys(errs).length) return
    setState({ loading: true, error: '', done: '' })
    try {
      const res = await catalogService.submitReview(productId, v)
      setState({ loading: false, error: '', done: res.message })
      setTimeout(onDone, 1800)
    } catch (err) {
      setState({ loading: false, error: err.message, done: '' })
    }
  }
  if (state.done) return <FormAlert type="success">{state.done}</FormAlert>
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <StarInput value={v.rating} onChange={(r) => setV({ ...v, rating: r })} error={errors.rating} />
      <Input label="Your name" required value={v.name} onChange={set('name')} error={errors.name} autoComplete="name" />
      <Input label="Review title" required value={v.title} onChange={set('title')} error={errors.title} maxLength={80} />
      <Textarea label="Your review" required value={v.body} onChange={set('body')} error={errors.body} rows={5} hint="Please don't include medical claims or personal health information." maxLength={1500} />
      <FormAlert>{state.error}</FormAlert>
      <Button type="submit" loading={state.loading} className="w-full">Submit review</Button>
      <p className="text-xs text-ink-soft">Reviews are checked before they appear on the site.</p>
    </form>
  )
}

export function ReviewsBlock({ productId, data }) {
  const [open, setOpen] = useState(false)
  const items = data?.items || []
  return (
    <section id="reviews" aria-labelledby="reviews-h" className="scroll-mt-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 id="reviews-h" className="text-3xl">Reviews</h2>
        <Button variant="secondary" onClick={() => setOpen(true)}><MessageSquarePlus className="size-4" /> Write a review</Button>
      </div>
      {items.length === 0 ? (
        <EmptyState title="No reviews yet" action={<Button onClick={() => setOpen(true)}>Be the first to review</Button>}>Bought this product? Share your experience.</EmptyState>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <div><RatingBreakdown summary={data.summary} /></div>
          <ul className="space-y-4">
            {items.map((r) => (
              <li key={r.id} className="neo-sm rounded-3xl p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Stars value={r.rating} />
                  <h3 className="font-sans text-base font-bold text-plum-900">{r.title}</h3>
                  {r.isPlaceholder && <PlaceholderChip>Placeholder</PlaceholderChip>}
                </div>
                <p className="mt-2 text-sm text-ink-soft">{r.body}</p>
                <p className="mt-3 flex items-center gap-2 text-xs text-ink-soft">
                  <span className="font-semibold text-plum-800">{r.author}</span>
                  {r.verified && <span className="inline-flex items-center gap-1 text-leaf-700"><BadgeCheck className="size-3.5" /> Verified buyer</span>}
                  <span>· {formatDate(r.createdAt)}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="Write a review">
        <ReviewForm productId={productId} onDone={() => setOpen(false)} />
      </Modal>
    </section>
  )
}
