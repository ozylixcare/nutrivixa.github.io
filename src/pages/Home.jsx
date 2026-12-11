import { Seo } from '@/components/ui'
import { HeroSlider } from '@/components/home/HeroSlider'
import { ShopByConcern, ProductSpotlight, ProductPortfolio, Benefits, HowItWorks, KeyIngredients, WhyNutrivixa, ReviewsSection, ArticlesSection, FaqSection, Newsletter } from '@/components/home/Sections'
import { useAsync } from '@/hooks/useAsync'
import { catalogService, contentService } from '@/services'
import { absoluteUrl, asset, env } from '@/config/env'
import { BRAND } from '@/config/brand'

export default function Home() {
  const { data, loading } = useAsync(async () => {
    const [banners, concerns, products, articles, faqs] = await Promise.all([
      contentService.banners(),
      catalogService.listConcerns(),
      catalogService.listProducts({ sort: 'featured' }),
      contentService.articles({ limit: 3 }),
      contentService.faqs(),
    ])
    const reviews = await catalogService.listReviews(products.items[0]?.id).catch(() => ({ items: [] }))
    return { banners, concerns, products: products.items, articles: articles.items, faqs, reviews: reviews.items }
  }, [])

  const d = data || { banners: [], concerns: [], products: [], articles: [], faqs: [], reviews: [] }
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
      <Benefits />
      {d.concerns.length > 0 && <ShopByConcern concerns={d.concerns} />}
      <ProductSpotlight product={spotlight} />
      <ProductPortfolio products={d.products} loading={loading} />
      <HowItWorks />
      <KeyIngredients />
      <WhyNutrivixa />
      {d.reviews.length > 0 && <ReviewsSection reviews={d.reviews} />}
      {d.articles.length > 0 && <ArticlesSection articles={d.articles} />}
      {d.faqs.length > 0 && <FaqSection faqs={d.faqs} />}
      <Newsletter />
    </>
  )
}
