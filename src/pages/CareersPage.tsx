import { FormEvent, useState, useRef } from 'react';
import { CheckCircle2, Mail, Paperclip } from 'lucide-react';
import { COMPANY_INFO } from '../data/rkeonData';

interface FormState {
  fullName: string;
  functionRole: string;
  contactNumber: string;
  currentCity: string;
  experience: string;
  briefAbout: string;
  resume: File | null;
}

interface FormErrors {
  fullName?: string;
  functionRole?: string;
  contactNumber?: string;
  currentCity?: string;
  resume?: string;
}

const EMPTY_FORM: FormState = {
  fullName: '',
  functionRole: '',
  contactNumber: '',
  currentCity: '',
  experience: '',
  briefAbout: '',
  resume: null,
};

export function CareersPage() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = (field: keyof Omit<FormState, 'resume'>) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setForm((prev) => ({ ...prev, resume: null }));
      return;
    }
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!['.pdf', '.doc', '.docx'].includes(ext)) {
      setErrors((prev) => ({ ...prev, resume: 'Please upload a PDF or Word document (.pdf, .doc, .docx).' }));
      setForm((prev) => ({ ...prev, resume: null }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, resume: 'File must be under 5 MB.' }));
      setForm((prev) => ({ ...prev, resume: null }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setErrors((prev) => ({ ...prev, resume: undefined }));
    setForm((prev) => ({ ...prev, resume: file }));
  };

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.functionRole.trim()) e.functionRole = 'Function / Role is required.';
    if (!form.contactNumber.trim() || !/^[+\d\s\-()\\.]{7,15}$/.test(form.contactNumber.trim()))
      e.contactNumber = 'Enter a valid contact number.';
    if (!form.currentCity.trim()) e.currentCity = 'Current city is required.';
    return e;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const bodyLines = [
      `Full Name: ${form.fullName}`,
      `Function / Role: ${form.functionRole}`,
      `Contact Number: ${form.contactNumber}`,
      `Current City: ${form.currentCity}`,
      `Experience: ${form.experience || 'Not provided'}`,
      `About: ${form.briefAbout || 'Not provided'}`,
      form.resume ? `Resume: Please see attached — ${form.resume.name}` : '',
    ].filter(Boolean).join('\n');

    const subject = encodeURIComponent(
      `Career Application — ${form.functionRole} — ${form.fullName}`
    );
    window.location.href = `mailto:${COMPANY_INFO.hrEmail}?subject=${subject}&body=${encodeURIComponent(bodyLines)}`;
    setSubmitted(true);
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitted(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const field = (
    id: string,
    label: string,
    required: boolean,
    children: React.ReactNode,
    error?: string
  ) => (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-[#1D1B1E]">
        {label}
        {required && <span className="text-[#7A245E] ml-0.5">*</span>}
      </label>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );

  const inputCls = (err?: string) =>
    `w-full rounded-md border ${err ? 'border-red-400' : 'border-[#E7DFE4]'} bg-white px-3.5 py-2.5 text-sm text-[#1D1B1E] placeholder:text-[#554F56]/60 focus:border-[#7A245E] focus:outline-none`;

  return (
    <div className="bg-white overflow-x-hidden">
      {/* Header */}
      <section className="border-b border-[#E7DFE4] bg-[#FAF8F9] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
              Careers at R&apos;Keon · People &amp; Culture
            </p>
            <h1 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E] text-balance leading-snug">
              Build a Meaningful Career in Ophthalmic Healthcare
            </h1>
            <div className="mx-auto mt-5 h-0.5 w-20 bg-[#A6873E]" aria-hidden="true" />
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#554F56]">
              R&apos;Keon Life Sciences fosters a collaborative, performance-driven culture rooted
              in integrity, scientific accountability, and long-term professional growth across our
              headquarters and pan-India commercial teams.
            </p>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#E7DFE4] bg-[#FAF8F9] p-6 sm:p-10">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#7A245E]">
              <Mail className="h-4 w-4" />
              <span>Career Application</span>
            </div>
            <h2 className="mt-2 text-2xl font-bold text-[#1D1B1E]">
              Apply to Join R&apos;Keon
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#554F56]">
              All applications are reviewed by our HR team at{' '}
              <a
                href={`mailto:${COMPANY_INFO.hrEmail}`}
                className="font-semibold text-[#7A245E] hover:underline"
              >
                {COMPANY_INFO.hrEmail}
              </a>
              . Fields marked <span className="text-[#7A245E] font-semibold">*</span> are required.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-xl border border-[#E7DFE4] bg-white p-6 space-y-4">
                <div className="flex items-center gap-2 text-[#7A245E]">
                  <CheckCircle2 className="h-6 w-6" />
                  <h3 className="text-base font-bold text-[#1D1B1E]">Application Sent!</h3>
                </div>
                <p className="text-sm leading-relaxed text-[#554F56]">
                  Thank you, <strong className="text-[#1D1B1E]">{form.fullName}</strong>. Your
                  email client should have opened with your application details pre-filled.
                </p>
                {form.resume && (
                  <p className="text-xs text-[#554F56] bg-[#FAF8F9] rounded-md border border-[#E7DFE4] px-3 py-2">
                    <Paperclip className="inline h-3.5 w-3.5 mr-1 text-[#A6873E]" />
                    Remember to attach <strong>{form.resume.name}</strong> to the email before
                    sending.
                  </p>
                )}
                <p className="text-xs text-[#554F56]">
                  You can also email us directly at{' '}
                  <a
                    href={`mailto:${COMPANY_INFO.hrEmail}`}
                    className="font-semibold text-[#7A245E] hover:underline"
                  >
                    {COMPANY_INFO.hrEmail}
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-2 rounded-md border border-[#E7DFE4] bg-white px-4 py-2 text-xs font-semibold text-[#1D1B1E] hover:bg-[#FAF8F9] cursor-pointer"
                >
                  Submit Another Application
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
                {field('cf-name', 'Full Name', true,
                  <input
                    id="cf-name"
                    type="text"
                    value={form.fullName}
                    onChange={set('fullName')}
                    placeholder="Your full name"
                    className={inputCls(errors.fullName)}
                  />,
                  errors.fullName
                )}

                {field('cf-role', 'Function / Role', true,
                  <input
                    id="cf-role"
                    type="text"
                    value={form.functionRole}
                    onChange={set('functionRole')}
                    placeholder="e.g., Territory Manager, QA Executive, Supply Chain"
                    className={inputCls(errors.functionRole)}
                  />,
                  errors.functionRole
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {field('cf-phone', 'Contact Number', true,
                    <input
                      id="cf-phone"
                      type="tel"
                      value={form.contactNumber}
                      onChange={set('contactNumber')}
                      placeholder="+91 98XXXXXXXX"
                      className={inputCls(errors.contactNumber)}
                    />,
                    errors.contactNumber
                  )}
                  {field('cf-city', 'Current City', true,
                    <input
                      id="cf-city"
                      type="text"
                      value={form.currentCity}
                      onChange={set('currentCity')}
                      placeholder="e.g., Lucknow"
                      className={inputCls(errors.currentCity)}
                    />,
                    errors.currentCity
                  )}
                </div>

                {field('cf-exp', 'Experience', false,
                  <input
                    id="cf-exp"
                    type="text"
                    value={form.experience}
                    onChange={set('experience')}
                    placeholder="e.g., 4 years in ophthalmic pharma sales"
                    className={inputCls()}
                  />
                )}

                {field('cf-about', 'Brief About Yourself', false,
                  <textarea
                    id="cf-about"
                    rows={4}
                    value={form.briefAbout}
                    onChange={set('briefAbout')}
                    placeholder="Share your background, specialization, or anything else relevant..."
                    className={inputCls()}
                  />
                )}

                <div>
                  <label htmlFor="cf-resume" className="block text-xs font-semibold text-[#1D1B1E]">
                    Attach Resume{' '}
                    <span className="font-normal text-[#554F56]">
                      (PDF or Word, max 5 MB)
                    </span>
                  </label>
                  <div className="mt-1.5 flex items-center gap-3">
                    <label
                      htmlFor="cf-resume"
                      className="inline-flex items-center gap-2 cursor-pointer rounded-md border border-[#E7DFE4] bg-white px-4 py-2 text-xs font-semibold text-[#1D1B1E] hover:border-[#7A245E] hover:text-[#7A245E] transition-colors"
                    >
                      <Paperclip className="h-3.5 w-3.5" />
                      {form.resume ? form.resume.name : 'Choose File'}
                    </label>
                    <input
                      ref={fileInputRef}
                      id="cf-resume"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                    {form.resume && (
                      <button
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, resume: null }));
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-xs text-[#554F56] hover:text-red-700 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {errors.resume && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {errors.resume}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full rounded-md bg-[#7A245E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#581743] transition-colors cursor-pointer min-h-[44px]"
                >
                  Submit Application
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
