import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Bookmark,
  Camera,
  Check,
  Copy,
  ExternalLink,
  IndianRupee,
  Link2,
  MapPin,
  Navigation,
  Pencil,
  Phone,
  RotateCcw,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  formatDistanceKm,
  formatRupees,
  getGoogleMapsDirectionsUrl,
  getGoogleMapsEmbedUrl,
  getGoogleMapsSearchUrl,
  getPhoneHref,
  getPriceCategory,
  type FeedbackItem,
  type Listing,
} from '../data';
import { FeedbackSection } from './FeedbackSection';
import type { DetailsFocusSection } from './ListingCard';
import { ListingImage } from './ListingImage';
import { UpiPaymentSection } from './UpiPaymentSection';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

interface DetailsSheetProps {
  listing: Listing | null;
  imageSrc?: string;
  hasCustomImage: boolean;
  focusSection?: DetailsFocusSection;
  effectiveRating: number;
  feedbackItems: FeedbackItem[];
  distanceKm: number | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onSetCustomImage: (id: string, imageUrl: string) => void;
  onResetCustomImage: (id: string) => void;
  onAddFeedback: (entry: Omit<FeedbackItem, 'id' | 'createdAt'>) => void;
  onDeleteFeedback: (id: string) => void;
  onEditListing?: (listing: Listing) => void;
  onDeleteListing?: (id: string) => void;
}

