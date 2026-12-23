import { useMemo, useState, type FormEvent } from 'react';
import { GraduationCap, MapPin, Search, X } from 'lucide-react';
import {
  AMRAVATI_AREAS,
  AMRAVATI_COLLEGES,
  type AreaName,
  type CollegeLocation,
} from '../data';
import type { DistanceFilter } from './FilterBar';

export interface ActiveCollege {
  name: string;
  shortName: string;
  area: AreaName;
  lat: number;
  lng: number;
  isCustom?: boolean;
}

interface CollegeFinderProps {
  selectedCollege: ActiveCollege | null;
  distanceFilter: DistanceFilter;
  onSelectCollege: (college: ActiveCollege) => void;
  onClearCollege: () => void;
  onDistanceChange: (distance: DistanceFilter) => void;
}

const DISTANCE_OPTIONS: { value: DistanceFilter; label: string }[] = [
  { value: '1', label: '1 km' },
  { value: '3', label: '3 km' },
  { value: '5', label: '5 km' },
  { value: 'any', label: 'Any' },
];

export function CollegeFinder({
  selectedCollege,
  distanceFilter,
  onSelectCollege,
  onClearCollege,
  onDistanceChange,
}: CollegeFinderProps) {
  const [query, setQuery] = useState('');
  const [fallbackArea, setFallbackArea] = useState<AreaName>('Kathora Naka');

  const trimmed = query.trim();

  const matches = useMemo(() => {
    if (!trimmed) return [];
    const q = trimmed.toLowerCase();
    return AMRAVATI_COLLEGES.filter(
      (college) =>
        college.name.toLowerCase().includes(q) ||
        college.shortName.toLowerCase().includes(q) ||
        college.area.toLowerCase().includes(q) ||
        college.keywords.some((kw) => kw.includes(q))
    );
  }, [trimmed]);

  const handleChooseBuiltIn = (college: CollegeLocation) => {
    onSelectCollege({
      name: college.name,
      shortName: college.shortName,
      area: college.area,
      lat: college.lat,
      lng: college.lng,
    });
    setQuery('');
  };

  const handleCustomSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;

    if (matches.length > 0) {
      handleChooseBuiltIn(matches[0]);
      return;
    }

    const lower = trimmed.toLowerCase();
    const areaFromText = AMRAVATI_AREAS.find((area) => lower.includes(area.name.toLowerCase()));
    const targetArea = areaFromText ?? AMRAVATI_AREAS.find((a) => a.name === fallbackArea);
    if (!targetArea) return;

    onSelectCollege({
      name: trimmed,
      shortName: trimmed,
      area: targetArea.name,
      lat: targetArea.lat,
      lng: targetArea.lng,
      isCustom: true,
    });
    setQuery('');
  };

  return (
    <div className="mb-5 rounded-[24px] border border-white/8 bg-[#1B212C] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.24)] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5A623]/15 text-[#F5A623]">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#F4F6FA] sm:text-base">
              Find rooms &amp; mess around your college
            </h2>
            <p className="text-xs text-[#9BA6B6]">
              Enter or tap a college to automatically show nearest places
            </p>
          </div>
        </div>

        {selectedCollege && (
          <button
            type="button"
            onClick={onClearCollege}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-3 text-xs font-semibold text-[#FCA5A5] transition-colors hover:bg-[#7F1D1D]/35 whitespace-nowrap"
          >
            <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            Clear college
          </button>
        )}
      </div>

      {/* Selected college active banner */}
      {selectedCollege && (
        <div className="mt-3 rounded-2xl border border-[#F5A623]/30 bg-[#F5A623]/10 p-3.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A623]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#F4F6FA] break-words">
                  Showing nearest to {selectedCollege.name}
                </p>
                <p className="text-xs text-[#CBD5E1]">
                  Area: {selectedCollege.area}, Amravati
                  {selectedCollege.isCustom ? ' · estimated from selected area' : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {DISTANCE_OPTIONS.map((opt) => {
                const isActive = distanceFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onDistanceChange(opt.value)}
                    aria-pressed={isActive}
                    className={`min-h-[44px] rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#F5A623] text-[#11151C]'
                        : 'border border-white/15 bg-[#141922] text-[#F4F6FA] hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Search / enter college input */}
      <form onSubmit={handleCustomSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1 min-w-0">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BA6B6]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type college name (e.g. GCOEA, SGBAU, PRMIT)"
            aria-label="Enter your college name"
            className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#141922] pl-10 pr-10 text-sm font-medium text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear college search"
              className="absolute right-0.5 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-xl text-[#9BA6B6] hover:text-[#F4F6FA]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-[#F5A623] px-4 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638] active:scale-[0.98] whitespace-nowrap disabled:opacity-45"
          disabled={!trimmed}
        >
          Show nearby
        </button>
      </form>

      {/* Instant matching suggestions */}
      {trimmed && matches.length > 0 && (
        <ul className="mt-2.5 divide-y divide-white/8 overflow-hidden rounded-2xl border border-white/10 bg-[#141922]">
          {matches.map((college) => (
            <li key={college.id}>
              <button
                type="button"
                onClick={() => handleChooseBuiltIn(college)}
                className="flex min-h-[48px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-white/8"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#F4F6FA] break-words">
                    {college.name}
                  </p>
                  <p className="text-xs text-[#9BA6B6]">
                    {college.shortName} · {college.area}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold text-[#F5A623] whitespace-nowrap">
                  Select
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Custom college fallback */}
      {trimmed && matches.length === 0 && (
        <div className="mt-2.5 rounded-2xl border border-white/10 bg-[#141922] p-3.5">
          <p className="text-xs font-medium text-[#CBD5E1]">
            “{trimmed}” is not in the quick list. Pick the closest area, then tap{' '}
            <span className="font-semibold text-[#F4F6FA]">Use this area</span>:
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <select
              aria-label="Closest area to your college"
              value={fallbackArea}
              onChange={(e) => setFallbackArea(e.target.value as AreaName)}
              className="min-h-[44px] flex-1 rounded-xl border border-white/12 bg-[#1B212C] px-3 text-sm font-medium text-[#F4F6FA] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
            >
              {AMRAVATI_AREAS.map((area) => (
                <option key={area.name} value={area.name}>
                  {area.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                const areaObj = AMRAVATI_AREAS.find((a) => a.name === fallbackArea);
                if (!areaObj) return;
                onSelectCollege({
                  name: trimmed,
                  shortName: trimmed,
                  area: areaObj.name,
                  lat: areaObj.lat,
                  lng: areaObj.lng,
                  isCustom: true,
                });
                setQuery('');
              }}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-[#F5A623] px-4 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638] whitespace-nowrap"
            >
              Use this area
            </button>
          </div>
        </div>
      )}

      {/* Quick college chips (horizontal style matching reference screenshots) */}
      {!trimmed && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs font-medium text-[#9BA6B6]">Popular colleges in Amravati</p>
          <div className="flex flex-wrap gap-1.5">
            {AMRAVATI_COLLEGES.slice(0, 6).map((college) => {
              const isSelected = selectedCollege?.name === college.name;
              return (
                <button
                  key={college.id}
                  type="button"
                  onClick={() => handleChooseBuiltIn(college)}
                  aria-pressed={isSelected}
                  className={`min-h-[44px] rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#F5A623] text-[#11151C]'
                      : 'border border-white/12 bg-[#141922] text-[#F4F6FA] hover:border-[#F5A623]/40 hover:bg-[#232A38]'
                  }`}
                >
                  {college.shortName}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
