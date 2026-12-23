import { useState, type FormEvent } from 'react';
import { MessageSquare, Star, Trash2 } from 'lucide-react';
import type { FeedbackItem } from '../data';

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very good',
  5: 'Excellent',
};

interface FeedbackSectionProps {
  listingId: string;
  listingName: string;
  listingType: 'room' | 'mess';
  effectiveRating: number;
  feedbackItems: FeedbackItem[];
  onAddFeedback: (entry: Omit<FeedbackItem, 'id' | 'createdAt'>) => void;
  onDeleteFeedback: (id: string) => void;
}

export function FeedbackSection({
  listingId,
  listingName,
  listingType,
  effectiveRating,
  feedbackItems,
  onAddFeedback,
  onDeleteFeedback,
}: FeedbackSectionProps) {
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [author, setAuthor] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const displayedStar = hoveredRating || selectedRating;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmittedNotice(false);

    if (selectedRating < 1 || selectedRating > 5) {
      setError('Please pick a star rating from 1 to 5.');
      return;
    }

    const trimmedComment = comment.trim();
    if (trimmedComment.length < 4) {
      setError('Please write a short feedback note (at least 4 characters).');
      return;
    }

    onAddFeedback({
      listingId,
      author: author.trim() || 'Student',
      rating: selectedRating,
      comment: trimmedComment,
    });

    setSelectedRating(0);
    setHoveredRating(0);
    setAuthor('');
    setComment('');
    setError(null);
    setSubmittedNotice(true);
  };

  return (
    <div className="mt-5 border-t border-white/10 pt-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[#F5A623]" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[#F4F6FA]">Ratings &amp; feedback</h3>
        </div>
        <div className="inline-flex items-center gap-1 text-sm font-semibold text-[#F4F6FA] tabular-nums">
          <Star className="h-4 w-4 fill-[#F5A623] text-[#F5A623]" aria-hidden="true" />
          <span>{effectiveRating.toFixed(1)}</span>
          {feedbackItems.length > 0 && (
            <span className="text-xs font-medium text-[#9BA6B6]">
              ({feedbackItems.length} {feedbackItems.length === 1 ? 'review' : 'reviews'})
            </span>
          )}
        </div>
      </div>

      {/* Add rating & feedback form */}
      <form
        onSubmit={handleSubmit}
        className="mt-3 rounded-2xl border border-white/8 bg-[#1E2532] p-4"
        noValidate
      >
        <p className="text-sm font-semibold text-[#F4F6FA]">Rate {listingName}</p>
        <p className="mt-0.5 text-xs text-[#9BA6B6]">
          Saved for this session only (no account or database).
        </p>

        {/* Star selector */}
        <div className="mt-3">
          <span className="block text-xs font-medium text-[#9BA6B6]">Your rating</span>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <div
              role="radiogroup"
              aria-label={`Rate this ${listingType} from 1 to 5 stars`}
              className="inline-flex items-center"
              onMouseLeave={() => setHoveredRating(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = star <= displayedStar;
                const isChecked = star === selectedRating;
                return (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={isChecked}
                    aria-label={`${star} ${star === 1 ? 'star' : 'stars'} — ${RATING_LABELS[star]}`}
                    onMouseEnter={() => setHoveredRating(star)}
                    onClick={() => {
                      setSelectedRating(star);
                      setError(null);
                      setSubmittedNotice(false);
                    }}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-transform duration-100 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F5A623]"
                  >
                    <Star
                      className={`h-6 w-6 transition-colors ${
                        isFilled
                          ? 'fill-[#F5A623] text-[#F5A623]'
                          : 'fill-transparent text-[#64748B]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            {displayedStar > 0 && (
              <span className="ml-1 text-xs font-semibold text-[#F5A623] tabular-nums">
                {displayedStar}/5 · {RATING_LABELS[displayedStar]}
              </span>
            )}
          </div>
        </div>

        {/* Name (optional) */}
        <label className="mt-3 flex flex-col gap-1">
          <span className="text-xs font-medium text-[#9BA6B6]">Your name (optional)</span>
          <input
            type="text"
            maxLength={40}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="e.g. Rohan"
            className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#141922] px-3 text-sm text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
          />
        </label>

        {/* Feedback text */}
        <label className="mt-3 flex flex-col gap-1">
          <span className="text-xs font-medium text-[#9BA6B6]">Your feedback</span>
          <textarea
            rows={2}
            maxLength={300}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (error) setError(null);
            }}
            placeholder={
              listingType === 'room'
                ? 'Share notes on cleanliness, safety, study space, or water…'
                : 'Share notes on food quality, hygiene, timings, or quantity…'
            }
            className="w-full rounded-xl border border-white/12 bg-[#141922] px-3 py-2.5 text-sm text-[#F4F6FA] placeholder:text-[#78859A] focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/25"
          />
        </label>

        {error && (
          <p className="mt-2 text-xs font-medium text-[#FCA5A5]" role="alert">
            {error}
          </p>
        )}
        {submittedNotice && (
          <p className="mt-2 text-xs font-medium text-[#F5A623]" role="status">
            Thanks! Your rating and feedback have been added.
          </p>
        )}

        <button
          type="submit"
          className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#F5A623] px-4 py-2.5 text-sm font-semibold text-[#11151C] transition-colors hover:bg-[#FFB638] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] sm:w-auto"
        >
          Submit feedback
        </button>
      </form>

      {/* Submitted feedback list */}
      {feedbackItems.length > 0 ? (
        <ul className="mt-4 space-y-2.5">
          {feedbackItems.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-white/8 bg-[#1E2532] p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-sm font-semibold text-[#F4F6FA] break-words">
                      {item.author}
                    </span>
                    <span aria-hidden="true" className="text-xs text-[#64748B]">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5A623] tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-[#F5A623] text-[#F5A623]" aria-hidden="true" />
                      {item.rating}.0
                    </span>
                    <span aria-hidden="true" className="text-xs text-[#64748B]">
                      ·
                    </span>
                    <span className="text-xs text-[#9BA6B6]">{item.createdAt}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1] break-words">
                    {item.comment}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteFeedback(item.id)}
                  aria-label={`Delete feedback from ${item.author}`}
                  className="-mr-1.5 -mt-1.5 inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#9BA6B6] transition-colors hover:bg-[#7F1D1D]/40 hover:text-[#FCA5A5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-[#9BA6B6]">
          No student feedback added yet in this session. Be the first to share your experience.
        </p>
      )}
    </div>
  );
}
