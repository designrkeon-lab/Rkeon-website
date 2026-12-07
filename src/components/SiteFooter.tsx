import { AppRoute, TherapeuticCategory } from '../types';
import { BRAND_ASSETS, COMPANY_INFO } from '../data/rkeonData';

interface SiteFooterProps {
  onNavigate: (route: AppRoute, category?: TherapeuticCategory) => void;
}

export function SiteFooter({ onNavigate }: SiteFooterProps) {
  const go = (route: AppRoute, category?: TherapeuticCategory) => {
    onNavigate(route, category);
  };

  return (
    <footer className="border-t border-[#E7DFE4] bg-[#FAF8F9] text-[#1D1B1E]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Column 1: Brand Summary — 3 cols */}
          <div className="md:col-span-3 space-y-4 md:border-r md:border-[#E7DFE4] md:pr-8">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                go('home');
              }}
              className="inline-block"
            >
              <img
                src={BRAND_ASSETS.logo}
                alt="R'Keon Life Sciences"
                referrerPolicy="no-referrer"
                className="h-11 w-auto object-contain"
              />
            </a>
            <p className="text-sm leading-relaxed text-[#554F56] max-w-xs">
              Formerly Optho Remedies Pvt. Ltd., R&apos;Keon Life Sciences carries forward a legacy
              established in 1973, delivering clinically trusted ophthalmic and ENT specialty
              therapies across India.
            </p>
            <div className="h-0.5 w-14 bg-[#A6873E]" aria-hidden="true" />
          </div>

          {/* Column 2: Company — 2 cols */}
          <div className="md:col-span-2 space-y-3 md:border-r md:border-[#E7DFE4] md:pr-6">
            <div>
              <h3 className="text-base font-bold text-[#7A245E]">Company</h3>
              <div className="mt-1.5 h-0.5 w-12 bg-[#A6873E]" aria-hidden="true" />
            </div>
            <ul className="space-y-2.5 pt-1 text-sm text-[#554F56]">
              <li>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    go('home');
                  }}
                  className="hover:text-[#7A245E] transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    go('about');
                  }}
                  className="hover:text-[#7A245E] transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/quality"
                  onClick={(e) => {
                    e.preventDefault();
                    go('quality');
                  }}
                  className="hover:text-[#7A245E] transition-colors"
                >
                  Quality &amp; R&amp;D
                </a>
              </li>
              <li>
                <a
                  href="/careers"
                  onClick={(e) => {
                    e.preventDefault();
                    go('careers');
                  }}
                  className="hover:text-[#7A245E] transition-colors"
                >
                  Careers
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    go('contact');
                  }}
                  className="hover:text-[#7A245E] transition-colors"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: By Therapeutic Category — 4 cols, 2-column internal grid */}
          <div className="md:col-span-4 space-y-3 md:border-r md:border-[#E7DFE4] md:pr-6">
            <div>
              <h3 className="text-base font-bold text-[#7A245E]">By Therapeutic Category</h3>
              <div className="mt-1.5 h-0.5 w-12 bg-[#A6873E]" aria-hidden="true" />
            </div>
            <div className="pt-1 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-[#554F56]">
              {[
                { label: 'Antibiotic',              cat: 'Anti-Infectives' },
                { label: 'Anti Glaucoma',           cat: 'Glaucoma & Myopia' },
                { label: 'Dietary Supplement',      cat: 'Ocular Nutrition & Wellness' },
                { label: 'Lubricant',               cat: 'Dry Eye & Lubricants' },
                { label: 'Antiallergic',            cat: 'Anti-Allergic' },
                { label: 'NSAID',                   cat: 'Post-Op & Pain Care' },
                { label: 'Steroid',                 cat: 'Anti-Infectives' },
                { label: 'Under Eye Gel',           cat: 'Under-Eye & Aesthetics' },
                { label: 'Multivitamin',            cat: 'Ocular Nutrition & Wellness' },
                { label: 'ENT & Oral',              cat: 'ENT & Oral Care' },
              ].map(({ label, cat }) => (
                <a
                  key={label}
                  href="/shop"
                  onClick={(e) => { e.preventDefault(); go('shop', cat as TherapeuticCategory); }}
                  className="hover:text-[#7A245E] transition-colors truncate"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          {/* Column 4: Registered Office — 3 cols */}
          <div className="md:col-span-3 space-y-3">
            <div>
              <h3 className="text-base font-bold text-[#7A245E]">Registered Office</h3>
              <div className="mt-1.5 h-0.5 w-12 bg-[#A6873E]" aria-hidden="true" />
            </div>
            <p className="pt-1 text-sm leading-relaxed text-[#554F56]">
              {COMPANY_INFO.headquarters}
            </p>
            <div className="space-y-1.5 pt-1 text-sm">
              <p className="text-[#554F56]">
                General:{' '}
                <a
                  href={`mailto:${COMPANY_INFO.generalEmail}`}
                  className="font-semibold text-[#7A245E] hover:underline"
                >
                  {COMPANY_INFO.generalEmail}
                </a>
              </p>
              <p className="text-[#554F56]">
                Careers:{' '}
                <a
                  href={`mailto:${COMPANY_INFO.hrEmail}`}
                  className="font-semibold text-[#7A245E] hover:underline"
                >
                  {COMPANY_INFO.hrEmail}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-10 pt-6 border-t border-[#E7DFE4] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#554F56]">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_INFO.name}. All rights reserved.
          </p>

          {/* Social media links */}
          <div className="flex items-center gap-3">
            <a
              href="https://www.instagram.com/rkeonlifesciences/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DFE4] bg-white text-[#554F56] hover:border-[#7A245E] hover:text-[#7A245E] transition-colors"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
              </svg>
            </a>
            <a
              href="https://www.facebook.com/optholifesciences"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DFE4] bg-white text-[#554F56] hover:border-[#7A245E] hover:text-[#7A245E] transition-colors"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a
              href="https://x.com/rkeonlife"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (Twitter)"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DFE4] bg-white text-[#554F56] hover:border-[#7A245E] hover:text-[#7A245E] transition-colors"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
            <a
              href="https://www.youtube.com/@rkeonlifesciencess"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DFE4] bg-white text-[#554F56] hover:border-[#7A245E] hover:text-[#7A245E] transition-colors"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </a>
            <a
              href="https://www.linkedin.com/company/rkeon-life-sciences/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DFE4] bg-white text-[#554F56] hover:border-[#7A245E] hover:text-[#7A245E] transition-colors"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
            </a>
          </div>

          <p className="hidden md:block">WHO-GMP &amp; DCGI Aligned · Prayagraj, India</p>
        </div>
      </div>
    </footer>
  );
}
