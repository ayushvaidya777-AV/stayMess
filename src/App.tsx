import { useCallback, useMemo, useState } from 'react';
import { MapPin, Plus, Quote, RotateCcw, Search, X } from 'lucide-react';
import {
  AMRAVATI_AREAS,
  DEFAULT_AREA,
  SAMPLE_LISTINGS,
  getEffectiveRating,
  getPriceCategory,
  haversineDistanceKm,
  type AreaName,
  type Coordinates,
  type FeedbackItem,
  type Listing,
} from './data';
import { AddListingSheet } from './components/AddListingSheet';
import { BottomNav, type ActiveTab } from './components/BottomNav';
import { CollegeFinder, type ActiveCollege } from './components/CollegeFinder';
import { DetailsSheet } from './components/DetailsSheet';
import {
  FilterBar,
  type CategoryFilter,
  type DistanceFilter,
  type LocationMode,
  type SortOption,
  type TypeFilter,
} from './components/FilterBar';
import { ListingCard, type DetailsFocusSection } from './components/ListingCard';
import { NearMeView } from './components/NearMeView';
import { SavedView } from './components/SavedView';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Home search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [distanceFilter, setDistanceFilter] = useState<DistanceFilter>('any');
  const [sortBy, setSortBy] = useState<SortOption>('price');

  // Near me independent quick filters
  const [nearTypeFilter, setNearTypeFilter] = useState<TypeFilter>('all');
  const [nearDistanceFilter, setNearDistanceFilter] = useState<DistanceFilter>('any');

  // Location state
  const [locationMode, setLocationMode] = useState<LocationMode>('none');
  const [selectedArea, setSelectedArea] = useState<AreaName>(DEFAULT_AREA);
  const [selectedCollege, setSelectedCollege] = useState<ActiveCollege | null>(null);
  const [gpsCoords, setGpsCoords] = useState<Coordinates | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Saved IDs strictly in memory until page is closed
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());

  // Custom added photos per listing (kept in memory for this session)
  const [customImages, setCustomImages] = useState<Record<string, string>>({});

  // Ratings and feedback submitted during this session (no database/server)
  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>([]);

  // Owner-added room and mess listings (kept in memory for this session)
  const [ownerListings, setOwnerListings] = useState<Listing[]>([]);
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);

  // Details bottom sheet
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [focusSection, setFocusSection] = useState<DetailsFocusSection>('top');

  const userLocation: Coordinates | null = useMemo(() => {
    if (locationMode === 'college' && selectedCollege) {
      return { lat: selectedCollege.lat, lng: selectedCollege.lng };
    }
    if (locationMode === 'gps' && gpsCoords) {
      return gpsCoords;
    }
    if (locationMode === 'area') {
      const area = AMRAVATI_AREAS.find((item) => item.name === selectedArea);
      return area ? { lat: area.lat, lng: area.lng } : null;
    }
    return null;
  }, [locationMode, selectedCollege, gpsCoords, selectedArea]);

  const requestGps = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError('Location is not supported by this browser.');
      return;
    }

    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setSelectedCollege(null);
        setLocationMode('gps');
        setGpsLoading(false);
        setGpsError(null);
      },
      (error) => {
        setGpsLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGpsError('Location permission was denied.');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGpsError('Could not determine your current location.');
        } else {
          setGpsError('Location request timed out.');
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  }, []);

  const handleAreaSelect = useCallback((area: AreaName) => {
    setSelectedArea(area);
    setSelectedCollege(null);
    setLocationMode('area');
    setGpsError(null);
  }, []);

  const handleSelectCollege = useCallback((college: ActiveCollege) => {
    setSelectedCollege(college);
    setSelectedArea(college.area);
    setLocationMode('college');
    setSortBy('distance');
    setDistanceFilter('3');
    setGpsError(null);
  }, []);

  const handleClearCollege = useCallback(() => {
    setSelectedCollege(null);
    setLocationMode('none');
    setDistanceFilter('any');
    setSortBy('price');
  }, []);

  const handleToggleSave = useCallback((id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleClearSaved = useCallback(() => {
    setSavedIds(new Set());
  }, []);

  const handleSelectListing = useCallback(
    (listing: Listing, section: DetailsFocusSection = 'top') => {
      setFocusSection(section);
      setSelectedListing(listing);
    },
    []
  );

  const handleCloseDetails = useCallback(() => {
    setSelectedListing(null);
    setFocusSection('top');
  }, []);

  const handleSetCustomImage = useCallback((id: string, imageUrl: string) => {
    setCustomImages((prev) => ({ ...prev, [id]: imageUrl }));
  }, []);

  const handleResetCustomImage = useCallback((id: string) => {
    setCustomImages((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const handleAddFeedback = useCallback((entry: Omit<FeedbackItem, 'id' | 'createdAt'>) => {
    const newItem: FeedbackItem = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      }),
    };
    setFeedbackItems((prev) => [newItem, ...prev]);
  }, []);

  const handleDeleteFeedback = useCallback((id: string) => {
    setFeedbackItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleOpenAddListing = useCallback(() => {
    setEditingListing(null);
    setAddSheetOpen(true);
  }, []);

  const handleSaveOwnerListing = useCallback((listing: Listing) => {
    setOwnerListings((prev) => {
      const exists = prev.some((item) => item.id === listing.id);
      if (exists) {
        return prev.map((item) => (item.id === listing.id ? listing : item));
      }
      return [listing, ...prev];
    });
    setCustomImages((prev) => {
      if (!(listing.id in prev)) return prev;
      const next = { ...prev };
      delete next[listing.id];
      return next;
    });
    setSelectedListing((prev) => (prev && prev.id === listing.id ? listing : prev));
  }, []);

  const handleEditOwnerListing = useCallback((listing: Listing) => {
    setSelectedListing(null);
    setEditingListing(listing);
    setAddSheetOpen(true);
  }, []);

  const handleDeleteOwnerListing = useCallback((id: string) => {
    setOwnerListings((prev) => prev.filter((item) => item.id !== id));
    setSavedIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setCustomImages((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setSelectedListing((prev) => (prev && prev.id === id ? null : prev));
  }, []);

  const handleTabChange = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleClearHomeFilters = useCallback(() => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMaxPrice('');
    setDistanceFilter('any');
    setSortBy('price');
  }, []);

  const handleResetNearFilters = useCallback(() => {
    setNearTypeFilter('all');
    setNearDistanceFilter('any');
  }, []);

  // Group session feedback by listing ID for quick lookup
  const feedbackByListing = useMemo(() => {
    const map: Record<string, FeedbackItem[]> = {};
    for (const item of feedbackItems) {
      if (!map[item.listingId]) map[item.listingId] = [];
      map[item.listingId].push(item);
    }
    return map;
  }, [feedbackItems]);

  // Merge owner-added listings with sample Amravati listings
  const allListings = useMemo(() => [...ownerListings, ...SAMPLE_LISTINGS], [ownerListings]);

  // Distance + live effective rating computed whenever location, listings, or feedback changes
  const listingsWithMeta = useMemo(() => {
    return allListings.map((listing) => {
      const items = feedbackByListing[listing.id] ?? [];
      return {
        listing,
        distanceKm: userLocation
          ? haversineDistanceKm(userLocation, { lat: listing.lat, lng: listing.lng })
          : null,
        effectiveRating: getEffectiveRating(listing.rating, items),
        feedbackCount: items.length,
      };
    });
  }, [allListings, userLocation, feedbackByListing]);

  // Filtered and sorted list for Home
  const homeListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const parsedMaxPrice = maxPrice.trim() === '' ? null : Number(maxPrice);
    const maxDistance = distanceFilter === 'any' ? null : Number(distanceFilter);

    const filtered = listingsWithMeta.filter(({ listing, distanceKm }) => {
      if (typeFilter !== 'all' && listing.type !== typeFilter) return false;

      if (categoryFilter !== 'all') {
        const category = getPriceCategory(listing.type, listing.price);
        if (category !== categoryFilter) return false;
      }

      if (parsedMaxPrice !== null && Number.isFinite(parsedMaxPrice) && parsedMaxPrice >= 0) {
        if (listing.price > parsedMaxPrice) return false;
      }

      if (query) {
        const matchesName = listing.name.toLowerCase().includes(query);
        const matchesArea = listing.area.toLowerCase().includes(query);
        const matchesAddress = listing.address.toLowerCase().includes(query);
        if (!matchesName && !matchesArea && !matchesAddress) return false;
      }

      if (maxDistance !== null && distanceKm !== null && distanceKm > maxDistance) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'rating') {
        return b.effectiveRating - a.effectiveRating || a.listing.price - b.listing.price;
      }
      if (sortBy === 'distance' && userLocation) {
        return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
      }
      return a.listing.price - b.listing.price;
    });
  }, [
    listingsWithMeta,
    searchQuery,
    typeFilter,
    categoryFilter,
    maxPrice,
    distanceFilter,
    sortBy,
    userLocation,
  ]);

  // Nearby listings sorted nearest first
  const nearListings = useMemo(() => {
    const maxDistance = nearDistanceFilter === 'any' ? null : Number(nearDistanceFilter);

    const filtered = listingsWithMeta.filter(({ listing, distanceKm }) => {
      if (nearTypeFilter !== 'all' && listing.type !== nearTypeFilter) return false;
      if (maxDistance !== null && distanceKm !== null && distanceKm > maxDistance) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (userLocation) {
        return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
      }
      return a.listing.name.localeCompare(b.listing.name);
    });
  }, [listingsWithMeta, nearTypeFilter, nearDistanceFilter, userLocation]);

  // Saved listings
  const savedListings = useMemo(() => {
    return listingsWithMeta.filter(({ listing }) => savedIds.has(listing.id));
  }, [listingsWithMeta, savedIds]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim() !== '') count += 1;
    if (typeFilter !== 'all') count += 1;
    if (categoryFilter !== 'all') count += 1;
    if (maxPrice.trim() !== '') count += 1;
    if (distanceFilter !== 'any') count += 1;
    if (sortBy !== 'price') count += 1;
    return count;
  }, [searchQuery, typeFilter, categoryFilter, maxPrice, distanceFilter, sortBy]);

  const selectedListingDistance = useMemo(() => {
    if (!selectedListing || !userLocation) return null;
    return haversineDistanceKm(userLocation, {
      lat: selectedListing.lat,
      lng: selectedListing.lng,
    });
  }, [selectedListing, userLocation]);

  const headerTitle =
    activeTab === 'home' ? 'StayMess' : activeTab === 'near' ? 'Near me' : 'Saved';
  const headerSubtitle =
    activeTab === 'home'
      ? 'Find your own room & mess to stay in Amravati'
      : activeTab === 'near'
        ? 'Find places closest to you right now'
        : 'Your shortlisted rooms and mess for this session';

  const activeLocationLabel =
    locationMode === 'college' && selectedCollege
      ? selectedCollege.shortName
      : locationMode === 'gps'
        ? 'Current GPS'
        : locationMode === 'area'
          ? `${selectedArea}, Amravati`
          : 'Amravati, Maharashtra';

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#11151C] text-[#F4F6FA]">
      {/* Dark Charcoal Header (inspired by attached reference UI) */}
      <header className="relative overflow-hidden rounded-b-[28px] border-b border-white/8 bg-[#151A24]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#F5A623]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-5 pt-5 sm:px-6 sm:pb-6 sm:pt-6">
          {/* Top bar: Location pin + Add listing amber CTA */}
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#CBD5E1] sm:text-sm">
              <MapPin className="h-4 w-4 shrink-0 text-[#F5A623]" aria-hidden="true" />
              <span className="truncate">{activeLocationLabel}</span>
            </div>

            <button
              type="button"
              onClick={handleOpenAddListing}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#F5A623] px-3.5 text-xs font-semibold text-[#11151C] shadow-sm transition-colors hover:bg-[#FFB638] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] sm:text-sm whitespace-nowrap"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add listing</span>
            </button>
          </div>

          <div className="mt-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#F4F6FA] sm:text-3xl">
              {headerTitle}
            </h1>
            <p className="mt-0.5 text-sm text-[#9BA6B6]">{headerSubtitle}</p>
          </div>

          {activeTab === 'home' && (
            <div className="relative mt-4 max-w-xl">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9BA6B6]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rooms, mess, area, or pincode"
                aria-label="Search rooms and mess by name, area, or address"
                className="min-h-[48px] w-full rounded-2xl border border-white/12 bg-[#1D2430] pl-11 pr-11 text-sm font-medium text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/30"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-xl text-[#9BA6B6] hover:bg-white/10 hover:text-[#F4F6FA]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="bottom-nav-spacer">
        {activeTab === 'home' && (
          <>
            <FilterBar
              typeFilter={typeFilter}
              onTypeChange={setTypeFilter}
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              maxPrice={maxPrice}
              onMaxPriceChange={setMaxPrice}
              distanceFilter={distanceFilter}
              onDistanceChange={(val) => {
                setDistanceFilter(val);
                if (val !== 'any' && !userLocation) {
                  setLocationMode('area');
                }
              }}
              sortBy={sortBy}
              onSortChange={setSortBy}
              locationMode={locationMode}
              selectedArea={selectedArea}
              selectedCollegeName={selectedCollege?.shortName ?? null}
              onAreaSelect={handleAreaSelect}
              onRequestGps={requestGps}
              gpsLoading={gpsLoading}
              gpsError={gpsError}
              hasLocation={userLocation !== null}
              activeFilterCount={activeFilterCount}
              onClearFilters={handleClearHomeFilters}
            />

            <section className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
              {/* Find rooms & mess around user's college */}
              <CollegeFinder
                selectedCollege={selectedCollege}
                distanceFilter={distanceFilter}
                onSelectCollege={handleSelectCollege}
                onClearCollege={handleClearCollege}
                onDistanceChange={setDistanceFilter}
              />

              {/* Trust quote (dark elevated card with amber quote icon) */}
              <figure className="mb-5 rounded-[24px] border border-[#F5A623]/25 bg-gradient-to-br from-[#232A38] to-[#1B212C] px-5 py-4 sm:px-6 sm:py-5">
                <div className="flex items-start gap-3">
                  <Quote
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#F5A623]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <blockquote className="text-sm font-medium leading-relaxed text-[#F4F6FA] sm:text-base">
                      “A good room brings peace to your studies, and honest meals keep you feeling
                      at home — clear prices, real map pins, and zero middlemen.”
                    </blockquote>
                    <figcaption className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#9BA6B6]">
                      <span className="font-semibold text-[#F5A623]">The StayMess Promise</span>
                      <span aria-hidden="true" className="text-[#64748B]">
                        ·
                      </span>
                      <span>Built for clarity and student peace of mind</span>
                    </figcaption>
                  </div>
                </div>
              </figure>

              {/* Summary & location note */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#9BA6B6]">
                <p>
                  Showing{' '}
                  <span className="font-semibold text-[#F4F6FA] tabular-nums">
                    {homeListings.length}
                  </span>{' '}
                  of{' '}
                  <span className="font-semibold text-[#F4F6FA] tabular-nums">
                    {allListings.length}
                  </span>{' '}
                  {ownerListings.length > 0
                    ? 'listings (includes yours & sample data)'
                    : 'sample listings'}
                </p>

                {locationMode === 'college' && selectedCollege && (
                  <p className="text-xs font-medium text-[#F5A623]">
                    Distance from {selectedCollege.shortName}
                  </p>
                )}
                {locationMode === 'gps' && (
                  <p className="text-xs font-medium text-[#F5A623]">Using your GPS location</p>
                )}
                {locationMode === 'area' && (
                  <p className="text-xs font-medium text-[#F5A623]">
                    Distance from {selectedArea}
                  </p>
                )}
              </div>

              {/* Cards grid or empty state */}
              {homeListings.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {homeListings.map(({ listing, distanceKm, effectiveRating, feedbackCount }) => {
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
                        onSelect={handleSelectListing}
                        onToggleSave={handleToggleSave}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="mt-4 rounded-[24px] border border-white/8 bg-[#1B212C] px-6 py-12 text-center shadow-[0_8px_24px_rgba(0,0,0,0.28)]">
                  <h2 className="text-lg font-semibold text-[#F4F6FA]">No matching listings found</h2>
                  <p className="mx-auto mt-1.5 max-w-md text-sm text-[#9BA6B6]">
                    Try increasing your maximum price, widening the distance, or clearing your
                    search filters.
                  </p>
                  <button
                    type="button"
                    onClick={handleClearHomeFilters}
                    className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638]"
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Clear filters
                  </button>
                </div>
              )}

              {/* Price category guide + sample data note */}
              <footer className="mt-8 border-t border-white/10 pt-5 text-xs leading-relaxed text-[#9BA6B6]">
                <p className="font-semibold text-[#F4F6FA]">Price guide (per month)</p>
                <p className="mt-1">
                  Room: Budget up to ₹3,000 · Standard ₹3,001–₹5,000 · Premium above ₹5,000
                </p>
                <p className="mt-0.5">
                  Mess: Budget up to ₹2,200 · Standard ₹2,201–₹3,000 · Premium above ₹3,000
                </p>
                <p className="mt-2">
                  All preloaded names, prices, ratings, addresses, phone numbers, and map pins in
                  StayMess are sample data for Amravati students. Confirm details directly before
                  booking.
                </p>
              </footer>
            </section>
          </>
        )}

        {activeTab === 'near' && (
          <NearMeView
            listings={nearListings}
            savedIds={savedIds}
            customImages={customImages}
            locationMode={locationMode}
            selectedArea={selectedArea}
            selectedCollegeName={selectedCollege?.shortName ?? null}
            gpsLoading={gpsLoading}
            gpsError={gpsError}
            typeFilter={nearTypeFilter}
            onTypeChange={setNearTypeFilter}
            distanceFilter={nearDistanceFilter}
            onDistanceChange={setNearDistanceFilter}
            onRequestGps={requestGps}
            onAreaSelect={handleAreaSelect}
            onSelectListing={handleSelectListing}
            onToggleSave={handleToggleSave}
            onResetFilters={handleResetNearFilters}
          />
        )}

        {activeTab === 'saved' && (
          <SavedView
            listings={savedListings}
            customImages={customImages}
            onSelectListing={handleSelectListing}
            onToggleSave={handleToggleSave}
            onClearAll={handleClearSaved}
            onBrowseHome={() => handleTabChange('home')}
          />
        )}
      </main>

      {/* Bottom Tab Bar */}
      <BottomNav activeTab={activeTab} savedCount={savedIds.size} onChangeTab={handleTabChange} />

      {/* Details Bottom Sheet */}
      <DetailsSheet
        listing={selectedListing}
        imageSrc={
          selectedListing ? (customImages[selectedListing.id] ?? selectedListing.image) : undefined
        }
        hasCustomImage={selectedListing ? Boolean(customImages[selectedListing.id]) : false}
        focusSection={focusSection}
        effectiveRating={
          selectedListing
            ? getEffectiveRating(
                selectedListing.rating,
                feedbackByListing[selectedListing.id] ?? []
              )
            : 0
        }
        feedbackItems={selectedListing ? (feedbackByListing[selectedListing.id] ?? []) : []}
        distanceKm={selectedListingDistance}
        isSaved={selectedListing ? savedIds.has(selectedListing.id) : false}
        onClose={handleCloseDetails}
        onToggleSave={handleToggleSave}
        onSetCustomImage={handleSetCustomImage}
        onResetCustomImage={handleResetCustomImage}
        onAddFeedback={handleAddFeedback}
        onDeleteFeedback={handleDeleteFeedback}
        onEditListing={handleEditOwnerListing}
        onDeleteListing={handleDeleteOwnerListing}
      />

      {/* Owner Add / Edit Listing Bottom Sheet */}
      <AddListingSheet
        isOpen={addSheetOpen}
        editingListing={editingListing}
        onClose={() => {
          setAddSheetOpen(false);
          setEditingListing(null);
        }}
        onSave={handleSaveOwnerListing}
      />
    </div>
  );
}
