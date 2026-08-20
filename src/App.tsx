import React, { useState, useEffect, useMemo } from 'react';
import { 
  Terminal, Search, PlusCircle, Shield, Sparkles, Flame, CheckCircle, 
  Copy, RefreshCw, Filter, Layers, Zap, Info, Smartphone, Monitor, Lock, 
  BookOpen, Compass, Trophy
} from 'lucide-react';
import { ScriptPost, CategoryType, SiteStats } from './types';
import { Navbar } from './components/Navbar';
import { ScriptCard } from './components/ScriptCard';
import { ScriptDetailModal } from './components/ScriptDetailModal';
import { ArticlePageView } from './components/ArticlePageView';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminPostModal } from './components/AdminPostModal';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { InfoModal, InfoModalType } from './components/InfoModal';
import { SuggestScriptModal } from './components/SuggestScriptModal';
import { AdminSuggestionsModal } from './components/AdminSuggestionsModal';
import { DonationModal } from './components/DonationModal';
import { DonationCard } from './components/DonationCard';
import { AIAssistantWidget } from './components/AIAssistantWidget';
import { AntiBotShieldModal } from './components/AntiBotShieldModal';
import { CaptchaGatewayScreen } from './components/CaptchaGatewayScreen';
import { ProofImageModal } from './components/ProofImageModal';
import { CyberDeleteModal } from './components/CyberDeleteModal';
import { GuidePageView } from './components/GuidePageView';
import { CustomCursor } from './components/CustomCursor';
import { ScriptSuggestion, DonationConfig } from './types';
import { autoDetectScriptDetails } from './utils/scriptAutoDetector';
import { getScriptsFromFirestore } from './lib/firebase';

