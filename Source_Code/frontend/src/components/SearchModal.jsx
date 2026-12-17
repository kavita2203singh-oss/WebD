import React, { useState, useEffect } from 'react';
import { Search, X, BookOpen, Loader2, Plus, Check, ExternalLink } from 'lucide-react';

export default function SearchModal({ isOpen, onClose, onBookAdded }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addingKey, setAddingKey] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('Want to Read');

  // Debounced search to Open Library API (350ms as specified)
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=8`
        );
        const data = await res.json();
        const mapped = (data.docs || []).map((doc) => ({
          title: doc.title || 'Untitled',
          author: doc.author_name ? doc.author_name[0] : 'Unknown Author',
          totalPages: doc.number_of_pages_median || (doc.number_of_pages ? doc.number_of_pages : 0),
          openLibraryKey: doc.key || '',
          coverUrl: doc.cover_i
            ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
            : ''
        }));
        setResults(mapped);
      } catch (err) {
        console.error('Open Library search failed:', err);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  // Handle adding book to backend API
  const handleAdd = async (book) => {
    setAddingKey(book.openLibraryKey || book.title);
    try {
      const payload = {
        ...book,
        status: selectedStatus
      };

      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const savedBook = await res.json();
        onBookAdded(savedBook);
        setAddingKey(null);
        onClose();
        setQuery('');
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.error || 'Failed to add book to shelf');
      }
    } catch (err) {
      console.error('Failed to add book:', err);
      alert('Network error adding book');
    } finally {
      setAddingKey(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-all"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Import from Open Library</h2>
              <p className="text-xs text-slate-400">Search millions of books & technical manuals</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search bar & status selector */}
        <div className="p-6 pb-4 border-b border-slate-800/60 space-y-3">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, author, or ISBN (e.g. Clean Code, Kubernetes)..."
              className="w-full pl-11 pr-10 py-3 bg-slate-950/70 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition text-sm"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span>Add to shelf as:</span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-md px-2.5 py-1 text-sky-400 font-medium focus:outline-none focus:border-sky-500"
              >
                <option value="Want to Read">Want to Read</option>
                <option value="Currently Reading">Currently Reading</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            {loading && (
              <div className="flex items-center gap-1.5 text-sky-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Querying Open Library...</span>
              </div>
            )}
          </div>
        </div>

        {/* Results List */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1 min-h-[220px]">
          {loading && results.length === 0 && (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400">
              <Loader2 className="w-8 h-8 text-sky-400 animate-spin mb-2" />
              <p className="text-sm">Fetching real-time metadata from Open Library...</p>
            </div>
          )}

          {!loading && query.trim() && results.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              <p className="text-sm">No books found matching "{query}".</p>
              <p className="text-xs mt-1">Try another keyword, title, or author name.</p>
            </div>
          )}

          {!query.trim() && (
            <div className="py-12 text-center text-slate-500">
              <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30 text-slate-400" />
              <p className="text-sm">Type a search term above to discover technical books.</p>
              <p className="text-xs mt-1 text-slate-600">e.g. "Distributed Systems", "Designing Data-Intensive Applications"</p>
            </div>
          )}

          {results.map((b, i) => {
            const isAdding = addingKey === (b.openLibraryKey || b.title);
            return (
              <div
                key={b.openLibraryKey || i}
                className="group flex items-center justify-between gap-4 p-3.5 bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/50 hover:border-slate-600 rounded-xl transition duration-150"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {b.coverUrl ? (
                    <img
                      src={b.coverUrl}
                      alt={b.title}
                      className="w-12 h-16 object-cover rounded shadow border border-slate-700/60 flex-shrink-0"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-12 h-16 rounded bg-slate-700/40 border border-slate-700 flex flex-col items-center justify-center text-slate-500 flex-shrink-0">
                      <BookOpen className="w-5 h-5 opacity-40" />
                      <span className="text-[9px] uppercase tracking-wider mt-1">No Cover</span>
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate group-hover:text-sky-300 transition">
                      {b.title}
                    </h3>
                    <p className="text-xs text-slate-400 truncate">
                      by <span className="text-slate-300">{b.author}</span>
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                      {b.totalPages > 0 && (
                        <span>~{b.totalPages} pages</span>
                      )}
                      {b.openLibraryKey && (
                        <span className="text-slate-600 font-mono truncate max-w-[140px]">
                          {b.openLibraryKey}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex-shrink-0">
                  <button
                    disabled={isAdding}
                    onClick={() => handleAdd(b)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-500/10 hover:bg-sky-500 text-sky-400 hover:text-white border border-sky-500/30 hover:border-transparent rounded-lg text-xs font-medium transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAdding ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Adding...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Add to Shelf</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/40 flex items-center justify-between text-xs text-slate-500">
          <span>Powered by Open Library API</span>
          <button
            onClick={onClose}
            className="hover:text-slate-300 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
