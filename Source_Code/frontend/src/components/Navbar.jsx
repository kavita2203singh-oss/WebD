import React from 'react';
import { BookOpen, Plus, Sparkles, Terminal } from 'lucide-react';

export default function Navbar({ onOpenSearch, stats }) {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-white font-mono">
                  DevShelf
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-sky-500/10 text-sky-400 border border-sky-500/30">
                  <Terminal className="w-2.5 h-2.5" /> v1.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Technical Reading & Knowledge Tracker</p>
            </div>
          </div>

          {/* Quick Metrics & CTA */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-4 text-xs border-r border-slate-800 pr-4">
              <div className="flex flex-col text-right">
                <span className="text-slate-400 text-[10px] uppercase tracking-wider">Currently Reading</span>
                <span className="text-white font-mono font-semibold text-sm text-sky-400">
                  {stats.reading} {stats.reading === 1 ? 'book' : 'books'}
                </span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-slate-400 text-[10px] uppercase tracking-wider">Completed</span>
                <span className="text-white font-mono font-semibold text-sm text-emerald-400">
                  {stats.completed} {stats.completed === 1 ? 'book' : 'books'}
                </span>
              </div>
            </div>

            <button
              onClick={onOpenSearch}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-sky-500/20 transition transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Book</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
