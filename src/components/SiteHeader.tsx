import { useState } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { AppRoute } from '../types';
import { BRAND_ASSETS } from '../data/rkeonData';

interface SiteHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const ROUTE_PATHS: Record<AppRoute, string> = {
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

type NavItem =
  | { label: string; route: AppRoute; external?: false }
  | { label: string; href: string; external: true }
  | { label: string; dropdown: { label: string; route?: AppRoute; href?: string }[] };

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', route: 'home' },
  { label: 'About Us', route: 'about' },
  { label: 'Products', route: 'shop' },
  { label: 'Quality & R&D', route: 'quality' },
  {
    label: 'Resources',
    dropdown: [
      { label: 'Blogs',          route: 'blogs' as AppRoute },
      { label: 'Magazine',       route: 'magazine' as AppRoute },
      { label: 'Events',         route: 'events' as AppRoute },
      { label: 'Study Material', route: 'study-material' as AppRoute },
    ],
  },
  { label: 'Careers', route: 'careers' },
];

export function SiteHeader({ currentRoute, onNavigate }: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);

  const handleLinkClick = (route: AppRoute) => {
    setMobileMenuOpen(false);
    setResourcesOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-[#E7DFE4]">
      <div className="mx-auto flex h-16 md:h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <a
          href="/"
          onClick={(e) => { e.preventDefault(); handleLinkClick('home'); }}
          className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A245E] rounded-sm"
          aria-label="R'Keon Life Sciences Home"
        >
          <img
            src={BRAND_ASSETS.logo}
            alt="R'Keon Life Sciences"
            referrerPolicy="no-referrer"
            className="h-10 md:h-12 w-auto object-contain"
          />
        </a>

        {/* Desktop nav */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#554F56]">
          {NAV_ITEMS.map((item) => {
            // Dropdown
            if ('dropdown' in item) {
              return (
                <div key={item.label} className="relative">
                  <button
                    type="button"
                    onClick={() => setResourcesOpen((v) => !v)}
                    onBlur={() => setTimeout(() => setResourcesOpen(false), 150)}
                    className="inline-flex items-center gap-1 py-2 whitespace-nowrap text-[#554F56] hover:text-[#1D1B1E] transition-colors cursor-pointer"
                  >
                    {item.label}
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${resourcesOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {resourcesOpen && (
                    <div className="absolute top-full left-0 mt-1 w-44 rounded-xl border border-[#E7DFE4] bg-[#A6873E] shadow-lg overflow-hidden z-50">
                      {item.dropdown.map((sub) => (
                        sub.route ? (
                          <button
                            key={sub.label}
                            type="button"
                            onMouseDown={() => handleLinkClick(sub.route!)}
                            className="w-full text-left px-5 py-3.5 text-sm font-medium text-white hover:bg-[#8B6E30] border-b border-white/20 last:border-b-0 cursor-pointer transition-colors"
                          >
                            {sub.label}
                          </button>
                        ) : (
                          <a
                            key={sub.label}
                            href={sub.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block px-5 py-3.5 text-sm font-medium text-white hover:bg-[#8B6E30] border-b border-white/20 last:border-b-0 transition-colors"
                          >
                            {sub.label}
                          </a>
                        )
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            // External link
            if ('external' in item && item.external) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 whitespace-nowrap shrink-0 text-[#554F56] hover:text-[#1D1B1E] transition-colors"
                >
                  {item.label}
                </a>
              );
            }

            // Internal link
            const isActive = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={ROUTE_PATHS[item.route!]}
                onClick={(e) => { e.preventDefault(); handleLinkClick(item.route!); }}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-[#7A245E] font-semibold' : 'text-[#554F56] hover:text-[#1D1B1E]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#A6873E]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Contact + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/contact"
            onClick={(e) => { e.preventDefault(); handleLinkClick('contact'); }}
            className="hidden md:inline-flex items-center justify-center rounded-md bg-[#7A245E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#581743] transition-colors whitespace-nowrap cursor-pointer"
          >
            Contact Us
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((p) => !p)}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-md border border-[#E7DFE4] text-[#1D1B1E] hover:bg-[#F7F1F5] cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E7DFE4] bg-white px-4 py-4">
          <nav className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              if ('dropdown' in item) {
                return (
                  <div key={item.label}>
                    <p className="px-3 pt-2 pb-1 text-xs font-bold text-[#A6873E] uppercase tracking-widest">
                      {item.label}
                    </p>
                    {item.dropdown.map((sub) =>
                      sub.route ? (
                        <button
                          key={sub.label}
                          type="button"
                          onClick={() => handleLinkClick(sub.route!)}
                          className="flex min-h-[40px] w-full items-center rounded-md px-6 text-sm font-medium text-[#1D1B1E] hover:bg-[#FAF8F9] cursor-pointer"
                        >
                          {sub.label}
                        </button>
                      ) : (
                        <a
                          key={sub.label}
                          href={sub.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-[40px] items-center rounded-md px-6 text-sm font-medium text-[#1D1B1E] hover:bg-[#FAF8F9]"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {sub.label}
                        </a>
                      )
                    )}
                  </div>
                );
              }

              if ('external' in item && item.external) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-[#1D1B1E] hover:bg-[#FAF8F9]"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                );
              }

              const isActive = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={ROUTE_PATHS[item.route!]}
                  onClick={(e) => { e.preventDefault(); handleLinkClick(item.route!); }}
                  className={`flex min-h-[44px] items-center rounded-md px-3 text-base font-medium transition-colors ${
                    isActive ? 'bg-[#F7F1F5] text-[#7A245E]' : 'text-[#1D1B1E] hover:bg-[#FAF8F9]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-3 border-t border-[#E7DFE4]">
              <a
                href="/contact"
                onClick={(e) => { e.preventDefault(); handleLinkClick('contact'); }}
                className="flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#7A245E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#581743]"
              >
                Contact Us
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
