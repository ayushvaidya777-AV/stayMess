import { useEffect, useRef } from 'react';
import { Crosshair, MapPin, RotateCcw } from 'lucide-react';
import { AMRAVATI_AREAS, type AreaName, type Listing } from '../data';
import type { DistanceFilter, LocationMode, TypeFilter } from './FilterBar';
import { ListingCard, type DetailsFocusSection } from './ListingCard';

interface NearMeViewProps {
  listings: {
    listing: Listing;
    distanceKm: number | null;
    effectiveRating: number;
    feedbackCount: number;
  }[];
  savedIds: Set<string>;
  customImages: Record<string, string>;
  locationMode: LocationMode;
  selectedArea: AreaName;
  selectedCollegeName: string | null;
  gpsLoading: boolean;
  gpsError: string | null;
  typeFilter: TypeFilter;
  onTypeChange: (value: TypeFilter) => void;
  distanceFilter: DistanceFilter;
  onDistanceChange: (value: DistanceFilter) => void;
  onRequestGps: () => void;
  onAreaSelect: (area: AreaName) => void;
  onSelectListing: (listing: Listing, section?: DetailsFocusSection) => void;
  onToggleSave: (id: string) => void;
  onResetFilters: () => void;
}

export function NearMeView({
  listings,
  savedIds,
  customImages,
  locationMode,
  selectedArea,
  selectedCollegeName,
  gpsLoading,
  gpsError,
  typeFilter,
  onTypeChange,
  distanceFilter,
  onDistanceChange,
  onRequestGps,
  onAreaSelect,
  onSelectListing,
  onToggleSave,
  onResetFilters,
}: NearMeViewProps) {
  const autoRequestedRef = useRef(false);

  useEffect(() => {
    if (
      !autoRequestedRef.current &&
      locationMode !== 'gps' &&
      locationMode !== 'college' &&
      !gpsError &&
      !gpsLoading
    ) {
      autoRequestedRef.current = true;
      onRequestGps();
    }
  }, [locationMode, gpsError, gpsLoading, onRequestGps]);

  const locationSummary =
    locationMode === 'gps'
      ? 'Sorted nearest to your phone location'
      : locationMode === 'college' && selectedCollegeName
        ? `Sorted nearest to ${selectedCollegeName}`
        : locationMode === 'area'
          ? `Sorted nearest to ${selectedArea}, Amravati`
          : 'Pick an area or allow location access';

  return (
    <section className="mx-auto max-w-6xl px-4 pb-8 pt-4 sm:px-6">
      {/* Location banner card */}
      <div className="rounded-[24px] border border-white/8 bg-[#1B212C] p-5 shadow-[0_8px_24px_rgba(0,0,0,0.28)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F5A623]">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{locationSummary}</span>
            </div>
            <p className="mt-1 text-sm text-[#9BA6B6]">
              Straight-line distance is estimated and labeled in km away.
            </p>
          </div>

          <button
            type="button"
            onClick={onRequestGps}
            disabled={gpsLoading}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F5A623] px-4 py-2.5 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
          >
            <Crosshair className="h-4 w-4 shrink-0" aria-hidden="true" />
            {gpsLoading ? 'Locating…' : locationMode === 'gps' ? 'Refresh GPS' : 'Use phone location'}
          </button>
        </div>

        {/* Permission denied / fallback message */}
        {gpsError && (
          <div
            role="status"
            className="mt-4 rounded-2xl border border-[#FCA5A5]/25 bg-[#7F1D1D]/30 px-4 py-3 text-sm text-[#FECACA]"
          >
            <p className="font-semibold">{gpsError}</p>
            <p className="mt-0.5 text-xs text-[#FECACA]/90">
              Choose your Amravati area below to sort rooms and mess nearest to you.
            </p>
          </div>
        )}

        {/* Area picker list */}
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold text-[#9BA6B6]">Or pick an area in Amravati</p>
          <div className="flex flex-wrap gap-2">
            {AMRAVATI_AREAS.map((area) => {
              const isSelected = locationMode === 'area' && selectedArea === area.name;
              return (
                <button
                  key={area.name}
                  type="button"
                  onClick={() => onAreaSelect(area.name)}
                  aria-pressed={isSelected}
                  className={`min-h-[44px] rounded-xl px-3.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#F5A623] text-[#11151C]'
                      : 'border border-white/12 bg-[#141922] text-[#F4F6FA] hover:border-[#F5A623]/40 hover:bg-[#232A38]'
                  }`}
                >
                  {area.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick filter row */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter nearby listings"
          className="inline-flex items-center gap-1 rounded-2xl border border-white/8 bg-[#1B212C] p-1"
        >
          {(['all', 'room', 'mess'] as TypeFilter[]).map((option) => {
            const label = option === 'all' ? 'All' : option === 'room' ? 'Rooms' : 'Mess';
            const isActive = typeFilter === option;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTypeChange(option)}
                className={`min-h-[44px] rounded-xl px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F5A623] text-[#11151C] shadow-sm'
                    : 'text-[#9BA6B6] hover:text-[#F4F6FA]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-[#9BA6B6]">
          <span>Within</span>
          <select
            value={distanceFilter}
            onChange={(e) => onDistanceChange(e.target.value as DistanceFilter)}
            className="min-h-[44px] rounded-xl border border-white/12 bg-[#1B212C] px-3 text-sm font-semibold text-[#F4F6FA] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
          >
            <option value="any">Any distance</option>
            <option value="1">1 km</option>
            <option value="3">3 km</option>
            <option value="5">5 km</option>
          </select>
        </label>
      </div>

      {/* Count */}
      <p className="mt-4 text-sm text-[#9BA6B6]">
        Showing <span className="font-semibold text-[#F4F6FA] tabular-nums">{listings.length}</span>{' '}
        {listings.length === 1 ? 'listing' : 'listings'} sorted nearest first
      </p>

      {/* Results */}
      {listings.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {listings.map(({ listing, distanceKm, effectiveRating, feedbackCount }) => {
            const customImg = customImages[listing.id];
            return (
              <ListingCard
                key={listing.id}
                listing={listing}
                imageSrc={customImg ?? listing.image}
                hasCustomImage={Boolean(customImg)}
                effectiveRating={effectiveRating}
                feedbackCount={feedbackCount}
                distanceKm={distanceKm}
                isSaved={savedIds.has(listing.id)}
                onSelect={onSelectListing}
                onToggleSave={onToggleSave}
              />
            );
          })}
        </div>
      ) : (
        <div className="mt-4 rounded-[24px] border border-white/8 bg-[#1B212C] px-6 py-12 text-center shadow-[0_8px_24px_rgba(0,0,0,0.28)]">
          <h3 className="text-lg font-semibold text-[#F4F6FA]">No listings within this distance</h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#9BA6B6]">
            Try widening your distance range, picking another area, or showing both rooms and mess.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
