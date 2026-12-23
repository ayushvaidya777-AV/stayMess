import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Crosshair, Link2, Star, Trash2, Upload, X } from 'lucide-react';
import {
  AMRAVATI_AREAS,
  getPriceCategory,
  isValidUpiId,
  type AreaName,
  type Listing,
  type ListingType,
  type ListingWho,
  type MessWho,
  type RoomWho,
} from '../data';
import { ListingImage } from './ListingImage';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB per image
const MAX_PHOTOS = 6;

const ROOM_WHO_OPTIONS: RoomWho[] = ['Boys', 'Girls', 'Co-living'];
const MESS_WHO_OPTIONS: MessWho[] = ['Veg', 'Veg and non-veg'];

interface AddListingSheetProps {
  isOpen: boolean;
  editingListing: Listing | null;
  onClose: () => void;
  onSave: (listing: Listing) => void;
}

export function AddListingSheet({
  isOpen,
  editingListing,
  onClose,
  onSave,
}: AddListingSheetProps) {
  const [type, setType] = useState<ListingType>('room');
  const [name, setName] = useState('');
  const [area, setArea] = useState<AreaName>('Rajapeth');
  const [price, setPrice] = useState('');
  const [who, setWho] = useState<ListingWho>('Boys');
  const [ownerName, setOwnerName] = useState('');
  const [contact, setContact] = useState('');
  const [upiId, setUpiId] = useState('');
  const [address, setAddress] = useState('');
  const [info, setInfo] = useState('');
  const [lat, setLat] = useState<string>('');
  const [lng, setLng] = useState<string>('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingListing) {
      setType(editingListing.type);
      setName(editingListing.name);
      setArea(editingListing.area);
      setPrice(String(editingListing.price));
      setWho(editingListing.who);
      setOwnerName(editingListing.ownerName);
      setContact(editingListing.contact);
      setUpiId(editingListing.upiId ?? '');
      setAddress(editingListing.address);
      setInfo(editingListing.info);
      setLat(String(editingListing.lat));
      setLng(String(editingListing.lng));
      const initialPhotos =
        editingListing.gallery && editingListing.gallery.length > 0
          ? editingListing.gallery
          : editingListing.image
            ? [editingListing.image]
            : [];
      setPhotos(initialPhotos);
    } else {
      setType('room');
      setName('');
      setArea('Rajapeth');
      setPrice('');
      setWho('Boys');
      setOwnerName('');
      setContact('');
      setUpiId('');
      setAddress('');
      setInfo('');
      setLat('');
      setLng('');
      setPhotos([]);
    }

    setPhotoUrlInput('');
    setPhotoError(null);
    setGpsStatus(null);
    setGpsBusy(false);
    setFormError(null);
  }, [isOpen, editingListing]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const whoOptions: ListingWho[] = type === 'room' ? ROOM_WHO_OPTIONS : MESS_WHO_OPTIONS;
  const parsedPrice = Number(price);
  const priceCategory =
    price.trim() !== '' && Number.isFinite(parsedPrice) && parsedPrice > 0
      ? getPriceCategory(type, parsedPrice)
      : null;

  const handleTypeChange = (nextType: ListingType) => {
    setType(nextType);
    if (nextType === 'room' && !ROOM_WHO_OPTIONS.includes(who as RoomWho)) {
      setWho('Boys');
    } else if (nextType === 'mess' && !MESS_WHO_OPTIONS.includes(who as MessWho)) {
      setWho('Veg');
    }
  };

  const handleFilesSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    event.target.value = '';
    if (!fileList || fileList.length === 0) return;

    const remainingSlots = MAX_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setPhotoError(`You can add up to ${MAX_PHOTOS} photos per listing.`);
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    setPhotoError(null);

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) {
        setPhotoError('Only image files (JPG, PNG, WebP) are supported.');
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setPhotoError('Each image must be 5 MB or smaller.');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const result = reader.result;
          setPhotos((prev) => (prev.length < MAX_PHOTOS ? [...prev, result] : prev));
        }
      };
      reader.onerror = () => {
        setPhotoError('Could not read one of the selected images.');
      };
      reader.readAsDataURL(file);
    });

    if (fileList.length > remainingSlots) {
      setPhotoError(`Added first ${remainingSlots} photo(s). Maximum is ${MAX_PHOTOS}.`);
    }
  };

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed) {
      setPhotoError('Paste an image URL starting with https:// or http://.');
      return;
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      setPhotoError('Image URL must start with https:// or http://.');
      return;
    }
    if (photos.length >= MAX_PHOTOS) {
      setPhotoError(`You can add up to ${MAX_PHOTOS} photos per listing.`);
      return;
    }
    setPhotos((prev) => [...prev, trimmed]);
    setPhotoUrlInput('');
    setPhotoError(null);
  };

  const handleSetCover = (index: number) => {
    setPhotos((prev) => {
      if (index <= 0 || index >= prev.length) return prev;
      const chosen = prev[index];
      const rest = prev.filter((_, i) => i !== index);
      return [chosen, ...rest];
    });
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPhotoError(null);
  };

  const handleUseCurrentGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('GPS is not supported by this browser.');
      return;
    }

    setGpsBusy(true);
    setGpsStatus(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(5));
        setLng(pos.coords.longitude.toFixed(5));
        setGpsBusy(false);
        setGpsStatus('Pin set to your current location.');
      },
      () => {
        setGpsBusy(false);
        setGpsStatus('Could not get GPS pin. Selected area center will be used instead.');
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedOwner = ownerName.trim();
    const trimmedContact = contact.trim();
    const trimmedUpiId = upiId.trim();
    const trimmedAddress = address.trim();
    const trimmedInfo = info.trim();
    const digitsOnly = trimmedContact.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setFormError('Please enter your room or mess name.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Please enter a valid monthly price in rupees.');
      return;
    }
    if (trimmedOwner.length < 2) {
      setFormError('Please enter the owner name.');
      return;
    }
    if (digitsOnly.length < 10) {
      setFormError('Please enter a valid contact number (at least 10 digits).');
      return;
    }
    if (trimmedUpiId && !isValidUpiId(trimmedUpiId)) {
      setFormError('Please enter a valid UPI ID (e.g. name@okaxis) or leave it blank.');
      return;
    }
    if (trimmedAddress.length < 6) {
      setFormError('Please enter the complete address.');
      return;
    }
    if (trimmedInfo.length < 8) {
      setFormError('Please add a short description (facilities, rules, or meal timings).');
      return;
    }

    const areaFallback = AMRAVATI_AREAS.find((a) => a.name === area) ?? AMRAVATI_AREAS[0];
    const parsedLat = lat.trim() !== '' ? Number(lat) : NaN;
    const parsedLng = lng.trim() !== '' ? Number(lng) : NaN;
    const finalLat =
      Number.isFinite(parsedLat) && parsedLat >= -90 && parsedLat <= 90
        ? parsedLat
        : areaFallback.lat;
    const finalLng =
      Number.isFinite(parsedLng) && parsedLng >= -180 && parsedLng <= 180
        ? parsedLng
        : areaFallback.lng;

    const listing: Listing = {
      id: editingListing ? editingListing.id : `owner-${Date.now()}`,
      type,
      name: trimmedName,
      area,
      price: Math.round(parsedPrice),
      rating: editingListing ? editingListing.rating : 5.0,
      who,
      ownerName: trimmedOwner,
      contact: trimmedContact,
      upiId: trimmedUpiId || undefined,
      address: trimmedAddress,
      info: trimmedInfo,
      lat: finalLat,
      lng: finalLng,
      image: photos[0],
      gallery: photos.length > 0 ? photos : undefined,
      isOwnerListing: true,
    };

    onSave(listing);
    onClose();
  };

  const inputClass =
    'min-h-[44px] w-full rounded-xl border border-white/12 bg-[#141922] px-3 text-sm font-medium text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-listing-sheet-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close add listing form"
        onClick={onClose}
        className="animate-backdrop-fade fixed inset-0 bg-black/70 backdrop-blur-[3px]"
      />

      {/* Sheet */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="animate-sheet-up relative z-10 flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-white/10 bg-[#171C26] shadow-[0_-10px_44px_rgba(0,0,0,0.6)] md:max-h-[90dvh] md:max-w-xl md:rounded-[28px]"
      >
        {/* Grab handle (mobile) */}
        <div className="flex justify-center pt-3 md:hidden" aria-hidden="true">
          <div className="h-1.5 w-11 rounded-full bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-3 md:pt-5">
          <div className="min-w-0">
            <h2
              id="add-listing-sheet-title"
              className="text-xl font-bold leading-snug text-[#F4F6FA] sm:text-2xl"
            >
              {editingListing ? 'Edit your listing' : 'Add your room or mess'}
            </h2>
            <p className="mt-0.5 text-xs text-[#9BA6B6]">
              Visible immediately across StayMess for this session (no account or server).
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-white/12 bg-[#232A38] text-[#F4F6FA] transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 pb-5">
          {/* Type segmented toggle */}
          <div>
            <span className="block text-xs font-semibold text-[#9BA6B6]">Listing type</span>
            <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-white/8 bg-[#11151C] p-1">
              {(['room', 'mess'] as ListingType[]).map((item) => {
                const active = type === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleTypeChange(item)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[#F5A623] text-[#11151C] shadow-sm'
                        : 'text-[#9BA6B6] hover:text-[#F4F6FA]'
                    }`}
                  >
                    {item === 'room' ? 'Room / Hostel' : 'Mess / Tiffin'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name */}
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#9BA6B6]">
              {type === 'room' ? 'Room / Hostel name *' : 'Mess / Tiffin name *'}
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={type === 'room' ? 'e.g. Sai Krupa Boys Hostel' : 'e.g. Laxmi Veg Mess'}
              className={inputClass}
            />
          </label>

          {/* Price & Category preview + Area */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[#9BA6B6]">
                <span>Monthly price (₹) *</span>
                {priceCategory && (
                  <span className="font-semibold text-[#F5A623]">{priceCategory}</span>
                )}
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={type === 'room' ? 'e.g. 3500' : 'e.g. 2400'}
                className={`${inputClass} tabular-nums`}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#9BA6B6]">Area in Amravati *</span>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value as AreaName)}
                className={inputClass}
              >
                {AMRAVATI_AREAS.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Suitable for */}
          <div>
            <span className="block text-xs font-semibold text-[#9BA6B6]">Suitable for *</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {whoOptions.map((option) => {
                const active = who === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setWho(option)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-xl px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#F5A623] text-[#11151C]'
                        : 'border border-white/12 bg-[#141922] text-[#F4F6FA] hover:bg-[#232A38]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Owner Name & Contact */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#9BA6B6]">Owner name *</span>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Sanjay Deshmukh"
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#9BA6B6]">Contact number *</span>
              <input
                type="tel"
                inputMode="tel"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className={`${inputClass} tabular-nums`}
              />
            </label>
          </div>

          {/* Optional UPI ID for direct payments */}
          <label className="flex flex-col gap-1">
            <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[#9BA6B6]">
              <span>UPI ID (optional)</span>
              <span className="font-normal text-[#78859A]">GPay, PhonePe, Paytm, BHIM</span>
            </span>
            <input
              type="text"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g. name@okaxis or 98XXXXXXXX@ybl"
              className={inputClass}
            />
          </label>

          {/* Complete address */}
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#9BA6B6]">Complete address *</span>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Plot / lane, landmark, area, Amravati, Maharashtra, pincode"
              className="w-full rounded-xl border border-white/12 bg-[#141922] px-3 py-2.5 text-sm font-medium text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
            />
          </label>

          {/* Optional exact map pin */}
          <div className="rounded-2xl border border-white/8 bg-[#1E2532] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#F4F6FA]">Map pin (optional)</p>
                <p className="text-xs text-[#9BA6B6]">
                  Leave blank to use {area} center automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={handleUseCurrentGps}
                disabled={gpsBusy}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-[#141922] px-3 text-xs font-semibold text-[#F5A623] transition-colors hover:bg-white/10 disabled:opacity-60 whitespace-nowrap"
              >
                <Crosshair className="h-4 w-4 shrink-0" aria-hidden="true" />
                {gpsBusy ? 'Locating…' : 'Use GPS'}
              </button>
            </div>
            {(lat || lng) && (
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  aria-label="Latitude"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  placeholder="Latitude"
                  className={`${inputClass} text-xs tabular-nums`}
                />
                <input
                  type="text"
                  inputMode="decimal"
                  aria-label="Longitude"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  placeholder="Longitude"
                  className={`${inputClass} text-xs tabular-nums`}
                />
              </div>
            )}
            {gpsStatus && <p className="mt-2 text-xs font-medium text-[#F5A623]">{gpsStatus}</p>}
          </div>

          {/* Description / Details */}
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#9BA6B6]">
              Details (facilities, rules, timings) *
            </span>
            <textarea
              rows={3}
              required
              value={info}
              onChange={(e) => setInfo(e.target.value)}
              placeholder={
                type === 'room'
                  ? 'e.g. Wi-Fi, RO water, study table, parking, gate timing, deposit…'
                  : 'e.g. Morning & evening timings, tiffin delivery, menu highlights…'
              }
              className="w-full rounded-xl border border-white/12 bg-[#141922] px-3 py-2.5 text-sm font-medium text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
            />
          </label>

          {/* Photos (multiple upload + URL) */}
          <div className="rounded-2xl border border-white/8 bg-[#1E2532] p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#F4F6FA]">
                Photos ({photos.length}/{MAX_PHOTOS})
              </p>
              <span className="text-xs text-[#9BA6B6]">Optional · max 5 MB each</span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesSelected}
                className="sr-only"
                aria-label="Upload room or mess photos"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={photos.length >= MAX_PHOTOS}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#F5A623] px-4 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638] disabled:opacity-50 whitespace-nowrap"
              >
                <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                Upload photos
              </button>
            </div>

            {/* Or paste image URL */}
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <label className="relative flex-1 min-w-0">
                <span className="sr-only">Paste image link</span>
                <Link2
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BA6B6]"
                  aria-hidden="true"
                />
                <input
                  type="url"
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  placeholder="Or paste https:// image link"
                  className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#141922] pl-9 pr-3 text-sm text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
                />
              </label>
              <button
                type="button"
                onClick={handleAddPhotoUrl}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#141922] px-4 text-sm font-semibold text-[#F4F6FA] transition-colors hover:bg-white/10 whitespace-nowrap"
              >
                Add link
              </button>
            </div>

            {photoError && (
              <p className="mt-2 text-xs font-medium text-[#FCA5A5]" role="alert">
                {photoError}
              </p>
            )}

            {/* Thumbnail previews */}
            {photos.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {photos.map((src, idx) => (
                  <div
                    key={`${idx}-${src.slice(0, 24)}`}
                    className="relative overflow-hidden rounded-xl border border-white/10 bg-[#141922]"
                  >
                    <ListingImage
                      src={src}
                      alt={`Uploaded ${type} photo ${idx + 1}`}
                      type={type}
                      className="aspect-[4/3] w-full"
                    />
                    <div className="flex items-center justify-between gap-1 p-1.5">
                      {idx === 0 ? (
                        <span className="inline-flex items-center gap-1 px-1.5 text-[11px] font-semibold text-[#F5A623]">
                          <Star className="h-3.5 w-3.5 fill-[#F5A623] text-[#F5A623]" aria-hidden="true" />
                          Cover
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetCover(idx)}
                          className="min-h-[44px] rounded-lg px-2 text-[11px] font-semibold text-[#F5A623] hover:bg-white/10"
                        >
                          Make cover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        aria-label={`Remove photo ${idx + 1}`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#FCA5A5] hover:bg-[#7F1D1D]/35"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-xl bg-[#7F1D1D]/40 px-3.5 py-2.5 text-sm font-medium text-[#FCA5A5]"
            >
              {formError}
            </p>
          )}
        </div>

        {/* Sticky submit footer */}
        <div className="pb-safe border-t border-white/10 bg-[#171C26] px-5 py-3.5">
          <div className="grid grid-cols-2 gap-3 pb-1">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/18 bg-transparent px-4 text-sm font-semibold text-[#F4F6FA] transition-colors hover:bg-white/8"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#F5A623] px-4 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638] active:scale-[0.98]"
            >
              {editingListing ? 'Save changes' : 'Publish listing'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
