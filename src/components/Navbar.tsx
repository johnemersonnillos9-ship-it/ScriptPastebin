import React from 'react';
import { Search, Shield, PlusCircle, Lock, Unlock, Terminal, Flame, Sparkles, MessageSquareText, Lightbulb } from 'lucide-react';
import { CategoryType } from '../types';

interface NavbarProps {
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isAdmin: boolean;
  onOpenAdminLogin: () => void;
  onOpenNewPost: () => void;
  onLogoutAdmin: () => void;
  onOpenChangePassword: () => void;
  onOpenSuggestModal: () => void;
  onOpenAdminSuggestions: () => void;
  onOpenDonation: () => void;
  onOpenGuide: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  isAdmin,
  onOpenAdminLogin,
  onOpenNewPost,
  onLogoutAdmin,
  onOpenChangePassword,
  onOpenSuggestModal,
  onOpenAdminSuggestions,
  onOpenDonation,
  onOpenGuide
}) => {
  const navItems = [
    { label: 'Home', value: 'All' },
    { label: 'Scripts', value: 'Scripts' },
    { label: 'Blox Fruits Script', value: 'Blox Fruits Script' },
    { label: 'Executor', value: 'Executor' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-zinc-950/85 backdrop-blur-md border-b border-zinc-800/70 transition-all">
      {/* Top Admin Notice Bar if logged in */}
      {isAdmin && (
        <div className="bg-emerald-950/70 border-b border-emerald-800/40 text-emerald-300 text-xs px-4 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
              <Shield className="w-3.5 h-3.5" /> Owner / Admin Mode Active
            </span>
            <span className="hidden sm:inline text-emerald-400/80">• Only you can add, edit, and delete scripts on this site.</span>
            <div className="ml-auto flex items-center gap-3">
              <button
                onClick={onOpenAdminSuggestions}
                className="bg-sky-950 hover:bg-sky-900 text-sky-300 px-2.5 py-0.5 rounded text-xs border border-sky-700/50 transition-colors flex items-center gap-1 font-medium"
              >
                <MessageSquareText className="w-3 h-3 text-sky-400" />
                <span>User Requests</span>
              </button>
              <button
                onClick={onOpenChangePassword}
                className="hover:underline text-emerald-300 text-xs hidden sm:inline"
              >
                Change Passcode
              </button>
              <button
                onClick={onLogoutAdmin}
                className="bg-emerald-900/50 hover:bg-emerald-900 text-emerald-200 px-2 py-0.5 rounded text-xs border border-emerald-700/50 transition-colors"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Header / Brand Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5">
        <div className="flex items-center justify-between gap-3">
          
          {/* Brand Logo & Name */}
          <button
            onClick={() => onSelectCategory('All')}
            className="flex items-center gap-2.5 text-left group focus:outline-none shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform border border-emerald-500/40 bg-zinc-900 flex items-center justify-center">
              <img 
                src="/src/assets/images/site_app_favicon_1787074912389.jpg" 
                alt="ScriptPastebin Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white group-hover:text-emerald-400 transition-colors font-['Plus_Jakarta_Sans',sans-serif]">
                ScriptPastebin
              </span>
              <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                HUB
              </span>
            </div>
          </button>

          {/* Desktop Search Bar in Center/Right */}
          <div className="hidden md:flex items-center flex-1 max-w-xs mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search scripts, executors..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-zinc-900 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 pl-9 pr-3 py-1.5 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Executor & Hub Guide button (OuroborosHub style) */}
            <button
              onClick={onOpenGuide}
              className="bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-300 text-xs font-bold px-3 py-2 rounded-xl border border-emerald-500/40 flex items-center gap-1.5 transition-all shadow-sm group hover:scale-[1.02]"
              title="Step-by-step Executor & Script Guide"
            >
              <Terminal className="w-3.5 h-3.5 text-emerald-400 group-hover:animate-pulse" />
              <span className="hidden sm:inline">Executor Guide</span>
              <span className="sm:hidden">Guide</span>
              <span className="hidden md:inline px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[10px] uppercase font-mono">NEW</span>
            </button>

            {/* Support / Tip GCash button */}
            <button
              onClick={onOpenDonation}
              className="bg-blue-950/50 hover:bg-blue-900/60 text-blue-300 text-xs font-semibold px-3 py-2 rounded-xl border border-blue-500/30 flex items-center gap-1.5 transition-all shadow-sm group"
              title="Tip or Support Creator via GCash"
            >
              <span className="text-pink-400 group-hover:scale-110 transition-transform">☕</span>
              <span className="hidden sm:inline">Tip / GCash</span>
              <span className="sm:hidden">Tip</span>
            </button>

            {/* Suggest button */}
            <button
              onClick={onOpenSuggestModal}
              className="bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 text-xs font-semibold px-3 py-2 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition-all shadow-sm"
              title="Suggest or Request a Script"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Suggest Script</span>
              <span className="sm:hidden">Suggest</span>
            </button>

            {/* Admin Buttons */}
            {isAdmin ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenAdminSuggestions}
                  className="hidden sm:flex bg-zinc-900 hover:bg-zinc-800 text-sky-300 text-xs font-semibold px-3 py-2 rounded-xl border border-sky-500/30 items-center gap-1.5 transition-all"
                  title="View user requests"
                >
                  <MessageSquareText className="w-3.5 h-3.5 text-sky-400" />
                  <span>Requests</span>
                </button>
                <button
                  onClick={onOpenNewPost}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.02]"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>+ Add Script</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAdminLogin}
                className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-medium px-3 py-2 rounded-xl border border-zinc-800 hover:border-zinc-700 flex items-center gap-1.5 transition-all"
                title="Only admin can post"
              >
                <Lock className="w-3.5 h-3.5 text-zinc-400" />
                <span className="hidden sm:inline">Admin Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Navigation Bar (Spacious, full width, perfectly visible) */}
        <div className="mt-2.5 pt-2 border-t border-zinc-850/80 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
          <nav className="flex items-center gap-1.5 sm:gap-2">
            {[
              { label: 'All', value: 'All' },
              { label: 'Scripts', value: 'Scripts' },
              { label: 'Blox Fruits', value: 'Blox Fruits Script' },
              { label: 'Executors', value: 'Executor' },
              { label: '⚡ Executor Guide', value: 'guide' },
              { label: 'Fisch', value: 'Fisch' },
              { label: 'Rivals', value: 'Rivals' },
            ].map((item) => {
              if (item.value === 'guide') {
                return (
                  <button
                    key={item.label}
                    onClick={onOpenGuide}
                    className="px-3.5 py-1 rounded-lg text-xs sm:text-sm font-bold bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30 transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-sm"
                  >
                    <span>⚡ Guide & Tutorial</span>
                  </button>
                );
              }
              const isSelected = activeCategory.toLowerCase() === item.value.toLowerCase() || 
                (item.value === 'All' && activeCategory === 'All');
              return (
                <button
                  key={item.label}
                  onClick={() => onSelectCategory(item.value)}
                  className={`px-3.5 py-1 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-zinc-800 text-emerald-400 font-bold border border-emerald-500/40 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/90 border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Mobile Search input (below header on mobile) */}
        <div className="mt-2 md:hidden">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search scripts, executors, games..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-zinc-900 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 pl-9 pr-3 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500/60 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

