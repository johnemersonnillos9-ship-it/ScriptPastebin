import React, { useState } from 'react';
import { X, Send, Sparkles, Gamepad2, CheckCircle2, MessageSquareText, Link2, User } from 'lucide-react';

interface SuggestScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess?: (message: string) => void;
}

const POPULAR_GAMES = [
  'Fisch',
  'Blox Fruits',
  'Rivals',
  'Steal An Egg',
  'Anime Vanguards',
  'Blade Ball',
  'Da Hood',
  'Pet Simulator 99',
  'Murder Mystery 2',
  'Arsenal',
  'Doors',
  'Dandy\'s World'
];

export const SuggestScriptModal: React.FC<SuggestScriptModalProps> = ({
  isOpen,
  onClose,
  onSubmitSuccess
}) => {
  const [gameName, setGameName] = useState('');
  const [requestedFeatures, setRequestedFeatures] = useState('');
  const [scriptLinkOrNotes, setScriptLinkOrNotes] = useState('');
  const [userNickname, setUserNickname] = useState('');
  const [honeypotValue, setHoneypotValue] = useState('');
  const [formStartTime] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameName.trim()) {
      setError('Please enter the name of the Roblox game.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameName: gameName.trim(),
          requestedFeatures: requestedFeatures.trim() || 'General auto farm / No key script',
          scriptLinkOrNotes: scriptLinkOrNotes.trim(),
          userNickname: userNickname.trim() || 'Anonymous Gamer',
          _honeypot: honeypotValue,
          formStartTime
        })
      });

      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
        if (onSubmitSuccess) {
          onSubmitSuccess('Script request submitted! The admin will review and upload it soon.');
        }
        setTimeout(() => {
          setSubmitted(false);
          setGameName('');
          setRequestedFeatures('');
          setScriptLinkOrNotes('');
          setUserNickname('');
          onClose();
        }, 2000);
      } else {
        setError(data.error || 'Failed to submit request');
      }
    } catch (err: any) {
      setError(err.message || 'Network error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-6 pb-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white leading-snug">
                Suggest / Request a Script
              </h2>
              <p className="text-xs text-zinc-400">
                Tell us which Roblox game script or hub you want added next!
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-2 rounded-xl hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40 animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">Suggestion Received!</h3>
            <p className="text-sm text-zinc-400 max-w-sm mx-auto">
              Salamat! Your script suggestion has been sent directly to the site admin. We will search for working hubs and publish them soon.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[75vh]">
            {/* Anti-Bot Invisible Honeypot Field */}
            <div className="absolute opacity-0 -z-50 pointer-events-none h-0 w-0 overflow-hidden" aria-hidden="true">
              <label htmlFor="website_url_hp">Website URL</label>
              <input
                id="website_url_hp"
                type="text"
                name="_honeypot"
                tabIndex={-1}
                autoComplete="off"
                value={honeypotValue}
                onChange={(e) => setHoneypotValue(e.target.value)}
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs font-medium">
                {error}
              </div>
            )}

            {/* Game Name */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
                <Gamepad2 className="w-3.5 h-3.5 text-emerald-400" />
                Roblox Game Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
                placeholder="e.g. Fisch, Rivals, Da Hood..."
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors"
              />

              {/* Quick Game Tags */}
              <div className="flex items-center gap-1.5 flex-wrap mt-2">
                <span className="text-[11px] text-zinc-500">Quick select:</span>
                {POPULAR_GAMES.slice(0, 5).map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGameName(g)}
                    className="text-[10px] bg-zinc-800/80 hover:bg-emerald-950/60 hover:text-emerald-300 text-zinc-300 px-2 py-0.5 rounded-md border border-zinc-700/50 transition-colors"
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Requested Features */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                Requested Features / Script Type
              </label>
              <textarea
                rows={2}
                value={requestedFeatures}
                onChange={(e) => setRequestedFeatures(e.target.value)}
                placeholder="e.g. Auto farm, instant catch, ESP, No key system, Delta mobile support..."
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl p-3 text-sm text-white placeholder-zinc-500 outline-none resize-none transition-colors"
              />
            </div>

            {/* Link or Notes */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-indigo-400" />
                Script Source / Link / Notes (Optional)
              </label>
              <input
                type="text"
                value={scriptLinkOrNotes}
                onChange={(e) => setScriptLinkOrNotes(e.target.value)}
                placeholder="Paste GitHub link, Pastebin URL, or creator name if you know one"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors"
              />
            </div>

            {/* Nickname */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-zinc-400" />
                Your Nickname or Discord (Optional)
              </label>
              <input
                type="text"
                value={userNickname}
                onChange={(e) => setUserNickname(e.target.value)}
                placeholder="e.g. ScriptFan99 or @discord_tag"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !gameName.trim()}
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-xs rounded-xl shadow-lg shadow-emerald-950/50 flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Request</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
