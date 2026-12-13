import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Copy,
  Droplets,
  GraduationCap,
  HeartPulse,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Store,
  User,
} from 'lucide-react';
import {
  buildWhatsAppShareUrl,
  getEndorsementStyle,
} from '../components/AspirantCard';
import { VideoPlayer } from '../components/VideoPlayer';
import { getAllWards } from '../data/kilifiGeography';
import {
  addAspirantInquiry,
  getAspirantBySlug,
  loadDatabase,
} from '../services/storageService';
import type { Aspirant } from '../types/ngwatano';

function getPillarIcon(title: string, summary: string) {
  const text = `${title} ${summary}`.toLowerCase();
  if (text.includes('water') || text.includes('irrigation') || text.includes('borehole')) {
    return Droplets;
  }
  if (
    text.includes('bursary') ||
    text.includes('bursaries') ||
    text.includes('school') ||
    text.includes('education') ||
    text.includes('stem') ||
    text.includes('ecd') ||
    text.includes('vocational')
  ) {
    return GraduationCap;
  }
  if (
    text.includes('health') ||
    text.includes('clinic') ||
    text.includes('maternal') ||
    text.includes('sanitation')
  ) {
    return HeartPulse;
  }
  if (
    text.includes('market') ||
    text.includes('trader') ||
    text.includes('boda') ||
    text.includes('chama') ||
    text.includes('enterprise') ||
    text.includes('sacco')
  ) {
    return Store;
  }
  if (
    text.includes('land') ||
    text.includes('title') ||
    text.includes('audit') ||
    text.includes('oversight') ||
    text.includes('light')
  ) {
    return ShieldCheck;
  }
  return Compass;
}

