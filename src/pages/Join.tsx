import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, UserPlus } from 'lucide-react';
import {
  ALL_CONSTITUENCY_NAMES,
  getWardsForConstituency,
} from '../data/kilifiGeography';
import { addMemberRegistration } from '../services/storageService';
import type { MemberRegistration } from '../types/ngwatano';

const INTEREST_OPTIONS: MemberRegistration['interest'][] = [
  'General Member',
  'Volunteer Mobilizer',
  'Youth Wing',
  'Women League',
  'Elders Council',
];

export function Join() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [constituency, setConstituency] = useState('Malindi');
  const [ward, setWard] = useState('Malindi Town');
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

  return (
    <div className="bg-[#F8F6F1]">
      <section className="bg-[#0B1220] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-2.5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Join Your Kilifi Ward Chapter
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Add your name to your constituency and ward chapter so local coordinators
            can reach you with baraza dates, welfare appeals, and community updates.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-[#E2DDD2] rounded-xl p-6 sm:p-8 space-y-6">
            {registeredMember && (
              <div
                role="status"
                className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-2"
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
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/events"
                    className="text-xs font-semibold text-emerald-900 underline"
                  >
                    See Upcoming Kilifi Barazas
                  </Link>
                  <Link
                    to="/aspirants"
                    className="text-xs font-semibold text-emerald-900 underline"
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

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="join-name"
                    className="block text-xs font-semibold text-[#0B1220] mb-1.5"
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
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D5CFC2] text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="join-phone"
                    className="block text-xs font-semibold text-[#0B1220] mb-1.5"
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
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D5CFC2] text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="join-constituency"
                    className="block text-xs font-semibold text-[#0B1220] mb-1.5"
                  >
                    Kilifi Constituency
                  </label>
                  <select
                    id="join-constituency"
                    value={constituency}
                    onChange={(e) => handleConstituencyChange(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D5CFC2] bg-white text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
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
                    className="block text-xs font-semibold text-[#0B1220] mb-1.5"
                  >
                    Ward
                  </label>
                  <select
                    id="join-ward"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D5CFC2] bg-white text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                  >
                    {wards.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="join-interest"
                    className="block text-xs font-semibold text-[#0B1220] mb-1.5"
                  >
                    Participation Role
                  </label>
                  <select
                    id="join-interest"
                    value={interest}
                    onChange={(e) =>
                      setInterest(e.target.value as MemberRegistration['interest'])
                    }
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D5CFC2] bg-white text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                  >
                    {INTEREST_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="join-email"
                    className="block text-xs font-semibold text-[#0B1220] mb-1.5"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="join-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D5CFC2] text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="join-notes"
                  className="block text-xs font-semibold text-[#0B1220] mb-1.5"
                >
                  Community Group, Chama, or Association (Optional)
                </label>
                <textarea
                  id="join-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share your bodaboda stage, market association, or skills you would like to contribute..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D5CFC2] text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>Complete Registration</span>
              </button>
            </form>
          </div>

          <aside className="lg:col-span-5">
            <div className="bg-[#F2EFE9] text-[#0B1220] rounded-xl p-6 sm:p-7 border border-[#E2DDD2] space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0B1220]">
                What Ward Registration Helps Us Do
              </h2>
              <ul className="divide-y divide-[#E2DDD2] text-sm text-slate-700 leading-relaxed">
                <li className="py-3 first:pt-1">
                  <span className="font-semibold text-[#0B1220] block mb-0.5">
                    Share Local Baraza Notices
                  </span>
                  Keep households informed on meetings across Malindi, Kilifi North,
                  Kilifi South, Magarini, Ganze, Kaloleni, and Rabai.
                </li>
                <li className="py-3">
                  <span className="font-semibold text-[#0B1220] block mb-0.5">
                    Coordinate Welfare &amp; Chamas
                  </span>
                  Link members with nearby women chamas, youth mentorship, bodaboda
                  groups, and emergency benevolence support.
                </li>
                <li className="py-3 last:pb-0">
                  <span className="font-semibold text-[#0B1220] block mb-0.5">
                    Elevate Ward Priorities
                  </span>
                  Help chapter coordinators bring real neighborhood concerns to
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
