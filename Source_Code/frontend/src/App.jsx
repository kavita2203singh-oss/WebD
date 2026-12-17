import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import BookCard from './components/BookCard';
import SearchModal from './components/SearchModal';
import BookDetailModal from './components/BookDetailModal';
import { api } from './services/api';
import { 
  BookOpen, 
  Library, 
  Clock, 
  CheckCircle2, 
  Bookmark, 
  Search, 
  SlidersHorizontal,
  Flame,
  Award,
  Layers,
  RefreshCw,
  Plus
} from 'lucide-react';

export default function App() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filtering & Search
  const [selectedStatusTab, setSelectedStatusTab] = useState('All');
  const [searchFilter, setSearchFilter] = useState('');
  
  // Modals
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [detailModalBook, setDetailModalBook] = useState(null);

  // Toast notifications
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Fetch books from backend API
  const loadBooks = async (status = selectedStatusTab) => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getBooks(status);
      setBooks(data);
    } catch (err) {
      console.error(err);
      setError('Could not connect to DevShelf API. Ensure backend server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks(selectedStatusTab);
  }, [selectedStatusTab]);

  // Handle adding book
  const handleBookAdded = (newBook) => {
    setBooks((prev) => [newBook, ...prev.filter(b => b._id !== newBook._id)]);
    showToast(`Added "${newBook.title}" to shelf!`);
  };

  // Handle updating book (progress, rating, status, notes)
  const handleUpdateBook = async (id, updates) => {
    try {
      const updated = await api.updateBook(id, updates);
      setBooks((prev) => prev.map((b) => (b._id === id ? updated : b)));
      
      // Update modal book if currently viewing
      if (detailModalBook && detailModalBook._id === id) {
        setDetailModalBook(updated);
      }
      showToast('Book updated successfully');
      return updated;
    } catch (err) {
      console.error(err);
      showToast('Failed to update book', 'error');
      throw err;
    }
  };

  // Handle deleting book
  const handleDeleteBook = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await api.deleteBook(id);
      setBooks((prev) => prev.filter((b) => b._id !== id));
      showToast(`Removed "${title}" from shelf`);
    } catch (err) {
      console.error(err);
      showToast('Failed to delete book', 'error');
    }
  };

  // Metrics calculation
  const stats = useMemo(() => {
    const total = books.length;
    const reading = books.filter((b) => b.status === 'Currently Reading').length;
    const completed = books.filter((b) => b.status === 'Completed').length;
    const wantToRead = books.filter((b) => b.status === 'Want to Read').length;
    const totalPagesRead = books.reduce((acc, b) => acc + (b.currentPage || 0), 0);
    const ratedBooks = books.filter((b) => b.rating > 0);
    const avgRating = ratedBooks.length > 0 
      ? (ratedBooks.reduce((acc, b) => acc + b.rating, 0) / ratedBooks.length).toFixed(1)
      : '0.0';

    return { total, reading, completed, wantToRead, totalPagesRead, avgRating };
  }, [books]);

  // Client-side search filtering within active tab
  const filteredBooks = useMemo(() => {
    if (!searchFilter.trim()) return books;
    const q = searchFilter.toLowerCase();
    return books.filter(
      (b) =>
        b.title?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q) ||
        b.notes?.toLowerCase().includes(q)
    );
  }, [books, searchFilter]);

  const tabs = [
    { label: 'All Books', value: 'All', icon: Library, count: stats.total },
    { label: 'Currently Reading', value: 'Currently Reading', icon: Clock, count: stats.reading },
    { label: 'Want to Read', value: 'Want to Read', icon: Bookmark, count: stats.wantToRead },
    { label: 'Completed', value: 'Completed', icon: CheckCircle2, count: stats.completed },
  ];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className={`px-4 py-3 rounded-xl shadow-xl border text-sm font-medium flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-rose-950/90 border-rose-800 text-rose-200'
              : 'bg-slate-900/90 border-sky-500/40 text-sky-200 backdrop-blur-md'
          }`}>
            <CheckCircle2 className="w-4 h-4 text-sky-400" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <Navbar onOpenSearch={() => setIsSearchModalOpen(true)} stats={stats} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Total Shelf</p>
              <h4 className="text-xl font-bold font-mono text-white">{stats.total}</h4>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">In Progress</p>
              <h4 className="text-xl font-bold font-mono text-indigo-400">{stats.reading}</h4>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Pages Logged</p>
              <h4 className="text-xl font-bold font-mono text-emerald-400">{stats.totalPagesRead.toLocaleString()}</h4>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Avg Rating</p>
              <h4 className="text-xl font-bold font-mono text-amber-400">{stats.avgRating} <span className="text-xs text-slate-500 font-normal">/ 5</span></h4>
            </div>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = selectedStatusTab === tab.value;
              return (
                <button
                  key={tab.value}
                  onClick={() => setSelectedStatusTab(tab.value)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition whitespace-nowrap ${
                    isActive
                      ? 'bg-sky-500 text-slate-950 font-semibold shadow-md shadow-sky-500/20'
                      : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isActive ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Shelf Search Input & Refresh */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Filter current shelf..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-900/60 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition"
              />
            </div>
            <button
              onClick={() => loadBooks(selectedStatusTab)}
              className="p-2 bg-slate-900/60 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition"
              title="Refresh shelf data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Books Grid / State Display */}
        {error ? (
          <div className="p-8 rounded-2xl bg-rose-950/20 border border-rose-800/60 text-center space-y-3">
            <p className="text-rose-400 text-sm font-medium">{error}</p>
            <button
              onClick={() => loadBooks(selectedStatusTab)}
              className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-lg text-xs font-medium border border-rose-500/30 transition"
            >
              Try Again
            </button>
          </div>
        ) : loading && books.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 rounded-2xl bg-slate-900/40 border border-slate-800 animate-pulse p-6 space-y-4">
                <div className="h-4 bg-slate-800 rounded w-1/3"></div>
                <div className="flex gap-4">
                  <div className="w-20 h-28 bg-slate-800 rounded"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-800 rounded"></div>
                    <div className="h-3 bg-slate-800 rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center p-6 bg-slate-900/30 border border-dashed border-slate-800 rounded-3xl">
            <div className="w-16 h-16 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-sky-400 mb-4 shadow-inner">
              <BookOpen className="w-8 h-8 opacity-70" />
            </div>
            <h3 className="text-lg font-semibold text-white">No books found in this view</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-md">
              {searchFilter
                ? `No titles match "${searchFilter}". Try another term or clear the filter.`
                : selectedStatusTab !== 'All'
                ? `You have no books marked as "${selectedStatusTab}".`
                : 'Your shelf is currently empty. Query the Open Library API to add your first technical book.'}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {searchFilter ? (
                <button
                  onClick={() => setSearchFilter('')}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium transition"
                >
                  Clear Filter
                </button>
              ) : (
                <button
                  onClick={() => setIsSearchModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold rounded-xl text-xs shadow-lg shadow-sky-500/20 transition transform active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>Search Open Library</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book) => (
              <BookCard
                key={book._id}
                book={book}
                onUpdate={handleUpdateBook}
                onDelete={handleDeleteBook}
                onOpenDetail={(b) => setDetailModalBook(b)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>DevShelf Full-Stack Technical Reading Tracker</span>
          <span className="font-mono text-slate-600">MERN Stack • Open Library API Integration</span>
        </div>
      </footer>

      {/* Modals */}
      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onBookAdded={handleBookAdded}
      />

      <BookDetailModal
        book={detailModalBook}
        isOpen={Boolean(detailModalBook)}
        onClose={() => setDetailModalBook(null)}
        onUpdate={handleUpdateBook}
        onDelete={handleDeleteBook}
      />
    </div>
  );
}
