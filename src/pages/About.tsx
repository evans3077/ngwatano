import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { loadDatabase } from '../services/storageService';
import type { CommitteeMember } from '../types/ngwatano';

const MISSION_PILLARS = [
  {
    index: '01.',
    title: 'Diaspora Solidarity Across Kilifi',
    description:
      'Bringing together Akamba households, traders, farmers, bodaboda operators, and professionals across all 35 wards in Kilifi County.',
  },
  {
    index: '02.',
    title: 'Accountable Civic Endorsement',
    description:
      'Vetting and presenting candidates for Governor, Senator, Women Representative, MP, and MCA who commit to transparent ward development.',
  },
  {
    index: '03.',
    title: 'Grassroots Economic Empowerment',
    description:
      'Strengthening women table-banking chamas, youth vocational bursaries, and small-business protection across coastal market centers.',
  },
];

export function About() {
  const [committee, setCommittee] = useState<CommitteeMember[]>([]);

  useEffect(() => {
    setCommittee(loadDatabase().committee);
  }, []);

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-[#070B14] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
              About The Organization
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white [text-wrap:balance]">
              Unity, Leadership &amp; Community Empowerment in Kilifi County
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              The Kilifi Kamba Community (&ldquo;Ngwatano&rdquo;) is a grassroots civic
              and welfare organization built on mutual support, peaceful coexistence with
              coastal neighbors, and collective representation in county and national
              decision-making.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-white/15 bg-black p-4">
              <img
                src="/images/logo.jpeg"
                alt="Official Ngwatano Emblem"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="max-w-2xl space-y-2 mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Our Purpose
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
            How Ngwatano Serves Kilifi Residents
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MISSION_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
            >
              <span className="font-mono text-sm font-semibold text-amber-700">
                {pillar.index}
              </span>
              <h3 className="font-display text-lg font-bold text-slate-950">
                {pillar.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership Committee */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                Governance &amp; Mobilization
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
                Leadership Committee Roles
              </h2>
            </div>
            <Link
              to="/join"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-amber-700 whitespace-nowrap min-h-[40px]"
            >
              <span>Volunteer with a Chapter</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {committee.map((member) => (
              <div
                key={member.id}
                className="border border-slate-200 rounded-xl p-6 bg-slate-50/50 space-y-2"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                  <span className="text-amber-700 font-semibold">{member.role}</span>
                  <span aria-hidden="true">·</span>
                  <span>{member.chapter}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-950">
                  {member.name}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {member.responsibility}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community Identity & Merch Showcase */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="max-w-2xl space-y-2 mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Community Identity
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
            Mobilization Gear &amp; Ceremony Records
          </h2>
          <p className="text-sm text-slate-600">
            Official Ngwatano caps and community installation posters worn and shared at
            sub-county barazas across Kilifi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <figure className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <img
              src="/images/cap.jpeg"
              alt="Official Ngwatano handshake emblem cap"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
            <figcaption className="p-4 text-xs text-slate-600">
              Official Ngwatano community cap featuring the unity handshake crest.
            </figcaption>
          </figure>

          <figure className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <img
              src="/images/cap 2.jpeg"
              alt="Close-up of Ngwatano embroidered cap"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
            <figcaption className="p-4 text-xs text-slate-600">
              Chapter mobilization apparel distributed during Kilifi ward outreach.
            </figcaption>
          </figure>

          <figure className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <img
              src="/images/installation.jpeg"
              alt="Installation of the Kamba Spokesperson poster"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover object-top"
            />
            <figcaption className="p-4 text-xs text-slate-600">
              Barani Secondary School, Malindi — Historic Installation Ceremony notice.
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
}
