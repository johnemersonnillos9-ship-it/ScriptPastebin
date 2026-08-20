import React, { useState } from 'react';
import { 
  ArrowLeft, Copy, Check, Download, Heart, Eye, Share2, 
  Search, ShieldCheck, Terminal, Smartphone, Monitor, Flame, 
  Calendar, User, Tag, Sparkles, ExternalLink, Lock, Shield, Clock,
  CheckCircle2, Camera, ZoomIn, X, Trash2
} from 'lucide-react';
import { ScriptPost, DonationConfig } from '../types';
import { parseScriptHubs } from '../utils/hubParser';
import { DonationCard } from './DonationCard';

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

interface ArticlePageViewProps {
  post: ScriptPost;
  allPosts: ScriptPost[];
  onBack: () => void;
  onSelectPost: (post: ScriptPost) => void;
  onCopyScript: (post: ScriptPost, specificCode?: string) => void;
  onLikePost?: (postId: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  isAdmin?: boolean;
  onEditPost?: (post: ScriptPost) => void;
  onDeletePost?: (postId: string) => void;
  onOpenInfoModal?: (type: 'about' | 'contact' | 'privacy' | 'disclaimer' | 'dmca') => void;
  donationConfig?: DonationConfig;
  onOpenDonation?: () => void;
  onTriggerToast?: (msg: string) => void;
}

export const ArticlePageView: React.FC<ArticlePageViewProps> = ({
  post,
  allPosts,
  onBack,
  onSelectPost,
  onCopyScript,
  onLikePost,
  searchQuery,
  onSearchChange,
  isAdmin,
  onEditPost,
  onDeletePost,
  onOpenInfoModal,
  donationConfig,
  onOpenDonation,
  onTriggerToast
}) => {
  const [copiedHubIndex, setCopiedHubIndex] = useState<number | null>(null);
  const [copiedMain, setCopiedMain] = useState(false);
  const [liked, setLiked] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [localSearch, setLocalSearch] = useState('');

  // Extract all hubs reliably
  const allHubs = parseScriptHubs(post.scriptCode, post.scriptHubs);

  // Individual copy for a specific hub
  const handleCopyHub = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedHubIndex(index);
    onCopyScript(post, code);
    setTimeout(() => {
      setCopiedHubIndex(null);
    }, 2000);
  };

  // Copy primary script
  const handleCopyMain = () => {
    const codeToCopy = allHubs.length > 0 ? allHubs[0].code : post.scriptCode;
    navigator.clipboard.writeText(codeToCopy);
    setCopiedMain(true);
    onCopyScript(post, codeToCopy);
    setTimeout(() => setCopiedMain(false), 2500);
  };

  const handleDownloadLua = () => {
    const codeToDownload = post.scriptCode || (allHubs.length > 0 ? allHubs.map(h => `${h.name}\n${h.code}`).join('\n\n') : '');
    const element = document.createElement('a');
    const file = new Blob([codeToDownload], { type: 'text/plain' });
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
    if (onLikePost) onLikePost(post.id);
  };

  // Recent posts for right sidebar (excluding current post)
  const sidebarPosts = allPosts
    .filter(p => p.id !== post.id)
    .slice(0, 6);

  const formattedDate = new Date(post.createdAt || Date.now()).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-12 flex flex-col justify-between">
      <div>
        {/* Top Breadcrumb & Back Bar */}
        <div className="border-b border-zinc-800/80 bg-zinc-900/50 backdrop-blur-sm sticky top-[60px] z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white bg-zinc-800/80 hover:bg-zinc-800 px-3 py-1.5 rounded-lg transition-colors border border-zinc-700/60"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Scripts</span>
            </button>

