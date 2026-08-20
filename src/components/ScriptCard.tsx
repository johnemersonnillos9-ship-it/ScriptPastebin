import React, { useState } from 'react';
import { 
  Copy, Check, Eye, Heart, Smartphone, Monitor, ShieldCheck, 
  Sparkles, Pin, Edit3, Trash2, Code2, Clock, CheckCircle2, Camera
} from 'lucide-react';
import { ScriptPost } from '../types';

interface ScriptCardProps {
  post: ScriptPost;
  onSelectPost: (post: ScriptPost) => void;
  onCopyScript: (post: ScriptPost) => void;
  onLikePost?: (postId: string) => void;
  onViewProof?: (post: ScriptPost) => void;
  isAdmin?: boolean;
  onEditPost?: (post: ScriptPost) => void;
  onDeletePost?: (postId: string) => void;
}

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

export const ScriptCard: React.FC<ScriptCardProps> = ({
  post,
  onSelectPost,
  onCopyScript,
  onLikePost,
  onViewProof,
  isAdmin,
  onEditPost,
  onDeletePost
}) => {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [imageError, setImageError] = useState(false);

  const isVerified = post.isVerifiedLegit !== false; // Default true or explicit

  const relativeUpdated = getRelativeTime(post.updatedAt || post.createdAt);
  const fullUpdatedDate = new Date(post.updatedAt || post.createdAt || Date.now()).toLocaleString();

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(post.scriptCode);
    setCopied(true);
    onCopyScript(post);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleViewProof = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onViewProof) {
      onViewProof(post);
    } else {
      onSelectPost(post);
    }
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLiked(!liked);
    if (onLikePost) {
      onLikePost(post.id);
    }
  };

  const getStatusBadge = () => {
    switch (post.status) {
      case 'working':
        return <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">🟢 Working</span>;
      case 'updated':
        return <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">⚡ Updated</span>;
      case 'hot':
        return <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">🔥 Hot Hub</span>;
      case 'testing':
        return <span className="bg-purple-500/20 text-purple-400 border border-purple-500/30 text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">🧪 Testing</span>;
      case 'patched':
        return <span className="bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">⚠️ Patched</span>;
      default:
        return null;
    }
  };

  const fallbackImage = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80';

  return (
    <div 
      onClick={() => onSelectPost(post)}
      className="group relative bg-zinc-900/90 hover:bg-zinc-900 border border-zinc-800/90 hover:border-emerald-500/40 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col cursor-pointer shadow-lg hover:shadow-xl hover:shadow-emerald-950/30 hover:-translate-y-1 animate-fadeInUp"
    >
      {/* Top Banner Image Container */}
      <div className="relative h-48 w-full bg-zinc-950 overflow-hidden">
        <img
          src={imageError ? fallbackImage : (post.imageUrl || fallbackImage)}
          alt={post.title}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-black/40" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="bg-black/70 backdrop-blur-md text-zinc-200 text-xs font-semibold px-2.5 py-1 rounded-md border border-white/10">
              {post.category}
            </span>
            {post.isPinned && (
              <span className="bg-amber-500/90 text-black text-xs font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md">
                <Pin className="w-3 h-3 fill-current" /> Pinned
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {getStatusBadge()}
          </div>
        </div>

        {/* Key System Badge Overlay */}
        <div className="absolute bottom-2.5 left-3 flex items-center gap-2">
          {post.keyStatus === 'no_key' ? (
            <span className="bg-emerald-950/80 backdrop-blur-sm text-emerald-300 text-[11px] font-bold px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" /> NO KEY
            </span>
          ) : (
            <span className="bg-zinc-900/80 backdrop-blur-sm text-zinc-300 text-[11px] font-medium px-2 py-0.5 rounded border border-zinc-700">
              🔑 Key System
            </span>
          )}

          {/* Platform icons */}
          <div className="flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-zinc-300 text-[11px]">
            {post.mobileSupported && <Smartphone className="w-3 h-3 text-emerald-400" title="Mobile Supported" />}
            {post.pcSupported && <Monitor className="w-3 h-3 text-sky-400" title="PC Supported" />}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Metadata Row: Last Updated Timestamp & Author & Legit Badge */}
          <div className="flex items-center justify-between text-[11px] mb-2 text-zinc-400 flex-wrap gap-1.5">
            <span 
              className="inline-flex items-center gap-1 text-emerald-400/90 font-medium bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20"
              title={`Last Updated: ${fullUpdatedDate}`}
            >
              <Clock className="w-3 h-3 text-emerald-400" />
              <span>Updated {relativeUpdated}</span>
            </span>

            {isVerified ? (
              <button
                type="button"
                onClick={handleViewProof}
                className="inline-flex items-center gap-1 bg-gradient-to-r from-emerald-950/90 to-teal-950/90 hover:from-emerald-900 hover:to-teal-900 text-emerald-300 hover:text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/40 shadow-sm transition-all hover:scale-105"
                title="Click to inspect verified screenshot proof"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-400 fill-emerald-500/20" />
                <span>100% LEGIT</span>
                {post.proofImageUrl && <Camera className="w-2.5 h-2.5 text-teal-300 ml-0.5" />}
              </button>
            ) : (
              <span className="text-zinc-500 text-[11px]">
                by <span className="text-zinc-400 font-medium">{post.author || 'Admin'}</span>
              </span>
            )}
          </div>

          {/* Post Title */}
          <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
            {post.title}
          </h3>

          {/* Post Description */}
          <p className="mt-2 text-xs sm:text-sm text-zinc-400 line-clamp-2 leading-relaxed">
            {post.description}
          </p>

          {/* Executor tags */}
          {post.executors && post.executors.length > 0 && (
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-zinc-500 font-medium mr-1">Executors:</span>
              {post.executors.slice(0, 4).map((exec) => (
                <span
                  key={exec}
                  className="bg-zinc-800/80 text-zinc-300 text-[11px] font-medium px-2 py-0.5 rounded border border-zinc-700/60"
                >
                  {exec}
                </span>
              ))}
              {post.executors.length > 4 && (
                <span className="text-[11px] text-zinc-500 font-medium">
                  +{post.executors.length - 4} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Card Footer: Stats & Fast Copy Button */}
        <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2">
          {/* Stats */}
          <div className="flex items-center gap-3 text-zinc-400 text-xs">
            <span className="flex items-center gap-1" title="Views">
              <Eye className="w-3.5 h-3.5 text-zinc-500" />
              {post.views.toLocaleString()}
            </span>
            <span className="flex items-center gap-1" title="Copies">
              <Code2 className="w-3.5 h-3.5 text-zinc-500" />
              {post.copies.toLocaleString()}
            </span>
            <button
              onClick={handleLike}
              className={`flex items-center gap-1 transition-colors hover:text-rose-400 ${
                liked ? 'text-rose-400 font-medium' : 'text-zinc-500'
              }`}
              title="Like"
            >
              <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
              {(post.likes + (liked ? 1 : 0)).toLocaleString()}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {isAdmin && (
              <div className="flex items-center gap-1 mr-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onEditPost && onEditPost(post)}
                  className="p-1.5 text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
                  title="Edit Script"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeletePost && onDeletePost(post.id)}
                  className="p-1.5 text-zinc-400 hover:text-rose-400 bg-zinc-800 hover:bg-rose-950/40 rounded-lg transition-colors"
                  title="Delete Script"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Quick Copy button */}
            <button
              onClick={handleCopy}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
                copied
                  ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                  : 'bg-zinc-800 hover:bg-emerald-600 text-zinc-200 hover:text-white border border-zinc-700 hover:border-emerald-500'
              }`}
              title="Quick Copy Script Code"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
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
        </div>
      </div>
    </div>
  );
};
