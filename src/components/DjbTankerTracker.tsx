import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Droplets,
  MapPin,
  Phone,
  Pin,
  Search,
  Truck,
} from 'lucide-react';
import { DJB_TANKER_SCHEDULES } from '../data/delhiSchedules';
import { Language, TankerScheduleEntry } from '../types/water';
import { DataProvenanceNote } from './DataProvenanceNote';

const PINNED_STORAGE_KEY = 'nira_pinned_djb_localities_v1';

interface DjbTankerTrackerProps {
  language: Language;
  activeZoneId: string;
}

type ZoneId = TankerScheduleEntry['zoneId'];
type StatusFilter = 'all' | 'scheduled' | 'on_demand' | 'low_pressure';

const ZONE_TABS: Array<{ id: ZoneId; en: string; hi: string }> = [
  { id: 'dl-dwarka', en: 'Dwarka', hi: 'द्वारका' },
  { id: 'dl-south', en: 'South Delhi', hi: 'दक्षिण दिल्ली' },
  { id: 'dl-north', en: 'North Delhi', hi: 'उत्तर दिल्ली' },
  { id: 'dl-new-delhi', en: 'New Delhi', hi: 'नई दिल्ली' },
];

function isValidZone(id: string): id is ZoneId {
  return ZONE_TABS.some((z) => z.id === id);
}