export default function App() {
  const [posts, setPosts] = useState<ScriptPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExecutorFilter, setSelectedExecutorFilter] = useState<string>('All');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'copies'>('latest');

  // Modals & Admin State
  const [selectedPost, setSelectedPost] = useState<ScriptPost | null>(null);
  const [activeArticle, setActiveArticle] = useState<ScriptPost | null>(null);
  const [isGuideViewOpen, setIsGuideViewOpen] = useState(false);
  const [deletingPost, setDeletingPost] = useState<ScriptPost | null>(null);
  const [infoModalType, setInfoModalType] = useState<InfoModalType | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);
  const [isAdminSuggestionsOpen, setIsAdminSuggestionsOpen] = useState(false);
  const [isShieldModalOpen, setIsShieldModalOpen] = useState(false);
  const [isGatewayPassed, setIsGatewayPassed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('scriptpastebin_human_verified') === 'true';
    } catch {
      return false;
    }
  });
  const [editingPost, setEditingPost] = useState<ScriptPost | null>(null);
  const [proofModalPost, setProofModalPost] = useState<ScriptPost | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [stats, setStats] = useState<SiteStats | null>(null);
  
  // Donation Config & Modal State
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [donationConfig, setDonationConfig] = useState<DonationConfig>({
    enabled: true,
    name: 'J.E',
    number: '',
    userId: '',
    note: 'Voluntary tips help keep all Roblox scripts updated, verified, and free 24/7!',
    qrImageUrl: '/src/assets/images/real_gcash_qr_1787075430202.jpg'
  });

  // Show floating toast
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Fetch site config (including GCash donation settings)
  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        if (data.donation) {
          setDonationConfig(data.donation);
        }
      }
    } catch (err) {
      console.error('Failed to fetch site config:', err);
    }
  };

  // Admin: Update GCash donation settings
  const handleUpdateDonationConfig = async (updated: Partial<DonationConfig>): Promise<boolean> => {
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ donation: updated })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.config?.donation) {
          setDonationConfig(data.config.donation);
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to update donation config:', err);
      return false;
    }
  };

  // Fetch scripts from Cloud Firestore
  const fetchPosts = async () => {
    try {
      setLoading(true);
      setFirestoreError(null);
      
      // 1. Fetch from server API (which fetches directly from Firestore Cloud 'scripts' collection)
      const res = await fetch('/api/posts');
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
        return;
      }

      // 2. Direct client fallback using Firebase Web SDK
      const cloudScripts = await getScriptsFromFirestore();
      if (cloudScripts && cloudScripts.length > 0) {
        setPosts(cloudScripts);
        return;
      }

      throw new Error(`Server returned ${res.status}: ${res.statusText}`);
    } catch (err: any) {
      console.error('Failed to fetch scripts from Cloud Firestore:', err);
      // Try direct client SDK one last time if server request failed
      try {
        const directScripts = await getScriptsFromFirestore();
        if (directScripts && directScripts.length > 0) {
          setPosts(directScripts);
          setFirestoreError(null);
          return;
        }
      } catch (directErr: any) {
        console.error('Direct Firestore query error:', directErr);
      }
      setFirestoreError(err?.message || 'Unable to connect to Cloud Firestore. Please check your internet connection or try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch site stats
  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  // Verify stored admin token on load
  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      fetch('/api/admin/verify', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.isValid) {
            setIsAdmin(true);
            setAdminToken(token);
          } else {
            localStorage.removeItem('admin_token');
            setIsAdmin(false);
          }
        })
        .catch(() => {
          setIsAdmin(false);
        });
    }

    fetchPosts();
    fetchStats();
    fetchConfig();

    // Hidden Auto-Sync Mechanism: Silently fetch latest scripts & stats every 5 minutes (300,000 ms)
    const AUTO_SYNC_INTERVAL_MS = 5 * 60 * 1000;
    const autoSyncTimer = setInterval(() => {
      // Silent background fetch without triggering global loading spinners
      fetch('/api/posts')
        .then(res => {
          if (res.ok) return res.json();
          throw new Error('Server fetch error');
        })
        .then((latestScripts: ScriptPost[]) => {
          if (Array.isArray(latestScripts) && latestScripts.length > 0) {
            setPosts(latestScripts);
            setFirestoreError(null);
          }
        })
        .catch(async () => {
          try {
            const direct = await getScriptsFromFirestore();
            if (direct && direct.length > 0) {
              setPosts(direct);
            }
          } catch (e) {}
        });

      // Background refresh for stats
      fetch('/api/stats')
        .then(res => res.ok ? res.json() : null)
        .then(data => { if (data) setStats(data); })
        .catch(() => {});
    }, AUTO_SYNC_INTERVAL_MS);

    // Check URL hash to open specific post or default article
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      fetch('/api/posts')
        .then(r => r.json())
        .then((allPosts: ScriptPost[]) => {
          const match = allPosts.find(p => p.slug === hash || p.id === hash);
          if (match) {
            setActiveArticle(match);
          }
        })
        .catch(() => {});
    }

    return () => {
      clearInterval(autoSyncTimer);
    };
  }, []);

  // Filter and sort posts
  const filteredPosts = useMemo(() => {
    let result = [...posts];

    // Category filter
    if (activeCategory !== 'All') {
      const catLower = activeCategory.toLowerCase();
      result = result.filter(p => {
        const pCat = p.category.toLowerCase();
        if (catLower === 'blox fruits script') {
          return pCat.includes('blox');
        }
        if (catLower === 'executor') {
          return pCat.includes('executor');
        }
        if (catLower === 'scripts') {
          return !pCat.includes('executor');
        }
        return pCat.includes(catLower);
      });
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tags && p.tags.some(t => t.toLowerCase().includes(q))) ||
        (p.executors && p.executors.some(e => e.toLowerCase().includes(q))) ||
        p.scriptCode.toLowerCase().includes(q)
      );
    }

    // Executor filter
    if (selectedExecutorFilter !== 'All') {
      result = result.filter(p => 
        p.executors && p.executors.some(e => e.toLowerCase() === selectedExecutorFilter.toLowerCase())
      );
    }

    // Status filter
    if (selectedStatusFilter !== 'All') {
      if (selectedStatusFilter === 'no_key') {
        result = result.filter(p => p.keyStatus === 'no_key');
      } else {
        result = result.filter(p => p.status === selectedStatusFilter);
      }
    }

    // Sort order
    if (sortBy === 'popular') {
      result.sort((a, b) => (b.views + b.copies * 2) - (a.views + a.copies * 2));
    } else if (sortBy === 'copies') {
      result.sort((a, b) => b.copies - a.copies);
    } else {
      // Latest (pinned on top)
      result.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }

    return result;
  }, [posts, activeCategory, searchQuery, selectedExecutorFilter, selectedStatusFilter, sortBy]);

  // Handle post view increment and open article page
  const handleSelectPost = (post: ScriptPost) => {
    setActiveArticle(post);
    window.location.hash = post.slug || post.id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetch(`/api/posts/${post.id}/view`, { method: 'POST' }).catch(() => {});
    setPosts(prev => prev.map(p => p.id === post.id ? { ...p, views: p.views + 1 } : p));
  };

  // Handle post copy increment
  const handleCopyScript = (post: ScriptPost) => {
    triggerToast(`Copied "${post.title.substring(0, 24)}..." script!`);
    fetch(`/api/posts/${post.id}/copy`, { method: 'POST' }).catch(() => {});
    setPosts(prev => prev.map(p => p.id === post.id ? { ...p, copies: p.copies + 1 } : p));
  };

  // Handle post like
  const handleLikePost = (postId: string) => {
    fetch(`/api/posts/${postId}/like`, { 
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add' })
    }).catch(() => {});
  };

  // Admin: Login success
  const handleAdminLoginSuccess = (token: string) => {
    setIsAdmin(true);
    setAdminToken(token);
    triggerToast('Logged in as Owner/Admin! You can now publish scripts.');
  };

  // Admin: Logout
  const handleLogoutAdmin = () => {
    localStorage.removeItem('admin_token');
    setIsAdmin(false);
    setAdminToken('');
    triggerToast('Admin logged out.');
  };

  // Admin: Save or Edit Post
  const handleSavePost = async (postData: Partial<ScriptPost>): Promise<boolean> => {
    try {
      const isEditing = Boolean(editingPost);
      const url = isEditing ? `/api/admin/posts/${editingPost!.id}` : '/api/admin/posts';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(postData)
      });

      const data = await res.json();
      if (res.ok) {
        triggerToast(isEditing ? 'Script updated successfully!' : 'New script published to website!');
        fetchPosts();
        fetchStats();
        setEditingPost(null);
        return true;
      } else {
        alert(data.error || 'Failed to save post');
        return false;
      }
    } catch (err: any) {
      alert('Error saving post: ' + err.message);
      return false;
    }
  };

  // Admin: Request Delete Post (Opens Awesome Cyber Delete Modal)
  const handleDeletePost = (postId: string) => {
    const target = posts.find(p => p.id === postId) || (activeArticle?.id === postId ? activeArticle : null);
    if (target) {
      setDeletingPost(target);
    }
  };

  // Admin: Execute Cyber Delete from Firestore & State
  const handleConfirmCyberDelete = async (post: ScriptPost) => {
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });

      if (res.ok) {
        triggerToast(`🔥 Obliterated "${post.title.substring(0, 20)}..." from Firestore!`);
        setPosts(prev => prev.filter(p => p.id !== post.id));
        if (activeArticle && activeArticle.id === post.id) {
          setActiveArticle(null);
          window.location.hash = '';
        }
        if (selectedPost && selectedPost.id === post.id) {
          setSelectedPost(null);
        }
        fetchStats();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to delete script document');
      }
    } catch (err: any) {
      alert('Failed to delete script: ' + err.message);
    }
  };

  // Admin: Trigger Edit Post
  const handleOpenEditPost = (post: ScriptPost) => {
    setEditingPost(post);
    setIsPostModalOpen(true);
  };

  // Admin: Trigger New Post
  const handleOpenNewPost = () => {
    setEditingPost(null);
    setIsPostModalOpen(true);
  };

  // Admin: Create new post from a user suggestion
  const handleCreatePostFromSuggestion = (sug: ScriptSuggestion) => {
    const rawDetected = autoDetectScriptDetails(
      `${sug.gameName}\n${sug.requestedFeatures}\n${sug.scriptLinkOrNotes || ''}`,
      `${sug.gameName} Script No Key (2026)`
    );

    setEditingPost({
      id: '',
      title: `${sug.gameName} Script No Key (2026)`,
      slug: sug.gameName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-script',
      category: rawDetected.category || 'Scripts',
      imageUrl: rawDetected.imageUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200&auto=format&fit=crop',
      description: `${sug.gameName.toUpperCase()} Script Hub 2026 - ${sug.requestedFeatures}. Working on Mobile and PC executors without key.`,
      scriptCode: sug.scriptLinkOrNotes ? `-- Source: ${sug.scriptLinkOrNotes}\nloadstring(game:HttpGet("https://raw.githubusercontent.com/..."))()` : `loadstring(game:HttpGet("https://raw.githubusercontent.com/..."))()`,
      scriptHubs: [
        {
          id: 'hub-1',
          name: `-- 1. ${sug.gameName.toUpperCase()} HUB (No Key)`,
          code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/..."))()`
        }
      ],
      status: 'working',
      keyStatus: rawDetected.keyStatus || 'no_key',
      executors: rawDetected.executors || ['Delta', 'Fluxus', 'Arceus X', 'Codex', 'Wave'],
      tags: rawDetected.tags.length > 0 ? rawDetected.tags : [sug.gameName, 'Roblox', 'Script', 'No Key', 'Auto Farm'],
      author: 'Admin',
      isPinned: false,
      views: 1,
      copies: 0,
      likes: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      features: rawDetected.features.length > 0 ? rawDetected.features : sug.requestedFeatures.split(/[,•\n]+/).map(f => f.trim()).filter(Boolean),
      mobileSupported: true,
      pcSupported: true
    });
    setIsPostModalOpen(true);
    triggerToast(`Loaded "${sug.gameName}" & auto-detected highlights into post editor!`);
  };

  const categoriesList = [
    'All',
    'Blox Fruits Script',
    'Executor',
    'Scripts',
    'Blade Ball',
    'Arsenal'
  ];

  const executorList = ['All', 'Delta', 'Fluxus', 'Arceus X', 'Codex', 'Wave', 'Solara'];

  // Pre-entry hCaptcha / Cloudflare-style Anti-Bot Gate
  if (!isGatewayPassed) {
    return <CaptchaGatewayScreen onVerified={() => setIsGatewayPassed(true)} />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white font-semibold text-xs sm:text-sm px-4 py-3 rounded-xl shadow-2xl shadow-emerald-950 flex items-center gap-2.5 animate-in slide-in-from-bottom-5 border border-emerald-400/30">
          <CheckCircle className="w-4 h-4 text-emerald-100 stroke-[2.5]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setActiveArticle(null);
          setIsGuideViewOpen(false);
          window.location.hash = '';
        }}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (q) {
            setActiveArticle(null);
            setIsGuideViewOpen(false);
          }
        }}
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setIsLoginModalOpen(true)}
        onOpenNewPost={handleOpenNewPost}
        onLogoutAdmin={handleLogoutAdmin}
        onOpenChangePassword={() => setIsChangePasswordOpen(true)}
        onOpenSuggestModal={() => setIsSuggestModalOpen(true)}
        onOpenAdminSuggestions={() => setIsAdminSuggestionsOpen(true)}
        onOpenDonation={() => setIsDonationModalOpen(true)}
        onOpenGuide={() => {
          setIsGuideViewOpen(true);
          setActiveArticle(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Main Content Area: Guide View, Article View, or Home Grid */}
      {isGuideViewOpen ? (
        <GuidePageView
          onBackToHome={() => setIsGuideViewOpen(false)}
          onExploreScripts={() => {
            setIsGuideViewOpen(false);
            setActiveCategory('All');
          }}
        />
      ) : activeArticle ? (
        <ArticlePageView
          post={activeArticle}
          allPosts={posts}
          onBack={() => {
            setActiveArticle(null);
            window.location.hash = '';
          }}
          onSelectPost={handleSelectPost}
          onCopyScript={handleCopyScript}
          isAdmin={isAdmin}
          onEditPost={handleOpenEditPost}
          onDeletePost={handleDeletePost}
          onOpenInfoModal={(type) => setInfoModalType(type)}
          donationConfig={donationConfig}
          onOpenDonation={() => setIsDonationModalOpen(true)}
          onTriggerToast={triggerToast}
        />
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        
        {/* Hero Section Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 p-6 sm:p-8 mb-6 shadow-2xl">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-8 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Verified Working Roblox Scripts & Mobile Executors</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                ScriptPastebin Hub
              </h1>
              <p className="mt-2 text-sm sm:text-base text-zinc-400 leading-relaxed">
                Browse, search, and 1-click copy clean Lua loadstrings for Blox Fruits, Blade Ball, executors, and trending Roblox games.
              </p>
            </div>

            {/* Quick Stats Cards */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="flex-1 md:flex-none bg-zinc-950/80 border border-zinc-800/80 rounded-2xl p-4 text-center min-w-[110px]">
                <div className="text-lg sm:text-2xl font-extrabold text-emerald-400">
                  {stats?.totalScripts || posts.length}
                </div>
                <div className="text-[11px] text-zinc-500 font-medium">Scripts & Tools</div>
              </div>
              <div className="flex-1 md:flex-none bg-zinc-950/80 border border-zinc-800/80 rounded-2xl p-4 text-center min-w-[110px]">
                <div className="text-lg sm:text-2xl font-extrabold text-sky-400">
                  {(stats?.totalCopies || 48000).toLocaleString()}
                </div>
                <div className="text-[11px] text-zinc-500 font-medium">Times Copied</div>
              </div>
              <div className="flex-1 md:flex-none bg-zinc-950/80 border border-zinc-800/80 rounded-2xl p-4 text-center min-w-[110px]">
                <div className="text-lg sm:text-2xl font-extrabold text-amber-400">
                  100%
                </div>
                <div className="text-[11px] text-zinc-500 font-medium">Free Access</div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Voluntary GCash QR Tip Banner */}
        <div className="mb-6">
          <DonationCard
            donationConfig={donationConfig}
            onOpenModal={() => setIsDonationModalOpen(true)}
            onTriggerToast={triggerToast}
          />
        </div>

        {/* Filters and Controls Bar */}
        <div className="space-y-4 mb-8">
          {/* Category Chips Bar */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
            <div className="flex items-center gap-2">
              {categoriesList.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                      : 'bg-zinc-900/90 text-zinc-300 hover:bg-zinc-800 hover:text-white border border-zinc-800'
                  }`}
                >
                  {cat === 'All' ? '⚡ All Categories' : cat}
                </button>
              ))}
            </div>

            {isAdmin && (
              <button
                onClick={handleOpenNewPost}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm whitespace-nowrap ml-auto"
              >
                <PlusCircle className="w-4 h-4" /> Add Post
              </button>
            )}
          </div>

          {/* Sub-Filters: Executor, Key Status, Sorting */}
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-4">
            
            {/* Left: Executor and Status filters */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
              <span className="text-zinc-500 font-medium flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Filter by:
              </span>

              {/* Executor dropdown/chips */}
              <select
                value={selectedExecutorFilter}
                onChange={(e) => setSelectedExecutorFilter(e.target.value)}
                className="bg-zinc-950 text-zinc-200 text-xs px-2.5 py-1.5 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500"
              >
                <option value="All">All Executors</option>
                <option value="Delta">Delta</option>
                <option value="Fluxus">Fluxus</option>
                <option value="Arceus X">Arceus X</option>
                <option value="Codex">Codex</option>
                <option value="Wave">Wave</option>
                <option value="Solara">Solara</option>
              </select>

              {/* Status filter */}
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="bg-zinc-950 text-zinc-200 text-xs px-2.5 py-1.5 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500"
              >
                <option value="All">All Statuses</option>
                <option value="working">🟢 Working Only</option>
                <option value="no_key">🛡️ No Key Required</option>
                <option value="updated">⚡ Recently Updated</option>
                <option value="hot">🔥 Hot Hubs</option>
              </select>

              {/* Reset button if filter active */}
              {(selectedExecutorFilter !== 'All' || selectedStatusFilter !== 'All' || searchQuery) && (
                <button
                  onClick={() => {
                    setSelectedExecutorFilter('All');
                    setSelectedStatusFilter('All');
                    setSearchQuery('');
                  }}
                  className="text-emerald-400 hover:text-emerald-300 underline font-medium text-xs ml-1"
                >
                  Reset filters
                </button>
              )}
            </div>

            {/* Right: Sort controls */}
            <div className="flex items-center gap-2 text-xs ml-auto">
              <span className="text-zinc-500 font-medium">Sort:</span>
              <button
                onClick={() => setSortBy('latest')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  sortBy === 'latest' ? 'bg-zinc-800 text-emerald-400 font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Latest
              </button>
              <button
                onClick={() => setSortBy('popular')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  sortBy === 'popular' ? 'bg-zinc-800 text-emerald-400 font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Most Popular
              </button>
              <button
                onClick={() => setSortBy('copies')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  sortBy === 'copies' ? 'bg-zinc-800 text-emerald-400 font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Most Copied
              </button>
            </div>

          </div>
        </div>

        {/* Firestore Connection Error Notice */}
        {firestoreError && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-950/40 border border-rose-800/80 text-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-rose-900/60 border border-rose-700/50 flex items-center justify-center flex-shrink-0">
                <Info className="w-4 h-4 text-rose-300" />
              </div>
              <div>
                <div className="text-sm font-bold text-rose-100">Cloud Firestore Connection Notice</div>
                <div className="text-xs text-rose-300/90">{firestoreError}</div>
              </div>
            </div>
            <button
              onClick={() => fetchPosts()}
              className="px-3.5 py-1.5 rounded-xl bg-rose-800 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors self-end sm:self-auto"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry Sync
            </button>
          </div>
        )}

        {/* Results Counter */}
        <div className="flex items-center justify-between mb-4 px-1">
          <div className="text-xs sm:text-sm font-semibold text-zinc-400">
            Showing <span className="text-white font-bold">{filteredPosts.length}</span> {activeCategory === 'All' ? 'scripts & tools' : activeCategory}
          </div>
        </div>

        {/* Posts Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-12">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-zinc-900/60 animate-pulse border border-zinc-800/60" />
            ))}
          </div>
        ) : filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <ScriptCard
                key={post.id}
                post={post}
                onSelectPost={handleSelectPost}
                onCopyScript={handleCopyScript}
                onLikePost={handleLikePost}
                onViewProof={(p) => setProofModalPost(p)}
                isAdmin={isAdmin}
                onEditPost={handleOpenEditPost}
                onDeletePost={handleDeletePost}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16 px-4 bg-zinc-900/40 rounded-3xl border border-zinc-800/80 my-4">
            <Terminal className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white mb-1">No scripts found</h3>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto mb-4">
              {searchQuery
                ? `No scripts matched your search "${searchQuery}". Try different keywords or reset your filters.`
                : 'No scripts published in this category yet.'}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                  setSelectedExecutorFilter('All');
                  setSelectedStatusFilter('All');
                }}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-xl transition-colors"
              >
                Clear all filters
              </button>
              {isAdmin && (
                <button
                  onClick={handleOpenNewPost}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  + Add First Script
                </button>
              )}
            </div>
          </div>
        )}

        {/* Bottom Suggestion Callout Banner */}
        <div className="mt-12 mb-4 bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 mx-auto sm:mx-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                Can't find your Roblox game or favorite script hub?
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-xl">
                Submit a request or script link! The admin reviews requests regularly and will add tested, working hubs for you.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSuggestModalOpen(true)}
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-950/40 transition-all hover:scale-[1.02] flex items-center justify-center gap-2 shrink-0"
          >
            <span>💡 Request / Suggest a Script</span>
          </button>
        </div>

        </main>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-800/80 bg-zinc-950/95 py-10 px-4 sm:px-6 text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 font-bold text-zinc-200">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Terminal className="w-4 h-4" />
              </div>
              <span className="text-sm font-extrabold tracking-tight text-white">ScriptPastebin</span>
              <span className="text-zinc-700">•</span>
              <span className="text-zinc-400 font-medium">Free Roblox Scripts & Multi-Hub Vault</span>
            </div>

            {/* Legal / Info Links */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-zinc-400">
              <button onClick={() => setInfoModalType('about')} className="hover:text-emerald-400 transition-colors">
                About Us
              </button>
              <button onClick={() => setInfoModalType('contact')} className="hover:text-emerald-400 transition-colors">
                Contact Us
              </button>
              <button onClick={() => setIsDonationModalOpen(true)} className="text-blue-400 hover:text-blue-300 transition-colors font-bold flex items-center gap-1">
                <span>☕</span> Tip / Donate (GCash)
              </button>
              <button onClick={() => setIsSuggestModalOpen(true)} className="text-amber-400 hover:text-amber-300 transition-colors font-bold">
                💡 Suggest a Script
              </button>
              <button 
                onClick={() => setIsShieldModalOpen(true)} 
                className="text-emerald-400 hover:text-emerald-300 transition-colors font-semibold flex items-center gap-1 bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-1 rounded-lg text-xs"
              >
                <Shield className="w-3.5 h-3.5" /> Anti-Bot Shield (Active)
              </button>
              <button onClick={() => setInfoModalType('privacy')} className="hover:text-emerald-400 transition-colors">
                Privacy Policy
              </button>
              <button onClick={() => setInfoModalType('disclaimer')} className="hover:text-emerald-400 transition-colors">
                Disclaimer
              </button>
              <button onClick={() => setInfoModalType('dmca')} className="hover:text-emerald-400 transition-colors">
                DMCA
              </button>
            </div>

            <div className="flex items-center gap-3 text-zinc-400">
              {!isAdmin ? (
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-zinc-300"
                >
                  <Lock className="w-3.5 h-3.5" /> Admin Login
                </button>
              ) : (
                <span className="text-emerald-400 font-semibold flex items-center gap-1.5 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1.5 rounded-lg">
                  <Shield className="w-3.5 h-3.5" /> Owner Mode
                </span>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-zinc-500 text-[11px]">
            <p>© {new Date().getFullYear()} ScriptPastebin. All rights reserved.</p>
            <p>Roblox is a registered trademark of Roblox Corporation. We are not affiliated with or endorsed by Roblox.</p>
          </div>
        </div>
      </footer>

      {/* Info / Legal Modal */}
      <InfoModal
        type={infoModalType}
        isOpen={infoModalType !== null}
        onClose={() => setInfoModalType(null)}
      />

      {/* Voluntary GCash Donation / Tip Modal */}
      <DonationModal
        isOpen={isDonationModalOpen}
        onClose={() => setIsDonationModalOpen(false)}
        donationConfig={donationConfig}
        isAdmin={isAdmin}
        onUpdateConfig={handleUpdateDonationConfig}
        onTriggerToast={triggerToast}
      />

      {/* Suggest Script Modal for Visitors */}
      <SuggestScriptModal
        isOpen={isSuggestModalOpen}
        onClose={() => setIsSuggestModalOpen(false)}
        onSubmitSuccess={(msg) => triggerToast(msg)}
      />

      {/* Admin Suggestions Management Modal */}
      <AdminSuggestionsModal
        isOpen={isAdminSuggestionsOpen}
        onClose={() => setIsAdminSuggestionsOpen(false)}
        adminToken={adminToken}
        onCreatePostFromSuggestion={handleCreatePostFromSuggestion}
        triggerToast={triggerToast}
      />

      {/* Script Detail Modal */}
      <ScriptDetailModal
        post={selectedPost}
        isOpen={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
        onCopyScript={handleCopyScript}
        onLikePost={handleLikePost}
      />

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* Admin Create/Edit Post Modal */}
      <AdminPostModal
        isOpen={isPostModalOpen}
        onClose={() => {
          setIsPostModalOpen(false);
          setEditingPost(null);
        }}
        onSave={handleSavePost}
        editingPost={editingPost}
        adminToken={adminToken}
      />

      {/* Admin Change Password Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        adminToken={adminToken}
      />

      {/* Floating AI Bot Assistant */}
      <AIAssistantWidget />

      {/* Anti-Bot Security Shield Modal */}
      <AntiBotShieldModal
        isOpen={isShieldModalOpen}
        onClose={() => setIsShieldModalOpen(false)}
      />

      {/* 🛡️ Verification Proof & Legit Screenshot Inspection Modal */}
      <ProofImageModal
        post={proofModalPost}
        isOpen={Boolean(proofModalPost)}
        onClose={() => setProofModalPost(null)}
        onCopyScript={handleCopyScript}
      />

      {/* 💥 Cyber/Badass Delete Confirmation Modal */}
      <CyberDeleteModal
        post={deletingPost}
        isOpen={Boolean(deletingPost)}
        onClose={() => setDeletingPost(null)}
        onConfirmDelete={handleConfirmCyberDelete}
      />

      {/* ✨ Futuristic Neon Cyber Cursor with Interactive States */}
      <CustomCursor />

    </div>
  );
}
