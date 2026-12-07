import { ArrowRight } from 'lucide-react';
import { AppRoute, TherapeuticCategory } from '../types';

interface ProductsPageProps {
  onNavigate: (route: AppRoute, category?: TherapeuticCategory) => void;
}

const BY_FORMULATION = [
  { label: 'Eye Drops',         emoji: '💧', category: 'Dry Eye & Lubricants' as TherapeuticCategory },
  { label: 'Gels & Ointments',  emoji: '🧴', category: 'Under-Eye & Aesthetics' as TherapeuticCategory },
  { label: 'Tablets & Capsules',emoji: '💊', category: 'Ocular Nutrition & Wellness' as TherapeuticCategory },
  { label: 'Gummies',           emoji: '🍬', category: 'Ocular Nutrition & Wellness' as TherapeuticCategory },
];

const BY_HEALTH_CONCERN: { label: string; emoji: string; category: TherapeuticCategory }[] = [
  { label: 'Cataract',    emoji: '👁️', category: 'Post-Op & Pain Care' },
  { label: 'Glaucoma',    emoji: '🔵', category: 'Glaucoma & Myopia' },
  { label: 'Infection',   emoji: '🦠', category: 'Anti-Infectives' },
  { label: 'Eye Redness', emoji: '🔴', category: 'Anti-Allergic' },
  { label: 'Dry Eye',     emoji: '💧', category: 'Dry Eye & Lubricants' },
  { label: 'Under Eye',   emoji: '✨', category: 'Under-Eye & Aesthetics' },
];

const BY_THERAPEUTIC: { label: string; category: TherapeuticCategory }[] = [
  { label: 'Antibiotic',              category: 'Anti-Infectives' },
  { label: 'Anti Glaucoma',           category: 'Glaucoma & Myopia' },
  { label: 'Dietary Supplement',      category: 'Ocular Nutrition & Wellness' },
  { label: 'Lubricant',               category: 'Dry Eye & Lubricants' },
  { label: 'Antiallergic',            category: 'Anti-Allergic' },
  { label: 'Mydriatic & Cycloplegic', category: 'Glaucoma & Myopia' },
  { label: 'NSAID',                   category: 'Post-Op & Pain Care' },
  { label: 'Steroid',                 category: 'Anti-Infectives' },
  { label: 'Under Eye Gel',           category: 'Under-Eye & Aesthetics' },
  { label: 'Multivitamin',            category: 'Ocular Nutrition & Wellness' },
  { label: 'ENT & Oral',              category: 'ENT & Oral Care' },
];

export function ProductsPage({ onNavigate }: ProductsPageProps) {
  function goShop(category?: TherapeuticCategory) {
    onNavigate('shop', category);
  }

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="border-b border-[#E7DFE4] bg-[#FAF8F9] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
            Products by R&apos;Keon Life Sciences
          </p>
          <h1 className="mt-2 text-lg sm:text-xl font-semibold text-[#1D1B1E]">
            Enhance vision health with our products.
          </h1>
          <div className="mx-auto mt-4 h-0.5 w-20 bg-[#A6873E]" />
          <p className="mt-4 text-base text-[#554F56] max-w-2xl mx-auto">
            R&apos;Keon Life Sciences delivers cutting-edge ophthalmic pharmaceuticals designed to
            enhance vision health. Healthcare experts rely on our safe, effective, and clinically
            tested eye care products.
          </p>
        </div>
      </section>

      {/* By Formulation */}
      <section className="py-12 lg:py-16 border-b border-[#E7DFE4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">By Formulation</p>
            <h2 className="mt-2 text-lg sm:text-xl font-semibold text-[#1D1B1E]">
              Browse our products by dosage form
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {BY_FORMULATION.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => goShop(item.category)}
                className="group rounded-2xl border-2 border-[#E7DFE4] bg-white p-8 flex flex-col items-center gap-3 hover:border-[#7A245E] hover:bg-[#F7F1F5] transition-all cursor-pointer"
              >
                <span className="text-4xl">{item.emoji}</span>
                <p className="text-sm font-bold text-[#1D1B1E] group-hover:text-[#7A245E] transition-colors text-center">
                  {item.label}
                </p>
                <ArrowRight className="h-4 w-4 text-[#7A245E] opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* By Health Concerns */}
      <section className="py-12 lg:py-16 bg-[#FAF8F9] border-b border-[#E7DFE4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">By Health Concern</p>
            <h2 className="mt-2 text-lg sm:text-xl font-semibold text-[#1D1B1E]">
              Find products for your specific eye care need
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {BY_HEALTH_CONCERN.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => goShop(item.category)}
                className="group rounded-2xl border-2 border-[#E7DFE4] bg-white p-6 flex flex-col items-center gap-3 hover:border-[#7A245E] hover:bg-[#F7F1F5] transition-all cursor-pointer"
              >
                <span className="text-3xl">{item.emoji}</span>
                <p className="text-sm font-bold text-[#1D1B1E] group-hover:text-[#7A245E] transition-colors text-center">
                  {item.label}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* By Therapeutic Category */}
      <section className="py-12 lg:py-16 border-b border-[#E7DFE4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">By Therapeutic Category</p>
            <h2 className="mt-2 text-lg sm:text-xl font-semibold text-[#1D1B1E]">
              Browse by clinical indication
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {BY_THERAPEUTIC.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => goShop(item.category)}
                className="rounded-full border-2 border-[#E7DFE4] bg-white px-5 py-2.5 text-sm font-semibold text-[#1D1B1E] hover:border-[#7A245E] hover:bg-[#F7F1F5] hover:text-[#7A245E] transition-all cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Why R'Keon */}
      <section className="py-12 lg:py-16 bg-[#FAF8F9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">Why R&apos;Keon</p>
            <h2 className="mt-2 text-lg sm:text-xl font-semibold text-[#1D1B1E]">
              Most trusted ophthalmic brand
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { title: 'Reliable', body: 'Every product is meticulously crafted to meet rigorous industry standards, delivering dependable solutions for your health and wellness needs.' },
              { title: 'Secure',   body: 'Our products undergo stringent safety testing and quality checks, offering you peace of mind. We prioritize your health and security at every step.' },
              { title: 'Affordable', body: 'We believe wellness should be accessible to all. Our products offer high quality without compromising affordability.' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl bg-white border border-[#E7DFE4] p-7 text-center flex flex-col gap-3">
                <h3 className="text-lg font-bold text-[#7A245E]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[#554F56]">{item.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => goShop()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7A245E] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#581743] transition-colors cursor-pointer"
            >
              Browse All Products
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
