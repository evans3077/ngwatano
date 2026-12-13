import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import {
  ALL_CONSTITUENCY_NAMES,
  getWardsForConstituency,
} from '../data/kilifiGeography';
import {
  addVideoToAspirant,
  deleteAspirant,
  deleteCommitteeMember,
  deleteEvent,
  downloadTextFile,
  exportDatabaseJson,
  exportInquiriesCsv,
  exportMembersCsv,
  importFullDatabaseJson,
  loadDatabase,
  removeVideoFromAspirant,
  resetDatabaseToSeed,
  slugifyName,
  toggleInquiryStatus,
  updateAnnouncement,
  upsertAspirant,
  upsertCommitteeMember,
  upsertEvent,
} from '../services/storageService';
import {
  SEAT_TYPES,
  type Aspirant,
  type CommitteeMember,
  type CommunityEvent,
  type NgwatanoDatabase,
  type SeatType,
} from '../types/ngwatano';

type AdminTab =
  | 'aspirants'
  | 'events'
  | 'committee'
  | 'members'
  | 'inquiries'
  | 'backup';

export function Admin() {
  const [db, setDb] = useState<NgwatanoDatabase>(() => loadDatabase());
  const [activeTab, setActiveTab] = useState<AdminTab>('aspirants');
  const [toast, setToast] = useState<string>('');

  // Aspirant Editor State
  const [editingAspirantId, setEditingAspirantId] = useState<string | null>(null);
  const [showAspirantForm, setShowAspirantForm] = useState(false);
  const [aspName, setAspName] = useState('');
  const [aspSeat, setAspSeat] = useState<SeatType>('MP');
  const [aspConstituency, setAspConstituency] = useState('Malindi');
  const [aspWard, setAspWard] = useState('');
  const [aspParty, setAspParty] = useState('Ngwatano Unity Slate');
  const [aspStatus, setAspStatus] = useState<Aspirant['endorsedStatus']>('Endorsed');
  const [aspFeatured, setAspFeatured] = useState(false);
  const [aspTagline, setAspTagline] = useState('');
  const [aspBio, setAspBio] = useState('');
  const [aspMessage, setAspMessage] = useState('');
  const [aspPortrait, setAspPortrait] = useState('');
  const [aspWhatsapp, setAspWhatsapp] = useState('');
  const [aspPillarsText, setAspPillarsText] = useState('');
  const [confirmDeleteAspId, setConfirmDeleteAspId] = useState<string | null>(null);

  // Quick Video Attach State
  const [videoTargetId, setVideoTargetId] = useState<string>('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoDuration, setVideoDuration] = useState('');
  const [videoDesc, setVideoDesc] = useState('');

  // Event Editor State
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState<CommunityEvent['category']>('Town Hall');
  const [evtDate, setEvtDate] = useState('2026-12-20');
  const [evtTime, setEvtTime] = useState('10:00 A.M.');
  const [evtVenue, setEvtVenue] = useState('');
  const [evtConstituency, setEvtConstituency] = useState('Malindi');
  const [evtHost, setEvtHost] = useState('');
  const [evtPoster, setEvtPoster] = useState('');
  const [evtSummary, setEvtSummary] = useState('');
  const [evtFeatured, setEvtFeatured] = useState(false);
  const [confirmDeleteEvtId, setConfirmDeleteEvtId] = useState<string | null>(null);

  // Backup State
  const [backupError, setBackupError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Announcement Banner State
  const [annEnabled, setAnnEnabled] = useState<boolean>(
    () => loadDatabase().announcement.enabled
  );
  const [annText, setAnnText] = useState<string>(
    () => loadDatabase().announcement.text
  );
  const [annLinkLabel, setAnnLinkLabel] = useState<string>(
    () => loadDatabase().announcement.linkLabel
  );
  const [annLinkTo, setAnnLinkTo] = useState<string>(
    () => loadDatabase().announcement.linkTo
  );

  // Leadership Committee Editor State
  const [editingComId, setEditingComId] = useState<string | null>(null);
  const [showComForm, setShowComForm] = useState(false);
  const [comName, setComName] = useState('');
  const [comRole, setComRole] = useState('');
  const [comCategory, setComCategory] =
    useState<CommitteeMember['category']>('Executive');
  const [comChapter, setComChapter] = useState('Kilifi Countywide');
  const [comContact, setComContact] = useState('');
  const [comResp, setComResp] = useState('');
  const [confirmDeleteComId, setConfirmDeleteComId] = useState<string | null>(
    null
  );

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    const loaded = loadDatabase();
    setDb(loaded);
    if (loaded.aspirants[0] && !videoTargetId) {
      setVideoTargetId(loaded.aspirants[0].id);
    }
  }, [videoTargetId]);

  const openNewAspirantForm = () => {
    setEditingAspirantId(null);
    setAspName('');
    setAspSeat('MP');
    setAspConstituency('Malindi');
    setAspWard('');
    setAspParty('Ngwatano Unity Slate');
    setAspStatus('Endorsed');
    setAspFeatured(false);
    setAspTagline('');
    setAspBio('');
    setAspMessage('');
    setAspPortrait('');
    setAspWhatsapp('');
    setAspPillarsText('Clean Water Access | Expand reliable piped water across wards.');
    setShowAspirantForm(true);
  };

  const openEditAspirantForm = (a: Aspirant) => {
    setEditingAspirantId(a.id);
    setAspName(a.fullName);
    setAspSeat(a.seat);
    setAspConstituency(a.constituency);
    setAspWard(a.ward ?? '');
    setAspParty(a.partyOrCoalition);
    setAspStatus(a.endorsedStatus);
    setAspFeatured(a.featured);
    setAspTagline(a.tagline);
    setAspBio(a.bio);
    setAspMessage(a.messageToKilifi);
    setAspPortrait(a.portraitUrl);
    setAspWhatsapp(a.whatsappNumber ?? '');
    setAspPillarsText(
      a.manifestoPillars.map((p) => `${p.title} | ${p.summary}`).join('\n')
    );
    setShowAspirantForm(true);
  };

  const handleSaveAspirant = (e: FormEvent) => {
    e.preventDefault();
    if (!aspName.trim() || !aspTagline.trim()) return;

    const existing = editingAspirantId
      ? db.aspirants.find((a) => a.id === editingAspirantId)
      : undefined;

    const parsedPillars = aspPillarsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, i) => {
        const [title, ...rest] = line.split('|');
        return {
          id: `pil-${Date.now()}-${i}`,
          title: (title ?? '').trim(),
          summary: rest.join('|').trim() || 'Key community development priority.',
        };
      });

    const isCountywide =
      aspSeat === 'Governor' ||
      aspSeat === 'Senator' ||
      aspSeat === 'Women Representative';

    const record: Aspirant = {
      id: existing?.id ?? `asp-${Date.now()}`,
      slug: existing?.slug ?? `${slugifyName(aspName)}-${Date.now().toString().slice(-4)}`,
      fullName: aspName.trim(),
      seat: aspSeat,
      constituency: isCountywide ? 'Countywide' : aspConstituency,
      ward: aspSeat === 'MCA' && aspWard ? aspWard : undefined,
      partyOrCoalition: aspParty.trim() || 'Ngwatano Unity Slate',
      endorsedStatus: aspStatus,
      featured: aspFeatured,
      tagline: aspTagline.trim(),
      bio: aspBio.trim() || `${aspName.trim()} is a community leader in Kilifi County.`,
      messageToKilifi:
        aspMessage.trim() || 'Working together for a united and prosperous Kilifi County.',
      portraitUrl: aspPortrait.trim(),
      whatsappNumber: aspWhatsapp.trim() || undefined,
      manifestoPillars: parsedPillars,
      videos: existing?.videos ?? [],
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    const next = upsertAspirant(record);
    setDb(next);
    setShowAspirantForm(false);
    notify(existing ? `Updated ${record.fullName}` : `Added ${record.fullName}`);
  };

  const handleAttachVideo = (e: FormEvent) => {
    e.preventDefault();
    if (!videoTargetId || !videoTitle.trim() || !videoUrl.trim()) return;

    const next = addVideoToAspirant(videoTargetId, {
      id: `vid-${Date.now()}`,
      title: videoTitle.trim(),
      url: videoUrl.trim(),
      publishedAt: new Date().toISOString().slice(0, 10),
      duration: videoDuration.trim() || undefined,
      description: videoDesc.trim() || undefined,
    });

    setDb(next);
    setVideoTitle('');
    setVideoUrl('');
    setVideoDuration('');
    setVideoDesc('');
    notify('Campaign video attached to aspirant profile');
  };

  const openNewEventForm = () => {
    setEditingEventId(null);
    setEvtTitle('');
    setEvtCategory('Town Hall');
    setEvtDate('2026-12-20');
    setEvtTime('10:00 A.M.');
    setEvtVenue('');
    setEvtConstituency('Malindi');
    setEvtHost('');
    setEvtPoster('');
    setEvtSummary('');
    setEvtFeatured(false);
    setShowEventForm(true);
  };

  const openEditEventForm = (evt: CommunityEvent) => {
    setEditingEventId(evt.id);
    setEvtTitle(evt.title);
    setEvtCategory(evt.category);
    setEvtDate(evt.date);
    setEvtTime(evt.timeLabel);
    setEvtVenue(evt.venue);
    setEvtConstituency(evt.constituency);
    setEvtHost(evt.chairpersonOrHost ?? '');
    setEvtPoster(evt.posterUrl ?? '');
    setEvtSummary(evt.summary);
    setEvtFeatured(evt.featured);
    setShowEventForm(true);
  };

  const handleSaveEvent = (e: FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim() || !evtVenue.trim()) return;

    const record: CommunityEvent = {
      id: editingEventId ?? `evt-${Date.now()}`,
      title: evtTitle.trim(),
      category: evtCategory,
      date: evtDate,
      timeLabel: evtTime.trim() || '9:00 A.M.',
      venue: evtVenue.trim(),
      constituency: evtConstituency,
      chairpersonOrHost: evtHost.trim() || undefined,
      posterUrl: evtPoster.trim() || undefined,
      summary: evtSummary.trim(),
      featured: evtFeatured,
    };

    const next = upsertEvent(record);
    setDb(next);
    setShowEventForm(false);
    notify(editingEventId ? `Updated event "${record.title}"` : `Added event "${record.title}"`);
  };

  const handleImportJsonFile = (e: ChangeEvent<HTMLInputElement>) => {
    setBackupError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        const next = importFullDatabaseJson(text);
        setDb(next);
        notify('Full JSON backup imported successfully');
      } catch (err) {
        setBackupError(
          err instanceof Error ? err.message : 'Failed to parse JSON backup file.'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const availableAspirantWards =
    aspConstituency === 'Countywide'
      ? []
      : getWardsForConstituency(aspConstituency);

  return (
    <div>
      {/* Admin Header */}
      <section className="bg-[#070B14] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
              Handover Content Management System
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Ngwatano Admin Console
            </h1>
            <p className="text-sm text-slate-300 max-w-xl">
              Manage endorsed aspirants, attach YouTube campaign videos, post Kilifi
              barazas, and export community member or voter inquiry records.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-3 text-left">
            <div className="bg-[#0A0F1C] border border-white/10 rounded-lg px-3.5 py-2.5">
              <p className="text-xs text-slate-400">Aspirants</p>
              <p className="font-mono tabular-nums text-lg font-bold text-white">
                {db.aspirants.length}
              </p>
            </div>
            <div className="bg-[#0A0F1C] border border-white/10 rounded-lg px-3.5 py-2.5">
              <p className="text-xs text-slate-400">Events</p>
              <p className="font-mono tabular-nums text-lg font-bold text-white">
                {db.events.length}
              </p>
            </div>
            <div className="bg-[#0A0F1C] border border-white/10 rounded-lg px-3.5 py-2.5">
              <p className="text-xs text-slate-400">Members</p>
              <p className="font-mono tabular-nums text-lg font-bold text-[#FACC15]">
                {db.members.length}
              </p>
            </div>
            <div className="bg-[#0A0F1C] border border-white/10 rounded-lg px-3.5 py-2.5">
              <p className="text-xs text-slate-400">Inquiries</p>
              <p className="font-mono tabular-nums text-lg font-bold text-[#FACC15]">
                {db.inquiries.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Bar */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['aspirants', 'Aspirants & Videos'],
                ['events', 'Events CMS'],
                ['committee', 'Committee'],
                ['members', 'Members Directory'],
                ['inquiries', 'Voter Inquiries'],
                ['backup', 'JSON Backup'],
              ] as [AdminTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === key
                    ? 'bg-[#070B14] text-[#FACC15]'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {toast && (
            <div
              role="status"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900"
            >
              <Check className="w-4 h-4 text-emerald-700" />
              <span>{toast}</span>
            </div>
          )}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* TAB 1: ASPIRANTS & VIDEOS */}
        {activeTab === 'aspirants' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Aspirant Profiles
                </h2>
                <p className="text-sm text-slate-600">
                  Add, edit, or remove candidate profiles and manifesto pillars.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewAspirantForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Aspirant</span>
              </button>
            </div>

            {showAspirantForm && (
              <form
                onSubmit={handleSaveAspirant}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
              >
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                  <h3 className="font-display text-lg font-bold text-slate-950">
                    {editingAspirantId ? 'Edit Aspirant Profile' : 'New Aspirant Profile'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowAspirantForm(false)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-950"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={aspName}
                      onChange={(e) => setAspName(e.target.value)}
                      placeholder="e.g. Hon. Mwangi Mutuku"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Electoral Seat
                    </label>
                    <select
                      value={aspSeat}
                      onChange={(e) => setAspSeat(e.target.value as SeatType)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm"
                    >
                      {SEAT_TYPES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Status
                    </label>
                    <select
                      value={aspStatus}
                      onChange={(e) =>
                        setAspStatus(e.target.value as Aspirant['endorsedStatus'])
                      }
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm"
                    >
                      <option value="Official Flagbearer">Official Flagbearer</option>
                      <option value="Endorsed">Endorsed</option>
                      <option value="Community Candidate">Community Candidate</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>

                  {aspSeat === 'MP' || aspSeat === 'MCA' ? (
                    <div>
                      <label className="block text-xs font-semibold text-slate-800 mb-1">
                        Constituency
                      </label>
                      <select
                        value={aspConstituency === 'Countywide' ? 'Malindi' : aspConstituency}
                        onChange={(e) => {
                          setAspConstituency(e.target.value);
                          setAspWard('');
                        }}
                        className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm"
                      >
                        {ALL_CONSTITUENCY_NAMES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  {aspSeat === 'MCA' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-800 mb-1">
                        Ward
                      </label>
                      <select
                        value={aspWard}
                        onChange={(e) => setAspWard(e.target.value)}
                        className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm"
                      >
                        <option value="">Select Ward</option>
                        {availableAspirantWards.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Party / Slate
                    </label>
                    <input
                      type="text"
                      value={aspParty}
                      onChange={(e) => setAspParty(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Portrait Image URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={aspPortrait}
                      onChange={(e) => setAspPortrait(e.target.value)}
                      placeholder="/images/logo.jpeg or https://..."
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      WhatsApp Contact (Optional)
                    </label>
                    <input
                      type="text"
                      value={aspWhatsapp}
                      onChange={(e) => setAspWhatsapp(e.target.value)}
                      placeholder="2547XXXXXXXX"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Campaign Tagline
                  </label>
                  <input
                    type="text"
                    required
                    value={aspTagline}
                    onChange={(e) => setAspTagline(e.target.value)}
                    placeholder="Concise one-line platform summary"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Biography
                    </label>
                    <textarea
                      rows={3}
                      value={aspBio}
                      onChange={(e) => setAspBio(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Message to the People of Kilifi
                    </label>
                    <textarea
                      rows={3}
                      value={aspMessage}
                      onChange={(e) => setAspMessage(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Manifesto Pillars (One per line: Title | Description)
                  </label>
                  <textarea
                    rows={3}
                    value={aspPillarsText}
                    onChange={(e) => setAspPillarsText(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aspFeatured}
                    onChange={(e) => setAspFeatured(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <span>Feature on Home landing spotlight</span>
                </label>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#070B14] text-[#FACC15] text-sm font-semibold hover:bg-slate-800 transition-colors"
                  >
                    {editingAspirantId ? 'Save Changes' : 'Create Aspirant'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAspirantForm(false)}
                    className="px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Aspirants List Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                      <th className="py-3 px-4 font-semibold">Candidate</th>
                      <th className="py-3 px-4 font-semibold">Seat &amp; Area</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold">Videos</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {db.aspirants.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-950">{a.fullName}</div>
                          <div className="text-xs text-slate-500 line-clamp-1">
                            {a.tagline}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                          {a.seat} · {a.ward ? `${a.ward}, ${a.constituency}` : a.constituency}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-slate-700 whitespace-nowrap">
                          {a.endorsedStatus}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700">
                          {a.videos.length}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/aspirants/${a.slug}`}
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                              title="View public profile"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditAspirantForm(a)}
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                              title="Edit aspirant"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {confirmDeleteAspId === a.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = deleteAspirant(a.id);
                                  setDb(next);
                                  setConfirmDeleteAspId(null);
                                  notify(`Removed ${a.fullName}`);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteAspId(a.id)}
                                className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                                title="Delete aspirant"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Media & Video Publisher */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-slate-950 flex items-center gap-2">
                  <Video className="w-5 h-5 text-amber-700" />
                  <span>Media &amp; Video Publisher</span>
                </h3>
                <p className="text-sm text-slate-600">
                  Paste a YouTube or Vimeo link to publish a campaign video directly onto an
                  aspirant&apos;s page.
                </p>
              </div>

              <form onSubmit={handleAttachVideo} className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Select Aspirant
                  </label>
                  <select
                    value={videoTargetId}
                    onChange={(e) => setVideoTargetId(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    {db.aspirants.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.fullName} ({a.seat})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Video Title
                  </label>
                  <input
                    type="text"
                    required
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    placeholder="e.g. Malindi Town Hall Remarks"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    YouTube / Vimeo URL
                  </label>
                  <input
                    type="url"
                    required
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Duration (Optional)
                  </label>
                  <input
                    type="text"
                    value={videoDuration}
                    onChange={(e) => setVideoDuration(e.target.value)}
                    placeholder="e.g. 4:30"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="md:col-span-6">
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Short Description (Optional)
                  </label>
                  <input
                    type="text"
                    value={videoDesc}
                    onChange={(e) => setVideoDesc(e.target.value)}
                    placeholder="Brief summary of the speech or ward meeting"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="md:col-span-3 flex items-end">
                  <button
                    type="submit"
                    className="w-full px-4 py-2.5 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors"
                  >
                    Publish Video
                  </button>
                </div>
              </form>

              {/* Existing Videos for Selected Aspirant */}
              {videoTargetId && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-semibold text-slate-600">
                    Published Videos for Selected Aspirant:
                  </p>
                  {(() => {
                    const target = db.aspirants.find((a) => a.id === videoTargetId);
                    if (!target || target.videos.length === 0) {
                      return (
                        <p className="text-xs text-slate-500">
                          No videos attached yet.
                        </p>
                      );
                    }
                    return (
                      <ul className="divide-y divide-slate-100">
                        {target.videos.map((v) => (
                          <li
                            key={v.id}
                            className="py-2 flex items-center justify-between gap-4 text-sm"
                          >
                            <div className="min-w-0">
                              <span className="font-medium text-slate-900 block truncate">
                                {v.title}
                              </span>
                              <span className="text-xs text-slate-500 font-mono">
                                {v.publishedAt} · {v.url}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const next = removeVideoFromAspirant(target.id, v.id);
                                setDb(next);
                                notify('Removed campaign video');
                              }}
                              className="text-xs font-semibold text-red-600 hover:underline shrink-0"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: EVENTS CMS & ANNOUNCEMENT BAR */}
        {activeTab === 'events' && (
          <div className="space-y-8">
            {/* Top Announcement Bar Editor */}
            <form
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                const next = updateAnnouncement({
                  enabled: annEnabled,
                  text: annText.trim(),
                  linkLabel: annLinkLabel.trim() || 'View Details',
                  linkTo: annLinkTo.trim() || '/events',
                });
                setDb(next);
                notify('Updated top community announcement bar');
              }}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-950">
                    Top Announcement Bar
                  </h2>
                  <p className="text-xs text-slate-600">
                    Displays urgent community notices at the top of every page.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={annEnabled}
                    onChange={(e) => setAnnEnabled(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <span>Show Banner</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6">
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Notice Text
                  </label>
                  <input
                    type="text"
                    value={annText}
                    onChange={(e) => setAnnText(e.target.value)}
                    placeholder="Upcoming Kilifi County Ngwatano Delegates Baraza — Malindi Town Hall"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Link Label
                  </label>
                  <input
                    type="text"
                    value={annLinkLabel}
                    onChange={(e) => setAnnLinkLabel(e.target.value)}
                    placeholder="View Schedule"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Destination Page
                  </label>
                  <select
                    value={annLinkTo}
                    onChange={(e) => setAnnLinkTo(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="/events">Events (/events)</option>
                    <option value="/aspirants">Aspirants (/aspirants)</option>
                    <option value="/join">Join Ngwatano (/join)</option>
                    <option value="/about">About (/about)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2.5 min-h-[40px] rounded-lg bg-[#070B14] text-[#FACC15] text-sm font-semibold hover:bg-slate-800 transition-colors"
                >
                  Save Announcement
                </button>
              </div>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Kilifi Events &amp; Announcements
                </h2>
                <p className="text-sm text-slate-600">
                  Publish upcoming ceremonies, town halls, and community notices.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewEventForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Event</span>
              </button>
            </div>

            {showEventForm && (
              <form
                onSubmit={handleSaveEvent}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-slate-950">
                  {editingEventId ? 'Edit Community Event' : 'New Community Event'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Event Title
                    </label>
                    <input
                      type="text"
                      required
                      value={evtTitle}
                      onChange={(e) => setEvtTitle(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Category
                    </label>
                    <select
                      value={evtCategory}
                      onChange={(e) =>
                        setEvtCategory(e.target.value as CommunityEvent['category'])
                      }
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm"
                    >
                      <option value="Ceremony">Ceremony</option>
                      <option value="Town Hall">Town Hall</option>
                      <option value="Mobilization">Mobilization</option>
                      <option value="Announcement">Announcement</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={evtDate}
                      onChange={(e) => setEvtDate(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Time Label
                    </label>
                    <input
                      type="text"
                      value={evtTime}
                      onChange={(e) => setEvtTime(e.target.value)}
                      placeholder="9:00 A.M."
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Constituency
                    </label>
                    <select
                      value={evtConstituency}
                      onChange={(e) => setEvtConstituency(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm"
                    >
                      <option value="Countywide">Countywide</option>
                      {ALL_CONSTITUENCY_NAMES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Venue
                    </label>
                    <input
                      type="text"
                      required
                      value={evtVenue}
                      onChange={(e) => setEvtVenue(e.target.value)}
                      placeholder="e.g. Barani Secondary School, Malindi"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Chairperson / Host (Optional)
                    </label>
                    <input
                      type="text"
                      value={evtHost}
                      onChange={(e) => setEvtHost(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Poster Image Path / URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={evtPoster}
                    onChange={(e) => setEvtPoster(e.target.value)}
                    placeholder="/images/installation.jpeg"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Description / Notice Summary
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={evtSummary}
                    onChange={(e) => setEvtSummary(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={evtFeatured}
                    onChange={(e) => setEvtFeatured(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <span>Feature on Home page</span>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#070B14] text-[#FACC15] text-sm font-semibold hover:bg-slate-800"
                  >
                    {editingEventId ? 'Save Event' : 'Publish Event'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEventForm(false)}
                    className="px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                      <th className="py-3 px-4 font-semibold">Event</th>
                      <th className="py-3 px-4 font-semibold">Date &amp; Time</th>
                      <th className="py-3 px-4 font-semibold">Venue</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {db.events.map((evt) => (
                      <tr key={evt.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-950">{evt.title}</div>
                          <div className="text-xs text-slate-500">
                            {evt.category} · {evt.constituency}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                          {evt.date} · {evt.timeLabel}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">{evt.venue}</td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditEventForm(evt)}
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                              title="Edit event"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {confirmDeleteEvtId === evt.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = deleteEvent(evt.id);
                                  setDb(next);
                                  setConfirmDeleteEvtId(null);
                                  notify('Event deleted');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteEvtId(evt.id)}
                                className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                                title="Delete event"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LEADERSHIP COMMITTEE */}
        {activeTab === 'committee' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Leadership Committee &amp; Ward Coordinators
                </h2>
                <p className="text-sm text-slate-600">
                  Manage executive officials and Kilifi constituency/ward coordinators
                  shown on the About &amp; Leadership page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingComId(null);
                  setComName('');
                  setComRole('');
                  setComCategory('Executive');
                  setComChapter('Kilifi Countywide');
                  setComContact('');
                  setComResp('');
                  setShowComForm(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Committee Leader</span>
              </button>
            </div>

            {showComForm && (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  if (!comName.trim() || !comRole.trim()) return;
                  const record: CommitteeMember = {
                    id: editingComId ?? `com-${Date.now()}`,
                    name: comName.trim(),
                    role: comRole.trim(),
                    category: comCategory,
                    chapter: comChapter.trim() || 'Kilifi Countywide',
                    contact: comContact.trim() || undefined,
                    responsibility:
                      comResp.trim() ||
                      'Supports Ngwatano community coordination across Kilifi County.',
                  };
                  const next = upsertCommitteeMember(record);
                  setDb(next);
                  setShowComForm(false);
                  notify(
                    editingComId
                      ? `Updated ${record.name}`
                      : `Added ${record.name} to Committee`
                  );
                }}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-slate-950">
                  {editingComId ? 'Edit Committee Leader' : 'New Committee Leader'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={comName}
                      onChange={(e) => setComName(e.target.value)}
                      placeholder="e.g. Hon. Meshack Mulwa"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Role / Title
                    </label>
                    <input
                      type="text"
                      required
                      value={comRole}
                      onChange={(e) => setComRole(e.target.value)}
                      placeholder="e.g. Chairperson or Malindi Coordinator"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Committee Group
                    </label>
                    <select
                      value={comCategory}
                      onChange={(e) =>
                        setComCategory(
                          e.target.value as CommitteeMember['category']
                        )
                      }
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm"
                    >
                      <option value="Executive">Executive</option>
                      <option value="Constituency & Ward Coordinators">
                        Constituency &amp; Ward Coordinators
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Chapter / Constituency Area
                    </label>
                    <input
                      type="text"
                      value={comChapter}
                      onChange={(e) => setComChapter(e.target.value)}
                      placeholder="e.g. Kilifi North or Kilifi Countywide"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Contact Phone (Optional)
                    </label>
                    <input
                      type="text"
                      value={comContact}
                      onChange={(e) => setComContact(e.target.value)}
                      placeholder="+254 7XX XXX XXX"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Mandate / Responsibility Summary
                  </label>
                  <textarea
                    rows={3}
                    value={comResp}
                    onChange={(e) => setComResp(e.target.value)}
                    placeholder="Key community welfare or coordination responsibilities..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#070B14] text-[#FACC15] text-sm font-semibold hover:bg-slate-800"
                  >
                    {editingComId ? 'Save Changes' : 'Add Leader'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowComForm(false)}
                    className="px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                      <th className="py-3 px-4 font-semibold">Leader</th>
                      <th className="py-3 px-4 font-semibold">Role &amp; Group</th>
                      <th className="py-3 px-4 font-semibold">Chapter / Area</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {db.committee.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-950">{c.name}</div>
                          {c.contact && (
                            <div className="text-xs font-mono tabular-nums text-slate-500">
                              {c.contact}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-900">{c.role}</div>
                          <div className="text-xs text-slate-500">{c.category}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">{c.chapter}</td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingComId(c.id);
                                setComName(c.name);
                                setComRole(c.role);
                                setComCategory(c.category);
                                setComChapter(c.chapter);
                                setComContact(c.contact ?? '');
                                setComResp(c.responsibility);
                                setShowComForm(true);
                              }}
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                              title="Edit leader"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {confirmDeleteComId === c.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = deleteCommitteeMember(c.id);
                                  setDb(next);
                                  setConfirmDeleteComId(null);
                                  notify(`Removed ${c.name}`);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteComId(c.id)}
                                className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                                title="Delete leader"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MEMBERS DIRECTORY */}
        {activeTab === 'members' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Registered Community Members
                </h2>
                <p className="text-sm text-slate-600">
                  Akamba residents and volunteers registered across Kilifi wards.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  exportMembersCsv(db.members);
                  notify('Exported members CSV');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#070B14] text-[#FACC15] text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export Members CSV</span>
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              {db.members.length === 0 ? (
                <p className="p-8 text-sm text-slate-600 text-center">
                  No member registrations recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                        <th className="py-3 px-4 font-semibold">Member</th>
                        <th className="py-3 px-4 font-semibold">Phone</th>
                        <th className="py-3 px-4 font-semibold">Constituency &amp; Ward</th>
                        <th className="py-3 px-4 font-semibold">Role</th>
                        <th className="py-3 px-4 font-semibold">Registered</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {db.members.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-950">{m.fullName}</div>
                            {m.notes && (
                              <div className="text-xs text-slate-500">{m.notes}</div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                            {m.phone}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                            {m.ward}, {m.constituency}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                            {m.interest}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                            {m.createdAt.slice(0, 10)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: INQUIRIES INBOX */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Aspirant Voter Inquiries
                </h2>
                <p className="text-sm text-slate-600">
                  Questions submitted through the &ldquo;Ask the Aspirant&rdquo; forms.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  exportInquiriesCsv(db.inquiries);
                  notify('Exported inquiries CSV');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#070B14] text-[#FACC15] text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export Inquiries CSV</span>
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              {db.inquiries.length === 0 ? (
                <p className="p-8 text-sm text-slate-600 text-center">
                  No voter inquiries submitted yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                        <th className="py-3 px-4 font-semibold">Voter</th>
                        <th className="py-3 px-4 font-semibold">Aspirant</th>
                        <th className="py-3 px-4 font-semibold">Question</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {db.inquiries.map((inq) => (
                        <tr key={inq.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-semibold text-slate-950">
                              {inq.senderName}
                            </div>
                            <div className="text-xs text-slate-500 font-mono tabular-nums">
                              {inq.senderPhone} · {inq.senderWard}
                            </div>
                            {inq.senderEmail && (
                              <div className="text-xs text-slate-500">
                                {inq.senderEmail}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-slate-800 whitespace-nowrap">
                            <div>{inq.aspirantName}</div>
                            <div className="text-xs text-amber-700 font-semibold">
                              {inq.inquiryType ?? 'Question'}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 max-w-md">
                            {inq.question}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-semibold whitespace-nowrap">
                            <span
                              className={
                                inq.status === 'New'
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                              }
                            >
                              {inq.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                const next = toggleInquiryStatus(inq.id);
                                setDb(next);
                              }}
                              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Mark {inq.status === 'New' ? 'Reviewed' : 'New'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: BACKUP & RESTORE */}
        {activeTab === 'backup' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-950">
                Export Full JSON Backup
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Download a complete snapshot of all Ngwatano aspirants, videos, events,
                members, and voter inquiries for archival handover or device transfer.
              </p>
              <button
                type="button"
                onClick={() => {
                  const date = new Date().toISOString().slice(0, 10);
                  downloadTextFile(
                    `ngwatano-backup-${date}.json`,
                    exportDatabaseJson(),
                    'application/json'
                  );
                  notify('Downloaded full JSON backup');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#070B14] text-[#FACC15] text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download JSON Backup</span>
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-950">
                Import JSON Backup or Reset
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Restore a previously exported `.json` backup file or reset the workspace
                back to the initial Ngwatano dataset.
              </p>

              {backupError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900"
                >
                  {backupError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>Import JSON File</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportJsonFile}
                    className="sr-only"
                  />
                </label>

                {confirmReset ? (
                  <button
                    type="button"
                    onClick={() => {
                      const fresh = resetDatabaseToSeed();
                      setDb(fresh);
                      setConfirmReset(false);
                      notify('Restored initial Ngwatano dataset');
                    }}
                    className="px-4 py-2.5 min-h-[44px] rounded-lg bg-red-600 text-white text-sm font-semibold"
                  >
                    Confirm Reset Data
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset to Seed Data</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
