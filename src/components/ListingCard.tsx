import { Bookmark, Camera, ExternalLink, IndianRupee, MapPin, Phone, Star } from 'lucide-react';
import {
  formatDistanceKm,
  formatRupees,
  getGoogleMapsSearchUrl,
  getPhoneHref,
  getPriceCategory,
  type Listing,
} from '../data';
import { ListingImage } from './ListingImage';

export type DetailsFocusSection = 'top' | 'photo' | 'feedback' | 'payment';

interface ListingCardProps {
  listing: Listing;
  imageSrc?: string;
  hasCustomImage: boolean;
  effectiveRating: number;
  feedbackCount: number;
  distanceKm: number | null;
  isSaved: boolean;
  onSelect: (listing: Listing, section?: DetailsFocusSection) => void;
  onToggleSave: (id: string) => void;
}

export function ListingCard({
  listing,
  imageSrc,
  hasCustomImage,
  effectiveRating,
  feedbackCount,
  distanceKm,
  isSaved,
  onSelect,
  onToggleSave,
}: ListingCardProps) {
  const category = getPriceCategory(listing.type, listing.price);
  const mapUrl = getGoogleMapsSearchUrl(listing.lat, listing.lng);
  const isRoom = listing.type === 'room';

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/8 bg-[#1B212C] shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5A623]/35 hover:shadow-[0_14px_32px_rgba(0,0,0,0.38)]">
      <div>
        {/* Image header */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141922]">
          <button
            type="button"
            onClick={() => onSelect(listing, 'top')}
            aria-label={`View details for ${listing.name}`}
            className="block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F5A623]"
          >
            <ListingImage
              src={imageSrc}
              alt={`${listing.name} — ${isRoom ? 'student room' : 'student mess'} in ${listing.area}`}
              type={listing.type}
              className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </button>

          {/* Subtle gradient scrims for crisp overlay contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1B212C]/80 to-transparent"
          />

          {/* Top-left subtle type badge */}
          <span
            className={`absolute left-3 top-3 inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold leading-none backdrop-blur-sm ${
              isRoom
                ? 'bg-[#11151C]/75 text-[#F4F6FA] border border-white/15'
                : 'bg-[#F5A623] text-[#11151C]'
            }`}
          >
            {isRoom ? 'Room' : 'Mess'}
          </span>

          {/* Top-right Save button */}
          <button
            type="button"
            onClick={() => onToggleSave(listing.id)}
            aria-label={isSaved ? `Remove ${listing.name} from saved` : `Save ${listing.name}`}
            aria-pressed={isSaved}
            className={`absolute right-2.5 top-2.5 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full backdrop-blur-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] ${
              isSaved
                ? 'bg-[#F5A623] text-[#11151C] hover:bg-[#FFB638]'
                : 'bg-[#11151C]/70 text-[#F4F6FA] border border-white/15 hover:bg-[#11151C]/90'
            }`}
          >
            <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          {/* Bottom-right Add / Change photo trigger */}
          <button
            type="button"
            onClick={() => onSelect(listing, 'photo')}
            aria-label={
              hasCustomImage
                ? `Change photo for ${listing.name}`
                : `Add photo for ${listing.name}`
            }
            className="absolute bottom-2.5 right-2.5 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#11151C]/75 px-3 text-xs font-semibold text-[#F4F6FA] backdrop-blur-md transition-colors hover:bg-[#11151C]/92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
          >
            <Camera className="h-4 w-4 shrink-0 text-[#F5A623]" aria-hidden="true" />
            <span>{hasCustomImage ? 'Change photo' : 'Add photo'}</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-5 pb-0">
          {/* Name + Amber Star Rating row (inspired by reference card layout) */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="min-w-0 text-lg font-semibold leading-snug text-[#F4F6FA] break-words">
              {listing.name}
            </h3>

            <button
              type="button"
              onClick={() => onSelect(listing, 'feedback')}
              aria-label={`Rate and review ${listing.name}. Current rating ${effectiveRating.toFixed(1)} out of 5`}
              className="-mr-2 -mt-1.5 inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-[#F4F6FA] transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] tabular-nums"
            >
              <Star className="h-4 w-4 fill-[#F5A623] text-[#F5A623]" aria-hidden="true" />
              <span>{effectiveRating.toFixed(1)}</span>
              {feedbackCount > 0 && (
                <span className="text-xs font-medium text-[#9BA6B6]">({feedbackCount})</span>
              )}
            </button>
          </div>

          {/* Price in warm amber + category metadata */}
          <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold tracking-tight text-[#F5A623] tabular-nums">
                {formatRupees(listing.price)}
              </span>
              <span className="text-xs font-medium text-[#9BA6B6]">/month</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-1.5 text-xs font-medium text-[#9BA6B6]">
              <span>{category}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.who}</span>
              {listing.isOwnerListing && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#F5A623]">Yours</span>
                </>
              )}
            </div>
          </div>

          {/* Complete address */}
          <p className="mt-2.5 text-xs leading-relaxed text-[#9BA6B6] break-words">
            {listing.address}
          </p>

          {/* Distance + Owner Contact row */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D1DAE6] tabular-nums">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F5A623]" aria-hidden="true" />
              <span>
                {distanceKm !== null ? formatDistanceKm(distanceKm) : listing.area}
              </span>
            </div>

            <a
              href={getPhoneHref(listing.contact)}
              aria-label={`Call owner ${listing.ownerName} at ${listing.contact}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-1 text-xs font-medium text-[#F4F6FA] transition-colors hover:text-[#F5A623] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] tabular-nums"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#F5A623]" aria-hidden="true" />
              <span>{listing.contact}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Actions: Solid amber primary + sleek dark outlined secondary + UPI trigger */}
      <div className="space-y-2.5 p-5 pt-3">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onSelect(listing, 'top')}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#F5A623] px-3 py-2.5 text-sm font-semibold text-[#11151C] transition-colors duration-150 hover:bg-[#FFB638] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] whitespace-nowrap"
          >
            Details
          </button>

          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/16 bg-transparent px-3 py-2.5 text-sm font-semibold text-[#F4F6FA] transition-colors duration-150 hover:border-white/30 hover:bg-white/8 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] whitespace-nowrap"
          >
            <span>Google Map</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => onSelect(listing, 'payment')}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#F5A623]/30 bg-[#232A38] px-3 py-2 text-xs font-semibold text-[#F5A623] transition-colors duration-150 hover:border-[#F5A623]/60 hover:bg-[#F5A623]/12 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] whitespace-nowrap"
        >
          <IndianRupee className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Pay via any UPI app</span>
        </button>
      </div>
    </article>
  );
}
