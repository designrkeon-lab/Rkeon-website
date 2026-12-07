import { ArrowRight } from 'lucide-react';
import { AppRoute } from '../types';
import { BRAND_ASSETS, COMPANY_INFO, COMPANY_MILESTONES } from '../data/rkeonData';
import { ResilientImage } from '../components/ResilientImage';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="bg-white overflow-x-hidden">
      {/* Page Header */}
      <section className="border-b border-[#E7DFE4] bg-[#FAF8F9] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
              About R&apos;Keon · Formerly Optho Remedies
            </p>
            <h1 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E] text-balance leading-snug">
              Five Decades of Dedicated Ophthalmic Stewardship
            </h1>
            <div className="mx-auto mt-5 h-0.5 w-20 bg-[#A6873E]" aria-hidden="true" />
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#554F56]">
              Tracing our origins to 1973 in Prayagraj, {COMPANY_INFO.name} is a pan-India
              ophthalmic and ENT specialty pharmaceutical enterprise committed to scientific rigor,
              ethical medical partnerships, and accessible vision care.
            </p>
          </div>
        </div>
      </section>

      {/* Origin & Vision / Mission */}
      <section className="py-10 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 space-y-8">
              <div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-[#1D1B1E]">
                  From Optho Remedies to R&apos;Keon Life Sciences
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#554F56]">
                  Founded in {COMPANY_INFO.foundedYear} by {COMPANY_INFO.founder}, our organization
                  emerged with a singular purpose: to manufacture and deliver reliable ophthalmic
                  therapies that eye surgeons and physicians can prescribe with confidence.
                </p>
                <p className="mt-4 text-base leading-relaxed text-[#554F56]">
                  Under the stewardship of Chairman &amp; Managing Director{' '}
                  <strong className="font-semibold text-[#1D1B1E]">{COMPANY_INFO.cmd}</strong>,
                  who began his career on the technical floor as a production chemist in 1982, that
                  foundational commitment evolved into R&apos;Keon Life Sciences, bringing together
                  legacy clinical trust and modern specialty formulation science.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E7DFE4]">
                {/* Vision card */}
                <div className="relative overflow-hidden rounded-2xl bg-[#7A245E] p-7 flex flex-col gap-3">
                  <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-white/5 -translate-y-10 translate-x-10" />
                  <div className="absolute bottom-0 left-0 h-20 w-20 rounded-full bg-white/5 translate-y-8 -translate-x-6" />
                  <div className="relative z-10">
                    <h3 className="text-xl font-extrabold text-white tracking-tight">
                      Our Vision
                    </h3>
                    <div className="mt-1.5 h-0.5 w-10 bg-white/40" />
                    <p className="mt-3 text-sm leading-relaxed text-white/80">
                      {COMPANY_INFO.vision}
                    </p>
                  </div>
                </div>

                {/* Mission card */}
                <div className="relative overflow-hidden rounded-2xl bg-[#A6873E] p-7 flex flex-col gap-3">
                  <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-white/10 -translate-y-10 translate-x-10" />
                  <div className="absolute bottom-0 left-0 h-20 w-20 rounded-full bg-white/10 translate-y-8 -translate-x-6" />
                  <div className="relative z-10">
                    <h3 className="text-xl font-extrabold text-white tracking-tight">
                      Our Mission
                    </h3>
                    <div className="mt-1.5 h-0.5 w-10 bg-white/40" />
                    <p className="mt-3 text-sm leading-relaxed text-white/80">
                      {COMPANY_INFO.mission}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] overflow-hidden rounded-xl border border-[#E7DFE4] bg-[#FAF8F9]">
                <ResilientImage
                  src={BRAND_ASSETS.heroOphthalmic}
                  alt="Modern clinical ophthalmology examination and research facility"
                  className="h-full w-full object-cover"
                  fallbackLabel="R'Keon Clinical Heritage"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Legacy Timeline */}
      <section className="py-10 lg:py-16 bg-[#F3EEF7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
              Milestones
            </p>
            <h2 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E]">
              Milestones Since 1973
            </h2>
            <p className="mt-2 text-base text-[#554F56]">
              Five decades of dedication to ophthalmic excellence, from a single facility in
              Prayagraj to a pan-India specialty healthcare enterprise.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative items-stretch">
            {/* Connecting line on desktop */}
            <div className="hidden lg:block absolute top-9 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-[#7A245E] via-[#A6873E] to-[#7A245E] z-0" />

            {COMPANY_MILESTONES.map((milestone, i) => {
              const colors = [
                { dot: 'bg-[#7A245E]', year: 'text-[#7A245E]', border: 'border-[#7A245E]/30', bg: 'bg-white' },
                { dot: 'bg-[#A6873E]', year: 'text-[#A6873E]', border: 'border-[#A6873E]/30', bg: 'bg-white' },
                { dot: 'bg-[#7A245E]', year: 'text-[#7A245E]', border: 'border-[#7A245E]/30', bg: 'bg-white' },
                { dot: 'bg-[#A6873E]', year: 'text-[#A6873E]', border: 'border-[#A6873E]/30', bg: 'bg-white' },
              ];
              const c = colors[i % colors.length];
              return (
                <div key={milestone.year} className="relative z-10 flex flex-col items-center text-center px-3">
                  {/* Dot */}
                  <div className={`h-5 w-5 shrink-0 rounded-full ${c.dot} ring-4 ring-[#F3EEF7] shadow-md mb-5`} />

                  {/* Card — equal height via flex-1 */}
                  <div className={`w-full flex-1 rounded-2xl border-2 ${c.border} ${c.bg} p-6 flex flex-col gap-3 shadow-sm h-full`}>
                    <span className={`font-mono text-3xl font-extrabold tabular-nums ${c.year}`}>
                      {milestone.year}
                    </span>
                    <h3 className="text-sm font-bold text-[#1D1B1E] leading-snug">
                      {milestone.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#554F56]">
                      {milestone.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Pillars & CTA */}
      <section className="py-10 lg:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1D1B1E]">
              Explore Our 85+ Ophthalmic &amp; Vision Wellness Formulations
            </h2>
            <p className="mt-2 text-base text-[#554F56]">
              Shop R&apos;Keon formulations across cataract recovery, glaucoma, dry eye, vision
              gummies, and under-eye care on our official store.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={`https://${COMPANY_INFO.storeUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-[#7A245E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#581743] transition-colors"
            >
              Visit R&apos;Keon Store
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
