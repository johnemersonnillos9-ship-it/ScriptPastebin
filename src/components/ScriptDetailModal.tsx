import React, { useState } from 'react';
import { 
  X, Copy, Check, Download, Heart, Eye, Share2, Smartphone, Monitor, 
  ShieldCheck, Terminal, AlertCircle, PlayCircle, ExternalLink, Sparkles, CheckCircle2, Clock 
} from 'lucide-react';
import { ScriptPost } from '../types';
import { parseScriptHubs } from '../utils/hubParser';

function getRelativeTime(dateString?: string): string {
  if (!dateString) return 'Recently';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Recently';
  
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSeconds < 60) {
    return 'Just now';
  } else if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  } else if (diffHours < 24) {
    return `${diffHours}h ago`;
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return `${diffDays}d ago`;
  } else if (diffWeeks < 4) {
    return `${diffWeeks}w ago`;
  } else if (diffMonths < 12) {
    return `${diffMonths}mo ago`;
  } else {
    return `${diffYears}y ago`;
  }
}

interface ScriptDetailModalProps {
  post: ScriptPost | null;
  isOpen: boolean;
  onClose: () => void;
  onCopyScript: (post: ScriptPost) => void;
  onLikePost: (postId: string) => void;
}

export const ScriptDetailModal: React.FC<ScriptDetailModalProps> = ({
  post,
  isOpen,
  onClose,
  onCopyScript,
  onLikePost
}) => {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const [copiedHubIdx, setCopiedHubIdx] = useState<number | null>(null);

  if (!isOpen || !post) return null;

  const allHubs = parseScriptHubs(post.scriptCode, post.scriptHubs);

  const handleCopy = () => {
    const codeToCopy = allHubs.length > 0 ? allHubs[0].code : post.scriptCode;
    navigator.clipboard.writeText(codeToCopy);
    setCopied(true);
    onCopyScript(post);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyHub = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedHubIdx(idx);
    onCopyScript(post);
    setTimeout(() => setCopiedHubIdx(null), 2000);
  };

  const handleDownloadLua = () => {
    const element = document.createElement('a');
    const file = new Blob([post.scriptCode], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${post.slug || 'script'}.lua`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const handleLike = () => {
    setLiked(!liked);
    onLikePost(post.id);
  };

  // Code lines calculation
  const codeLines = post.scriptCode.split('\n');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-black/60 hover:bg-black/90 text-zinc-300 hover:text-white rounded-full border border-white/10 transition-colors"
          title="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Scrollable Container */}
        <div className="overflow-y-auto flex-1">
          {/* Hero Banner Header */}
          <div className="relative h-56 sm:h-72 w-full bg-zinc-950 overflow-hidden">
            <img
              src={post.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80'}
              alt={post.title}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/60 to-black/40" />

            {/* Badges on Banner */}
            <div className="absolute top-4 left-4 flex items-center gap-2 flex-wrap">
              <span className="bg-emerald-600/90 text-white text-xs font-bold px-3 py-1 rounded-md shadow-md">
                {post.category}
              </span>
              {post.keyStatus === 'no_key' && (
                <span className="bg-emerald-950/90 text-emerald-300 text-xs font-bold px-3 py-1 rounded-md border border-emerald-500/40 flex items-center gap-1 shadow-md">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> NO KEY REQUIRED
                </span>
              )}
              <span className="bg-black/70 backdrop-blur-md text-zinc-300 text-xs font-medium px-3 py-1 rounded-md border border-white/10">
                Author: {post.author || 'Admin'}
              </span>
            </div>

            {/* Title & Stats at Bottom of Banner */}
            <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white leading-tight">
                {post.title}
              </h1>
              <div className="mt-2 flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-zinc-300 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold bg-emerald-950/70 px-2 py-0.5 rounded border border-emerald-500/30">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  Updated {getRelativeTime(post.updatedAt || post.createdAt)}
                </span>
                <span className="flex items-center gap-1 text-zinc-400">
                  <Eye className="w-4 h-4 text-emerald-400" />
                  {post.views.toLocaleString()} views
                </span>
                <span className="flex items-center gap-1 text-zinc-400">
                  <Copy className="w-4 h-4 text-sky-400" />
                  {post.copies.toLocaleString()} copies
                </span>
              </div>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-4 sm:p-6 space-y-6">
            
            {/* Quick Action Bar: Copy Script / Download / Like / Share */}
            <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={handleCopy}
                  className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg transition-all ${
                    copied
                      ? 'bg-emerald-600 text-white shadow-emerald-600/30 scale-105'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-zinc-950 shadow-emerald-500/20'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Script Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Full Script</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleDownloadLua}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-3.5 py-2.5 rounded-xl font-semibold text-sm border border-zinc-700 flex items-center gap-2 transition-colors"
                  title="Download .lua file"
                >
                  <Download className="w-4 h-4 text-zinc-400" />
                  <span>.LUA</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleLike}
                  className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border flex items-center gap-1.5 transition-all ${
                    liked
                      ? 'bg-rose-950/50 border-rose-600 text-rose-400'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${liked ? 'fill-current text-rose-400' : 'text-zinc-400'}`} />
                  <span>{(post.likes + (liked ? 1 : 0)).toLocaleString()}</span>
                </button>

                <button
                  onClick={handleShare}
                  className="px-3 py-2 rounded-xl text-xs sm:text-sm font-medium bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700 flex items-center gap-1.5 transition-all"
                  title="Share link"
                >
                  {shareCopied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400 font-semibold">Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-zinc-400" />
                      <span>Share</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Description & Overview */}
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" /> About This Script
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/60">
                {post.description}
              </p>
            </div>

            {/* Features Checklist if available */}
            {post.features && post.features.length > 0 && (
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Key Features & Capabilities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {post.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-3 text-xs sm:text-sm text-zinc-200 flex items-start gap-2.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Compatible Executors */}
            {post.executors && post.executors.length > 0 && (
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white mb-2">
                  Verified Compatible Executors
                </h2>
                <div className="flex flex-wrap gap-2">
                  {post.executors.map((exec) => (
                    <div
                      key={exec}
                      className="bg-zinc-800 text-zinc-200 text-xs font-semibold px-3 py-1.5 rounded-lg border border-zinc-700 flex items-center gap-1.5"
                    >
                      <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                      {exec}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Lua Code Box / Hubs */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" /> {allHubs.length > 1 ? `${allHubs.length} Available Script Hubs` : 'Script Code (Lua / Loadstring)'}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowRaw(!showRaw)}
                    className="text-xs text-zinc-400 hover:text-white px-2.5 py-1 rounded bg-zinc-800 border border-zinc-700 transition-colors"
                  >
                    {showRaw ? 'Styled View' : 'Raw Text'}
                  </button>
                  <button
                    onClick={handleCopy}
                    className="text-xs text-emerald-400 hover:text-emerald-300 px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-500/40 flex items-center gap-1 transition-colors"
                  >
                    <Copy className="w-3 h-3" /> Copy All / Main
                  </button>
                </div>
              </div>

              {/* If multiple hubs exist */}
              {allHubs.length > 1 ? (
                <div className="space-y-3">
                  {allHubs.map((hub, idx) => (
                    <div key={idx} className="bg-[#0b0f15] border border-zinc-800 rounded-xl p-3.5 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-400 font-mono">
                          {hub.name.startsWith('--') ? hub.name : `-- ${idx + 1}. ${hub.name}`}
                        </span>
                        <button
                          onClick={() => handleCopyHub(hub.code, idx)}
                          className={`text-xs px-3 py-1 rounded-lg border font-semibold flex items-center gap-1.5 transition-all ${
                            copiedHubIdx === idx
                              ? 'bg-emerald-600 text-white border-emerald-500'
                              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700'
                          }`}
                        >
                          {copiedHubIdx === idx ? (
                            <>
                              <Check className="w-3 h-3" /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> Copy Script
                            </>
                          )}
                        </button>
                      </div>
                      <code className="text-xs font-mono text-zinc-300 bg-black/60 p-2.5 rounded-lg block overflow-x-auto border border-zinc-900 select-all">
                        {hub.code}
                      </code>
                    </div>
                  ))}
                </div>
              ) : (
                /* Code Display */
                <div className="relative rounded-xl overflow-hidden border border-zinc-800 bg-[#0d1117]">
                  {showRaw ? (
                    <textarea
                      readOnly
                      value={post.scriptCode}
                      rows={8}
                      className="w-full bg-[#0d1117] text-emerald-400 font-mono text-xs sm:text-sm p-4 focus:outline-none resize-none selection:bg-emerald-500/30"
                    />
                  ) : (
                    <div className="max-h-72 overflow-y-auto p-4 font-mono text-xs sm:text-sm text-zinc-200">
                      <pre className="flex">
                        <div className="select-none text-zinc-600 text-right pr-4 border-r border-zinc-800">
                          {codeLines.map((_, i) => (
                            <div key={i}>{i + 1}</div>
                          ))}
                        </div>
                        <code className="pl-4 text-emerald-300 block overflow-x-auto whitespace-pre-wrap break-all">
                          {post.scriptCode}
                        </code>
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Step by step execution tutorial */}
            <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 sm:p-5">
              <h3 className="text-sm sm:text-base font-bold text-white mb-3 flex items-center gap-2">
                <PlayCircle className="w-4 h-4 text-emerald-400" /> How to Execute this Script (Tutorial)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div className="bg-zinc-900/90 p-3 rounded-lg border border-zinc-800">
                  <div className="text-emerald-400 font-bold mb-1">Step 1: Get Executor</div>
                  <p className="text-zinc-400 text-xs">
                    Download a working executor like <strong>Delta</strong>, <strong>Arceus X</strong>, or <strong>Fluxus</strong> on your device.
                  </p>
                </div>
                <div className="bg-zinc-900/90 p-3 rounded-lg border border-zinc-800">
                  <div className="text-emerald-400 font-bold mb-1">Step 2: Copy & Paste</div>
                  <p className="text-zinc-400 text-xs">
                    Click the <strong>Copy Full Script</strong> button above and paste the loadstring into the executor console.
                  </p>
                </div>
                <div className="bg-zinc-900/90 p-3 rounded-lg border border-zinc-800">
                  <div className="text-emerald-400 font-bold mb-1">Step 3: Inject & Execute</div>
                  <p className="text-zinc-400 text-xs">
                    Join the game, hit <strong>Inject</strong>, then press <strong>Execute</strong> to open the custom in-game GUI!
                  </p>
                </div>
              </div>
            </div>

            {/* Tags footer */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2">
                <span className="text-xs text-zinc-500 font-medium">Tags:</span>
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-zinc-900 text-zinc-400 text-xs px-2.5 py-1 rounded-md border border-zinc-800"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
