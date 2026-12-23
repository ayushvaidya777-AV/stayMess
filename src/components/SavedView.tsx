import { Bookmark, Trash2 } from 'lucide-react';
import type { Listing } from '../data';
import { ListingCard, type DetailsFocusSection } from './ListingCard';

interface SavedViewProps {
  listings: {
    listing: Listing;
    distanceKm: number | null;
    effectiveRating: number;
    feedbackCount: number;
  }[];
  customImages: Record<string, string>;
  onSelectListing: (listing: Listing, section?: DetailsFocusSection) => void;
  onToggleSave: (id: string) => void;
  onClearAll: () => void;
  onBrowseHome: () => void;
}

export function SavedView({
  listings,
  customImages,
  onSelectListing,
  onToggleSave,
  onClearAll,
  onBrowseHome,
}: SavedViewProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-8 pt-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[#9BA6B6]">
            <span className="font-semibold text-[#F4F6FA] tabular-nums">{listings.length}</span>{' '}
            {listings.length === 1 ? 'saved listing' : 'saved listings'} · kept until this page is
            closed
          </p>
        </div>

        {listings.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#7F1D1D]/35 px-3.5 text-sm font-semibold text-[#FCA5A5] transition-colors hover:bg-[#7F1D1D]/55 whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Clear all
          </button>
        )}
      </div>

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
                isSaved
                onSelect={onSelectListing}
                onToggleSave={onToggleSave}
              />
            );
          })}
        </div>
      ) : (
        <div className="mt-4 rounded-[24px] border border-white/8 bg-[#1B212C] px-6 py-12 text-center shadow-[0_8px_24px_rgba(0,0,0,0.28)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5A623]/15 text-[#F5A623]">
            <Bookmark className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-[#F4F6FA]">No saved listings yet</h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#9BA6B6]">
            Tap Save on any room or mess card to keep it handy while you compare places. Saved items
            stay here until you close the page.
          </p>
          <button
            type="button"
            onClick={onBrowseHome}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638]"
          >
            Browse listings
          </button>
        </div>
      )}
    </section>
  );
}