function loadPinned(): string[] {
  try {
    const raw = window.localStorage.getItem(PINNED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const DjbTankerTracker: React.FC<DjbTankerTrackerProps> = ({
  language,
  activeZoneId,
}) => {
  const [selectedZone, setSelectedZone] = useState<ZoneId>(
    isValidZone(activeZoneId) ? activeZoneId : 'dl-dwarka'
  );
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => loadPinned());

  useEffect(() => {
    if (isValidZone(activeZoneId)) {
      setSelectedZone(activeZoneId);
      setSearch('');
      setFilter('all');
    }
  }, [activeZoneId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(pinnedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [pinnedIds]);

  const togglePin = (id: string) => {
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DJB_TANKER_SCHEDULES.filter((item) => item.zoneId === selectedZone)
      .filter((item) => {
        if (filter === 'scheduled') return item.tankerStatus === 'scheduled';
        if (filter === 'on_demand') return item.tankerStatus === 'on_demand';
        if (filter === 'low_pressure') return item.pressureLevel === 'low';
        return true;
      })
      .filter((item) => {
        if (!q) return true;
        return (
          item.locality.en.toLowerCase().includes(q) ||
          item.locality.hi.toLowerCase().includes(q) ||
          item.tankerPoint.en.toLowerCase().includes(q) ||
          item.fillingStation.en.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const aPinned = pinnedIds.includes(a.id) ? 0 : 1;
        const bPinned = pinnedIds.includes(b.id) ? 0 : 1;
        return aPinned - bPinned;
      });
  }, [selectedZone, search, filter, pinnedIds]);

  const pressureBadge = (level: TankerScheduleEntry['pressureLevel']) => {
    if (level === 'steady') {
      return {
        label: language === 'hi' ? 'सामान्य दबाव' : 'Steady pressure',
        cls: 'bg-[#9DBB9A]/25 text-[#263F46] border-[#4E724C]/50',
      };
    }
    if (level === 'moderate') {
      return {
        label: language === 'hi' ? 'मध्यम दबाव' : 'Moderate',
        cls: 'bg-[#DCEFEB] text-[#1F6273] border-[#287C91]/50',
      };
    }
    return {
      label: language === 'hi' ? 'धीमा दबाव' : 'Low pressure',
      cls: 'bg-[#E9B982]/35 text-[#9A5F24] border-[#9A5F24]/50',
    };
  };

  const tankerBadge = (status: TankerScheduleEntry['tankerStatus']) => {
    if (status === 'scheduled') {
      return {
        label: language === 'hi' ? 'नियमित टैंकर' : 'Scheduled tanker',
        cls: 'bg-[#287C91] text-[#F7FBFA] border-[#263F46]',
      };
    }
    if (status === 'limited') {
      return {
        label: language === 'hi' ? 'सीमित रोटेशन' : 'Limited rotation',
        cls: 'bg-[#E9B982]/55 text-[#263F46] border-[#9A5F24]',
      };
    }
    return {
      label: language === 'hi' ? '1916 माँग पर' : 'On-demand (1916)',
      cls: 'bg-white text-[#263F46] border-[#C8DFDD]',
    };
  };

  const filterPills: Array<{ id: StatusFilter; label: string }> = [
    { id: 'all', label: language === 'hi' ? 'सभी क्षेत्र' : 'All localities' },
    { id: 'scheduled', label: language === 'hi' ? 'नियमित टैंकर' : 'Scheduled tanker' },
    { id: 'on_demand', label: language === 'hi' ? 'माँग पर' : 'On-demand' },
    { id: 'low_pressure', label: language === 'hi' ? 'धीमा दबाव' : 'Low pressure' },
  ];

  const zoneSummary = useMemo(() => {
    const allInZone = DJB_TANKER_SCHEDULES.filter((i) => i.zoneId === selectedZone);
    return {
      total: allInZone.length,
      scheduled: allInZone.filter((i) => i.tankerStatus === 'scheduled').length,
      lowPressure: allInZone.filter((i) => i.pressureLevel === 'low').length,
    };
  }, [selectedZone]);

  return (
    <section className="sketch-card p-6 sm:p-7 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-[1.6px] border-dashed border-[#9DBB9A]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#287C91]">
            <Truck className="w-5 h-5" strokeWidth={2} />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#263F46]">
              {language === 'hi'
                ? 'टैंकर व पाइपलाइन समय-सारिणी ट्रैकर'
                : 'DJB Tanker & Piped Supply Tracker'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#4C6870]">
            {language === 'hi'
              ? 'द्वारका, दक्षिण दिल्ली व अन्य ज़ोन के सुबह-शाम पाइपलाइन समय और टैंकर पॉइंट देखें।'
              : 'Check morning/evening piped supply timings, pressure notes, and tanker windows across Dwarka and South Delhi.'}
          </p>
        </div>

        <a
          href="tel:1916"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 sketch-btn-primary text-xs font-bold whitespace-nowrap shrink-0"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>{language === 'hi' ? 'टैंकर बुकिंग: 1916' : 'Book / Confirm: 1916'}</span>
        </a>
      </div>

      {/* Zone Switcher Tabs + Quick Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Delhi Zone Schedule Tabs">
          {ZONE_TABS.map((tab) => {
            const active = selectedZone === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedZone(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                  active ? 'sketch-btn-primary' : 'sketch-btn-secondary text-[#263F46]'
                }`}
              >
                {tab[language]}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-[11px] text-[#4C6870] tabular-nums">
          <span>
            <strong className="text-[#263F46]">{zoneSummary.scheduled}</strong>{' '}
            {language === 'hi' ? 'नियमित टैंकर' : 'scheduled'}
          </span>
          <span>
            <strong className="text-[#9A5F24]">{zoneSummary.lowPressure}</strong>{' '}
            {language === 'hi' ? 'धीमे दबाव क्षेत्र' : 'low-pressure pockets'}
          </span>
        </div>
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#4C6870] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'सेक्टर या कॉलोनी खोजें (जैसे संगम विहार, पालम, सेक्टर 12)...'
                : 'Search sector or colony (e.g. Sangam Vihar, Palam, Sector 12)...'
            }
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm sketch-input text-[#263F46]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filterPills.map((p) => {
            const active = filter === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setFilter(p.id)}
                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#DCEFEB] text-[#1F6273] border-[#287C91]'
                    : 'bg-white text-[#4C6870] border-[#C8DFDD] hover:text-[#263F46]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Schedule Cards Grid */}
      {rows.length === 0 ? (
        <div className="sketch-card-soft p-6 text-center text-xs sm:text-sm text-[#4C6870]">
          {language === 'hi'
            ? 'इस खोज के लिए कोई कॉलोनी नहीं मिली। दूसरा फ़िल्टर चुनें।'
            : 'No matching locality found in this zone. Try clearing the search or filter.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rows.map((item) => {
            const isPinned = pinnedIds.includes(item.id);
            const pBadge = pressureBadge(item.pressureLevel);
            const tBadge = tankerBadge(item.tankerStatus);
            return (
              <article
                key={item.id}
                className={`p-4 space-y-3 transition-colors ${
                  isPinned ? 'sketch-card-aqua' : 'sketch-card-soft'
                }`}
              >
                {/* Locality Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-sm font-bold text-[#263F46] leading-snug">
                      {item.locality[language]}
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${tBadge.cls}`}>
                        {tBadge.label}
                      </span>
                      <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${pBadge.cls}`}>
                        {pBadge.label}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePin(item.id)}
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border shrink-0 cursor-pointer transition-colors ${
                      isPinned
                        ? 'bg-[#287C91] text-white border-[#263F46]'
                        : 'bg-white text-[#4C6870] border-[#C8DFDD] hover:text-[#287C91]'
                    }`}
                    aria-label={isPinned ? 'Unpin locality' : 'Pin locality'}
                    title={
                      isPinned
                        ? language === 'hi'
                          ? 'पिन हटाएँ'
                          : 'Unpin locality'
                        : language === 'hi'
                          ? 'ऊपर पिन करें'
                          : 'Pin to top'
                    }
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Piped Timings */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-dashed border-[#C8DFDD] text-xs">
                  <div className="space-y-0.5">
                    <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#4C6870]">
                      <Droplets className="w-3 h-3 text-[#287C91]" />
                      <span>{language === 'hi' ? 'सुबह पाइपलाइन' : 'Morning piped'}</span>
                    </div>
                    <div className="font-mono text-[11px] font-medium text-[#263F46] leading-snug">
                      {item.pipedMorning[language]}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#4C6870]">
                      <Clock className="w-3 h-3 text-[#287C91]" />
                      <span>{language === 'hi' ? 'शाम पाइपलाइन' : 'Evening piped'}</span>
                    </div>
                    <div className="font-mono text-[11px] font-medium text-[#263F46] leading-snug">
                      {item.pipedEvening[language]}
                    </div>
                  </div>
                </div>

                {/* Tanker Details */}
                <div className="pt-2 border-t border-dashed border-[#C8DFDD] space-y-1.5 text-[11px] text-[#4C6870]">
                  <p className="flex items-start gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#9A5F24] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#263F46]">
                        {language === 'hi' ? 'टैंकर समय:' : 'Tanker window:'}
                      </strong>{' '}
                      <span className="font-mono">{item.tankerWindow[language]}</span>
                    </span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#287C91] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#263F46]">
                        {language === 'hi' ? 'वितरण पॉइंट:' : 'Drop point:'}
                      </strong>{' '}
                      {item.tankerPoint[language]}
                      <span className="block text-[10px] text-[#4C6870]/85 mt-0.5">
                        {language === 'hi' ? 'स्रोत:' : 'Station:'} {item.fillingStation[language]}
                      </span>
                    </span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <DataProvenanceNote
        type="demo"
        text={
          language === 'hi'
            ? 'ये प्रदर्शन हेतु अनुमानित पाइपलाइन व टैंकर समय हैं। वास्तविक समय व तत्काल टैंकर बुकिंग के लिए DJB हेल्पलाइन 1916 पर कॉल करें।'
            : 'Illustrative reference schedules to support planning across Dwarka and South Delhi. Confirm live ward timings or request an emergency tanker via DJB Helpline 1916.'
        }
      />
    </section>
  );
};
