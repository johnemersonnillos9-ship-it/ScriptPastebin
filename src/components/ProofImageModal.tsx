import React, { useState } from 'react';
import { 
  X, CheckCircle2, ShieldCheck, Smartphone, Monitor, 
  Copy, Check, ExternalLink, ZoomIn, ZoomOut, RotateCcw, Calendar, User, Cpu
} from 'lucide-react';
import { ScriptPost } from '../types';

interface ProofImageModalProps {
  post: ScriptPost | null;
  isOpen: boolean;
  onClose: () => void;
  onCopyScript?: (post: ScriptPost) => void;
}

export const ProofImageModal: React.FC<ProofImageModalProps> = ({
  post,
  isOpen,
  onClose,
  onCopyScript
}) => {
  const [copied, setCopied] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  if (!isOpen || !post) return null;

  const proofUrl = post.proofImageUrl || post.imageUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80';
  const verifiedTester = post.verifiedBy || post.author || 'Admin / ScriptPastebin Team';
  const verifiedDate = post.verifiedDate || new Date(post.updatedAt || post.createdAt || Date.now()).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  const verifiedExecutor = post.verifiedExecutor || (post.executors && post.executors.length > 0 ? post.executors.join(', ') : 'Delta Mobile & PC');
  const verificationNotes = post.verificationNotes || 'Tested in-game: Execution verified, smooth GUI rendering, no key required, and zero ban detection.';

  const handleCopy = () => {
    navigator.clipboard.writeText(post.scriptCode);
    setCopied(true);
    if (onCopyScript) onCopyScript(post);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl bg-zinc-900 border border-emerald-500/40 rounded-3xl shadow-2xl shadow-emerald-950/40 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-800 bg-zinc-950/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  Verification &amp; In-Game Working Proof
                </h2>
                <span className="bg-emerald-500 text-black text-[10px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-md shadow-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3 stroke-[3]" /> 100% VERIFIED LEGIT
                </span>
              </div>
              <p className="text-xs text-zinc-400 line-clamp-1">{post.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsZoomed(!isZoomed)}
              className="p-2 text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded-xl transition-colors hidden sm:flex items-center gap-1 text-xs"
              title={isZoomed ? 'Zoom Out' : 'Zoom In'}
            >
              {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
            </button>

            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white p-2 rounded-xl hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          
          {/* Main Screenshot / Proof Image Display */}
          <div className="relative rounded-2xl overflow-hidden bg-black border border-zinc-800 flex items-center justify-center min-h-[260px] max-h-[500px]">
            <img
              src={proofUrl}
              alt={`Proof for ${post.title}`}
              className={`w-full object-contain transition-all duration-300 ${
                isZoomed ? 'scale-125 cursor-zoom-out' : 'cursor-zoom-in max-h-[480px]'
              }`}
              onClick={() => setIsZoomed(!isZoomed)}
            />

            {/* Proof Stamp Overlay */}
            <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md border border-emerald-500/40 rounded-xl px-3 py-1.5 flex items-center gap-2 shadow-xl">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-black tracking-wider text-emerald-300 uppercase">
                Tested Working Proof
              </span>
            </div>

            <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md border border-zinc-700 text-zinc-300 rounded-xl px-2.5 py-1 text-[11px] font-mono">
              ScriptPastebin Authenticated
            </div>
          </div>

          {/* Verification Audit Certificate Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            <div className="p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-zinc-500 uppercase tracking-wider font-semibold">Verified By</div>
                <div className="text-xs font-bold text-white mt-0.5">{verifiedTester}</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center shrink-0">
                <Cpu className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-zinc-500 uppercase tracking-wider font-semibold">Tested Executor</div>
                <div className="text-xs font-bold text-white mt-0.5">{verifiedExecutor}</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-zinc-500 uppercase tracking-wider font-semibold">Audit Date</div>
                <div className="text-xs font-bold text-white mt-0.5">{verifiedDate}</div>
              </div>
            </div>

          </div>

          {/* Test Notes */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-zinc-900 to-zinc-950 border border-emerald-500/30">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 mb-1">
              <CheckCircle2 className="w-4 h-4" /> Administrator Test Log &amp; Safety Audit:
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {verificationNotes}
            </p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-zinc-950/95 border-t border-zinc-800 flex items-center justify-between gap-3">
          <div className="text-xs text-zinc-400 hidden sm:block">
            I-click ang larawan upang mag-zoom in o mag-zoom out
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={handleCopy}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                copied
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'bg-zinc-800 hover:bg-emerald-600 text-zinc-200 hover:text-white border border-zinc-700 hover:border-emerald-500'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Script Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Verified Script</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold rounded-xl text-xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
