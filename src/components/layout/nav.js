/** Navigation structure shared by header, mobile menu and footer. */
export const MAIN_NAV = [
  { to: '/shop', label: 'Shop' },
  { to: '/shop?concern=pcos-wellness', label: 'PCOS Wellness' },
  { to: '/shop?concern=menstrual-cycle', label: 'Cycle Care' },
  { to: '/blog', label: 'Journal' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export const FOOTER_NAV = [
  {
    title: 'Shop',
    links: [
      { to: '/shop', label: 'All products' },
      { to: '/shop?concern=pcos-wellness', label: 'PCOS wellness' },
      { to: '/shop?concern=menstrual-cycle', label: 'Menstrual cycle' },
      { to: '/shop?concern=hormonal-balance', label: 'Hormonal health' },
      { to: '/shop?category=kits-bundles', label: 'Kits & bundles' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { to: '/blog', label: 'Health journal' },
      { to: '/blog?category=pcos', label: 'PCOS' },
      { to: '/blog?category=menstrual-cycle', label: 'Menstrual cycle' },
      { to: '/blog?category=hormonal-health', label: 'Hormonal health' },
    ],
  },
  {
    title: 'Help',
    links: [
      { to: '/faq', label: 'FAQ' },
      { to: '/shipping-returns', label: 'Shipping & returns' },
      { to: '/account/orders', label: 'Track your order' },
      { to: '/contact', label: 'Contact us' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About Nutrivixa' },
      { to: '/privacy-policy', label: 'Privacy policy' },
      { to: '/terms', label: 'Terms & conditions' },
      { to: '/disclaimer', label: 'Disclaimer' },
    ],
  },
]
