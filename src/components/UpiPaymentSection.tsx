import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  IndianRupee,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  buildUpiPaymentUrl,
  formatRupees,
  isValidUpiId,
  type Listing,
  type UpiAppScheme,
} from '../data';

interface UpiPaymentSectionProps {
  listing: Listing;
  defaultExpanded?: boolean;
  openTrigger?: number;
}

type AmountMode = 'full' | 'half' | 'custom';

const UPI_QUICK_APPS: { id: UpiAppScheme; label: string }[] = [
  { id: 'tez', label: 'Google Pay' },
  { id: 'phonepe', label: 'PhonePe' },
  { id: 'paytmmp', label: 'Paytm' },
  { id: 'upi', label: 'BHIM / Other' },
];

export function UpiPaymentSection({
  listing,
  defaultExpanded = false,
  openTrigger = 0,
}: UpiPaymentSectionProps) {
  const halfAmount = Math.max(1, Math.round(listing.price / 2));
  const hasOwnerUpi = Boolean(listing.upiId && isValidUpiId(listing.upiId));

  const [expanded, setExpanded] = useState(defaultExpanded || hasOwnerUpi);
  const [upiId, setUpiId] = useState(listing.upiId ?? '');
  const [editingUpi, setEditingUpi] = useState(!hasOwnerUpi);
  const [amountMode, setAmountMode] = useState<AmountMode>('full');
  const [customAmount, setCustomAmount] = useState(String(listing.price));
  const [note, setNote] = useState(`StayMess ${listing.type} payment`);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    const ownerHasValidUpi = Boolean(listing.upiId && isValidUpiId(listing.upiId));
    setUpiId(listing.upiId ?? '');
    setEditingUpi(!ownerHasValidUpi);
    setExpanded(defaultExpanded || ownerHasValidUpi);
    setAmountMode('full');
    setCustomAmount(String(listing.price));
    setNote(`StayMess ${listing.type} payment`);
    setCopiedId(false);
    setCopiedLink(false);
    setCopyError(null);
  }, [listing.id, listing.upiId, listing.price, listing.type, defaultExpanded]);

  useEffect(() => {
    if (openTrigger > 0) {
      setExpanded(true);
    }
  }, [openTrigger]);

  const trimmedUpi = upiId.trim();
  const upiValid = isValidUpiId(trimmedUpi);
  const showUpiError = trimmedUpi.length > 0 && !upiValid;

  const selectedAmount =
    amountMode === 'full'
      ? listing.price
      : amountMode === 'half'
        ? halfAmount
        : Number(customAmount);

  const amountValid = Number.isFinite(selectedAmount) && selectedAmount >= 1 && selectedAmount <= 100000;
  const showAmountError = amountMode === 'custom' && customAmount.trim() !== '' && !amountValid;

  const universalUpiUrl = buildUpiPaymentUrl({
    upiId: trimmedUpi,
    payeeName: listing.ownerName,
    amount: selectedAmount,
    note,
    scheme: 'upi',
  });

  const canPay = Boolean(universalUpiUrl);

  const copyText = (text: string, onSuccess: () => void) => {
    if (!navigator.clipboard?.writeText) {
      setCopyError('Clipboard access is unavailable in this browser.');
      return;
    }
    navigator.clipboard.writeText(text).then(
      () => {
        setCopyError(null);
        onSuccess();
      },
      () => {
        setCopyError('Could not copy automatically. Please copy manually.');
      }
    );
  };

  return (
    <section
      aria-labelledby="upi-payment-heading"
      className="mt-4 rounded-2xl border border-[#F5A623]/25 bg-[#1E2532] p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F5A623]/15 text-[#F5A623]">
              <IndianRupee className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 id="upi-payment-heading" className="text-sm font-semibold text-[#F4F6FA]">
              Pay via any UPI app
            </h3>
          </div>
          <p className="mt-1 text-xs text-[#9BA6B6]">
            GPay, PhonePe, Paytm, BHIM, or any installed UPI app.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#141922] px-3 text-xs font-semibold text-[#F5A623] transition-colors hover:bg-white/10 whitespace-nowrap"
        >
          {expanded ? 'Hide' : 'Open UPI'}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4">
          {/* UPI ID Input or verified-owner summary */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="upi-id-input" className="text-xs font-semibold text-[#9BA6B6]">
                Owner UPI ID *
              </label>
              {hasOwnerUpi && !editingUpi && (
                <button
                  type="button"
                  onClick={() => setEditingUpi(true)}
                  className="min-h-[36px] text-xs font-semibold text-[#F5A623] hover:underline"
                >
                  Change
                </button>
              )}
            </div>

            {!editingUpi && hasOwnerUpi ? (
              <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#141922] px-3 py-2.5">
                <span className="min-w-0 truncate text-sm font-semibold text-[#F4F6FA]">
                  {trimmedUpi}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(trimmedUpi, () => {
                      setCopiedId(true);
                      window.setTimeout(() => setCopiedId(false), 2000);
                    })
                  }
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-white/12 bg-[#232A38] px-3 text-xs font-semibold text-[#F4F6FA] hover:bg-white/12 whitespace-nowrap"
                >
                  {copiedId ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#F5A623]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#9BA6B6]" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            ) : (
              <>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="upi-id-input"
                    type="text"
                    inputMode="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. name@okaxis or 98XXXXXXXX@ybl"
                    className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-white/12 bg-[#141922] px-3 text-sm font-medium text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
                  />
                  {upiValid && (
                    <button
                      type="button"
                      onClick={() =>
                        copyText(trimmedUpi, () => {
                          setCopiedId(true);
                          window.setTimeout(() => setCopiedId(false), 2000);
                        })
                      }
                      aria-label="Copy UPI ID"
                      className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#141922] px-3 text-xs font-semibold text-[#F4F6FA] hover:bg-white/10"
                    >
                      {copiedId ? (
                        <Check className="h-4 w-4 text-[#F5A623]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4 text-[#9BA6B6]" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>

                {!listing.isOwnerListing && !trimmedUpi && (
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#CBD5E1]">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5A623]" aria-hidden="true" />
                    <span>
                      Sample listing: confirm and enter the real owner&apos;s UPI ID before paying.
                    </span>
                  </p>
                )}

                {showUpiError && (
                  <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]" role="alert">
                    Enter a valid UPI ID in the format name@bank (no spaces).
                  </p>
                )}
              </>
            )}
          </div>

          {/* Amount selector */}
          <div>
            <span className="block text-xs font-semibold text-[#9BA6B6]">Amount to pay</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setAmountMode('full')}
                aria-pressed={amountMode === 'full'}
                className={`min-h-[44px] flex-1 min-w-[92px] rounded-xl px-2.5 text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
                  amountMode === 'full'
                    ? 'bg-[#F5A623] text-[#11151C]'
                    : 'border border-white/12 bg-[#141922] text-[#F4F6FA] hover:bg-[#232A38]'
                }`}
              >
                Full {formatRupees(listing.price)}
              </button>
              <button
                type="button"
                onClick={() => setAmountMode('half')}
                aria-pressed={amountMode === 'half'}
                className={`min-h-[44px] flex-1 min-w-[92px] rounded-xl px-2.5 text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
                  amountMode === 'half'
                    ? 'bg-[#F5A623] text-[#11151C]'
                    : 'border border-white/12 bg-[#141922] text-[#F4F6FA] hover:bg-[#232A38]'
                }`}
              >
                Half {formatRupees(halfAmount)}
              </button>
              <button
                type="button"
                onClick={() => setAmountMode('custom')}
                aria-pressed={amountMode === 'custom'}
                className={`min-h-[44px] flex-1 min-w-[76px] rounded-xl px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  amountMode === 'custom'
                    ? 'bg-[#F5A623] text-[#11151C]'
                    : 'border border-white/12 bg-[#141922] text-[#F4F6FA] hover:bg-[#232A38]'
                }`}
              >
                Custom
              </button>
            </div>

            {amountMode === 'custom' && (
              <div className="mt-2">
                <label htmlFor="upi-custom-amount" className="sr-only">
                  Custom amount in rupees
                </label>
                <div className="relative">
                  <IndianRupee
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BA6B6]"
                    aria-hidden="true"
                  />
                  <input
                    id="upi-custom-amount"
                    type="number"
                    inputMode="decimal"
                    min={1}
                    max={100000}
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="Enter amount (₹1 – ₹1,00,000)"
                    className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#141922] pl-9 pr-3 text-sm font-medium text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25 tabular-nums"
                  />
                </div>
                {showAmountError && (
                  <p className="mt-1 text-xs font-medium text-[#FCA5A5]" role="alert">
                    Enter an amount between ₹1 and ₹1,00,000.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Optional note */}
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#9BA6B6]">Payment note (optional)</span>
            <input
              type="text"
              maxLength={60}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Month rent or mess fee"
              className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#141922] px-3 text-sm text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
            />
          </label>

          {/* Primary universal UPI button */}
          {canPay && universalUpiUrl ? (
            <div className="space-y-2.5">
              <a
                href={universalUpiUrl}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5A623] px-4 py-3 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] tabular-nums"
              >
                <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                Pay {formatRupees(Math.round(selectedAmount * 100) / 100)} with any UPI app
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>

              {/* Specific UPI app shortcuts */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {UPI_QUICK_APPS.map((app) => {
                  const href = buildUpiPaymentUrl({
                    upiId: trimmedUpi,
                    payeeName: listing.ownerName,
                    amount: selectedAmount,
                    note,
                    scheme: app.id,
                  });
                  if (!href) return null;
                  return (
                    <a
                      key={app.id}
                      href={href}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 bg-[#141922] px-2.5 text-center text-xs font-semibold text-[#F4F6FA] transition-colors hover:border-[#F5A623]/50 hover:bg-[#232A38] whitespace-nowrap"
                    >
                      {app.label}
                    </a>
                  );
                })}
              </div>

              {/* Desktop-friendly copy payment link */}
              <button
                type="button"
                onClick={() =>
                  copyText(universalUpiUrl, () => {
                    setCopiedLink(true);
                    window.setTimeout(() => setCopiedLink(false), 2000);
                  })
                }
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-transparent px-3 text-xs font-semibold text-[#CBD5E1] transition-colors hover:bg-white/8"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-[#F5A623]" aria-hidden="true" />
                    UPI payment link copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0 text-[#9BA6B6]" aria-hidden="true" />
                    Copy UPI payment link
                  </>
                )}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex min-h-[48px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-[#9BA6B6]"
            >
              <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
              Enter a valid UPI ID &amp; amount to pay
            </button>
          )}

          {copyError && (
            <p className="text-xs font-medium text-[#FCA5A5]" role="alert">
              {copyError}
            </p>
          )}

          <p className="flex items-start gap-2 rounded-xl bg-[#141922] px-3 py-2.5 text-[11px] leading-relaxed text-[#9BA6B6]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A623]" aria-hidden="true" />
            <span>
              StayMess never collects or stores payment details. Your chosen UPI app handles the
              transfer directly—verify the receiver&apos;s name before entering your UPI PIN. On
              desktop, copy the UPI ID to pay from your phone.
            </span>
          </p>
        </div>
      )}
    </section>
  );
}
