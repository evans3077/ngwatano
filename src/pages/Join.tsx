import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  UserPlus,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import {
  ALL_CONSTITUENCY_NAMES,
  getWardsForConstituency,
} from '../data/kilifiGeography';
import { addMemberRegistration } from '../services/storageService';
import type {
  MemberParticipationRole,
  MemberRegistration,
} from '../types/ngwatano';

interface ParticipationOption {
  role: MemberParticipationRole;
  description: string;
}

const PARTICIPATION_OPTIONS: ParticipationOption[] = [
  {
    role: 'General Member',
    description:
      'Receive ward chapter updates and join community welfare activities.',
  },
  {
    role: 'Ward Volunteer',
    description:
      'Assist local coordinators with household outreach and registration drives.',
  },
  {
    role: 'Chama / Group Representative',
    description:
      'Link a women chama, youth group, market traders group, or bodaboda SACCO.',
  },
  {
    role: 'Event & Baraza Updates',
    description:
      'Get timely notices for Kilifi town halls, ceremonies, and bursary dates.',
  },
];

export function Join() {
  const [searchParams] = useSearchParams();
  const paramConstituency = searchParams.get('constituency') || '';
  const initialConstituency = ALL_CONSTITUENCY_NAMES.includes(paramConstituency)
    ? paramConstituency
    : 'Malindi';
  const initialWard = getWardsForConstituency(initialConstituency)[0] ?? 'Malindi Town';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [constituency, setConstituency] = useState(initialConstituency);
  const [ward, setWard] = useState(initialWard);
  const [interest, setInterest] =
    useState<MemberRegistration['interest']>('General Member');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [registeredMember, setRegisteredMember] =
    useState<MemberRegistration | null>(null);

  const wards = getWardsForConstituency(constituency);

  const handleConstituencyChange = (nextConstituency: string) => {
    setConstituency(nextConstituency);
    const nextWards = getWardsForConstituency(nextConstituency);
    setWard(nextWards[0] ?? '');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !phone.trim() || !constituency || !ward) {
      setError('Please complete your name, phone number, constituency, and ward.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 9) {
      setError('Please enter a valid Kenyan mobile number (at least 9 digits).');
      return;
    }

    const saved = addMemberRegistration({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      constituency,
      ward,
      interest,
      notes: notes.trim() || undefined,
    });

    setRegisteredMember(saved);
    setFullName('');
    setPhone('');
    setEmail('');
    setNotes('');
  };

  const buildJoinWhatsAppUrl = (entry?: {
    fullName: string;
    phone: string;
    constituency: string;
    ward: string;
    interest: string;
    notes?: string;
  }) => {
    const data = entry ?? {
      fullName: fullName.trim() || 'Community Member',
      phone: phone.trim() || 'Not provided',
      constituency,
      ward,
      interest,
      notes: notes.trim(),
    };
    const lines = [
      '*NGWATANO — Ward Chapter Registration*',
      `Name: ${data.fullName}`,
      `Phone: ${data.phone}`,
      `Area: ${data.ward} Ward, ${data.constituency}`,
      `Role: ${data.interest}`,
      data.notes ? `Group / Notes: ${data.notes}` : '',
    ].filter(Boolean);
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div className="bg-[#FAF6EE]">
      <section className="bg-gradient-to-b from-[#141C2B] to-[#1C2638] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-12 space-y-1.5 sm:space-y-2">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">
            Join Your Kilifi Ward Chapter
          </h1>
          <p className="text-xs sm:text-base text-[#DFD8C8] max-w-2xl leading-relaxed">
            Add your name to your constituency and ward chapter so local coordinators
            can reach you with baraza dates, welfare appeals, and community updates.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-[#E2D9C7] rounded-lg p-3.5 sm:p-7 space-y-4 sm:space-y-6">
            {registeredMember && (
              <div
                role="status"
                className="ngwatano-panel-enter p-5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-3"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <h2 className="font-display text-lg font-bold">
                    Karibu to Ngwatano, {registeredMember.fullName}
                  </h2>
                </div>
                <p className="text-sm text-emerald-900">
                  Your registration for{' '}
                  <strong>
                    {registeredMember.ward} Ward ({registeredMember.constituency})
                  </strong>{' '}
                  as <strong>{registeredMember.interest}</strong> has been saved to our
                  community directory.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <a
                    href={buildJoinWhatsAppUrl(registeredMember)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-md bg-white border border-emerald-300 text-xs font-semibold text-emerald-950 hover:bg-emerald-100/70 transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Send Copy via WhatsApp</span>
                  </a>
                  <Link
                    to="/events"
                    className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs font-semibold text-emerald-900 underline"
                  >
                    See Upcoming Kilifi Barazas
                  </Link>
                  <Link
                    to="/aspirants"
                    className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs font-semibold text-emerald-900 underline"
                  >
                    Browse Aspirants
                  </Link>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-900"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-8">
              {/* Section 1: Contact & Kilifi Ward Details */}
              <div className="space-y-3 sm:space-y-4">
                <div className="border-b border-[#E2D9C7] pb-2 sm:pb-2.5">
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#141C2B]">
                    Your Contact &amp; Ward Details
                  </h2>
                  <p className="text-xs text-[#4A505C] mt-0.5">
                    Used by your constituency and ward coordinators to share local notices.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                  <div>
                    <label
                      htmlFor="join-name"
                      className="block text-xs font-semibold text-[#141C2B] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="join-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Catherine Mutheu"
                      required
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D4C9B4] bg-white text-base sm:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="join-phone"
                      className="block text-xs font-semibold text-[#141C2B] mb-1.5"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="join-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07XX XXX XXX"
                      required
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D4C9B4] bg-white text-base sm:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                  <div>
                    <label
                      htmlFor="join-constituency"
                      className="block text-xs font-semibold text-[#141C2B] mb-1.5"
                    >
                      Kilifi Constituency
                    </label>
                    <select
                      id="join-constituency"
                      value={constituency}
                      onChange={(e) => handleConstituencyChange(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D4C9B4] bg-white text-base sm:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                    >
                      {ALL_CONSTITUENCY_NAMES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="join-ward"
                      className="block text-xs font-semibold text-[#141C2B] mb-1.5"
                    >
                      Ward
                    </label>
                    <select
                      id="join-ward"
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D4C9B4] bg-white text-base sm:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                    >
                      {wards.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="join-email"
                    className="block text-xs font-semibold text-[#141C2B] mb-1.5"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="join-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Optional email address"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D4C9B4] bg-white text-base sm:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                  />
                </div>
              </div>

              {/* Section 2: Selectable Participation Role */}
              <div className="space-y-3 sm:space-y-4">
                <div className="border-b border-[#E2D9C7] pb-2 sm:pb-2.5">
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#141C2B]">
                    How You Want to Take Part
                  </h2>
                  <p className="text-xs text-[#4A505C] mt-0.5">
                    Select the role that best fits how you want to stay connected.
                  </p>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Participation role"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3"
                >
                  {PARTICIPATION_OPTIONS.map((option) => {
                    const selected = interest === option.role;
                    return (
                      <button
                        key={option.role}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setInterest(option.role)}
                        className={`text-left p-2.5 sm:p-4 rounded-lg border transition-[background-color,border-color,color] duration-200 ease-out space-y-0.5 sm:space-y-1 min-h-[56px] sm:min-h-[76px] ${
                          selected
                            ? 'bg-[#141C2B] text-white border-[#141C2B]'
                            : 'bg-[#FAF6EE] text-[#141C2B] border-[#E2D9C7] hover:bg-[#F1EAD9] hover:border-[#D4A12A]/75'
                        }`}
                      >
                        <span
                          className={`block font-display text-sm font-bold ${
                            selected ? 'text-[#F0C75E]' : 'text-[#141C2B]'
                          }`}
                        >
                          {option.role}
                        </span>
                        <span
                          className={`block text-xs leading-relaxed ${
                            selected ? 'text-[#DFD8C8]' : 'text-[#4A505C]'
                          }`}
                        >
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="join-notes"
                    className="block text-xs font-semibold text-[#141C2B] mb-1.5"
                  >
                    Community Group, Chama, or Association (Optional)
                  </label>
                  <textarea
                    id="join-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      interest === 'Chama / Group Representative'
                        ? 'Share your chama, youth group, market association, or SACCO name and ward...'
                        : 'Share your bodaboda stage, market association, or skills you would like to contribute...'
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4C9B4] bg-white text-base sm:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#D4A12A] text-[#141C2B] text-sm font-bold hover:bg-[#B8881B] transition-colors duration-200 ease-out"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Complete Registration</span>
                </button>

                <a
                  href={buildJoinWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-[#D4C9B4] text-sm font-semibold text-[#141C2B] hover:bg-[#F1EAD9] transition-colors whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Register via WhatsApp</span>
                </a>
              </div>
            </form>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-20">
            {/* Mobile Compact Disclosure */}
            <details className="lg:hidden bg-[#F1EAD9] text-[#141C2B] rounded-lg border border-[#E2D9C7] group">
              <summary className="list-none cursor-pointer px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-3 font-display text-base font-bold text-[#141C2B]">
                <span>What Ward Registration Helps Us Do</span>
                <ChevronDown className="w-4 h-4 text-[#4A505C] transition-transform group-open:rotate-180 shrink-0" />
              </summary>
              <ul className="px-4 pb-4 divide-y divide-[#E2D9C7] border-t border-[#E2D9C7] text-xs sm:text-sm text-[#3B4250] leading-relaxed">
                <li className="py-2.5">
                  <span className="font-semibold text-[#141C2B] block mb-0.5">
                    Share Local Baraza Notices
                  </span>
                  Keep households informed on meetings across Malindi, Kilifi North,
                  Kilifi South, Magarini, Ganze, Kaloleni, and Rabai.
                </li>
                <li className="py-2.5">
                  <span className="font-semibold text-[#141C2B] block mb-0.5">
                    Coordinate Welfare &amp; Chamas
                  </span>
                  Link members with nearby women chamas, youth mentorship, bodaboda
                  groups, and emergency benevolence support.
                </li>
                <li className="py-2.5 pb-0">
                  <span className="font-semibold text-[#141C2B] block mb-0.5">
                    Raise Ward Priorities
                  </span>
                  Help chapter coordinators bring neighborhood concerns to
                  endorsed leaders and county forums.
                </li>
              </ul>
            </details>

            {/* Desktop Sticky Sidebar */}
            <div className="hidden lg:block bg-[#F1EAD9] text-[#141C2B] rounded-lg p-7 border border-[#E2D9C7] space-y-4">
              <h2 className="font-display text-xl font-bold text-[#141C2B]">
                What Ward Registration Helps Us Do
              </h2>
              <ul className="divide-y divide-[#E2D9C7] text-sm text-[#3B4250] leading-relaxed">
                <li className="py-3 first:pt-1">
                  <span className="font-semibold text-[#141C2B] block mb-0.5">
                    Share Local Baraza Notices
                  </span>
                  Keep households informed on meetings across Malindi, Kilifi North,
                  Kilifi South, Magarini, Ganze, Kaloleni, and Rabai.
                </li>
                <li className="py-3">
                  <span className="font-semibold text-[#141C2B] block mb-0.5">
                    Coordinate Welfare &amp; Chamas
                  </span>
                  Link members with nearby women chamas, youth mentorship, bodaboda
                  groups, and emergency benevolence support.
                </li>
                <li className="py-3 last:pb-0">
                  <span className="font-semibold text-[#141C2B] block mb-0.5">
                    Raise Ward Priorities
                  </span>
                  Help chapter coordinators bring neighborhood concerns to
                  endorsed leaders and county forums.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