export function DetailsSheet({
  listing,
  imageSrc,
  hasCustomImage,
  focusSection = 'top',
  effectiveRating,
  feedbackItems,
  distanceKm,
  isSaved,
  onClose,
  onToggleSave,
  onSetCustomImage,
  onResetCustomImage,
  onAddFeedback,
  onDeleteFeedback,
  onEditListing,
  onDeleteListing,
}: DetailsSheetProps) {
  const [photoPanelOpen, setPhotoPanelOpen] = useState(focusSection === 'photo');
  const [urlInput, setUrlInput] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoSuccess, setPhotoSuccess] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [upiOpenTrigger, setUpiOpenTrigger] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoSectionRef = useRef<HTMLDivElement>(null);
  const paymentSectionRef = useRef<HTMLDivElement>(null);
  const feedbackSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPhotoPanelOpen(focusSection === 'photo');
    setUrlInput('');
    setPhotoError(null);
    setPhotoSuccess(null);
    setCopiedPhone(false);
    setCopiedAddress(false);
    setActivePhotoIdx(0);
    setUpiOpenTrigger(0);

    if (listing && focusSection === 'photo') {
      requestAnimationFrame(() => {
        photoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    } else if (listing && focusSection === 'payment') {
      requestAnimationFrame(() => {
        paymentSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else if (listing && focusSection === 'feedback') {
      requestAnimationFrame(() => {
        feedbackSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [listing, focusSection]);

  useEffect(() => {
    if (!listing) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [listing, onClose]);

  if (!listing) return null;

  const category = getPriceCategory(listing.type, listing.price);
  const isRoom = listing.type === 'room';
  const embedUrl = getGoogleMapsEmbedUrl(listing.lat, listing.lng);
  const directionsUrl = getGoogleMapsDirectionsUrl(listing.lat, listing.lng);
  const mapUrl = getGoogleMapsSearchUrl(listing.lat, listing.lng);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file (JPG, PNG, or WebP).');
      setPhotoSuccess(null);
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setPhotoError('Image must be 5 MB or smaller.');
      setPhotoSuccess(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSetCustomImage(listing.id, reader.result);
        setPhotoError(null);
        setPhotoSuccess('Photo added for this session.');
      }
    };
    reader.onerror = () => {
      setPhotoError('Could not read that image file. Please try another.');
      setPhotoSuccess(null);
    };
    reader.readAsDataURL(file);
  };

  const handleUrlSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setPhotoError('Paste an image URL starting with https:// or http://.');
      setPhotoSuccess(null);
      return;
    }

    if (!/^https?:\/\//i.test(trimmed)) {
      setPhotoError('Image URL must start with https:// or http://.');
      setPhotoSuccess(null);
      return;
    }

    onSetCustomImage(listing.id, trimmed);
    setUrlInput('');
    setPhotoError(null);
    setPhotoSuccess('Photo link applied for this session.');
  };

  const handleResetPhoto = () => {
    onResetCustomImage(listing.id);
    setPhotoError(null);
    setPhotoSuccess('Reset to default sample photo.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="details-sheet-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close details"
        onClick={onClose}
        className="animate-backdrop-fade fixed inset-0 bg-black/70 backdrop-blur-[3px]"
      />

      {/* Sheet */}
      <div className="animate-sheet-up relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-white/10 bg-[#171C26] shadow-[0_-10px_44px_rgba(0,0,0,0.6)] md:max-h-[88dvh] md:max-w-xl md:rounded-[28px]">
        {/* Grab handle (mobile) */}
        <div className="flex justify-center pt-3 md:hidden" aria-hidden="true">
          <div className="h-1.5 w-11 rounded-full bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-3 md:pt-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span
                className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold leading-none ${
                  isRoom
                    ? 'bg-white/10 text-[#F4F6FA]'
                    : 'bg-[#F5A623] text-[#11151C]'
                }`}
              >
                {isRoom ? 'Room' : 'Mess'}
              </span>
              <span aria-hidden="true" className="text-xs text-[#64748B]">
                ·
              </span>
              <span className="text-xs font-semibold text-[#9BA6B6]">{category}</span>
            </div>

            <h2
              id="details-sheet-title"
              className="mt-2 text-xl font-bold leading-snug text-[#F4F6FA] sm:text-2xl break-words"
            >
              {listing.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-white/12 bg-[#232A38] text-[#F4F6FA] transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 pb-5">
          {/* Room / Mess Photo with Add/Change Option */}
          <div ref={photoSectionRef} className="mb-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#11151C]">
              <ListingImage
                src={
                  listing.gallery && listing.gallery.length > 0 && !hasCustomImage
                    ? (listing.gallery[activePhotoIdx] ?? imageSrc)
                    : imageSrc
                }
                alt={`${listing.name} — ${isRoom ? 'student room' : 'student mess'} photo`}
                type={listing.type}
                className="h-full w-full"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent"
              />
              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg bg-[#11151C]/75 px-2.5 py-1 text-xs font-medium text-[#F4F6FA] backdrop-blur-sm">
                  {listing.isOwnerListing
                    ? 'Owner listing'
                    : hasCustomImage
                      ? 'Your added photo'
                      : 'Sample photo'}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setPhotoPanelOpen((prev) => !prev);
                    setPhotoError(null);
                    setPhotoSuccess(null);
                  }}
                  aria-expanded={photoPanelOpen}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#11151C]/80 px-3.5 text-xs font-semibold text-[#F4F6FA] backdrop-blur-md transition-colors hover:bg-[#11151C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
                >
                  <Camera className="h-4 w-4 text-[#F5A623]" aria-hidden="true" />
                  <span>
                    {photoPanelOpen
                      ? 'Hide photo options'
                      : hasCustomImage
                        ? 'Change photo'
                        : 'Add photo'}
                  </span>
                </button>
              </div>
            </div>

            {/* Owner-added photo gallery thumbnails */}
            {listing.gallery && listing.gallery.length > 1 && !hasCustomImage && (
              <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
                {listing.gallery.map((url, idx) => (
                  <button
                    key={`${idx}-${url.slice(0, 20)}`}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    aria-label={`View photo ${idx + 1} of ${listing.gallery?.length}`}
                    className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl transition-all ${
                      activePhotoIdx === idx
                        ? 'ring-2 ring-[#F5A623] ring-offset-2 ring-offset-[#171C26]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ListingImage
                      src={url}
                      alt={`${listing.name} photo ${idx + 1}`}
                      type={listing.type}
                      className="h-full w-full"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Edit / Delete owner listing actions */}
            {listing.isOwnerListing && (onEditListing || onDeleteListing) && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {onEditListing && (
                  <button
                    type="button"
                    onClick={() => onEditListing(listing)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#232A38] px-3.5 text-sm font-semibold text-[#F4F6FA] transition-colors hover:bg-white/12"
                  >
                    <Pencil className="h-4 w-4 shrink-0 text-[#F5A623]" aria-hidden="true" />
                    Edit details &amp; photos
                  </button>
                )}
                {onDeleteListing && (
                  <button
                    type="button"
                    onClick={() => onDeleteListing(listing.id)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#7F1D1D]/35 px-3.5 text-sm font-semibold text-[#FCA5A5] transition-colors hover:bg-[#7F1D1D]/55"
                  >
                    <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Delete listing
                  </button>
                )}
              </div>
            )}

            {/* Expandable Add Photo panel */}
            {photoPanelOpen && (
              <div className="mt-3 rounded-2xl border border-white/8 bg-[#1E2532] p-4">
                <p className="text-sm font-semibold text-[#F4F6FA]">
                  Add your own {isRoom ? 'room' : 'mess'} photo
                </p>
                <p className="mt-0.5 text-xs text-[#9BA6B6]">
                  Stored in memory for this session only (max 5 MB). No upload to any server.
                </p>

                {/* Upload from device */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                    aria-label="Upload photo from device"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#F5A623] px-4 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638] whitespace-nowrap"
                  >
                    <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Choose from device
                  </button>

                  {hasCustomImage && (
                    <button
                      type="button"
                      onClick={handleResetPhoto}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#7F1D1D]/35 px-3.5 text-sm font-semibold text-[#FCA5A5] transition-colors hover:bg-[#7F1D1D]/55 whitespace-nowrap"
                    >
                      <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Reset
                    </button>
                  )}
                </div>

                {/* Or paste image URL */}
                <form onSubmit={handleUrlSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <label className="relative flex-1 min-w-0">
                    <span className="sr-only">Paste image URL</span>
                    <Link2
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BA6B6]"
                      aria-hidden="true"
                    />
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="Or paste https:// image link"
                      className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#141922] pl-9 pr-3 text-sm text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
                    />
                  </label>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#232A38] px-4 text-sm font-semibold text-[#F4F6FA] transition-colors hover:bg-white/12 whitespace-nowrap"
                  >
                    Use link
                  </button>
                </form>

                {photoError && (
                  <p className="mt-2 text-xs font-medium text-[#FCA5A5]" role="alert">
                    {photoError}
                  </p>
                )}
                {photoSuccess && (
                  <p className="mt-2 text-xs font-medium text-[#F5A623]" role="status">
                    {photoSuccess}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Key figures strip */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/8 bg-[#1E2532] p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-[#9BA6B6]">Monthly price</p>
              <p className="mt-0.5 text-lg font-bold text-[#F5A623] tabular-nums">
                {formatRupees(listing.price)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#9BA6B6]">Rating</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-lg font-bold text-[#F4F6FA] tabular-nums">
                <Star className="h-4 w-4 fill-[#F5A623] text-[#F5A623]" aria-hidden="true" />
                {effectiveRating.toFixed(1)}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs font-medium text-[#9BA6B6]">Suitable for</p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-base font-semibold text-[#F4F6FA]">
                <Users className="h-4 w-4 text-[#F5A623]" aria-hidden="true" />
                {listing.who}
              </p>
            </div>
          </div>

          {/* Complete address */}
          <div className="mt-4 rounded-2xl border border-white/8 bg-[#1E2532] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A623]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#9BA6B6]">
                    Complete address {listing.isOwnerListing ? '' : '(sample)'}
                  </p>
                  <p className="mt-0.5 text-sm font-medium leading-relaxed text-[#F4F6FA] break-words">
                    {listing.address}
                  </p>
                  {distanceKm !== null && (
                    <p className="mt-1 text-xs font-semibold text-[#F5A623] tabular-nums">
                      {formatDistanceKm(distanceKm)}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(listing.address).then(
                      () => {
                        setCopiedAddress(true);
                        window.setTimeout(() => setCopiedAddress(false), 2000);
                      },
                      () => setCopiedAddress(false)
                    );
                  }
                }}
                aria-label="Copy complete address"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#141922] px-3 text-xs font-semibold text-[#F4F6FA] transition-colors hover:bg-white/10 whitespace-nowrap"
              >
                {copiedAddress ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-[#F5A623]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0 text-[#9BA6B6]" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Owner contact (reference style footer card with amber CTA) */}
          <div className="mt-4 rounded-2xl border border-[#F5A623]/25 bg-[#232A38] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#9BA6B6]">
                  Posted by {listing.isOwnerListing ? '(owner)' : '(sample)'}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#F4F6FA]">{listing.ownerName}</p>
                <p className="text-base font-bold text-[#F5A623] tabular-nums">{listing.contact}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={getPhoneHref(listing.contact)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#F5A623] px-3.5 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638] whitespace-nowrap"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Call
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setUpiOpenTrigger((prev) => prev + 1);
                    requestAnimationFrame(() => {
                      paymentSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    });
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#F5A623]/40 bg-[#F5A623]/12 px-3.5 text-sm font-semibold text-[#F5A623] transition-colors hover:bg-[#F5A623]/20 whitespace-nowrap"
                >
                  <IndianRupee className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Pay UPI
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard?.writeText) {
                      navigator.clipboard.writeText(listing.contact).then(
                        () => {
                          setCopiedPhone(true);
                          window.setTimeout(() => setCopiedPhone(false), 2000);
                        },
                        () => setCopiedPhone(false)
                      );
                    }
                  }}
                  aria-label={`Copy phone number ${listing.contact}`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#141922] px-3.5 text-sm font-semibold text-[#F4F6FA] transition-colors hover:bg-white/10 whitespace-nowrap"
                >
                  {copiedPhone ? (
                    <>
                      <Check className="h-4 w-4 shrink-0 text-[#F5A623]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0 text-[#9BA6B6]" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Direct UPI Payment (any UPI app) */}
          <div ref={paymentSectionRef}>
            <UpiPaymentSection
              listing={listing}
              defaultExpanded={focusSection === 'payment'}
              openTrigger={upiOpenTrigger}
            />
          </div>

          {/* Description */}
          <div className="mt-4">
            <h3 className="text-sm font-semibold text-[#F4F6FA]">About this {listing.type}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">{listing.info}</p>
            <p className="mt-2 text-xs text-[#9BA6B6]">
              {listing.isOwnerListing
                ? 'Added in this session. Confirm availability, rules, and charges directly before visiting.'
                : 'Sample listing data for demonstration. Please verify availability, rules, and current monthly charges directly before visiting.'}
            </p>
          </div>

          {/* Ratings & Feedback */}
          <div ref={feedbackSectionRef}>
            <FeedbackSection
              listingId={listing.id}
              listingName={listing.name}
              listingType={listing.type}
              effectiveRating={effectiveRating}
              feedbackItems={feedbackItems}
              onAddFeedback={onAddFeedback}
              onDeleteFeedback={onDeleteFeedback}
            />
          </div>

          {/* Embedded Google Map (keyless) */}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#F4F6FA]">Location map</h3>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#F5A623] hover:underline"
              >
                Open full map
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#11151C]">
              <iframe
                title={`Map location of ${listing.name}`}
                src={embedUrl}
                className="h-56 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <p className="mt-2 text-xs text-[#9BA6B6] tabular-nums">
              Coordinates: {listing.lat.toFixed(4)}, {listing.lng.toFixed(4)}
            </p>
          </div>
        </div>

        {/* Fixed Bottom Actions (reference style: full amber CTA + crisp outlined button) */}
        <div className="pb-safe border-t border-white/10 bg-[#171C26] px-5 py-3.5">
          <div className="grid grid-cols-2 gap-3 pb-1">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#F5A623] px-4 py-3 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] whitespace-nowrap"
            >
              <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
              Directions
            </a>

            <button
              type="button"
              onClick={() => onToggleSave(listing.id)}
              aria-pressed={isSaved}
              className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] whitespace-nowrap ${
                isSaved
                  ? 'bg-[#F5A623]/20 text-[#F5A623] border border-[#F5A623]/50 hover:bg-[#F5A623]/30'
                  : 'border border-white/18 bg-transparent text-[#F4F6FA] hover:bg-white/8'
              }`}
            >
              <Bookmark className={`h-4 w-4 shrink-0 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
