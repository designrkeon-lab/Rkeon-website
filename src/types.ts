export type AppRoute =
  | 'home'
  | 'about'
  | 'shop'
  | 'product'
  | 'products'
  | 'quality'
  | 'careers'
  | 'events'
  | 'blogs'
  | 'magazine'
  | 'study-material'
  | 'contact'
  | 'minerva';

export type TherapeuticCategory =
  | 'All'
  | 'Dry Eye & Lubricants'
  | 'Ocular Nutrition & Wellness'
  | 'Under-Eye & Aesthetics'
  | 'Anti-Allergic'
  | 'Anti-Infectives'
  | 'Post-Op & Pain Care'
  | 'Glaucoma & Myopia'
  | 'ENT & Oral Care';

export type DosageForm =
  | 'All Forms'
  | 'Eye Drops'
  | 'Gels & Ointments'
  | 'Tablets & Capsules'
  | 'Gummies';

// Matches live site "Therapeutic Category" sidebar
export type TherapeuticTag =
  | 'Anti Glaucoma'
  | 'Antiallergic'
  | 'Antibiotics'
  | 'Antifungal'
  | 'Antiviral'
  | 'Childhood Myopia'
  | 'Dietary Supplement'
  | 'Lubricant'
  | 'Multivitamin'
  | 'Mydriatic & Cycloplegic'
  | 'NSAID'
  | 'Steroid'
  | 'Under Eye Gel';

// Matches live site "By Health Concerns" sidebar
export type HealthConcern =
  | 'Cataract'
  | 'Dry Eye'
  | 'Eye Redness'
  | 'Glaucoma'
  | 'Infection';

export interface ProductItem {
  id: string;
  brandName: string;
  composition: string;
  category: Exclude<TherapeuticCategory, 'All'>;
  dosageForm: Exclude<DosageForm, 'All Forms'>;
  therapeuticTags: TherapeuticTag[];
  healthConcerns: HealthConcern[];
  packSize: string;
  concern: string;
  summary: string;
  indications: string[];
  prescriptionType: 'Rx · Prescription' | 'OTC Wellness';
  price: number;
  mrp: number;
  image: string;
  featured?: boolean;
}

export interface CartItem {
  product: ProductItem;
  quantity: number;
}

export interface TherapeuticFocus {
  id: string;
  index: string;
  title: string;
  categoryFilter: TherapeuticCategory;
  description: string;
  keyMolecules: string;
  image: string;
}

export interface MilestoneItem {
  year: string;
  title: string;
  description: string;
}

export interface CareerTrack {
  id: string;
  title: string;
  department: string;
  location: string;
  experience: string;
  summary: string;
}