            <div className="flex items-center gap-3 text-xs text-zinc-400">
              <span className="hidden sm:inline">Category:</span>
              <span className="bg-emerald-500/10 text-emerald-400 font-semibold px-2.5 py-1 rounded border border-emerald-500/20">
                {post.category}
              </span>
              {isAdmin && (
                <div className="flex items-center gap-2 pl-2 border-l border-zinc-800">
                  {onEditPost && (
                    <button
                      onClick={() => onEditPost(post)}
                      className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-2.5 py-1 rounded transition-colors"
                    >
                      Edit Post
                    </button>
                  )}
                  {onDeletePost && (
                    <button
                      onClick={() => onDeletePost(post.id)}
                      className="text-xs bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-500/30 px-2.5 py-1 rounded transition-colors flex items-center gap-1 font-semibold"
                      title="Obliterate this post from Firestore"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* ================= LEFT MAIN ARTICLE COLUMN ================= */}
            <main className="lg:col-span-8 space-y-6">
              
              {/* Article Header */}
              <div className="space-y-3">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-snug">
                  {post.title}
                </h1>

                {/* Author & Date metadata line */}
                <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-zinc-400 pb-2 border-b border-zinc-800/60 flex-wrap">
                  <span 
                    className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold bg-emerald-950/50 px-2.5 py-0.5 rounded-md border border-emerald-500/30"
                    title={`Exact update time: ${new Date(post.updatedAt || post.createdAt || Date.now()).toLocaleString()}`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Updated {getRelativeTime(post.updatedAt || post.createdAt)}
                  </span>
                  <span className="flex items-center gap-1.5 text-zinc-300">
                    <Calendar className="w-4 h-4 text-zinc-400" />
                    {formattedDate}
                  </span>
                  <span>by</span>
                  <span className="font-semibold text-emerald-400 flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {post.author || 'Admin'}
                  </span>
                  <span className="text-zinc-600 hidden sm:inline">•</span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-sky-400" />
                    {post.views.toLocaleString()} views
                  </span>
                  <span className="flex items-center gap-1">
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                    {post.copies.toLocaleString()} copies
                  </span>
                </div>
              </div>

              {/* High-Impact Main Thumbnail Banner */}
              <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-2xl relative">
                <img
                  src={post.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80'}
                  alt={post.title}
                  className="w-full h-auto max-h-[480px] object-cover object-center"
                />
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  {post.keyStatus === 'no_key' && (
                    <span className="bg-emerald-600 text-white font-bold text-xs px-3 py-1 rounded-md shadow-lg flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> NO KEY
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Action bar (Copy All, Download Lua, Like, Share) */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-zinc-900/90 border border-zinc-800 rounded-xl">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    onClick={handleCopyMain}
                    className={`px-5 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all shadow-md ${
                      copiedMain
                        ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-emerald-500/20'
                    }`}
                  >
                    {copiedMain ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>Script Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>COPY SCRIPT</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleDownloadLua}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 py-2.5 rounded-lg font-semibold text-sm border border-zinc-700 flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4 text-zinc-400" />
                    <span>Download .lua</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleLike}
                    className={`px-3.5 py-2 rounded-lg text-sm font-semibold border flex items-center gap-1.5 transition-all ${
                      liked
                        ? 'bg-rose-950/60 border-rose-600 text-rose-400'
                        : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:border-zinc-600'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${liked ? 'fill-current text-rose-400' : 'text-zinc-400'}`} />
                    <span>{(post.likes + (liked ? 1 : 0)).toLocaleString()}</span>
                  </button>

                  <button
                    onClick={handleShare}
                    className="px-3.5 py-2 rounded-lg text-sm font-medium bg-zinc-800/80 border border-zinc-700 text-zinc-300 hover:border-zinc-600 flex items-center gap-1.5 transition-all"
                  >
                    {shareCopied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">Link Copied!</span>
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

              {/* 🛡️ 100% VERIFIED LEGIT AUDIT CERTIFICATE & WORKING PROOF */}
              {post.isVerifiedLegit !== false && (
                <div className="bg-gradient-to-br from-emerald-950/40 via-zinc-900 to-teal-950/30 border border-emerald-500/40 rounded-2xl p-5 sm:p-6 shadow-xl shadow-emerald-950/20 space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40 shadow-inner">
                        <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm sm:text-base font-extrabold text-white">
                            Verified Legit &amp; Working Script
                          </span>
                          <span className="bg-emerald-500 text-black text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm">
                            100% TESTED
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400">
                          Tested by <span className="text-emerald-300 font-semibold">{post.verifiedBy || post.author || 'Admin'}</span> on <span className="text-zinc-300 font-medium">{post.verifiedExecutor || (post.executors && post.executors.length > 0 ? post.executors.join(', ') : 'Delta Mobile & PC')}</span>
                        </p>
                      </div>
                    </div>

                    {post.proofImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          const w = window.open('', '_blank');
                          if (w) {
                            w.document.write(`<img src="${post.proofImageUrl}" style="max-width:100%;height:auto;" />`);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 bg-emerald-900/60 hover:bg-emerald-900 text-emerald-200 text-xs font-semibold px-3 py-1.5 rounded-xl border border-emerald-500/40 transition-colors"
                      >
                        <Camera className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Inspect Full Proof</span>
                      </button>
                    )}
                  </div>

                  {/* If custom proof screenshot exists, show preview thumbnail */}
                  {post.proofImageUrl && (
                    <div className="rounded-xl overflow-hidden bg-black border border-emerald-500/30 max-h-72 flex items-center justify-center relative group cursor-pointer"
                      onClick={() => {
                        const imgWin = window.open('', '_blank');
                        if (imgWin) {
                          imgWin.document.write(`<body style="margin:0;background:#09090b;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="${post.proofImageUrl}" style="max-width:96%;max-height:96vh;border-radius:12px;box-shadow:0 20px 50px rgba(0,0,0,0.8);" /></body>`);
                        }
                      }}
                    >
                      <img
                        src={post.proofImageUrl}
                        alt="In-Game Working Proof"
                        className="w-full object-contain max-h-72 group-hover:scale-102 transition-transform duration-300"
                        loading="lazy"
                      />
                      <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-emerald-500/30 text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span>In-Game Verification Screenshot</span>
                      </div>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5 backdrop-blur-[2px]">
                        <ZoomIn className="w-4 h-4 text-emerald-400" />
                        <span>Click to Open Full-Size Screenshot</span>
                      </div>
                    </div>
                  )}

                  {/* Audit Note details */}
                  <div className="bg-zinc-950/60 rounded-xl p-3 border border-emerald-500/20 text-xs text-zinc-300 flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-emerald-300">Verification Audit: </span>
                      <span>{post.verificationNotes || 'Executed successfully in live Roblox servers. Features fully operational, clean UI injection, and keyless / clean loadstring validated.'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Description & Features Box */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="text-sm sm:text-base text-zinc-200 leading-relaxed font-normal whitespace-pre-line">
                  {post.description}
                </div>

                {/* Features List (styled like the screenshot: Feature : • Auto Farm ...) */}
                {post.features && post.features.length > 0 && (
                  <div className="pt-3 border-t border-zinc-800/70 space-y-2">
                    <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wide">
                      Feature :
                    </h3>
                    <ul className="space-y-1.5 text-sm text-zinc-200">
                      {post.features.map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* ================= ALL SCRIPT HUBS LIST ================= */}
              <div className="space-y-4 pt-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  {allHubs.length > 1
                    ? `${allHubs.length} Best ${post.title.replace(/No Key.*/i, '').trim()} (No Key & Key)`
                    : 'Best Script Hub (No Key & Key)'}
                </h2>

                {/* Render every single hub in its own code box with single-click [Copy] button */}
                <div className="space-y-3">
                  {allHubs.map((hub, idx) => {
                    const isCopied = copiedHubIndex === idx;
                    return (
                      <div
                        key={hub.id || idx}
                        className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-3.5 sm:p-4 transition-all shadow-md group"
                      >
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <span className="font-mono text-xs sm:text-sm font-semibold text-emerald-400">
                            {hub.name || `-- Hub #${idx + 1}`}
                          </span>
                          <button
                            onClick={() => handleCopyHub(hub.code, idx)}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
                              isCopied
                                ? 'bg-emerald-600 text-white scale-105'
                                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 group-hover:border-emerald-500/50'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Code snippet display */}
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-850 overflow-x-auto">
                          <code className="text-xs sm:text-sm font-mono text-zinc-300 whitespace-pre break-all block">
                            {hub.code}
                          </code>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ================= STEP & TUTORIAL SECTION ================= */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-white uppercase tracking-wide">
                    Step :
                  </h3>
                  <ol className="list-decimal list-inside space-y-1.5 text-sm text-zinc-300 pl-1">
                    <li>Click <span className="text-emerald-400 font-semibold">COPY</span> button for auto copy script</li>
                    <li>Paste the script into your script application (e.g. Delta, Arceus X, Fluxus, Codex)</li>
                    <li>Run and done</li>
                  </ol>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-zinc-800/60">
                  <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wide">
                    Note :
                  </h3>
                  <p className="text-sm text-zinc-400">
                    1. Watch video or showcase if you need help with execution.
                  </p>
                </div>
              </div>

              {/* Voluntary Tip & Support Developer Card */}
              {donationConfig && onOpenDonation && onTriggerToast && (
                <div className="pt-2">
                  <DonationCard
                    donationConfig={donationConfig}
                    onOpenModal={onOpenDonation}
                    onTriggerToast={onTriggerToast}
                  />
                </div>
              )}

              {/* Tags section */}
              {post.tags && post.tags.length > 0 && (
                <div className="pt-2 flex items-center gap-2 flex-wrap">
                  <Tag className="w-4 h-4 text-zinc-500" />
                  {post.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-zinc-900 text-zinc-400 px-2.5 py-1 rounded-md border border-zinc-800 hover:border-zinc-700 hover:text-zinc-300 transition-colors"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </main>

            {/* ================= RIGHT SIDEBAR ================= */}
            <aside className="lg:col-span-4 space-y-6">
              
              {/* Tip / Support Creator GCash Card */}
              {donationConfig && onOpenDonation && onTriggerToast && (
                <DonationCard
                  donationConfig={donationConfig}
                  onOpenModal={onOpenDonation}
                  onTriggerToast={onTriggerToast}
                />
              )}

              {/* Search Widget */}
              <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-lg">
                <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
                  Search Scripts
                </h3>
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (localSearch.trim() && onSearchChange) {
                      onSearchChange(localSearch.trim());
                      onBack();
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Search script..."
                      value={localSearch}
                      onChange={(e) => setLocalSearch(e.target.value)}
                      className="w-full bg-zinc-950 text-sm text-zinc-200 placeholder-zinc-500 px-3 py-2 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500/60 transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
                  >
                    Search
                  </button>
                </form>
              </div>

              {/* Recent Posts Stack (Matching Screenshot sidebar) */}
              <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg">
                <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider pb-2 border-b border-zinc-800">
                  Recent Posts
                </h3>

                <div className="space-y-4">
                  {sidebarPosts.map((sidePost) => {
                    const sideDate = new Date(sidePost.createdAt || Date.now()).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    });

                    return (
                      <div
                        key={sidePost.id}
                        onClick={() => onSelectPost(sidePost)}
                        className="group cursor-pointer flex flex-col space-y-2 p-2 rounded-xl hover:bg-zinc-800/50 transition-colors border border-transparent hover:border-zinc-700/50"
                      >
                        <div className="relative rounded-lg overflow-hidden h-36 w-full bg-zinc-950 border border-zinc-800">
                          <img
                            src={sidePost.imageUrl}
                            alt={sidePost.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-2 left-2 bg-black/70 text-[10px] font-bold text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
                            {sidePost.category}
                          </span>
                        </div>
                        <div>
                          <h4 className="text-xs sm:text-sm font-bold text-zinc-200 group-hover:text-emerald-400 transition-colors line-clamp-2">
                            {sidePost.title}
                          </h4>
                          <p className="text-[11px] text-zinc-500 mt-1">
                            {sideDate}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Executor Quick Links Banner */}
              <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <Terminal className="w-4 h-4" />
                  <span>Recommended Executors</span>
                </div>
                <p className="text-xs text-zinc-400">
                  All scripts on ScriptPastebin are tested with Delta, Arceus X, Fluxus, and Codex.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {['Delta', 'Arceus X', 'Codex', 'Fluxus'].map((name) => (
                    <div
                      key={name}
                      className="bg-zinc-800/70 border border-zinc-700/60 rounded-lg p-2 text-center text-xs font-semibold text-zinc-200"
                    >
                      {name}
                    </div>
                  ))}
                </div>
              </div>

            </aside>

          </div>
        </div>
      </div>

      {/* Matching Screenshot Footer */}
      <footer className="border-t border-zinc-800/80 bg-zinc-950 py-6 px-4 sm:px-6 text-xs text-zinc-400 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            © 2026 ScriptPastebin. All Rights Reserved.
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center text-zinc-400 text-xs">
            <button
              onClick={() => onOpenInfoModal && onOpenInfoModal('about')}
              className="hover:text-white transition-colors"
            >
              About
            </button>
            <span className="text-zinc-700">|</span>
            <button
              onClick={() => onOpenInfoModal && onOpenInfoModal('contact')}
              className="hover:text-white transition-colors"
            >
              Contact
            </button>
            <span className="text-zinc-700">|</span>
            <button
              onClick={() => onOpenInfoModal && onOpenInfoModal('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <span className="text-zinc-700">|</span>
            <button
              onClick={() => onOpenInfoModal && onOpenInfoModal('disclaimer')}
              className="hover:text-white transition-colors"
            >
              Disclaimer
            </button>
            <span className="text-zinc-700">|</span>
            <button
              onClick={() => onOpenInfoModal && onOpenInfoModal('dmca')}
              className="hover:text-white transition-colors flex items-center gap-1.5"
            >
              <span>DMCA</span>
              <span className="bg-zinc-800 text-[10px] text-zinc-300 font-bold px-1.5 py-0.5 rounded border border-zinc-700 flex items-center gap-0.5">
                <Lock className="w-2.5 h-2.5 text-emerald-400" /> PROTECTED
              </span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

