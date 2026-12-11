import { useLocation, useParams } from 'react-router'
import { CheckCircle2 } from 'lucide-react'
import { Seo, Button, PageLoader, ErrorState } from '@/components/ui'
import { Timeline } from '@/components/account/OrderTimeline'
import { formatAddress } from '@/components/account/AddressForm'
import { useAsync } from '@/hooks/useAsync'
import { orderService } from '@/services'
import { useAuth } from '@/context/AuthContext'
import { formatMoney } from '@/utils/format'

export default function OrderConfirmation() {
  const { id } = useParams()
  const { state } = useLocation()
  const { user } = useAuth()
  const { data: order, loading, error, reload } = useAsync(() => state?.order || orderService.get(id), [id])

  if (loading) return <PageLoader label="Loading your order" />
  if (error) return <div className="container-x py-16"><ErrorState error={error} onRetry={reload} /></div>

  return (
    <>
      <Seo title="Order confirmed" noindex />
      <div className="container-x max-w-3xl py-10">
        <div className="neo-lg rounded-[2rem] p-6 text-center sm:p-10">
          <CheckCircle2 className="mx-auto size-16 text-leaf-600" aria-hidden />
          <h1 className="mt-4 text-3xl sm:text-4xl">Thank you, {order.contact?.name?.split(' ')[0]}!</h1>
          <p className="mt-2 text-ink-soft">Your order <strong className="text-plum-900">#{order.number}</strong> has been placed. A confirmation will be sent to {order.contact?.email}.</p>
          <p className="mt-1 text-xs text-ink-soft">(Phase 1 demo: no email is sent and no payment was taken.)</p>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <section className="neo rounded-3xl p-6">
            <h2 className="text-xl">Order status</h2>
            <div className="mt-4"><Timeline history={order.timeline} status={order.status} /></div>
          </section>
          <section className="neo rounded-3xl p-6">
            <h2 className="text-xl">Summary</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {order.items.map((i) => (
                <li key={i.productId + i.variantId} className="flex justify-between gap-3"><span>{i.qty} × {i.name} <span className="text-ink-soft">({i.variantLabel})</span></span><span className="font-semibold">{formatMoney(i.total)}</span></li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
              {order.totals.discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>− {formatMoney(order.totals.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Shipping</dt><dd>{order.totals.shipping ? formatMoney(order.totals.shipping) : 'Free'}</dd></div>
              <div className="flex justify-between font-bold text-plum-900"><dt>Total</dt><dd>{formatMoney(order.totals.total)}</dd></div>
            </dl>
            <p className="mt-4 text-sm text-ink-soft"><strong className="text-ink">Delivering to:</strong> {formatAddress(order.address)}</p>
            <p className="mt-1 text-sm text-ink-soft"><strong className="text-ink">Payment:</strong> {order.payment?.name}</p>
          </section>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {user && <Button to={`/account/orders/${order.id}`}>Track this order</Button>}
          <Button to="/shop" variant="secondary">Continue shopping</Button>
        </div>
      </div>
    </>
  )
}
