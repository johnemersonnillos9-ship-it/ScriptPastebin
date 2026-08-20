import React, { useState } from 'react';
import { Trash2, AlertTriangle, ShieldAlert, Check, X, Flame } from 'lucide-react';
import { ScriptPost } from '../types';

interface CyberDeleteModalProps {
  post: ScriptPost | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmDelete: (post: ScriptPost) => Promise<void> | void;
}

export function CyberDeleteModal({ post, isOpen, onClose, onConfirmDelete }: CyberDeleteModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [typedConfirm, setTypedConfirm] = useState('');

  if (!isOpen || !post) return null;

  const isMatching = typedConfirm.trim().toLowerCase() === 'delete';

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onConfirmDelete(post);
      setIsDeleting(false);
      setTypedConfirm('');
      onClose();
    } catch (e) {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-red-500/40 bg-zinc-950 p-6 shadow-2xl shadow-red-950/50">
        {/* Glow & Cyber grid effects */}
        <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-red-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-orange-600/20 blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
              <ShieldAlert className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono tracking-wider font-semibold uppercase bg-red-500/10 text-red-400 border border-red-500/20">
                <Flame className="h-3 w-3" /> Permanent Oblivion
              </div>
              <h2 className="text-xl font-black text-white tracking-tight mt-1">
                Delete Script Document?
              </h2>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Warning Details Card */}
        <div className="rounded-xl border border-red-500/20 bg-red-950/20 p-4 mb-5 space-y-2">
          <div className="text-xs font-semibold text-red-300 flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
            This will permanently remove this script from Google Firestore Cloud!
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900/90 border border-zinc-800 text-sm text-zinc-200 font-mono break-all flex flex-col gap-1">
            <span className="text-zinc-500 text-xs">Target Post:</span>
            <span className="font-bold text-white text-base">{post.title}</span>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mt-1">
              <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono text-[10px]">ID: {post.id}</span>
              <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-amber-300 font-mono text-[10px]">{post.category}</span>
            </div>
          </div>
        </div>

        {/* Type to confirm */}
        <div className="space-y-2 mb-6">
          <label className="block text-xs font-medium text-zinc-400">
            Type <span className="font-mono font-bold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">DELETE</span> to unlock destruction:
          </label>
          <input
            type="text"
            value={typedConfirm}
            onChange={(e) => setTypedConfirm(e.target.value)}
            placeholder="Type 'DELETE' here..."
            className="w-full rounded-xl border border-zinc-700 bg-zinc-900/90 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 font-mono"
            autoFocus
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2.5 rounded-xl border border-zinc-700 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={!isMatching || isDeleting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-sm font-bold shadow-lg shadow-red-600/30 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {isDeleting ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Purging from Cloud...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                Purge Document Now
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
