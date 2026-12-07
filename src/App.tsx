import { useEffect, useState } from 'react';
import { AppRoute, CartItem, ProductItem, TherapeuticCategory } from './types';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ShopPage } from './pages/ShopPage';
import { ProductPage } from './pages/ProductPage';
import { QualityPage } from './pages/QualityPage';
import { CareersPage } from './pages/CareersPage';
import { ContactPage } from './pages/ContactPage';
import { EventsPage } from './pages/EventsPage';
import { BlogsPage } from './pages/BlogsPage';
import { MagazinePage } from './pages/MagazinePage';
import { StudyMaterialPage } from './pages/StudyMaterialPage';
import { ProductsPage } from './pages/ProductsPage';
import { CartDrawer } from './components/CartDrawer';

const PATH_TO_ROUTE: Record<string, AppRoute> = {
  '/': 'home',
  '/about': 'about',
  '/products': 'products',
  '/shop': 'shop',
  '/quality': 'quality',
  '/careers': 'careers',
  '/events': 'events',
  '/blogs': 'blogs',
  '/magazine': 'magazine',
  '/study-material': 'study-material',
  '/contact': 'contact',
};

const ROUTE_TO_PATH: Record<AppRoute, string> = {
  home: '/',
  about: '/about',
  products: '/products',
  shop: '/shop',
  product: '/shop',
  quality: '/quality',
  careers: '/careers',
  events: '/events',
  blogs: '/blogs',
  magazine: '/magazine',
  'study-material': '/study-material',
  contact: '/contact',
};

function resolveInitialRoute(): AppRoute {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (PATH_TO_ROUTE[path]) return PATH_TO_ROUTE[path];
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'products') return 'shop';
  if (hash && hash in ROUTE_TO_PATH) return hash as AppRoute;
  return 'home';
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(resolveInitialRoute);
  const [shopCategory, setShopCategory] = useState<TherapeuticCategory>('All');
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => setCurrentRoute(resolveInitialRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Listen for related-product navigation from ProductPage
  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setActiveProductId(id);
      setCurrentRoute('product');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('rkeon:product', handler);
    return () => window.removeEventListener('rkeon:product', handler);
  }, []);

  const handleNavigate = (route: AppRoute, category?: TherapeuticCategory) => {
    if (category) {
      setShopCategory(category);
    } else if (route !== 'shop' && route !== 'product') {
      setShopCategory('All');
    }
    setCurrentRoute(route);
    const targetPath = ROUTE_TO_PATH[route];
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewProduct = (productId: string) => {
    setActiveProductId(productId);
    setCurrentRoute('product');
    window.history.pushState({}, '', '/shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function handleAddToCart(product: ProductItem, quantity = 1) {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing)
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      return [...prev, { product, quantity }];
    });
  }

  function handleUpdateQty(productId: string, delta: number) {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }

  function handleRemoveItem(productId: string) {
    setCartItems((prev) => prev.filter((i) => i.product.id !== productId));
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1D1B1E] overflow-x-hidden">
      <SiteHeader currentRoute={currentRoute} onNavigate={handleNavigate} />

      <main className="flex-1">
        {currentRoute === 'home' && <HomePage onNavigate={handleNavigate} />}
        {currentRoute === 'about' && <AboutPage onNavigate={handleNavigate} />}
        {currentRoute === 'shop' && (
          <ShopPage
            key={shopCategory}
            initialCategory={shopCategory}
            onNavigate={handleNavigate}
            onViewProduct={handleViewProduct}
            cartItems={cartItems}
            onAddToCart={handleAddToCart}
            onOpenCart={() => setCartOpen(true)}
          />
        )}
        {currentRoute === 'product' && activeProductId && (
          <ProductPage
            productId={activeProductId}
            onNavigate={handleNavigate}
            cartItems={cartItems}
            onAddToCart={handleAddToCart}
            onOpenCart={() => setCartOpen(true)}
          />
        )}
        {currentRoute === 'quality' && <QualityPage onNavigate={handleNavigate} />}
        {currentRoute === 'products' && <ProductsPage onNavigate={handleNavigate} />}
        {currentRoute === 'events' && <EventsPage />}
        {currentRoute === 'blogs' && <BlogsPage />}
        {currentRoute === 'magazine' && <MagazinePage />}
        {currentRoute === 'study-material' && <StudyMaterialPage />}
        {currentRoute === 'careers' && <CareersPage />}
        {currentRoute === 'contact' && <ContactPage />}
      </main>

      <SiteFooter onNavigate={handleNavigate} />

      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}
