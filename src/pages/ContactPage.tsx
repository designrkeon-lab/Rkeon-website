import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Building2 } from 'lucide-react';
import { COMPANY_INFO } from '../data/rkeonData';

export function ContactPage() {
  const [inquiryType, setInquiryType] = useState('Trade & Stockist Partnership');
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please complete your name, email address, and message.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="bg-white overflow-x-hidden">
      {/* Header */}
      <section className="border-b border-[#E7DFE4] bg-[#FAF8F9] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
              Contact Us · Medical, Trade &amp; Corporate Desk
            </p>
            <h1 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-[#1D1B1E] text-balance leading-snug">
              Connect With R&apos;Keon Life Sciences
            </h1>
            <div className="mx-auto mt-5 h-0.5 w-20 bg-[#A6873E]" aria-hidden="true" />
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#554F56]">
              Reach our Prayagraj corporate headquarters for ophthalmic formulation dossiers,
              hospital procurement, regional distribution partnerships, or pharmacovigilance
              assistance.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Grid */}
      <section className="py-10 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Official Addresses & Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-[#E7DFE4] bg-[#FAF8F9] p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <Building2 className="h-5 w-5 text-[#7A245E] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1D1B1E]">Registered Entity</h2>
                  <p className="mt-1 text-sm text-[#554F56]">{COMPANY_INFO.name}</p>
                  <p className="mt-0.5 text-xs text-[#554F56]">
                    Legacy: {COMPANY_INFO.formerName} (Est. {COMPANY_INFO.foundedYear})
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E7DFE4] flex items-start gap-3.5">
                <MapPin className="h-5 w-5 text-[#7A245E] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1D1B1E]">Corporate Headquarters</h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#554F56]">
                    {COMPANY_INFO.headquarters}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E7DFE4] flex items-start gap-3.5">
                <Mail className="h-5 w-5 text-[#7A245E] shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <div>
                    <h2 className="text-sm font-semibold text-[#1D1B1E]">
                      General, Trade &amp; Medical Inquiries
                    </h2>
                    <a
                      href={`mailto:${COMPANY_INFO.generalEmail}`}
                      className="mt-0.5 inline-block text-sm font-medium text-[#7A245E] hover:underline"
                    >
                      {COMPANY_INFO.generalEmail}
                    </a>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-[#1D1B1E]">Human Resources</h3>
                    <a
                      href={`mailto:${COMPANY_INFO.hrEmail}`}
                      className="mt-0.5 inline-block text-sm font-medium text-[#7A245E] hover:underline"
                    >
                      {COMPANY_INFO.hrEmail}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E7DFE4] bg-white p-6">
              <h3 className="text-sm font-semibold text-[#1D1B1E]">
                Business &amp; Institutional Hours
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#554F56]">
                Monday to Saturday, 09:30 AM to 06:00 PM IST
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#554F56]">
                For urgent hospital ophthalmic supply requests or batch safety queries, please
                mention your institution name and contact phone number in the inquiry form.
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#E7DFE4] bg-white p-6 sm:p-8">
              <h2 className="text-2xl font-bold tracking-tight text-[#1D1B1E]">
                Send an Inquiry
              </h2>
              <p className="mt-1.5 text-sm text-[#554F56]">
                Direct your message to our commercial, hospital supply, or medical affairs desk.
              </p>

              {submitted ? (
                <div className="mt-8 rounded-xl border border-[#E7DFE4] bg-[#FAF8F9] p-6 sm:p-8 space-y-4">
                  <div className="flex items-center gap-2.5 text-[#7A245E]">
                    <CheckCircle2 className="h-6 w-6" />
                    <h3 className="text-lg font-bold text-[#1D1B1E]">
                      Inquiry Received by R&apos;Keon Desk
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-[#554F56]">
                    Thank you, <strong className="text-[#1D1B1E]">{name}</strong>. Your{' '}
                    <strong className="text-[#1D1B1E]">{inquiryType}</strong> inquiry has been
                    logged. Our Prayagraj team responds to business and medical queries via{' '}
                    <a
                      href={`mailto:${COMPANY_INFO.generalEmail}`}
                      className="font-medium text-[#7A245E] underline"
                    >
                      {COMPANY_INFO.generalEmail}
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setOrganization('');
                      setEmail('');
                      setPhone('');
                      setMessage('');
                    }}
                    className="rounded-md border border-[#E7DFE4] bg-white px-4 py-2 text-xs font-semibold text-[#1D1B1E] hover:bg-[#FAF8F9] cursor-pointer"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                  <div>
                    <label
                      htmlFor="contact-type"
                      className="block text-xs font-medium text-[#1D1B1E]"
                    >
                      Inquiry Category
                    </label>
                    <select
                      id="contact-type"
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#E7DFE4] bg-white px-3.5 py-2.5 text-sm text-[#1D1B1E] focus:border-[#7A245E] focus:outline-none"
                    >
                      <option value="Trade & Stockist Partnership">
                        Trade &amp; Stockist Partnership
                      </option>
                      <option value="Hospital / Institutional Supply">
                        Hospital / Institutional Supply
                      </option>
                      <option value="Medical & Prescribing Information">
                        Medical &amp; Prescribing Information
                      </option>
                      <option value="Pharmacovigilance / Quality Feedback">
                        Pharmacovigilance / Quality Feedback
                      </option>
                      <option value="General Corporate Inquiry">General Corporate Inquiry</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#1D1B1E]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Dr. / Mr. / Ms. Name"
                        className="mt-1.5 w-full rounded-md border border-[#E7DFE4] bg-white px-3.5 py-2.5 text-sm text-[#1D1B1E] focus:border-[#7A245E] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-org"
                        className="block text-xs font-medium text-[#1D1B1E]"
                      >
                        Clinic / Hospital / Firm
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="Organization name"
                        className="mt-1.5 w-full rounded-md border border-[#E7DFE4] bg-white px-3.5 py-2.5 text-sm text-[#1D1B1E] focus:border-[#7A245E] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#1D1B1E]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@clinic.com"
                        className="mt-1.5 w-full rounded-md border border-[#E7DFE4] bg-white px-3.5 py-2.5 text-sm text-[#1D1B1E] focus:border-[#7A245E] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-medium text-[#1D1B1E]"
                      >
                        Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXXXXXXX"
                        className="mt-1.5 w-full rounded-md border border-[#E7DFE4] bg-white px-3.5 py-2.5 text-sm text-[#1D1B1E] focus:border-[#7A245E] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#1D1B1E]"
                    >
                      Message / Product Details *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Specify formulations, city/territory, or medical inquiry details..."
                      className="mt-1.5 w-full rounded-md border border-[#E7DFE4] bg-white px-3.5 py-2.5 text-sm text-[#1D1B1E] focus:border-[#7A245E] focus:outline-none"
                    />
                  </div>

                  {errorMsg && (
                    <p role="alert" className="text-xs font-medium text-red-700">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full sm:w-auto rounded-md bg-[#7A245E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#581743] transition-colors cursor-pointer min-h-[44px]"
                  >
                    Submit Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
