import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Send,
  User,
} from 'lucide-react';
import { buildWhatsAppShareUrl } from '../components/AspirantCard';
import { VideoPlayer } from '../components/VideoPlayer';
import { getAllWards } from '../data/kilifiGeography';
import { addAspirantInquiry, getAspirantBySlug } from '../services/storageService';
import type { Aspirant } from '../types/ngwatano';

export function AspirantDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [aspirant, setAspirant] = useState<Aspirant | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);

  // Inquiry form state
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderWard, setSenderWard] = useState('');
  const [question, setQuestion] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setLoading(true);
    setImageError(false);
    setSubmitted(false);
    setFormError('');
    if (slug) {
      setAspirant(getAspirantBySlug(slug));
    } else {
      setAspirant(undefined);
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

    if (!senderName.trim() || !senderPhone.trim() || !senderWard.trim() || !question.trim()) {
      setFormError('Please fill in your name, phone number, ward, and question.');
      return;
    }

    addAspirantInquiry({
      aspirantId: aspirant.id,
      aspirantName: aspirant.fullName,
      senderName: senderName.trim(),
      senderPhone: senderPhone.trim(),
      senderWard: senderWard.trim(),
      question: question.trim(),
    });

    setSenderName('');
    setSenderPhone('');
    setSenderWard('');
    setQuestion('');
    setFormError('');
    setSubmitted(true);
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
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
          Aspirant Profile Not Found
        </h1>
        <p className="text-sm text-slate-600">
          This profile may have been updated or removed from the directory.
        </p>
        <Link
          to="/aspirants"
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#070B14] text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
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

  const allWards = getAllWards();

  return (
    <div>
      {/* Dark Navy Profile Hero */}
      <section className="bg-[#070B14] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
          <Link
            to="/aspirants"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-[#FACC15] mb-6 min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Endorsed Aspirants</span>
          </Link>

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
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#FACC15]">
                  <span>{aspirant.seat}</span>
                  <span aria-hidden="true">·</span>
                  <span>{locationLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{aspirant.endorsedStatus}</span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-bold text-white [text-wrap:balance]">
                  {aspirant.fullName}
                </h1>

                <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
                  {aspirant.tagline}
                </p>

                <p className="text-xs text-slate-400">
                  Slate: {aspirant.partyOrCoalition}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={buildWhatsAppShareUrl(aspirant)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Share Profile on WhatsApp</span>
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

      {/* Main Content Split */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Bio, Message, Manifesto, Videos */}
          <div className="lg:col-span-7 space-y-10">
            {/* Biography */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950">
                Biography &amp; Track Record
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-prose">
                {aspirant.bio}
              </p>

              <div className="pt-4 border-t border-slate-100 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                  Message to the People of Kilifi
                </p>
                <blockquote className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
                  &ldquo;{aspirant.messageToKilifi}&rdquo;
                </blockquote>
              </div>
            </div>

            {/* Manifesto Pillars */}
            <div className="space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950">
                Core Manifesto Pillars
              </h2>
              {aspirant.manifestoPillars.length === 0 ? (
                <p className="text-sm text-slate-600 bg-white border border-slate-200 rounded-xl p-6">
                  Detailed manifesto pillars are being updated by the campaign office.
                </p>
              ) : (
                <div className="space-y-4">
                  {aspirant.manifestoPillars.map((pillar, index) => (
                    <div
                      key={pillar.id}
                      className="bg-white border border-slate-200 rounded-xl p-6 space-y-2"
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-sm font-semibold text-amber-700">
                          {String(index + 1).padStart(2, '0')}.
                        </span>
                        <h3 className="font-display text-lg font-bold text-slate-950">
                          {pillar.title}
                        </h3>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed pl-7">
                        {pillar.summary}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Campaign Video Hub */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950">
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

          {/* Right 5 Cols: Ask the Aspirant Inquiry Form */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                  Voter Q&amp;A
                </p>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Ask {aspirant.fullName}
                </h2>
                <p className="text-sm text-slate-600">
                  Submit a ward concern, policy question, or town-hall feedback directly
                  to the candidate&apos;s Ngwatano desk.
                </p>
              </div>

              {submitted && (
                <div
                  role="status"
                  className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-sm space-y-1">
                    <p className="font-semibold">Inquiry Recorded</p>
                    <p className="text-emerald-800">
                      Thank you for engaging. Your question has been logged for{' '}
                      {aspirant.fullName}&apos;s team.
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
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-slate-900"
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
                      required
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-ward"
                      className="block text-xs font-semibold text-slate-800 mb-1.5"
                    >
                      Your Kilifi Ward
                    </label>
                    <select
                      id="inq-ward"
                      value={senderWard}
                      onChange={(e) => setSenderWard(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-slate-900"
                    >
                      <option value="">Select Ward</option>
                      {allWards.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inq-question"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Question or Feedback
                  </label>
                  <textarea
                    id="inq-question"
                    rows={4}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask about bursaries, water projects, market licensing, or ward priorities..."
                    required
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Question</span>
                </button>
              </form>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
