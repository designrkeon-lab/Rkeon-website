import { useState } from 'react';
import { ArrowRight, CheckCircle2, Award, ShieldCheck, Users, Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { AppRoute } from '../types';
import {
  BRAND_ASSETS,
  COMPANY_INFO,
  COMPANY_CERTIFICATES,
  HOME_CATEGORY_CARDS,
  KEY_METRICS,
} from '../data/rkeonData';
import { ResilientImage } from '../components/ResilientImage';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

const STORE_BASE = `https://${COMPANY_INFO.storeUrl}`;

const REVIEWS = [
  {
    name: 'Dr. Priya Sharma',
    role: 'Ophthalmologist, Lucknow',
    review: 'CCS Plus has become my first choice for post-LASIK dry eye management. Patients report immediate comfort and the sterile packaging gives me full confidence in quality.',
    product: 'CCS Plus Eye Drops',
    rating: 5,
  },
  {
    name: 'Ramesh Agarwal',
    role: 'Patient, Prayagraj',
    review: 'My granddaughter has been using Vitammies Gummies for three months now. Her eye doctor noticed visible improvement in her retinal health. Excellent product.',
    product: 'Vitammies Gummies',
    rating: 5,
  },
  {
    name: 'Dr. Sunil Verma',
    role: 'Cornea Specialist, Delhi',
    review: 'Retinep OD has simplified our post-cataract protocol significantly. Once-daily dosing improves patient compliance and clinical outcomes have been consistently good.',
    product: 'Retinep OD',
    rating: 5,
  },
  {
    name: 'Anita Mehta',
    role: 'Patient, Mumbai',
    review: 'I have been using Eyecojic Under-Eye Gel for six weeks and the dark circles have reduced noticeably. Light texture, absorbs quickly, and completely non-irritating.',
    product: 'Eyecojic Under-Eye Gel',
    rating: 5,
  },
  {
    name: 'Dr. Kavita Rao',
    role: 'Paediatric Ophthalmologist, Pune',
    review: 'Atrosoft is the best low-concentration atropine option I have found in India for myopia control. The SOC preservative keeps side effects minimal in children.',
    product: 'Atrosoft Eye Drops',
    rating: 5,
  },
  {
    name: 'Vinod Chaudhary',
    role: 'Pharmacist, Allahabad',
    review: "R'Keon products are always in demand at our pharmacy. Olways Max is frequently requested by name. Consistent supply and genuine quality every time.",
    product: 'Olways Max Eye Drops',
    rating: 5,
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [reviewIndex, setReviewIndex] = useState(0);

  const prev = () => setReviewIndex((i) => (i === 0 ? REVIEWS.length - 1 : i - 1));
  const next = () => setReviewIndex((i) => (i === REVIEWS.length - 1 ? 0 : i + 1));

  return (
    <div className="bg-white overflow-x-hidden">
      {/* 1. Hero */}
      <section className="border-b border-[#E7DFE4] bg-[#FAF8F9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
                R&apos;Keon Life Sciences
              </p>
              <h1 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E] leading-snug">
                50 Years of Trust in Vision Care.
              </h1>
              <div className="mt-4 h-0.5 w-20 bg-[#A6873E]" aria-hidden="true" />
              <p className="mt-5 text-base leading-relaxed text-[#554F56] max-w-xl">
                Carrying forward the heritage of Optho Remedies, R&apos;Keon Life Sciences partners
                with ophthalmologists, eye hospitals, and patients across India to deliver
                clinically proven, thoughtfully priced eye care formulations.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 rounded-md bg-[#7A245E] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#581743] whitespace-nowrap cursor-pointer"
                >
                  Discover Our 50-Year Legacy
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('quality')}
                  className="inline-flex items-center gap-2 rounded-md border border-[#E7DFE4] bg-white px-6 py-3 text-sm font-semibold text-[#1D1B1E] transition-colors hover:border-[#7A245E]/40 hover:text-[#7A245E] cursor-pointer whitespace-nowrap"
                >
                  Quality &amp; R&amp;D
                </button>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[340px] overflow-hidden rounded-xl border border-[#E7DFE4] bg-white">
                <ResilientImage
                  src={BRAND_ASSETS.heroOphthalmic}
                  alt="Ophthalmologist conducting diagnostic eye care imaging"
                  className="h-full w-full object-cover"
                  fallbackLabel="Ophthalmic Clinical Excellence"
                />
              </div>
            </div>
          </div>

          {/* Key Metrics Row */}
          <div className="mt-10 lg:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E7DFE4] rounded-xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#E7DFE4]">
            {KEY_METRICS.map((metric) => (
              <div key={metric.label} className="p-5">
                <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#7A245E] tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#1D1B1E]">{metric.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#554F56]">{metric.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
                Our Product Range
              </p>
              <h2 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E]">
                Shop by Category
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#554F56]">
                Browse our full range of ophthalmic and wellness formulations on our official store.
              </p>
            </div>
            <a
              href={STORE_BASE}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#7A245E] hover:text-[#581743] transition-colors shrink-0 whitespace-nowrap"
            >
              Visit Full Store
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {HOME_CATEGORY_CARDS.map((card) => (
              <a
                key={card.storeHandle}
                href={`${STORE_BASE}/collections/${card.storeHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[#E7DFE4] bg-white p-5 hover:border-[#7A245E]/50 hover:shadow-sm transition-all group"
              >
                <p className="text-base font-bold text-[#1D1B1E] group-hover:text-[#7A245E] transition-colors">
                  {card.title}
                </p>
                <p className="mt-1 text-xs text-[#554F56]">{card.subtitle}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#7A245E]">
                  Shop <ArrowRight className="h-3 w-3" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Quality & Compliance */}
      <section className="py-12 lg:py-16 bg-[#FAF8F9] border-y border-[#E7DFE4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 overflow-hidden rounded-xl border border-[#E7DFE4] bg-white min-h-[260px]">
              <ResilientImage
                src={BRAND_ASSETS.cleanroomRd}
                alt="Sterile WHO-GMP ophthalmic cleanroom manufacturing"
                className="h-full w-full object-cover"
                fallbackLabel="WHO-GMP Sterile Manufacturing"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
                Quality &amp; Compliance
              </p>
              <h2 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E]">
                Uncompromising Sterility Across Every Drop
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#554F56]">
                Ophthalmic preparations demand absolute biological and particulate integrity. Our
                manufacturing partners operate under strict WHO, DCGI, and GMP validation standards.
              </p>
              <ul className="mt-5 space-y-2.5">
                {[
                  'WHO-GMP & DCGI aligned quality assurance protocols',
                  'Aseptic cleanroom vial filling and stability verification',
                  'Batch-level traceability across pan-India hospital networks',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-[#1D1B1E]">
                    <CheckCircle2 className="h-5 w-5 text-[#A6873E] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => onNavigate('quality')}
                  className="inline-flex items-center gap-2 rounded-md border border-[#7A245E] px-5 py-2.5 text-sm font-semibold text-[#7A245E] transition-colors hover:bg-[#7A245E] hover:text-white cursor-pointer"
                >
                  Explore Quality &amp; R&amp;D Standards
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Patient First */}
      <section className="py-12 lg:py-16 bg-white border-b border-[#E7DFE4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
                Patient-First Purpose
              </p>
              <h2 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E]">
                Protecting Clear Vision Across Generations Since 1973
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#554F56]">
                {COMPANY_INFO.vision}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#554F56]">
                Headquartered in Prayagraj, Uttar Pradesh, our team partners with clinics, eye
                surgeons, and regional stockists to ensure essential vision therapies remain
                dependable and accessible in every community.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] overflow-hidden rounded-xl border border-[#E7DFE4] bg-[#FAF8F9]">
                <ResilientImage
                  src={BRAND_ASSETS.patientCare}
                  alt="Multi-generational family enjoying clear vision"
                  className="h-full w-full object-cover"
                  fallbackLabel="Vision Care for Every Generation"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Certifications */}
      <section className="py-12 lg:py-16 bg-[#FAF8F9] border-b border-[#E7DFE4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">Accreditations</p>
            <h2 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E]">
              Our Certifications
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {COMPANY_CERTIFICATES.map((cert, i) => {
              const icons = [ShieldCheck, Award, CheckCircle2];
              const Icon = icons[i % icons.length];
              return (
                <div key={cert.title} className="rounded-xl border border-[#E7DFE4] bg-white p-6 flex flex-col gap-3">
                  <Icon className="h-7 w-7 text-[#A6873E]" />
                  <h3 className="text-lg font-bold text-[#1D1B1E]">{cert.title}</h3>
                  <p className="text-sm leading-relaxed text-[#554F56]">{cert.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Reviews Carousel */}
      <section className="py-12 lg:py-16 bg-white border-b border-[#E7DFE4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">Customer Reviews</p>
              <h2 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E]">
                Trusted by Patients Across India
              </h2>
              <p className="mt-1.5 text-sm text-[#554F56]">
                Real feedback from ophthalmologists, patients, and healthcare professionals.
              </p>
            </div>
            {/* Arrow controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous reviews"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E7DFE4] bg-white text-[#1D1B1E] hover:border-[#7A245E] hover:text-[#7A245E] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next reviews"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E7DFE4] bg-white text-[#1D1B1E] hover:border-[#7A245E] hover:text-[#7A245E] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* 3 cards per slide — 1 col mobile, 2 sm, 3 md */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((offset) => {
              const r = REVIEWS[(reviewIndex + offset) % REVIEWS.length];
              return (
                <div key={r.name} className="rounded-2xl border border-[#E7DFE4] bg-[#FAF8F9] p-6 flex flex-col gap-4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-[#A6873E] text-[#A6873E]" />
                    ))}
                  </div>
                  <div className="relative flex-1">
                    <Quote className="absolute -top-1 -left-1 h-6 w-6 text-[#E7DFE4]" />
                    <p className="text-sm leading-relaxed text-[#554F56] pl-5">{r.review}</p>
                  </div>
                  <span className="inline-block self-start rounded-full bg-[#F7F1F5] px-3 py-1 text-[11px] font-semibold text-[#7A245E]">
                    {r.product}
                  </span>
                  <div className="pt-3 border-t border-[#E7DFE4]">
                    <p className="text-sm font-bold text-[#1D1B1E]">{r.name}</p>
                    <p className="text-xs text-[#554F56]">{r.role}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dot indicators */}
          <div className="flex justify-center gap-2 mt-6">
            {REVIEWS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setReviewIndex(i)}
                aria-label={`Go to review ${i + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  i === reviewIndex ? 'w-6 bg-[#7A245E]' : 'w-2 bg-[#E7DFE4]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Partner with R'Keon CTA */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#7A245E] px-5 sm:px-8 py-10 sm:py-12 text-center">
            <div className="mx-auto max-w-2xl">
              <Users className="mx-auto h-10 w-10 text-white/70 mb-4" />
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white text-balance">
                Partner with R&apos;Keon
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/80">
                We work with distributors, stockists, eye hospitals, and clinicians across India.
                If you share our commitment to accessible, quality vision care, we would love to connect.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row flex-wrap justify-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-semibold text-[#7A245E] hover:bg-[#FAF8F9] transition-colors cursor-pointer"
                >
                  Get in Touch
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('careers')}
                  className="inline-flex items-center gap-2 rounded-md border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Explore Careers
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
