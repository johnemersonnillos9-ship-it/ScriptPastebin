import React, { useState, useEffect } from 'react';
import { 
  X, MessageSquareText, Gamepad2, Clock, Sparkles, CheckCircle2, 
  Trash2, PlusCircle, User, Link2, Filter, AlertCircle, RefreshCw 
} from 'lucide-react';
import { ScriptSuggestion, ScriptPost } from '../types';

interface AdminSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminToken: string;
  onCreatePostFromSuggestion: (suggestion: ScriptSuggestion) => void;
  triggerToast: (msg: string) => void;
}

export const AdminSuggestionsModal: React.FC<AdminSuggestionsModalProps> = ({
  isOpen,
  onClose,
  adminToken,
  onCreatePostFromSuggestion,
  triggerToast
}) => {
  const [suggestions, setSuggestions] = useState<ScriptSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchSuggestions = async () => {
    if (!adminToken) return;
    try {
      setLoading(true);
      const res = await fetch('/api/admin/suggestions', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data);
      }
    } catch (err) {
      console.error('Failed to fetch suggestions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchSuggestions();
    }
  }, [isOpen, adminToken]);

  if (!isOpen) return null;

  const handleUpdateStatus = async (id: string, newStatus: ScriptSuggestion['status']) => {
    try {
      const res = await fetch(`/api/admin/suggestions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        setSuggestions(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
        triggerToast(`Suggestion marked as ${newStatus}!`);
      }
    } catch (err) {
      triggerToast('Failed to update suggestion status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this user suggestion?')) return;
    try {
      const res = await fetch(`/api/admin/suggestions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });

      if (res.ok) {
        setSuggestions(prev => prev.filter(s => s.id !== id));
        triggerToast('Suggestion deleted');
      }
    } catch (err) {
      triggerToast('Failed to delete suggestion');
    }
  };

  const filtered = suggestions.filter(s => {
    if (filterStatus === 'all') return true;
    return s.status === filterStatus;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-3xl max-h-[85vh] shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-zinc-800 bg-zinc-950/70 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white leading-snug">
                  User Script Suggestions & Requests
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
                  {suggestions.length} Total
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Scripts requested by visitors that you can fulfill and publish
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchSuggestions}
              className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
              title="Refresh suggestions"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white p-2 rounded-xl hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="px-6 py-3 bg-zinc-950/40 border-b border-zinc-800/60 flex items-center justify-between gap-3 overflow-x-auto">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-zinc-500 font-semibold mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </span>
            {['all', 'pending', 'reviewed', 'published', 'declined'].map(st => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-lg capitalize font-medium transition-colors ${
                  filterStatus === st
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Suggestion List Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {loading && suggestions.length === 0 ? (
            <div className="py-16 text-center text-zinc-500">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-zinc-600" />
              <p className="text-xs">Loading user suggestions...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-zinc-500 bg-zinc-950/40 rounded-2xl border border-zinc-800/60">
              <AlertCircle className="w-10 h-10 text-zinc-600 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-zinc-300">No suggestions in this status</h4>
              <p className="text-xs text-zinc-500 mt-1">
                New user suggestions will appear here when submitted via the Suggest button.
              </p>
            </div>
          ) : (
            filtered.map((sug) => (
              <div
                key={sug.id}
                className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700/80 rounded-2xl p-4 sm:p-5 transition-all space-y-3"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-400">
                      <Gamepad2 className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        {sug.gameName}
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          sug.status === 'published' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                          sug.status === 'reviewed' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :
                          sug.status === 'declined' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                          'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}>
                          {sug.status}
                        </span>
                      </h3>
                      <div className="flex items-center gap-3 text-[11px] text-zinc-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3 text-zinc-500" />
                          {sug.userNickname || 'Anonymous'}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-zinc-500">
                          <Clock className="w-3 h-3" />
                          {new Date(sug.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Top quick actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        onCreatePostFromSuggestion(sug);
                        onClose();
                      }}
                      className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Create Post</span>
                    </button>
                    <button
                      onClick={() => handleDelete(sug.id)}
                      className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Details */}
                <div className="bg-zinc-900/90 rounded-xl p-3.5 border border-zinc-850 space-y-2 text-xs">
                  <div>
                    <span className="text-zinc-500 font-semibold block mb-0.5">Requested Features:</span>
                    <p className="text-zinc-200 leading-relaxed font-medium">
                      {sug.requestedFeatures}
                    </p>
                  </div>

                  {sug.scriptLinkOrNotes && (
                    <div className="pt-2 border-t border-zinc-800/60">
                      <span className="text-zinc-500 font-semibold block mb-0.5 flex items-center gap-1">
                        <Link2 className="w-3 h-3 text-sky-400" /> Notes / Link:
                      </span>
                      <p className="text-zinc-300 font-mono text-[11px] bg-black/40 p-2 rounded border border-zinc-800 break-all select-all">
                        {sug.scriptLinkOrNotes}
                      </p>
                    </div>
                  )}
                </div>

                {/* Status Switcher Footer */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-zinc-500 text-[11px]">Change Status:</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleUpdateStatus(sug.id, 'pending')}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        sug.status === 'pending' ? 'bg-amber-500/20 text-amber-300' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Pending
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(sug.id, 'reviewed')}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        sug.status === 'reviewed' ? 'bg-sky-500/20 text-sky-300' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Reviewed
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(sug.id, 'published')}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        sug.status === 'published' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Published
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(sug.id, 'declined')}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        sug.status === 'declined' ? 'bg-rose-500/20 text-rose-300' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Declined
                    </button>
                  </div>
                </div>

              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950/70 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-xl transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
