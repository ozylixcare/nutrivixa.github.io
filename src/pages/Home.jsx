import { Seo } from '@/components/ui'
import { HeroSlider } from '@/components/home/HeroSlider'
import { ShopByConcern, ProductSpotlight, ProductPortfolio, Benefits, HowItWorks, KeyIngredients, WhyNutrivixa, ReviewsSection, ArticlesSection, FaqSection, Newsletter } from '@/components/home/Sections'
import { useAsync } from '@/hooks/useAsync'
import { catalogService, contentService } from '@/services'
import { absoluteUrl, asset, env } from '@/config/env'
import { BRAND } from '@/config/brand'

export default function Home() {
  const { data, loading } = useAsync(async () => {
    const [home, banners, concerns, products, articles, faqs] = await Promise.all([
      contentService.page('home').catch(() => ({})),
      contentService.banners(),
      catalogService.listConcerns(),
      catalogService.listProducts({ sort: 'featured' }),
      contentService.articles({ limit: 3 }),
      contentService.faqs(),
    ])
    const reviews = await catalogService.listReviews(products.items[0]?.id).catch(() => ({ items: [] }))
    return { home, banners, concerns, products: products.items, articles: articles.items, faqs, reviews: reviews.items }
  }, [])

  const d = data || { home: {}, banners: [], concerns: [], products: [], articles: [], faqs: [], reviews: [] }
  const c = d.home || {}
  const show = (k) => !loading && c[k] !== false
  const spotlight = d.products.find((p) => p.featured) || d.products[0]

  const orgLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND.name,
    url: absoluteUrl('/'),
    logo: env.siteUrl + asset(BRAND.logoPng),
  }

  return (
    <>
      <Seo description="Nutrivixa creates thoughtfully formulated supplements for women's hormonal health, the menstrual cycle, PCOS wellness and everyday wellbeing." jsonLd={orgLd} />
      <HeroSlider banners={d.banners} loading={loading} />
      {show('showConcerns') && d.concerns.length > 0 && <ShopByConcern concerns={d.concerns} content={c} />}
      {show('showSpotlight') && <ProductSpotlight product={spotlight} />}
      {/* With a single product the spotlight already shows it, so the grid waits until there are more. */}
      {show('showProducts') && (loading || d.products.length > 1 || !show('showSpotlight')) && <ProductPortfolio products={d.products} loading={loading} title={c.productsTitle} />}
      {show('showBenefits') && <Benefits content={c} />}
      {show('showHowItWorks') && <HowItWorks content={c} />}
      {show('showIngredients') && <KeyIngredients content={c} />}
      {show('showWhy') && <WhyNutrivixa content={c} />}
      {show('showReviews') && d.reviews.length > 0 && <ReviewsSection reviews={d.reviews} />}
      {show('showArticles') && d.articles.length > 0 && <ArticlesSection articles={d.articles} />}
      {show('showFaq') && d.faqs.length > 0 && <FaqSection faqs={d.faqs} />}
      {show('showNewsletter') && <Newsletter />}
    </>
  )
}
