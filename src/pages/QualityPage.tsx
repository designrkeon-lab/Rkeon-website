import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AppRoute } from '../types';
import { BRAND_ASSETS } from '../data/rkeonData';
import { ResilientImage } from '../components/ResilientImage';

interface QualityPageProps {
  onNavigate: (route: AppRoute) => void;
}

const QUALITY_PILLARS = [
  {
    index: '01',
    title: 'WHO-GMP & DCGI Compliance',
    description:
      'Every ophthalmic formulation in our portfolio is manufactured and released through facilities adhering to World Health Organization Good Manufacturing Practices and Drug Controller General of India (DCGI) standards.',
  },
  {
    index: '02',
    title: 'Sterile Aseptic Processing',
    description:
      'Eye drops, balanced salt solutions, and surgical dyes undergo Class 100 laminar airflow aseptic filling, particulate inspection, and microbiological sterility assurance.',
  },
  {
    index: '03',
    title: 'Calibrated Ocular Compatibility',
    description:
      'Formulations are engineered for physiologic tear-film pH, isotonic osmolarity, and optimal corneal bioavailability to minimize instillation stinging and maximize therapeutic adherence.',
  },
  {
    index: '04',
    title: 'Stability & Tamper-Evident Packaging',
    description:
      'Every dropper vial and sterile ointment tube undergoes accelerated and real-time stability validation to preserve potency across India’s diverse climate zones.',
  },
];

export function QualityPage({ onNavigate }: QualityPageProps) {
  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-[#E7DFE4] bg-[#FAF8F9] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
              Quality &amp; R&amp;D · WHO · DCGI · GMP
            </p>
            <h1 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E] text-balance leading-snug">
              Clinical Precision &amp; Sterile Manufacturing Assurance
            </h1>
            <div className="mx-auto mt-5 h-0.5 w-20 bg-[#A6873E]" aria-hidden="true" />
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#554F56]">
              Because ophthalmic therapies directly contact the delicate ocular surface and
              intraocular tissues, quality is never treated as a post-production check. It governs
              every raw material specification, aseptic line, and cold-to-ambient distribution
              protocol.
            </p>
          </div>
        </div>
      </section>

      {/* Cleanroom Showcase */}
      <section className="py-10 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[#E7DFE4] bg-[#FAF8F9] min-h-[300px]">
              <ResilientImage
                src={BRAND_ASSETS.cleanroomRd}
                alt="Automated sterile ophthalmic vial filling cleanroom operating to WHO-GMP standards"
                className="h-full w-full object-cover"
                fallbackLabel="Sterile Cleanroom Standards"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
                Formulation Integrity
              </p>
              <h2 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E] text-balance">
                Built on Five Decades of Technical Rigor
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#554F56]">
                From our earliest days as Optho Remedies in 1973, production discipline has remained
                at the heart of R&apos;Keon Life Sciences. Our partner plants and quality assurance
                teams maintain end-to-end documentation for every released lot.
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  '100% batch-level Certificate of Analysis (CoA) verification',
                  'Dedicated ophthalmic, otic, and surgical BSS validation lines',
                  'Pharmacovigilance reporting and medical practitioner support',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-[#1D1B1E]">
                    <CheckCircle2 className="h-5 w-5 text-[#A6873E] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Quality Pillars */}
      <section className="py-10 lg:py-16 bg-[#FAF8F9] border-y border-[#E7DFE4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
              Standards Framework
            </p>
            <h2 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E]">
              Core Quality &amp; Formulation Pillars
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {QUALITY_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="rounded-xl border border-[#E7DFE4] bg-white p-7"
              >
                <span className="font-mono text-sm font-medium text-[#A6873E] tabular-nums">
                  {pillar.index}.
                </span>
                <h3 className="mt-3 text-lg font-semibold text-[#1D1B1E]">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#554F56]">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pharmacovigilance & Documentation CTA */}
      <section className="py-10 lg:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1D1B1E]">
              Institutional Quality Dossiers &amp; Pharmacovigilance
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#554F56]">
              Hospitals, institutional buyers, and clinicians may request product stability data,
              GMP documentation, or report an adverse event directly through our medical affairs
              desk.
            </p>
          </div>
          <div>
            <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-2 rounded-md bg-[#7A245E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#581743] transition-colors cursor-pointer min-h-[44px]"
          >
            Contact Medical Affairs
            <ArrowRight className="h-4 w-4" />
          </button>
          </div>
        </div>
      </section>
    </div>
  );
}
