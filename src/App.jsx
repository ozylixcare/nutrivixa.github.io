import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'
import { routerBasename } from '@/config/env'
import { ToastProvider } from '@/context/ToastContext'
import { SettingsProvider } from '@/context/SettingsContext'
import { AuthProvider } from '@/context/AuthContext'
import { CartProvider } from '@/context/CartContext'
import { WishlistProvider } from '@/context/WishlistContext'
import { Layout } from '@/components/layout/Layout'
import { PageLoader } from '@/components/ui'
import Home from '@/pages/Home'

// Every page except Home is code-split so the first load stays small.
const Shop = lazy(() => import('@/pages/Shop'))
const ProductDetail = lazy(() => import('@/pages/ProductDetail'))
const Cart = lazy(() => import('@/pages/Cart'))
const Wishlist = lazy(() => import('@/pages/Wishlist'))
const Checkout = lazy(() => import('@/pages/Checkout'))
const OrderConfirmation = lazy(() => import('@/pages/OrderConfirmation'))
const About = lazy(() => import('@/pages/About'))
const Blog = lazy(() => import('@/pages/Blog'))
const Article = lazy(() => import('@/pages/Article'))
const Contact = lazy(() => import('@/pages/Contact'))
const Faq = lazy(() => import('@/pages/Faq'))
const LegalPage = lazy(() => import('@/pages/legal/LegalPage'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const auth = () => import('@/pages/auth/AuthPages')
const Login = lazy(() => auth().then((m) => ({ default: m.Login })))
const Register = lazy(() => auth().then((m) => ({ default: m.Register })))
const ForgotPassword = lazy(() => auth().then((m) => ({ default: m.ForgotPassword })))
const AccountLayout = lazy(() => import('@/pages/account/AccountLayout'))
const acct = () => import('@/pages/account/AccountPages')
const pick = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })))
const Profile = pick(acct, 'Profile')
const Addresses = pick(acct, 'Addresses')
const Orders = pick(acct, 'Orders')
const OrderDetail = pick(acct, 'OrderDetail')
const Returns = pick(acct, 'Returns')
const ReturnRequest = pick(acct, 'ReturnRequest')
const AccountWishlist = pick(acct, 'AccountWishlist')
const DeleteAccount = pick(acct, 'DeleteAccount')
// Admin is a separate chunk that public visitors never download.
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'))
const AdminLogin = lazy(() => import('@/pages/admin/AdminLogin'))
const adm = () => import('@/pages/admin/AdminPages')
const A = Object.fromEntries(
  ['Dashboard', 'AdminProducts', 'AdminCategories', 'AdminConcerns', 'AdminVariants', 'AdminPriceTiers', 'AdminInventory', 'AdminOrders', 'AdminReturns', 'AdminCustomers', 'AdminReviews', 'AdminCoupons', 'AdminBlog', 'AdminBanners', 'AdminImages', 'AdminFaq', 'AdminPages', 'AdminSettings'].map((n) => [n, pick(adm, n)]),
)

export default function App() {
  return (
    <BrowserRouter basename={routerBasename}>
      <ToastProvider>
        <SettingsProvider>
          <AuthProvider>
            <WishlistProvider>
              <CartProvider>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route element={<Layout />}>
                      <Route index element={<Home />} />
                      <Route path="shop" element={<Shop />} />
                      <Route path="product/:slug" element={<ProductDetail />} />
                      <Route path="cart" element={<Cart />} />
                      <Route path="wishlist" element={<Wishlist />} />
                      <Route path="checkout" element={<Checkout />} />
                      <Route path="order-confirmation/:id" element={<OrderConfirmation />} />
                      <Route path="login" element={<Login />} />
                      <Route path="register" element={<Register />} />
                      <Route path="forgot-password" element={<ForgotPassword />} />
                      <Route path="account" element={<AccountLayout />}>
                        <Route index element={<Profile />} />
                        <Route path="addresses" element={<Addresses />} />
                        <Route path="orders" element={<Orders />} />
                        <Route path="orders/:id" element={<OrderDetail />} />
                        <Route path="returns" element={<Returns />} />
                        <Route path="returns/new" element={<ReturnRequest />} />
                        <Route path="wishlist" element={<AccountWishlist />} />
                        <Route path="delete" element={<DeleteAccount />} />
                      </Route>
                      <Route path="about" element={<About />} />
                      <Route path="blog" element={<Blog />} />
                      <Route path="blog/:slug" element={<Article />} />
                      <Route path="contact" element={<Contact />} />
                      <Route path="faq" element={<Faq />} />
                      <Route path="shipping-returns" element={<LegalPage docKey="shipping-returns" />} />
                      <Route path="privacy-policy" element={<LegalPage docKey="privacy-policy" />} />
                      <Route path="terms" element={<LegalPage docKey="terms" />} />
                      <Route path="disclaimer" element={<LegalPage docKey="disclaimer" />} />
                      <Route path="*" element={<NotFound />} />
                    </Route>
                    <Route path="admin/login" element={<AdminLogin />} />
                    <Route path="admin" element={<AdminLayout />}>
                      <Route index element={<A.Dashboard />} />
                      <Route path="products" element={<A.AdminProducts />} />
                      <Route path="categories" element={<A.AdminCategories />} />
                      <Route path="concerns" element={<A.AdminConcerns />} />
                      <Route path="variants" element={<A.AdminVariants />} />
                      <Route path="price-tiers" element={<A.AdminPriceTiers />} />
                      <Route path="inventory" element={<A.AdminInventory />} />
                      <Route path="orders" element={<A.AdminOrders />} />
                      <Route path="returns" element={<A.AdminReturns />} />
                      <Route path="customers" element={<A.AdminCustomers />} />
                      <Route path="reviews" element={<A.AdminReviews />} />
                      <Route path="coupons" element={<A.AdminCoupons />} />
                      <Route path="blog" element={<A.AdminBlog />} />
                      <Route path="banners" element={<A.AdminBanners />} />
                      <Route path="images" element={<A.AdminImages />} />
                      <Route path="faq" element={<A.AdminFaq />} />
                      <Route path="pages" element={<A.AdminPages />} />
                      <Route path="settings" element={<A.AdminSettings />} />
                    </Route>
                  </Routes>
                </Suspense>
              </CartProvider>
            </WishlistProvider>
          </AuthProvider>
        </SettingsProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
