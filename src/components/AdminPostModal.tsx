import React, { useState, useEffect } from 'react';
import { 
  X, Plus, Trash2, Image as ImageIcon, Sparkles, Upload, 
  Terminal, ShieldCheck, Smartphone, Monitor, Check, Eye, AlertCircle, 
  Layers, Wand2, FileCode, Zap, CheckCircle2
} from 'lucide-react';
import { ScriptPost } from '../types';
import { parseRawScriptText } from '../utils/hubParser';
import { autoDetectScriptDetails } from '../utils/scriptAutoDetector';

interface AdminPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (postData: Partial<ScriptPost>) => Promise<boolean>;
  editingPost?: ScriptPost | null;
  adminToken: string;
}

const PRESET_IMAGES = [
  { name: 'Blox Fruits Hub', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Delta Cyber', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Blade Ball / PVP', url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Neon Anime', url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80' },
  { name: 'FPS / Arsenal', url: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Matrix Code', url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80' }
];

const PRESET_PROOF_IMAGES = [
  { name: 'In-Game GUI Working Proof', url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Delta Executor Screenshot', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Blox Fruits Farm Test Proof', url: '/src/assets/images/blox_fruits_banner_1786990729917.jpg' },
  { name: 'Terminal / Log Execution Proof', url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80' }
];

const AVAILABLE_EXECUTORS = [
  'Delta', 'Fluxus', 'Arceus X', 'Codex', 'Wave', 'Hydrogen', 'Solara', 'KRNL', 'Synapse Z'
];

export const AdminPostModal: React.FC<AdminPostModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingPost,
  adminToken
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Blox Fruits Script');
  const [customCategory, setCustomCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [scriptCode, setScriptCode] = useState('');
  const [status, setStatus] = useState<ScriptPost['status']>('working');
  const [keyStatus, setKeyStatus] = useState<ScriptPost['keyStatus']>('no_key');
  const [executors, setExecutors] = useState<string[]>(['Delta', 'Fluxus', 'Arceus X', 'Codex']);
  const [tagsInput, setTagsInput] = useState('');
  const [author, setAuthor] = useState('Admin');
  const [isPinned, setIsPinned] = useState(false);
  const [mobileSupported, setMobileSupported] = useState(true);
  const [pcSupported, setPcSupported] = useState(true);
  const [isVerifiedLegit, setIsVerifiedLegit] = useState(true);
  const [proofImageUrl, setProofImageUrl] = useState('');
  const [verifiedBy, setVerifiedBy] = useState('Admin');
  const [verifiedExecutor, setVerifiedExecutor] = useState('Delta Mobile & PC');
  const [verifiedDate, setVerifiedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [verificationNotes, setVerificationNotes] = useState('Tested in-game: Execution verified, smooth GUI rendering, 100% working, and zero ban detection.');
  const [features, setFeatures] = useState<string[]>(['Auto Farm & Fast Attack', 'No Key System']);
  const [newFeature, setNewFeature] = useState('');
  const [scriptHubs, setScriptHubs] = useState<{ id?: string; name: string; code: string }[]>([]);
  const [newHubName, setNewHubName] = useState('');
  const [newHubCode, setNewHubCode] = useState('');
  const [bulkHubText, setBulkHubText] = useState('');
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [autoDetectNotice, setAutoDetectNotice] = useState<string | null>(null);
  const [error, setError] = useState('');

  // ⚡ Smart Auto-Detect & Auto-Fill from any raw text or pasted script
  const handleAutoDetectFromInput = (rawText?: string) => {
    const text = (rawText !== undefined ? rawText : scriptCode) || title || '';
    if (!text.trim()) {
      setError('Please enter or paste some script code or text first to auto-detect!');
      return;
    }

    setError('');
    const detected = autoDetectScriptDetails(text, title);

    if (detected.features.length > 0) {
      setFeatures(detected.features);
    }
    if (detected.category && category === 'Blox Fruits Script' && detected.category !== 'Blox Fruits Script') {
      setCategory(detected.category);
    } else if (detected.category && !category) {
      setCategory(detected.category);
    }
    if (detected.keyStatus) {
      setKeyStatus(detected.keyStatus);
    }
    if (detected.status) {
      setStatus(detected.status);
    }
    if (detected.tags.length > 0 && (!tagsInput || tagsInput.includes('Roblox, Script, No Key, Mobile'))) {
      setTagsInput(detected.tags.join(', '));
    }
    if (detected.executors.length > 0) {
      setExecutors(detected.executors);
    }
    if (detected.scriptHubs.length > 1) {
      setScriptHubs(detected.scriptHubs);
    }
    if (!description || description === 'No description provided.') {
      setDescription(detected.description || '');
    }
    if (!title && detected.title) {
      setTitle(detected.title);
    }
    if (detected.imageUrl && (imageUrl === PRESET_IMAGES[0].url || !imageUrl)) {
      setImageUrl(detected.imageUrl);
    }

    setAutoDetectNotice(`⚡ Auto-detected: ${detected.features.length} Highlights, ${detected.keyStatus === 'no_key' ? 'No Key' : 'Key System'}, ${detected.scriptHubs.length > 1 ? `${detected.scriptHubs.length} Hubs` : 'Working Script'}!`);
    setTimeout(() => setAutoDetectNotice(null), 4000);
  };

  useEffect(() => {
    if (editingPost) {
      setTitle(editingPost.title || '');
      setCategory(editingPost.category || 'Blox Fruits Script');
      setImageUrl(editingPost.imageUrl || '');
      setDescription(editingPost.description || '');
      setScriptCode(editingPost.scriptCode || '');
      
      // If editing post had scriptHubs or multi-hub text
      if (editingPost.scriptHubs && editingPost.scriptHubs.length > 0) {
        setScriptHubs(editingPost.scriptHubs);
      } else if (editingPost.scriptCode) {
        const parsed = parseRawScriptText(editingPost.scriptCode);
        if (parsed.length > 1) {
          setScriptHubs(parsed);
        } else {
          setScriptHubs([]);
        }
      } else {
        setScriptHubs([]);
      }

      setStatus(editingPost.status || 'working');
      setKeyStatus(editingPost.keyStatus || 'no_key');
      setExecutors(editingPost.executors || ['Delta', 'Fluxus', 'Arceus X']);
      setTagsInput(editingPost.tags ? editingPost.tags.join(', ') : '');
      setAuthor(editingPost.author || 'Admin');
      setIsPinned(Boolean(editingPost.isPinned));
      setMobileSupported(editingPost.mobileSupported ?? true);
      setPcSupported(editingPost.pcSupported ?? true);
      setIsVerifiedLegit(editingPost.isVerifiedLegit !== false);
      setProofImageUrl(editingPost.proofImageUrl || '');
      setVerifiedBy(editingPost.verifiedBy || editingPost.author || 'Admin');
      setVerifiedExecutor(editingPost.verifiedExecutor || (editingPost.executors && editingPost.executors.length > 0 ? editingPost.executors.join(', ') : 'Delta Mobile & PC'));
      setVerifiedDate(editingPost.verifiedDate || new Date().toISOString().split('T')[0]);
      setVerificationNotes(editingPost.verificationNotes || 'Tested in-game: Execution verified, smooth GUI rendering, 100% working, and zero ban detection.');
      setFeatures(editingPost.features || []);
    } else {
      // Default new post state
      setTitle('');
      setCategory('Blox Fruits Script');
      setCustomCategory('');
      setImageUrl(PRESET_IMAGES[0].url);
      setDescription('');
      setScriptCode(`loadstring(game:HttpGet("https://raw.githubusercontent.com/..."))()`);
      setScriptHubs([]);
      setBulkHubText('');
      setShowBulkPaste(false);
      setStatus('working');
      setKeyStatus('no_key');
      setExecutors(['Delta', 'Fluxus', 'Arceus X', 'Codex']);
      setTagsInput('Roblox, Script, No Key, Mobile');
      setAuthor('Admin');
      setIsPinned(false);
      setMobileSupported(true);
      setPcSupported(true);
      setIsVerifiedLegit(true);
      setProofImageUrl('');
      setVerifiedBy('Admin');
      setVerifiedExecutor('Delta Mobile & PC');
      setVerifiedDate(new Date().toISOString().split('T')[0]);
      setVerificationNotes('Tested in-game: Execution verified, smooth GUI rendering, 100% working, and zero ban detection.');
      setFeatures(['Auto Farm & Fast Attack', 'No Key System']);
    }
  }, [editingPost, isOpen]);

  if (!isOpen) return null;

  const handleExecutorToggle = (exec: string) => {
    if (executors.includes(exec)) {
      setExecutors(executors.filter(e => e !== exec));
    } else {
      setExecutors([...executors, exec]);
    }
  };

  const handleAddFeature = () => {
    if (newFeature.trim()) {
      setFeatures([...features, newFeature.trim()]);
      setNewFeature('');
    }
  };

  const handleRemoveFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiAssistant = async () => {
    setAiLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/ai-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          gameName: category,
          scriptSnippet: scriptCode,
          prompt: title || `Roblox script for ${category}`
        })
      });

      const data = await res.json();
      if (res.ok && data) {
        if (data.title && !title) setTitle(data.title);
        if (data.description) setDescription(data.description);
        if (data.features && Array.isArray(data.features) && data.features.length > 0) setFeatures(data.features);
        if (data.tags && Array.isArray(data.tags)) setTagsInput(data.tags.join(', '));
        setAutoDetectNotice('⚡ AI content & highlights generated successfully!');
        setTimeout(() => setAutoDetectNotice(null), 4000);
      } else {
        // Fallback gracefully to smart heuristic auto-detection
        handleAutoDetectFromInput();
      }
    } catch (err: any) {
      // Fallback gracefully to smart heuristic auto-detection
      handleAutoDetectFromInput();
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !scriptCode.trim()) {
      setError('Please provide at least a Title and Script Code');
      return;
    }

    setLoading(true);
    setError('');

    const finalCategory = category === 'Custom' ? customCategory.trim() : category;
    const parsedTags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    // Auto-detect hubs from scriptCode if scriptHubs array is currently empty
    let finalHubs = scriptHubs;
    if ((!finalHubs || finalHubs.length === 0) && scriptCode.trim()) {
      const parsed = parseRawScriptText(scriptCode);
      if (parsed.length > 1) {
        finalHubs = parsed;
      }
    }

    const payload: Partial<ScriptPost> = {
      title: title.trim(),
      category: finalCategory || 'Scripts',
      imageUrl: imageUrl || PRESET_IMAGES[0].url,
      description: description.trim() || 'No description provided.',
      scriptCode: scriptCode.trim() || (finalHubs && finalHubs.length > 0 ? finalHubs[0].code : ''),
      ...(finalHubs && finalHubs.length > 0 ? { scriptHubs: finalHubs } : {}),
      status,
      keyStatus,
      executors,
      tags: parsedTags,
      author: author.trim() || 'Admin',
      isPinned,
      mobileSupported,
      pcSupported,
      isVerifiedLegit,
      ...(proofImageUrl.trim() ? { proofImageUrl: proofImageUrl.trim() } : {}),
      verifiedBy: verifiedBy.trim() || author.trim() || 'Admin',
      verifiedExecutor: verifiedExecutor.trim() || (executors.length > 0 ? executors.join(', ') : 'Delta Mobile & PC'),
      verifiedDate: verifiedDate || new Date().toISOString().split('T')[0],
      ...(verificationNotes.trim() ? { verificationNotes: verificationNotes.trim() } : {}),
      features
    };

    const success = await onSave(payload);
    setLoading(false);
    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6">
      <div 
        className="relative w-full max-w-3xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {editingPost ? 'Edit Script Post' : 'Publish New Script Post'}
              </h2>
              <p className="text-xs text-zinc-400">
                Add text, images, script code, and tags for everyone to see
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Edit / Preview Tabs */}
            <div className="bg-zinc-800 p-0.5 rounded-lg flex text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  activeTab === 'edit' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  activeTab === 'preview' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5 inline mr-1" /> Preview
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-4 sm:p-6 flex-1">
          {autoDetectNotice && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-top-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
              <span className="font-semibold">{autoDetectNotice}</span>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-950/60 border border-rose-800/60 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'edit' ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Quick Auto-Detect & AI Assistant Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-zinc-950/80 p-3 rounded-xl border border-zinc-800">
                {/* ⚡ Instant Smart Auto-Detect Button */}
                <div className="flex items-center justify-between bg-zinc-900 p-2.5 rounded-lg border border-emerald-500/30">
                  <div className="flex items-center gap-2 min-w-0">
                    <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                    <div className="truncate">
                      <p className="text-xs font-bold text-white truncate">Auto-Detect Highlights & Info</p>
                      <p className="text-[10px] text-zinc-400 truncate">Detects game, hubs, no-key, features</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAutoDetectFromInput()}
                    className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs px-3 py-1.5 rounded-md flex items-center gap-1 transition-all shadow-md shrink-0 ml-2"
                  >
                    <Zap className="w-3 h-3 fill-black" />
                    <span>Auto-Fill</span>
                  </button>
                </div>

                {/* AI Script Assistant Button */}
                <div className="flex items-center justify-between bg-zinc-900 p-2.5 rounded-lg border border-zinc-800">
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="truncate">
                      <p className="text-xs font-bold text-white truncate">AI Script Assistant</p>
                      <p className="text-[10px] text-zinc-400 truncate">Deep Gemini summary & tags</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAiAssistant}
                    disabled={aiLoading}
                    className="bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 text-xs font-medium px-3 py-1.5 rounded-md border border-emerald-500/40 flex items-center gap-1 transition-colors disabled:opacity-50 shrink-0 ml-2"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{aiLoading ? 'Generating...' : 'AI Generate'}</span>
                  </button>
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Script Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Blox Fruits Hub - Auto Farm Level 2550 & Mirage [No Key]"
                  required
                  className="w-full bg-zinc-950 text-sm text-zinc-100 placeholder-zinc-500 px-3.5 py-2.5 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
                />
              </div>

              {/* Category and Status Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Category / Navigation Tab <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-zinc-950 text-sm text-zinc-100 px-3 py-2.5 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Blox Fruits Script">Blox Fruits Script</option>
                    <option value="Scripts">Scripts (General / Other Games)</option>
                    <option value="Executor">Executor Download & Guides</option>
                    <option value="Blade Ball">Blade Ball</option>
                    <option value="Arsenal">Arsenal</option>
                    <option value="Anime Vanguards">Anime Vanguards</option>
                    <option value="Custom">Custom Category...</option>
                  </select>

                  {category === 'Custom' && (
                    <input
                      type="text"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      placeholder="Type custom category name..."
                      className="mt-2 w-full bg-zinc-950 text-sm text-zinc-100 px-3 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500"
                    />
                  )}
                </div>

                {/* Status & Key Requirement */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Working Status & Key Requirement
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full bg-zinc-950 text-xs text-zinc-100 px-2.5 py-2.5 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="working">🟢 Working</option>
                      <option value="updated">⚡ Updated</option>
                      <option value="hot">🔥 Hot Hub</option>
                      <option value="testing">🧪 Testing</option>
                      <option value="patched">⚠️ Patched</option>
                    </select>

                    <select
                      value={keyStatus}
                      onChange={(e) => setKeyStatus(e.target.value as any)}
                      className="w-full bg-zinc-950 text-xs text-zinc-100 px-2.5 py-2.5 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="no_key">🛡️ No Key</option>
                      <option value="key_system">🔑 Key System</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Banner Image Selection / Upload */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center justify-between">
                  <span>Banner Image / Thumbnail</span>
                  <span className="text-[11px] text-zinc-500">Paste URL, Upload Image, or choose preset</span>
                </label>

                {/* Image URL input + Upload Button */}
                <div className="flex gap-2 mb-2">
                  <div className="relative flex-1">
                    <ImageIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="Paste image URL (https://...)"
                      className="w-full bg-zinc-950 text-xs text-zinc-100 placeholder-zinc-500 pl-9 pr-3 py-2.5 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  
                  <label className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold px-3 py-2.5 rounded-xl border border-zinc-700 flex items-center gap-1.5 transition-colors">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span className="hidden sm:inline">Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Preset Thumbnails */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <span className="text-[11px] text-zinc-500 whitespace-nowrap">Presets:</span>
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`text-[11px] px-2.5 py-1 rounded-md border whitespace-nowrap transition-colors ${
                        imageUrl === preset.url
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>

                {/* Image Preview */}
                {imageUrl && (
                  <div className="mt-2.5 relative h-28 w-full rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
                    <img src={imageUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 bg-black/70 text-[10px] text-zinc-300 px-2 py-0.5 rounded backdrop-blur-sm">
                      Image Preview
                    </div>
                  </div>
                )}
              </div>

              {/* Script Code (Lua / Loadstring) */}
              <div>
                <div className="flex items-center justify-between mb-1.5 flex-wrap gap-1">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
                    <span>Main Script Code / Loadstring</span>
                    <span className="text-rose-400">*</span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAutoDetectFromInput(scriptCode)}
                      className="text-[11px] bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all font-bold"
                      title="Auto-detect game, highlights, no key, and hubs from this script code"
                    >
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>⚡ Auto-Detect Highlights & Info</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (scriptCode.trim()) {
                          const parsed = parseRawScriptText(scriptCode);
                          if (parsed.length > 0) {
                            setScriptHubs(parsed);
                            setError('');
                          }
                        }
                      }}
                      className="text-[11px] bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all"
                    >
                      <Wand2 className="w-3 h-3 text-emerald-400" />
                      <span>Split Hubs</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={scriptCode}
                  onChange={(e) => {
                    setScriptCode(e.target.value);
                  }}
                  rows={4}
                  placeholder={`-- Paste script or loadstrings here (e.g. Blox Fruits / Fisch / Steal An Egg). Click 'Auto-Detect Highlights' to fill everything automatically!\nloadstring(game:HttpGet("https://..."))()`}
                  required
                  className="w-full bg-[#0d1117] text-emerald-300 font-mono text-xs p-3.5 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
                />
              </div>

              {/* Multiple Script Hubs (like 18 Best Hubs) */}
              <div className="bg-zinc-950/80 p-4 rounded-xl border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wide flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Multiple Script Hubs</span>
                    </h3>
                    <p className="text-[11px] text-zinc-400">
                      Configure each hub with its own name and single-click copy button
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBulkPaste(!showBulkPaste)}
                      className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-2.5 py-1 rounded-lg border border-zinc-700 transition-colors"
                    >
                      {showBulkPaste ? 'Hide Bulk Paste' : '📥 Bulk Paste Hubs'}
                    </button>
                    <span className="text-xs bg-emerald-950 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-mono font-bold">
                      {scriptHubs.length} Hubs
                    </span>
                  </div>
                </div>

                {/* Bulk Paste Box */}
                {showBulkPaste && (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 space-y-2">
                    <label className="text-xs font-semibold text-zinc-300 block">
                      Paste all loadstrings / hubs below (auto-detects comments and loadstring lines):
                    </label>
                    <textarea
                      value={bulkHubText}
                      onChange={(e) => setBulkHubText(e.target.value)}
                      rows={5}
                      placeholder={`-- 1. DURDURHUB HUB\nloadstring(game:HttpGet("https://..."))()\n\n-- 2. CHZYZ HUB\nloadstring(game:HttpGet("https://..."))()`}
                      className="w-full bg-[#090d13] text-emerald-300 font-mono text-xs p-2.5 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (bulkHubText.trim()) {
                            const parsed = parseRawScriptText(bulkHubText);
                            if (parsed.length > 0) {
                              setScriptHubs(parsed);
                              setBulkHubText('');
                              setShowBulkPaste(false);
                            }
                          }
                        }}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Import All Hubs ({parseRawScriptText(bulkHubText).length})
                      </button>
                    </div>
                  </div>
                )}

                {/* List of current hubs */}
                {scriptHubs.length > 0 ? (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {scriptHubs.map((hub, idx) => (
                      <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded font-mono">#{idx + 1}</span>
                            <p className="text-xs font-bold text-emerald-400 font-mono truncate">{hub.name}</p>
                          </div>
                          <p className="text-[11px] text-zinc-400 font-mono truncate mt-0.5">{hub.code}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setScriptHubs(scriptHubs.filter((_, i) => i !== idx))}
                          className="text-zinc-500 hover:text-rose-400 p-1 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-3 bg-zinc-900/40 rounded-lg border border-dashed border-zinc-800 text-xs text-zinc-500">
                    No individual hubs parsed yet. Click <strong>"⚡ Auto-Detect"</strong> or add below.
                  </div>
                )}

                {/* Add new hub form */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Hub Name (e.g. -- 1. DURDURHUB HUB)"
                    value={newHubName}
                    onChange={(e) => setNewHubName(e.target.value)}
                    className="bg-zinc-900 text-xs text-zinc-200 placeholder-zinc-500 px-3 py-2 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    placeholder="Loadstring code (loadstring(...))"
                    value={newHubCode}
                    onChange={(e) => setNewHubCode(e.target.value)}
                    className="bg-zinc-900 text-xs text-emerald-300 font-mono placeholder-zinc-500 px-3 py-2 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (newHubName.trim() && newHubCode.trim()) {
                        setScriptHubs([...scriptHubs, { name: newHubName.trim(), code: newHubCode.trim() }]);
                        setNewHubName('');
                        setNewHubCode('');
                      }
                    }}
                    className="flex-1 bg-zinc-800 hover:bg-zinc-750 text-emerald-400 text-xs font-semibold py-2 rounded-lg border border-zinc-700/80 transition-colors"
                  >
                    + Add Single Hub
                  </button>
                  {scriptHubs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setScriptHubs([])}
                      className="text-xs text-zinc-500 hover:text-rose-400 px-3 py-2 transition-colors"
                    >
                      Clear All Hubs
                    </button>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Description / How to Use
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Explain what the script does, how to use it, and any special notes..."
                  className="w-full bg-zinc-950 text-sm text-zinc-100 placeholder-zinc-500 p-3 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Features List Manager */}
              <div>
                <div className="flex items-center justify-between mb-1.5 flex-wrap gap-1">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <span>Key Features / Highlights</span>
                    <span className="text-[10px] bg-emerald-950 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/30 font-mono">
                      {features.length}
                    </span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAutoDetectFromInput(scriptCode || title || description)}
                      className="text-[11px] bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded-lg flex items-center gap-1 transition-all font-bold"
                      title="Auto-detect and extract all highlights from script and title"
                    >
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>⚡ Auto-Detect Highlights</span>
                    </button>
                    {features.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setFeatures([])}
                        className="text-[11px] text-zinc-500 hover:text-rose-400 px-1.5 py-0.5 transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick-add feature preset chips */}
                <div className="flex flex-wrap gap-1 mb-2">
                  {[
                    'Auto Farm & Fast Level',
                    'Instant Reel & Auto Catch',
                    'Fast Attack / Kill Aura',
                    'Silent Aim & Aimbot',
                    'ESP / Wallhack',
                    'Auto Parry & Ball Predictor',
                    'No Key System (100% Keyless)',
                    'Mob & Island Teleport',
                    'Auto Sell & Chest Collect',
                    'Safe Anti-Cheat Protection',
                    'Infinite Stamina'
                  ].map((presetFeat) => {
                    const alreadyAdded = features.includes(presetFeat);
                    if (alreadyAdded) return null;
                    return (
                      <button
                        key={presetFeat}
                        type="button"
                        onClick={() => setFeatures([...features, presetFeat])}
                        className="text-[10px] bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-emerald-300 border border-zinc-800 hover:border-emerald-500/40 px-2 py-0.5 rounded-md transition-all"
                      >
                        + {presetFeat}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1.5 mb-2">
                  {features.map((feat, index) => (
                    <div key={index} className="flex items-center gap-2 bg-zinc-950 p-2 rounded-lg border border-zinc-800 text-xs text-zinc-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="flex-1 font-medium">{feat}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(index)}
                        className="text-zinc-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    placeholder="Add a custom feature highlight (e.g. Auto Farm Level 2550)..."
                    className="flex-1 bg-zinc-950 text-xs text-zinc-100 placeholder-zinc-500 px-3 py-2 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium px-3 py-2 rounded-lg border border-zinc-700"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Compatible Executors Multi-select */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Compatible Executors
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABLE_EXECUTORS.map((exec) => {
                    const selected = executors.includes(exec);
                    return (
                      <button
                        key={exec}
                        type="button"
                        onClick={() => handleExecutorToggle(exec)}
                        className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${
                          selected
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50 shadow-sm'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                        }`}
                      >
                        {selected ? '✓ ' : '+ '}{exec}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 🛡️ Verification Proof & Legit Audit Section */}
              <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                        <span>Verification Proof &amp; Legit Badge</span>
                        <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono px-2 py-0.5 rounded border border-emerald-500/30">
                          PRO FEATURE
                        </span>
                      </h4>
                      <p className="text-[11px] text-zinc-400">
                        Display authenticated in-game working proof screenshot &amp; badge to viewers
                      </p>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer bg-emerald-950/80 px-3 py-1.5 rounded-xl border border-emerald-500/40 hover:bg-emerald-900 transition-colors">
                    <input
                      type="checkbox"
                      checked={isVerifiedLegit}
                      onChange={(e) => setIsVerifiedLegit(e.target.checked)}
                      className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-400"
                    />
                    <span className="text-xs font-bold text-emerald-300">
                      ✓ Mark 100% Legit &amp; Verified
                    </span>
                  </label>
                </div>

                {isVerifiedLegit && (
                  <div className="space-y-3 pt-2 border-t border-emerald-500/20 animate-in fade-in duration-150">
                    {/* Proof Image URL or File Upload */}
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                        In-Game Working Screenshot / Proof Image URL
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={proofImageUrl}
                          onChange={(e) => setProofImageUrl(e.target.value)}
                          placeholder="https://... or paste / choose working in-game screenshot"
                          className="flex-1 bg-zinc-950 text-xs text-zinc-100 placeholder-zinc-500 px-3 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500"
                        />
                        <label className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium px-3 py-2 rounded-xl border border-zinc-700 cursor-pointer flex items-center gap-1.5 transition-colors shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  if (typeof reader.result === 'string') {
                                    setProofImageUrl(reader.result);
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {/* Preset proof options */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <span className="text-[11px] text-zinc-500 self-center mr-1">Presets:</span>
                        {PRESET_PROOF_IMAGES.map((preset) => (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() => setProofImageUrl(preset.url)}
                            className="text-[10px] bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-emerald-300 border border-zinc-850 px-2 py-0.5 rounded-md transition-all"
                          >
                            {preset.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Proof Details Grid: Verifier, Executor, Date */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                          Verified By (Tester Name)
                        </label>
                        <input
                          type="text"
                          value={verifiedBy}
                          onChange={(e) => setVerifiedBy(e.target.value)}
                          placeholder="Admin / ScriptPastebin Team"
                          className="w-full bg-zinc-950 text-xs text-zinc-200 px-3 py-1.5 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                          Tested Executor(s)
                        </label>
                        <input
                          type="text"
                          value={verifiedExecutor}
                          onChange={(e) => setVerifiedExecutor(e.target.value)}
                          placeholder="Delta Mobile, Arceus X, Wave"
                          className="w-full bg-zinc-950 text-xs text-zinc-200 px-3 py-1.5 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                          Verification Date
                        </label>
                        <input
                          type="date"
                          value={verifiedDate}
                          onChange={(e) => setVerifiedDate(e.target.value)}
                          className="w-full bg-zinc-950 text-xs text-zinc-200 px-3 py-1.5 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                        Verification Audit Notes
                      </label>
                      <input
                        type="text"
                        value={verificationNotes}
                        onChange={(e) => setVerificationNotes(e.target.value)}
                        placeholder="Tested in-game: Execution verified, smooth GUI rendering, 100% working..."
                        className="w-full bg-zinc-950 text-xs text-zinc-200 px-3 py-1.5 rounded-lg border border-zinc-800 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Device Support & Pinned Toggle */}
              <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-zinc-300 font-medium">
                    <input
                      type="checkbox"
                      checked={mobileSupported}
                      onChange={(e) => setMobileSupported(e.target.checked)}
                      className="rounded border-zinc-700 text-emerald-600 focus:ring-emerald-500"
                    />
                    <Smartphone className="w-3.5 h-3.5 text-emerald-400" /> Mobile Supported
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-zinc-300 font-medium">
                    <input
                      type="checkbox"
                      checked={pcSupported}
                      onChange={(e) => setPcSupported(e.target.checked)}
                      className="rounded border-zinc-700 text-emerald-600 focus:ring-emerald-500"
                    />
                    <Monitor className="w-3.5 h-3.5 text-sky-400" /> PC Supported
                  </label>
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-amber-400 font-semibold">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="rounded border-zinc-700 text-amber-500 focus:ring-amber-400"
                  />
                  📌 Pin to Top (Featured)
                </label>
              </div>

              {/* Tags & Author */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="Blox Fruits, Auto Farm, Delta"
                    className="w-full bg-zinc-950 text-xs text-zinc-100 placeholder-zinc-500 px-3 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Author Display Name
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Admin / Your Name"
                    className="w-full bg-zinc-950 text-xs text-zinc-100 placeholder-zinc-500 px-3 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-semibold text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all hover:scale-[1.02]"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{loading ? 'Publishing...' : (editingPost ? 'Save Changes' : 'Publish Script Now')}</span>
                </button>
              </div>

            </form>
          ) : (
            /* Live Preview Mode */
            <div className="space-y-4">
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 text-xs text-zinc-400">
                Preview of how this script will appear to all visitors on the website:
              </div>

              <div className="bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-800">
                <div className="relative h-44 bg-zinc-900">
                  <img src={imageUrl || PRESET_IMAGES[0].url} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-black/40" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-black/70 text-white text-xs px-2.5 py-1 rounded font-bold">
                      {category === 'Custom' ? customCategory : category}
                    </span>
                    {keyStatus === 'no_key' && (
                      <span className="bg-emerald-900/80 text-emerald-300 text-xs px-2 py-0.5 rounded font-bold border border-emerald-500/30">
                        NO KEY
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <h3 className="text-lg font-bold text-white">{title || 'Untitled Script'}</h3>
                  <p className="text-xs text-zinc-300">{description || 'No description entered.'}</p>
                  
                  {features.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-emerald-400">Features:</div>
                      {features.map((f, i) => (
                        <div key={i} className="text-xs text-zinc-300 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> {f}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="p-3 bg-[#0d1117] rounded-lg border border-zinc-800 font-mono text-xs text-emerald-400 break-all">
                    {scriptCode || '-- Script code goes here'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
