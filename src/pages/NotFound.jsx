import { Compass } from 'lucide-react'
import { Seo, Button, EmptyState } from '@/components/ui'

export default function NotFound() {
  return (
    <div className="container-x py-16">
      <Seo title="Page not found" noindex />
      <EmptyState as="h1" icon={Compass} title="We couldn't find that page" action={<><Button to="/">Go home</Button><Button to="/shop" variant="secondary">Shop products</Button></>}>
        <p>The link may be broken or the page may have moved.</p>
        <p className="mt-2 font-display text-6xl font-bold text-plum-100" aria-hidden>404</p>
      </EmptyState>
    </div>
  )
}
