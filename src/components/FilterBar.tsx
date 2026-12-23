import { useState } from 'react';
import { Crosshair, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { AMRAVATI_AREAS, type AreaName, type ListingType, type PriceCategory } from '../data';

export type TypeFilter = 'all' | ListingType;
export type CategoryFilter = 'all' | PriceCategory;
export type DistanceFilter = 'any' | '1' | '3' | '5';
export type SortOption = 'price' | 'distance' | 'rating';

export type LocationMode = 'none' | 'gps' | 'area' | 'college';

interface FilterBarProps {
  typeFilter: TypeFilter;
  onTypeChange: (value: TypeFilter) => void;
  categoryFilter: CategoryFilter;
  onCategoryChange: (value: CategoryFilter) => void;
  maxPrice: string;
  onMaxPriceChange: (value: string) => void;
  distanceFilter: DistanceFilter;
  onDistanceChange: (value: DistanceFilter) => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  locationMode: LocationMode;
  selectedArea: AreaName;
  selectedCollegeName: string | null;
  onAreaSelect: (area: AreaName) => void;
  onRequestGps: () => void;
  gpsLoading: boolean;
  gpsError: string | null;
  hasLocation: boolean;
  activeFilterCount: number;
  onClearFilters: () => void;
}

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'room', label: 'Rooms' },
  { value: 'mess', label: 'Mess' },
];

export function FilterBar({
  typeFilter,
  onTypeChange,
  categoryFilter,
  onCategoryChange,
  maxPrice,
  onMaxPriceChange,
  distanceFilter,
  onDistanceChange,
  sortBy,
  onSortChange,
  locationMode,
  selectedArea,
  selectedCollegeName,
  onAreaSelect,
  onRequestGps,
  gpsLoading,
  gpsError,
  hasLocation,
  activeFilterCount,
  onClearFilters,
}: FilterBarProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const locationValue =
    locationMode === 'gps'
      ? 'gps'
      : locationMode === 'college'
        ? 'college'
        : locationMode === 'area'
          ? selectedArea
          : '';

  const handleLocationSelect = (value: string) => {
    if (value === 'gps') {
      onRequestGps();
      return;
    }
    if (value === 'college') {
      return;
    }
    if (value) {
      onAreaSelect(value as AreaName);
    }
  };

  return (
    <div className="sticky top-0 z-30 border-b border-white/10 bg-[#11151C]/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-2.5 sm:px-6">
        {/* Compact primary row (category pills like the dark reference UI) */}
        <div className="flex items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Filter by listing type"
            className="inline-flex flex-1 items-center gap-1 rounded-2xl border border-white/8 bg-[#1B212C] p-1 sm:flex-none"
          >
            {TYPE_OPTIONS.map((option) => {
              const isActive = typeFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onTypeChange(option.value)}
                  className={`min-h-[44px] flex-1 rounded-xl px-3 text-xs font-semibold transition-all duration-150 sm:flex-none sm:px-4 sm:text-sm whitespace-nowrap ${
                    isActive
                      ? 'bg-[#F5A623] text-[#11151C] shadow-sm'
                      : 'text-[#9BA6B6] hover:text-[#F4F6FA]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop quick clear */}
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onClearFilters}
                className="hidden min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-[#F5A623] transition-colors hover:bg-[#F5A623]/12 lg:inline-flex whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                Clear
              </button>
            )}

            {/* Mobile/tablet Filters toggle */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              aria-controls="home-filter-panel"
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors lg:hidden whitespace-nowrap ${
                mobileFiltersOpen || activeFilterCount > 0
                  ? 'bg-[#F5A623] text-[#11151C]'
                  : 'border border-white/12 bg-[#1B212C] text-[#F4F6FA] hover:bg-[#232A38]'
              }`}
            >
              {mobileFiltersOpen ? (
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden min-[360px]:inline">
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>
          </div>
        </div>

        {/* Filter controls panel (reference-inspired dark slate filter panel) */}
        <div
          id="home-filter-panel"
          className={`${mobileFiltersOpen ? 'block' : 'hidden'} mt-3 lg:block`}
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {/* Price category */}
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-xs font-medium text-[#9BA6B6]">Price category</span>
              <select
                value={categoryFilter}
                onChange={(e) => onCategoryChange(e.target.value as CategoryFilter)}
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#1B212C] px-3 text-sm font-medium text-[#F4F6FA] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
              >
                <option value="all">All categories</option>
                <option value="Budget">Budget</option>
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
              </select>
            </label>

            {/* Max price */}
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-xs font-medium text-[#9BA6B6]">Max price (₹/mo)</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={100}
                value={maxPrice}
                onChange={(e) => onMaxPriceChange(e.target.value)}
                placeholder="e.g. 4000"
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#1B212C] px-3 text-sm font-medium text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25 tabular-nums"
              />
            </label>

            {/* Your location */}
            <div className="flex flex-col gap-1 min-w-0">
              <span className="text-xs font-medium text-[#9BA6B6]">Your location</span>
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Your location"
                  value={locationValue}
                  onChange={(e) => handleLocationSelect(e.target.value)}
                  className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-white/12 bg-[#1B212C] px-3 text-sm font-medium text-[#F4F6FA] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
                >
                  <option value="" disabled>
                    Pick area
                  </option>
                  {selectedCollegeName && (
                    <option value="college">College: {selectedCollegeName}</option>
                  )}
                  <option value="gps">Current GPS location</option>
                  {AMRAVATI_AREAS.map((area) => (
                    <option key={area.name} value={area.name}>
                      {area.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={onRequestGps}
                  disabled={gpsLoading}
                  title="Use my current location"
                  aria-label="Use my current GPS location"
                  className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] ${
                    locationMode === 'gps'
                      ? 'bg-[#F5A623] text-[#11151C]'
                      : 'border border-white/12 bg-[#1B212C] text-[#F5A623] hover:bg-[#232A38]'
                  } disabled:opacity-60`}
                >
                  <Crosshair className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Distance */}
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-xs font-medium text-[#9BA6B6]">Distance</span>
              <select
                value={distanceFilter}
                onChange={(e) => onDistanceChange(e.target.value as DistanceFilter)}
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#1B212C] px-3 text-sm font-medium text-[#F4F6FA] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
              >
                <option value="any">Any distance</option>
                <option value="1">Within 1 km</option>
                <option value="3">Within 3 km</option>
                <option value="5">Within 5 km</option>
              </select>
            </label>

            {/* Sort */}
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-xs font-medium text-[#9BA6B6]">Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#1B212C] px-3 text-sm font-medium text-[#F4F6FA] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
              >
                <option value="price">Lowest price</option>
                <option value="distance" disabled={!hasLocation}>
                  Nearest{!hasLocation ? ' (set location)' : ''}
                </option>
                <option value="rating">Top rated</option>
              </select>
            </label>
          </div>

          {/* Mobile clear & status message */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 lg:hidden">
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#7F1D1D]/35 px-3.5 text-sm font-semibold text-[#FCA5A5] transition-colors hover:bg-[#7F1D1D]/55"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                Clear filters
              </button>
            ) : (
              <span className="text-xs text-[#9BA6B6]">
                Filters update results instantly.
              </span>
            )}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#F5A623] px-4 text-sm font-semibold text-[#11151C] hover:bg-[#FFB638]"
            >
              Done
            </button>
          </div>

          {gpsError && (
            <p className="mt-2 text-xs font-medium text-[#FCA5A5]" role="status">
              {gpsError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