export function AspirantDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [aspirant, setAspirant] = useState<Aspirant | undefined>(undefined);
  const [sameSeatContenders, setSameSeatContenders] = useState<Aspirant[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);

  // Inquiry / Endorsement form state
  const [inquiryType, setInquiryType] = useState<'Question' | 'Endorsement Note'>(
    'Question'
  );
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderWard, setSenderWard] = useState('');
  const [question, setQuestion] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedType, setSubmittedType] = useState<
    'Question' | 'Endorsement Note' | null
  >(null);

  useEffect(() => {
    setLoading(true);
    setImageError(false);
    setSubmittedType(null);
    setFormError('');
    if (slug) {
      const current = getAspirantBySlug(slug);
      setAspirant(current);
      if (current) {
        const db = loadDatabase();
        const others = db.aspirants.filter(
          (a) =>
            a.endorsedStatus !== 'Archived' &&
            a.seat === current.seat &&
            a.id !== current.id
        );
        setSameSeatContenders(others);
      } else {
        setSameSeatContenders([]);
      }
    } else {
      setAspirant(undefined);
      setSameSeatContenders([]);
    }
    setLoading(false);
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!aspirant) return;

    if (!senderName.trim() || !senderWard.trim() || !question.trim()) {
      setFormError('Please provide your name, Kilifi ward, and message.');
      return;
    }

    if (!senderPhone.trim() && !senderEmail.trim()) {
      setFormError('Please enter either a Phone/WhatsApp number or an Email address.');
      return;
    }

    addAspirantInquiry({
      aspirantId: aspirant.id,
      aspirantName: aspirant.fullName,
      inquiryType,
      senderName: senderName.trim(),
      senderPhone: senderPhone.trim() || 'Not provided',
      senderEmail: senderEmail.trim() || undefined,
      senderWard: senderWard.trim(),
      question: question.trim(),
    });

    setSenderName('');
    setSenderPhone('');
    setSenderEmail('');
    setSenderWard('');
    setQuestion('');
    setFormError('');
    setSubmittedType(inquiryType);
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center text-slate-600">
        Loading aspirant profile...
      </div>
    );
  }

  if (!aspirant) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#070B14]">
          Aspirant Profile Not Found
        </h1>
        <p className="text-sm text-slate-600">
          This profile may have been updated or removed from the directory.
        </p>
        <Link
          to="/aspirants"
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#070B14] text-[#FACC15] text-sm font-semibold hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Aspirants Directory</span>
        </Link>
      </div>
    );
  }

  const locationLabel = aspirant.ward
    ? `${aspirant.ward} Ward, ${aspirant.constituency}`
    : aspirant.constituency;

  const backToDirectoryHref =
    aspirant.constituency !== 'Countywide'
      ? `/aspirants?seat=${encodeURIComponent(
          aspirant.seat
        )}&constituency=${encodeURIComponent(aspirant.constituency)}`
      : `/aspirants?seat=${encodeURIComponent(aspirant.seat)}`;

  const allWards = getAllWards();

  return (
    <div className="bg-[#F8FAFC]">
      {/* Dark Navy Profile Hero */}
      <section className="bg-gradient-to-b from-[#070B14] to-black text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
          {/* Breadcrumb & Back Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400"
            >
              <Link to="/aspirants" className="hover:text-[#FACC15] transition-colors">
                Aspirants
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <Link
                to={`/aspirants?seat=${encodeURIComponent(aspirant.seat)}`}
                className="hover:text-[#FACC15] transition-colors"
              >
                {aspirant.seat}
              </Link>
              {aspirant.constituency !== 'Countywide' && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                  <Link
                    to={`/aspirants?constituency=${encodeURIComponent(
                      aspirant.constituency
                    )}`}
                    className="hover:text-[#FACC15] transition-colors"
                  >
                    {aspirant.constituency}
                  </Link>
                </>
              )}
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <span className="text-slate-200 font-medium">{aspirant.fullName}</span>
            </nav>

            <Link
              to={backToDirectoryHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FACC15] hover:underline min-h-[36px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {aspirant.seat} List</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-white/15 bg-[#0A0F1C] aspect-[4/3] lg:h-full">
                {!imageError && aspirant.portraitUrl ? (
                  <img
                    src={aspirant.portraitUrl}
                    alt={`${aspirant.fullName} portrait`}
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <User className="w-12 h-12 text-[#FACC15] mb-3" />
                    <span className="text-base font-semibold text-white">
                      {aspirant.fullName}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-md text-xs font-bold ${
                      aspirant.endorsedStatus === 'Official Flagbearer'
                        ? 'bg-[#FACC15] text-[#070B14]'
                        : getEndorsementStyle(aspirant.endorsedStatus)
                    }`}
                  >
                    {aspirant.endorsedStatus}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-slate-300">
                    {aspirant.partyOrCoalition}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#FACC15]">
                  <span>{aspirant.seat}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>{locationLabel}</span>
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-bold text-white [text-wrap:balance]">
                  {aspirant.fullName}
                </h1>

                <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
                  &ldquo;{aspirant.tagline}&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={buildWhatsAppShareUrl(aspirant)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-bold hover:bg-[#EAB308] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#FACC15]" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Switcher for Contenders in the Same Seat */}
      {sameSeatContenders.length > 0 && (
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 shrink-0">
              Other {aspirant.seat} Contenders:
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {sameSeatContenders.map((other) => (
                <Link
                  key={other.id}
                  to={`/aspirants/${other.slug}`}
                  className="inline-flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-lg border border-slate-200 bg-[#F8FAFC] hover:border-amber-400 hover:bg-white text-xs font-semibold text-[#070B14] transition-colors whitespace-nowrap"
                >
                  <span>{other.fullName}</span>
                  <span className="text-slate-500 font-normal">
                    ({other.ward ? `${other.ward}, ${other.constituency}` : other.constituency})
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Content Split */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Bio, Message, Manifesto, Videos */}
          <div className="lg:col-span-7 space-y-10">
            {/* Biography */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#070B14]">
                Biography &amp; Track Record
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-prose">
                {aspirant.bio}
              </p>

              <div className="pt-4 border-t border-slate-100 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                  Message to the People of Kilifi
                </p>
                <blockquote className="text-base sm:text-lg font-medium text-[#070B14] leading-relaxed">
                  &ldquo;{aspirant.messageToKilifi}&rdquo;
                </blockquote>
              </div>
            </div>

            {/* Manifesto Pillars */}
            <div className="space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#070B14]">
                Core Manifesto Pillars
              </h2>
              {aspirant.manifestoPillars.length === 0 ? (
                <p className="text-sm text-slate-600 bg-white border border-slate-200 rounded-xl p-6">
                  Detailed manifesto pillars are being updated by the campaign office.
                </p>
              ) : (
                <div className="space-y-4">
                  {aspirant.manifestoPillars.map((pillar, index) => {
                    const Icon = getPillarIcon(pillar.title, pillar.summary);
                    return (
                      <div
                        key={pillar.id}
                        className="bg-white border border-slate-200 rounded-xl p-6 flex items-start gap-4"
                      >
                        <div className="w-10 h-10 rounded-lg bg-[#070B14] text-[#FACC15] flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-baseline gap-2">
                            <span className="font-mono text-xs font-bold text-amber-700">
                              {String(index + 1).padStart(2, '0')}.
                            </span>
                            <h3 className="font-display text-lg font-bold text-[#070B14]">
                              {pillar.title}
                            </h3>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {pillar.summary}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Campaign Video Hub */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#070B14]">
                  Campaign Video Hub
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {aspirant.videos.length}{' '}
                  {aspirant.videos.length === 1 ? 'video' : 'videos'}
                </span>
              </div>

              {aspirant.videos.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
                  No campaign videos published for this profile yet. Check back after
                  upcoming Kilifi town halls.
                </div>
              ) : (
                <div className="space-y-5">
                  {aspirant.videos.map((video) => (
                    <VideoPlayer key={video.id} video={video} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Ask the Aspirant / Community Feedback Form */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                  Direct Voter Engagement
                </p>
                <h2 className="font-display text-xl font-bold text-[#070B14]">
                  Ask or Endorse {aspirant.fullName}
                </h2>
                <p className="text-sm text-slate-600">
                  Send a policy question or share a ward endorsement note directly with
                  the Ngwatano campaign desk.
                </p>
              </div>

              {/* Inquiry Type Segmented Control */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
                {(['Question', 'Endorsement Note'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setInquiryType(mode)}
                    className={`px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      inquiryType === mode
                        ? 'bg-[#070B14] text-[#FACC15]'
                        : 'text-slate-700 hover:text-[#070B14]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {submittedType && (
                <div
                  role="status"
                  className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-sm space-y-1">
                    <p className="font-semibold">
                      {submittedType === 'Endorsement Note'
                        ? 'Endorsement Note Recorded'
                        : 'Question Recorded'}
                    </p>
                    <p className="text-emerald-800">
                      Asante! Your message for {aspirant.fullName} has been saved to the
                      Ngwatano Voter Inquiries inbox.
                    </p>
                  </div>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-900"
                >
                  {formError}
                </div>
              )}

              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="inq-name"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Your Full Name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Samuel Nzau"
                    required
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm text-[#070B14] focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-[#070B14]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="inq-phone"
                      className="block text-xs font-semibold text-slate-800 mb-1.5"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="07XX XXX XXX"
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm text-[#070B14] focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-[#070B14]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-email"
                      className="block text-xs font-semibold text-slate-800 mb-1.5"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm text-[#070B14] focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-[#070B14]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inq-ward"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Your Kilifi Ward / Area
                  </label>
                  <select
                    id="inq-ward"
                    value={senderWard}
                    onChange={(e) => setSenderWard(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm text-[#070B14] focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-[#070B14]"
                  >
                    <option value="">Select Kilifi Ward</option>
                    {allWards.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="inq-question"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    {inquiryType === 'Endorsement Note'
                      ? 'Your Endorsement Message'
                      : 'Your Question or Ward Feedback'}
                  </label>
                  <textarea
                    id="inq-question"
                    rows={4}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={
                      inquiryType === 'Endorsement Note'
                        ? 'Share why your ward or chama supports this candidate...'
                        : 'Ask about bursaries, water projects, market licensing, or ward priorities...'
                    }
                    required
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-[#070B14] focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-[#070B14]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-bold hover:bg-[#EAB308] transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {inquiryType === 'Endorsement Note'
                      ? 'Submit Endorsement Note'
                      : 'Submit Question'}
                  </span>
                </button>
              </form>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
