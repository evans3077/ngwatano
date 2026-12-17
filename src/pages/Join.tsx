import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  UserPlus,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { useNgwatanoData } from '../context/NgwatanoDataContext';
import {
  COMMUNITY_HOME_STATEMENT,
  OFFICIAL_PURPOSE,
} from '../data/communityLeadership';
import {
  ALL_CONSTITUENCY_NAMES,
  getWardsForConstituency,
} from '../data/kilifiGeography';
import { VALIDATION_LIMITS } from '../services/validation';
import type {
  MemberParticipationRole,
  MemberRegistration,
} from '../types/ngwatano';
import { usePageSeo } from '../utils/seo';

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
  usePageSeo({
    title: 'Join Ngwatano or Link Your Group — NGWATANO (The Kilifi Kamba Community)',
    description:
      'Register as an individual member or link your economic chama, SACCO, or social group under your Kilifi County constituency and ward chapter.',
    path: '/join',
  });

  const [searchParams] = useSearchParams();
  const paramConstituency = searchParams.get('constituency') || '';
  const paramGroupType = searchParams.get('groupType');
  const initialConstituency = ALL_CONSTITUENCY_NAMES.includes(paramConstituency)
    ? paramConstituency
    : 'Malindi';
  const initialWard = getWardsForConstituency(initialConstituency)[0] ?? 'Malindi Town';
  const hasGroupParam = paramGroupType === 'economic' || paramGroupType === 'social';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [constituency, setConstituency] = useState(initialConstituency);
  const [ward, setWard] = useState(initialWard);
  const [interest, setInterest] = useState<MemberRegistration['interest']>(
    hasGroupParam ? 'Chama / Group Representative' : 'General Member'
  );
  const [groupCategory, setGroupCategory] = useState<'Economic' | 'Social'>(
    paramGroupType === 'social' ? 'Social' : 'Economic'
  );
  const [groupName, setGroupName] = useState('');
  const { submitMemberRegistration } = useNgwatanoData();
  const [notes, setNotes] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [registeredMember, setRegisteredMember] =
    useState<MemberRegistration | null>(null);

  const wards = getWardsForConstituency(constituency);

  const handleConstituencyChange = (nextConstituency: string) => {
    setConstituency(nextConstituency);
    const nextWards = getWardsForConstituency(nextConstituency);
    setWard(nextWards[0] ?? '');
  };

  const formatRegistrationNotes = () => {
    const cleanGroup = groupName.trim();
    const cleanNotes = notes.trim();
    if (interest === 'Chama / Group Representative' && cleanGroup) {
      return cleanNotes
        ? `[${groupCategory} Group: ${cleanGroup}] ${cleanNotes}`
        : `[${groupCategory} Group: ${cleanGroup}]`;
    }
    return cleanNotes || undefined;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (!fullName.trim() || !phone.trim() || !constituency || !ward) {
      setError('Please complete your name, phone number, constituency, and ward.');
      return;
    }

    if (interest === 'Chama / Group Representative' && !groupName.trim()) {
      setError('Please enter your economic or social group name so your ward coordinator can link your group.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 9) {
      setError('Please enter a valid Kenyan mobile number (at least 9 digits).');
      return;
    }

    const formattedNotes = formatRegistrationNotes();
    if (formattedNotes && formattedNotes.length > VALIDATION_LIMITS.notesMax) {
      setError(
        `Group details and notes must stay within ${VALIDATION_LIMITS.notesMax} characters.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitMemberRegistration(
        {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          constituency,
          ward,
          interest,
          notes: formattedNotes,
        },
        websiteHoneypot
      );

      setRegisteredMember(saved);
      setFullName('');
      setPhone('');
      setEmail('');
      setGroupName('');
      setNotes('');
      setWebsiteHoneypot('');
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not save your registration right now. Please check your connection and try again, or send via WhatsApp below.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const configuredWhatsappDigits = String(
    import.meta.env.VITE_NGWATANO_WHATSAPP_NUMBER ?? ''
  ).replace(/\D/g, '');

  const hasEnteredDetails = Boolean(fullName.trim() && phone.trim());

  const buildJoinWhatsAppUrl = (entry?: {
    fullName: string;
    phone: string;
    constituency: string;
    ward: string;
    interest: string;
    notes?: string;
  }) => {
    const shareBase = configuredWhatsappDigits
      ? `https://wa.me/${configuredWhatsappDigits}?text=`
      : 'https://wa.me/?text=';

    if (!entry && !hasEnteredDetails) {
      const joinUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/join`
          : '/join';
      const inviteLines = [
        '*NGWATANO — The Kilifi Kamba Community*',
        `Register your household or link your chama/SACCO under your Kilifi ward (${ward}, ${constituency}):`,
        joinUrl,
      ];
      return `${shareBase}${encodeURIComponent(inviteLines.join('\n'))}`;
    }

    const data = entry ?? {
      fullName: fullName.trim(),
      phone: phone.trim(),
      constituency,
      ward,
      interest,
      notes: formatRegistrationNotes(),
    };
    const lines = [
      '*NGWATANO — Ward Chapter Registration*',
      `Name: ${data.fullName}`,
      `Phone: ${data.phone}`,
      `Area: ${data.ward} Ward, ${data.constituency}`,
      `Role: ${data.interest}`,
      data.notes ? `Group / Notes: ${data.notes}` : '',
    ].filter(Boolean);
    return `${shareBase}${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div className="bg-[#F8FAFC]">
      <section className="bg-white border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-12 space-y-1.5 sm:space-y-2">
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#5B3D00]">
            <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
            <span>Purpose: {OFFICIAL_PURPOSE} · Individual &amp; Group Chapters</span>
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0B111C]">
            Join Ngwatano or Link Your Group
          </h1>
          <p className="text-xs sm:text-base text-[#1F2735] max-w-2xl leading-relaxed">
            {COMMUNITY_HOME_STATEMENT} Register yourself or link your economic
            chama, SACCO, youth group, or social welfare group under your ward.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-[#CBD5E1] rounded-lg p-3.5 sm:p-7 space-y-4 sm:space-y-6">
            {registeredMember && (
              <div
                role="status"
                className="ngwatano-panel-enter p-5 rounded-lg bg-emerald-50 border border-emerald-700 text-emerald-950 space-y-3"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <h2 className="font-display text-lg font-bold">
                    Karibu to Ngwatano, {registeredMember.fullName}
                  </h2>
                </div>
                <p className="text-sm text-emerald-950">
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-md bg-white border border-emerald-700 text-xs font-semibold text-emerald-950 hover:bg-emerald-100/70 transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Send Copy via WhatsApp</span>
                  </a>
                  <Link
                    to="/events"
                    className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs font-semibold text-emerald-950 underline"
                  >
                    See Upcoming Kilifi Barazas
                  </Link>
                  <Link
                    to="/aspirants"
                    className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs font-semibold text-emerald-950 underline"
                  >
                    Browse Aspirants
                  </Link>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 border border-red-700 text-sm text-red-900"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-8">
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="join-website">Leave this field empty</label>
                <input
                  id="join-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteHoneypot}
                  onChange={(e) => setWebsiteHoneypot(e.target.value)}
                />
              </div>
              {/* Section 1: Contact & Kilifi Ward Details */}
              <div className="space-y-3 sm:space-y-4">
                <div className="border-b border-[#CBD5E1] pb-2 sm:pb-2.5">
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#0B111C]">
                    Your Name &amp; Area
                  </h2>
                  <p className="text-xs text-[#1F2735] mt-0.5">
                    Used by your local coordinator to share nearby notices.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                  <div>
                    <label
                      htmlFor="join-name"
                      className="block text-xs font-semibold text-[#0B111C] mb-1.5"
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
                      maxLength={VALIDATION_LIMITS.memberNameMax}
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="join-phone"
                      className="block text-xs font-semibold text-[#0B111C] mb-1.5"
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
                      maxLength={VALIDATION_LIMITS.phoneMax}
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                  <div>
                    <label
                      htmlFor="join-constituency"
                      className="block text-xs font-semibold text-[#0B111C] mb-1.5"
                    >
                      Kilifi Constituency
                    </label>
                    <select
                      id="join-constituency"
                      value={constituency}
                      onChange={(e) => handleConstituencyChange(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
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
                      className="block text-xs font-semibold text-[#0B111C] mb-1.5"
                    >
                      Ward
                    </label>
                    <select
                      id="join-ward"
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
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
                    className="block text-xs font-semibold text-[#0B111C] mb-1.5"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="join-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Optional email address"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
                  />
                </div>
              </div>

              {/* Section 2: Selectable Participation Role */}
              <div className="space-y-3 sm:space-y-4">
                <div className="border-b border-[#CBD5E1] pb-2 sm:pb-2.5">
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#0B111C]">
                    How Would You Like to Help?
                  </h2>
                  <p className="text-xs text-[#1F2735] mt-0.5">
                    Pick the option that fits you best.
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
                            ? 'bg-[#0D1524] text-white border-[#0D1524] ring-1 ring-[#8E6300]'
                            : 'bg-[#F8FAFC] text-[#0B111C] border-[#CBD5E1] hover:bg-[#EEF2F6] hover:border-[#8E6300]'
                        }`}
                      >
                        <span
                          className={`block font-display text-sm font-bold ${
                            selected ? 'text-[#F7D154]' : 'text-[#0B111C]'
                          }`}
                        >
                          {option.role}
                        </span>
                        <span
                          className={`block text-xs leading-relaxed ${
                            selected ? 'text-[#E2E8F0]' : 'text-[#1F2735]'
                          }`}
                        >
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {interest === 'Chama / Group Representative' && (
                  <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-3.5 sm:p-4 space-y-3">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-[#5B3D00]">
                        Individual Economic or Social Group Details
                      </p>
                      <p className="text-xs text-[#1F2735]">
                        Connect your Kilifi chama, SACCO, trader group, cultural
                        ensemble, or welfare association under Ngwatano.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                      <div>
                        <label
                          htmlFor="join-group-category"
                          className="block text-xs font-semibold text-[#0B111C] mb-1.5"
                        >
                          Group Pillar Type
                        </label>
                        <select
                          id="join-group-category"
                          value={groupCategory}
                          onChange={(e) =>
                            setGroupCategory(e.target.value === 'Social' ? 'Social' : 'Economic')
                          }
                          className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
                        >
                          <option value="Economic">Economic Group (Chama, SACCO, Traders)</option>
                          <option value="Social">Social Group (Welfare, Cultural, Youth)</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="join-group-name"
                          className="block text-xs font-semibold text-[#0B111C] mb-1.5"
                        >
                          Group or Chama Name
                        </label>
                        <input
                          id="join-group-name"
                          type="text"
                          value={groupName}
                          onChange={(e) => setGroupName(e.target.value)}
                          placeholder="e.g. Malindi Akamba Women Chama"
                          required
                          maxLength={120}
                          className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="join-notes"
                    className="block text-xs font-semibold text-[#0B111C] mb-1.5"
                  >
                    Additional Group Notes or Skills (Optional)
                  </label>
                  <textarea
                    id="join-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={VALIDATION_LIMITS.notesMax}
                    placeholder={
                      interest === 'Chama / Group Representative'
                        ? 'Approximate membership count, regular meeting day, or support priorities...'
                        : 'Share your bodaboda stage, market association, or skills you would like to contribute...'
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#0D1524] text-white text-sm font-bold hover:bg-[#152033] transition-colors duration-200 ease-out disabled:opacity-60"
                >
                  <UserPlus className="w-4 h-4 text-[#F7D154]" />
                  <span>{submitting ? 'Saving Registration...' : 'Complete Registration'}</span>
                </button>

                <a
                  href={buildJoinWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-[#5E697B] text-sm font-semibold text-[#0B111C] hover:bg-[#EEF2F6] transition-colors whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>
                    {hasEnteredDetails
                      ? 'Share Summary on WhatsApp'
                      : 'Share Invite on WhatsApp'}
                  </span>
                </a>
              </div>
            </form>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-20">
            {/* Mobile Compact Disclosure */}
            <details className="lg:hidden bg-[#EEF2F6] text-[#0B111C] rounded-lg border border-[#CBD5E1] group">
              <summary className="list-none cursor-pointer px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-3 font-display text-base font-bold text-[#0B111C]">
                <span>Why Join a Local Group?</span>
                <ChevronDown className="w-4 h-4 text-[#1F2735] transition-transform group-open:rotate-180 shrink-0" />
              </summary>
              <ul className="px-4 pb-4 divide-y divide-[#CBD5E1] border-t border-[#CBD5E1] text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                <li className="py-2.5">
                  <span className="font-semibold text-[#0B111C] block mb-0.5">
                    Hear About Local Meetings
                  </span>
                  Get updates on barazas and family gatherings across Kilifi County.
                </li>
                <li className="py-2.5">
                  <span className="font-semibold text-[#0B111C] block mb-0.5">
                    Connect With Welfare &amp; Chamas
                  </span>
                  Link with nearby women chamas, youth mentorship, bodaboda
                  groups, and emergency family help.
                </li>
                <li className="py-2.5 pb-0">
                  <span className="font-semibold text-[#0B111C] block mb-0.5">
                    Share Ward Needs
                  </span>
                  Help local coordinators bring neighborhood concerns to community
                  leaders.
                </li>
              </ul>
            </details>

            {/* Desktop Sticky Sidebar */}
            <div className="hidden lg:block bg-[#EEF2F6] text-[#0B111C] rounded-lg p-7 border border-[#CBD5E1] space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0B111C]">
                Why Join a Local Group?
              </h2>
              <ul className="divide-y divide-[#CBD5E1] text-sm text-[#1F2735] leading-relaxed">
                <li className="py-3 first:pt-1">
                  <span className="font-semibold text-[#0B111C] block mb-0.5">
                    Hear About Local Meetings
                  </span>
                  Get updates on barazas and family gatherings across Kilifi County.
                </li>
                <li className="py-3">
                  <span className="font-semibold text-[#0B111C] block mb-0.5">
                    Connect With Welfare &amp; Chamas
                  </span>
                  Link with nearby women chamas, youth mentorship, bodaboda
                  groups, and emergency family help.
                </li>
                <li className="py-3 last:pb-0">
                  <span className="font-semibold text-[#0B111C] block mb-0.5">
                    Share Ward Needs
                  </span>
                  Help local coordinators bring neighborhood concerns to community
                  leaders.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
