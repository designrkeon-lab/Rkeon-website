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
import { MinervaPage } from './pages/MinervaPage';
import MinervaLauncher from './components/MinervaLauncher';
import { MinervaProvider } from './context/MinervaProvider';
import { NAVIGATE_EVENT } from './lib/navigate';
import { PRODUCT_CATALOG, THERAPEUTIC_CATEGORIES } from './data/rkeonData';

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
  '/minerva': 'minerva',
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
  minerva: '/minerva',
};

/** The product id of a /shop/<id> address, when the catalogue has it. */
function pathProductId(): string | null {
  const id = window.location.pathname.toLowerCase().match(/^\/shop\/([a-z0-9-]+)\/?$/)?.[1];
  return id && PRODUCT_CATALOG.some((p) => p.id === id) ? id : null;
}

/** The category of a /shop?category=<name> address, when it is a real one. */
function pathCategory(): TherapeuticCategory | null {
  const value = new URLSearchParams(window.location.search).get('category');
  return THERAPEUTIC_CATEGORIES.find((c) => c === value) ?? null;
}

function resolveInitialRoute(): AppRoute {
  if (pathProductId()) return 'product';
  if (/^\/shop\//i.test(window.location.pathname)) return 'shop';
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (PATH_TO_ROUTE[path]) return PATH_TO_ROUTE[path];
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'products') return 'shop';
  if (hash && hash in ROUTE_TO_PATH) return hash as AppRoute;
  return 'home';
}

export default function App() {
  return (
    <MinervaProvider>
      <Site />
    </MinervaProvider>
  );
}

function Site() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(resolveInitialRoute);
  const [shopCategory, setShopCategory] = useState<TherapeuticCategory>(() => pathCategory() ?? 'All');
  const [activeProductId, setActiveProductId] = useState<string | null>(pathProductId);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const showAddress = () => {
      const id = pathProductId();
      if (id) setActiveProductId(id);
      const category = pathCategory();
      if (category) setShopCategory(category);
      setCurrentRoute(resolveInitialRoute());
    };
    // Links in the chat and the launcher ask for a path with this event.
    const onNavigateEvent = (e: Event) => {
      const path = (e as CustomEvent<string>).detail;
      if (window.location.pathname + window.location.search !== path) {
        window.history.pushState({}, '', path);
      }
      if (path === '/shop') setShopCategory('All');
      showAddress();
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', showAddress);
    window.addEventListener(NAVIGATE_EVENT, onNavigateEvent);
    return () => {
      window.removeEventListener('popstate', showAddress);
      window.removeEventListener(NAVIGATE_EVENT, onNavigateEvent);
    };
  }, []);

  // An unknown /shop/<id> shows the shop, so show its address too.
  useEffect(() => {
    if (/^\/shop\//i.test(window.location.pathname) && !pathProductId()) {
      window.history.replaceState({}, '', '/shop');
    }
  }, []);

  // Listen for related-product navigation from ProductPage
  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setActiveProductId(id);
      setCurrentRoute('product');
      // The related-product click has just moved to /shop: put the product in that history entry.
      const method = window.location.pathname === '/shop' ? 'replaceState' : 'pushState';
      window.history[method]({}, '', `/shop/${id}`);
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
    window.history.pushState({}, '', `/shop/${productId}`);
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

  // The chat is full screen: no header, footer or cart.
  if (currentRoute === 'minerva') return <MinervaPage />;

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
            key={activeProductId}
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

      <MinervaLauncher />
    </div>
  );
}
