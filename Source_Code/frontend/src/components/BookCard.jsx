import React, { useState } from 'react';
import { 
  Star, 
  Trash2, 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  Bookmark, 
  Edit3, 
  Check, 
  X,
  FileText
} from 'lucide-react';

export default function BookCard({ book, onUpdate, onDelete, onOpenDetail }) {
  const [isEditingPages, setIsEditingPages] = useState(false);
  const [pageInput, setPageInput] = useState(book.currentPage || 0);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  const totalPages = book.totalPages || 0;
  const currentPage = book.currentPage || 0;
  const progressPercent = totalPages > 0 
    ? Math.min(100, Math.round((currentPage / totalPages) * 100)) 
    : 0;

  const handleStatusChange = async (newStatus) => {
    if (newStatus === book.status) return;
    setIsUpdating(true);
    try {
      const updates = { status: newStatus };
      if (newStatus === 'Completed' && totalPages > 0) {
        updates.currentPage = totalPages;
      }
      await onUpdate(book._id, updates);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRatingChange = async (newRating) => {
    // If clicking same star, toggle to 0
    const ratingToSet = book.rating === newRating ? 0 : newRating;
    await onUpdate(book._id, { rating: ratingToSet });
  };

  const handleSavePage = async (e) => {
    e.preventDefault();
    const val = parseInt(pageInput, 10);
    if (isNaN(val) || val < 0) return;
    setIsUpdating(true);
    try {
      const updates = { currentPage: val };
      if (totalPages > 0 && val >= totalPages) {
        updates.status = 'Completed';
      }
      await onUpdate(book._id, updates);
      setIsEditingPages(false);
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" />
            Completed
          </span>
        );
      case 'Currently Reading':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/10 text-sky-400 border border-sky-500/30">
            <Clock className="w-3 h-3" />
            Reading
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Bookmark className="w-3 h-3" />
            Want to Read
          </span>
        );
    }
  };

  return (
    <div className="group relative bg-slate-900/90 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 shadow-lg hover:shadow-2xl transition duration-200 flex flex-col justify-between">
      <div>
        {/* Top bar: Status & Actions */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="relative">
            <select
              value={book.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={isUpdating}
              className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
              title="Change reading status"
            >
              <option value="Want to Read">Want to Read</option>
              <option value="Currently Reading">Currently Reading</option>
              <option value="Completed">Completed</option>
            </select>
            <div className="cursor-pointer hover:opacity-90">
              {getStatusBadge(book.status)}
            </div>
          </div>

          <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition">
            <button
              onClick={() => onOpenDetail(book)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
              title="View & Edit Details"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(book._id, book.title)}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
              title="Delete from shelf"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Book Info Section */}
        <div className="flex gap-4">
          {/* Cover */}
          <div className="flex-shrink-0 cursor-pointer" onClick={() => onOpenDetail(book)}>
            {book.coverUrl ? (
              <img
                src={book.coverUrl}
                alt={book.title}
                className="w-20 h-28 object-cover rounded-lg shadow-md border border-slate-700/60 transition group-hover:scale-[1.02]"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="w-20 h-28 rounded-lg bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/70 p-2 flex flex-col items-center justify-center text-center shadow-md">
                <BookOpen className="w-6 h-6 text-sky-400/60 mb-1" />
                <span className="text-[10px] text-slate-400 font-medium line-clamp-2 leading-tight">
                  {book.title}
                </span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <h3 
              onClick={() => onOpenDetail(book)}
              className="text-base font-semibold text-white leading-snug line-clamp-2 hover:text-sky-400 cursor-pointer transition"
              title={book.title}
            >
              {book.title}
            </h3>
            <p className="text-xs text-slate-400 mt-1 truncate" title={book.author}>
              by <span className="text-slate-300 font-medium">{book.author}</span>
            </p>

            {/* Rating Stars */}
            <div className="flex items-center gap-1 mt-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRatingChange(star)}
                  className="focus:outline-none transition-transform hover:scale-125"
                  title={`Rate ${star} star${star > 1 ? 's' : ''}`}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${
                      star <= (book.rating || 0)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-600 hover:text-slate-400'
                    }`}
                  />
                </button>
              ))}
              <span className="text-[11px] text-slate-500 ml-1.5">
                {book.rating ? `${book.rating}/5` : 'Unrated'}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Page Tracker */}
        <div className="mt-5 pt-4 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400 flex items-center gap-1">
              Progress
            </span>

            {isEditingPages ? (
              <form onSubmit={handleSavePage} className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max={totalPages > 0 ? totalPages : undefined}
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  className="w-14 px-1.5 py-0.5 text-xs bg-slate-950 border border-sky-500 rounded text-white text-right focus:outline-none"
                  autoFocus
                />
                <span className="text-slate-500">/{totalPages}</span>
                <button type="submit" className="p-0.5 text-emerald-400 hover:text-emerald-300">
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setPageInput(book.currentPage || 0);
                    setIsEditingPages(false);
                  }}
                  className="p-0.5 text-slate-400 hover:text-slate-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                onClick={() => {
                  setPageInput(book.currentPage || 0);
                  setIsEditingPages(true);
                }}
                className="text-slate-300 hover:text-sky-400 font-mono text-[11px] transition flex items-center gap-1"
                title="Click to update page count"
              >
                <span>{currentPage}</span>
                <span className="text-slate-500">/</span>
                <span>{totalPages > 0 ? totalPages : '?'} pgs</span>
                <Edit3 className="w-2.5 h-2.5 opacity-60 ml-0.5" />
              </button>
            )}
          </div>

          {/* Progress Bar track */}
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                book.status === 'Completed'
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-r from-sky-500 to-indigo-500'
              }`}
              style={{ width: `${totalPages > 0 ? progressPercent : (currentPage > 0 ? 50 : 0)}%` }}
            />
          </div>

          {totalPages > 0 && (
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>{progressPercent}% completed</span>
              {totalPages - currentPage > 0 && book.status !== 'Completed' && (
                <span>{totalPages - currentPage} pages left</span>
              )}
            </div>
          )}
        </div>

        {/* Notes preview if available */}
        {book.notes && (
          <div className="mt-3.5 pt-3 border-t border-slate-800/60">
            <button
              onClick={() => setShowNotes(!showNotes)}
              className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1.5 w-full text-left"
            >
              <FileText className="w-3 h-3 text-sky-400" />
              <span className="font-medium">Developer Notes</span>
              <span className="text-[10px] text-slate-500 ml-auto">{showNotes ? 'Hide' : 'View'}</span>
            </button>
            {showNotes && (
              <p className="mt-2 text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 whitespace-pre-wrap leading-relaxed">
                {book.notes}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
