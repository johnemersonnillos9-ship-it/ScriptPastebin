import React, { useState } from 'react';
import { 
  Sparkles, Terminal, Shield, Download, CheckCircle, Copy, AlertCircle, 
  Smartphone, Monitor, Zap, HelpCircle, ExternalLink, Flame, ArrowRight,
  BookOpen, ChevronRight, Lock, Play
} from 'lucide-react';

interface GuidePageViewProps {
  onBackToHome: () => void;
  onExploreScripts: () => void;
}

export function GuidePageView({ onBackToHome, onExploreScripts }: GuidePageViewProps) {
  const [copiedScript, setCopiedScript] = useState<string | null>(null);
  const [activePlatform, setActivePlatform] = useState<'all' | 'mobile' | 'pc'>('all');

  const handleCopy = (code: string, label: string) => {
    navigator.clipboard.writeText(code);
    setCopiedScript(label);
    setTimeout(() => setCopiedScript(null), 2500);
  };

  const EXECUTORS = [
    {
      name: 'Delta Executor Mobile & PC',
      platform: 'Android & Windows',
      badge: 'Most Popular',
      unc: '100% UNC',
      status: 'Updated & Working',
      desc: 'Super smooth executor with built-in script searcher and zero lag for Blox Fruits & Mobile games.',
      downloadUrl: 'https://delta-executor.com/download',
      iconBg: 'from-emerald-500/20 to-cyan-500/20 border-emerald-500/30 text-emerald-400',
    },
    {
      name: 'Fluxus Executor',
      platform: 'Android',
      badge: 'High Stability',
      unc: '98% UNC',
      status: 'Working',
      desc: 'Legendary mobile executor with instant execution and clean floating UI menu.',
      downloadUrl: 'https://fluxteam.net/',
      iconBg: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30 text-blue-400',
    },
    {
      name: 'Codex Executor',
      platform: 'Android & iOS',
      badge: 'Fast Injection',
      unc: '95% UNC',
      status: 'Working',
      desc: 'Optimized for high FPS, auto-reconnect, and multi-game script hubs.',
      downloadUrl: 'https://codex.lol/',
      iconBg: 'from-purple-500/20 to-pink-500/20 border-purple-500/30 text-purple-400',
    },
    {
      name: 'Solara & Wave (PC)',
      platform: 'Windows PC (x64)',
      badge: 'PC Elite',
      unc: '100% UNC',
      status: 'Working',
      desc: 'Hardware-accelerated PC injector designed for heavy hubs and custom debuggers.',
      downloadUrl: 'https://getwave.gg/',
      iconBg: 'from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-400',
    }
  ];

  const FAQS = [
    {
      q: 'Bakit nagka-crash ang Roblox kapag pinindot ang Execute?',
      a: 'Siguraduhing naka-update ang iyong Executor sa pinakabagong bersyon na tumutugma sa current Roblox client. I-disable muna ang battery saver sa cellphone at gumamit ng 64-bit compatible APK.'
    },
    {
      q: 'Kailangan ba ng Key para sa mga Scripts dito?',
      a: 'Karamihan sa mga scripts na naka-post sa ating Pastebin ay NO KEY SYSTEM o direktang loadstring para tuloy-tuloy ang gaming mo!'
    },
    {
      q: 'Paano gamitin ang Auto-Execute feature?',
      a: 'I-save ang loadstring sa folder na "autoexec" sa loob ng folder ng iyong Executor (e.g., Delta/autoexec o Fluxus/autoexec). Kusa itong maglo-load tuwing bubuksan mo ang Roblox!'
    }
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-20 pt-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <button 
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20"
          >
            ← Back to Script Feed
          </button>

          <div className="flex items-center gap-2">
            <button 
              onClick={onExploreScripts}
              className="inline-flex items-center gap-2 text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 px-4 py-2 rounded-xl shadow-lg shadow-emerald-600/20 transition"
            >
              <Zap className="h-4 w-4" /> Browse Verified Scripts
            </button>
          </div>
        </div>

        {/* Hero Banner inspired by OuroborosHub */}
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-zinc-900/90 via-zinc-900/50 to-zinc-950 p-8 sm:p-12 mb-12 shadow-2xl">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
              <Sparkles className="h-3.5 w-3.5" /> Official Script Execution & Hub Guide
            </div>
            
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-4">
              Master the Hub: <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">How to Run & Execute Roblox Scripts</span>
            </h1>
            
            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed mb-6">
              Complete step-by-step masterclass para sa Android Mobile at Windows PC. Mabilis, ligtas, at 100% updated executor guides para sa Blox Fruits, Blade Ball, at pinakabagong script hubs.
            </p>

            <div className="flex flex-wrap gap-4 text-xs font-mono text-zinc-400">
              <div className="flex items-center gap-1.5 bg-zinc-800/80 px-3 py-1.5 rounded-lg border border-zinc-700">
                <CheckCircle className="h-4 w-4 text-emerald-400" /> 100% UNC Tested
              </div>
              <div className="flex items-center gap-1.5 bg-zinc-800/80 px-3 py-1.5 rounded-lg border border-zinc-700">
                <Shield className="h-4 w-4 text-cyan-400" /> Anti-Ban Safeguards
              </div>
              <div className="flex items-center gap-1.5 bg-zinc-800/80 px-3 py-1.5 rounded-lg border border-zinc-700">
                <Zap className="h-4 w-4 text-amber-400" /> Instant Execution
              </div>
            </div>
          </div>
        </div>

        {/* 4 Step Visual Roadmap */}
        <div className="mb-14">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              4-Step Quick Setup Guide
            </h2>
            <p className="text-sm text-zinc-400 mt-2">
              Sundan ang 4 na simpleng hakbang na ito para ma-enjoy ang mga pinakamalulupit na scripts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Step 1 */}
            <div className="relative rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 flex flex-col justify-between hover:border-emerald-500/40 transition group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black font-mono text-emerald-400 group-hover:scale-110 transition">01</span>
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Download className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">I-download ang Executor</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Pumili ng compatible executor para sa iyong device (Delta, Fluxus, Codex para sa Android; Wave para sa PC).
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-zinc-800 text-[11px] font-mono text-emerald-400">
                Step 1: Install APK / PC Client
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 flex flex-col justify-between hover:border-cyan-500/40 transition group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black font-mono text-cyan-400 group-hover:scale-110 transition">02</span>
                  <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    <Play className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Buksan ang Roblox Game</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  I-launch ang Roblox gamit ang modded executor client at pumasok sa paborito mong game (hal. Blox Fruits).
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-zinc-800 text-[11px] font-mono text-cyan-400">
                Step 2: Enter Roblox World
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 flex flex-col justify-between hover:border-amber-500/40 transition group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black font-mono text-amber-400 group-hover:scale-110 transition">03</span>
                  <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Copy className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Kopyahin ang Script</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Piliin ang nais mong script sa ating Pastebin feed at i-click ang <strong>"Copy Script"</strong> button.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-zinc-800 text-[11px] font-mono text-amber-400">
                Step 3: 1-Click Loadstring
              </div>
            </div>

            {/* Step 4 */}
            <div className="relative rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 flex flex-col justify-between hover:border-purple-500/40 transition group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black font-mono text-purple-400 group-hover:scale-110 transition">04</span>
                  <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    <Zap className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Paste & Execute!</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  I-paste ang code sa Executor code tab at pindutin ang <strong>Execute</strong>. Lalabas na ang in-game menu GUI!
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-zinc-800 text-[11px] font-mono text-purple-400">
                Step 4: Enjoy Auto-Farm
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Executors List */}
        <div className="mb-14">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-white">Top Recommended Executors (2026)</h2>
              <p className="text-xs text-zinc-400 mt-1">Verified safe, stable, at mataas ang UNC compatibility.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EXECUTORS.map((exec, idx) => (
              <div key={idx} className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 flex flex-col justify-between hover:border-zinc-700 transition">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${exec.iconBg} border flex items-center justify-center`}>
                        <Terminal className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-base">{exec.name}</h4>
                        <div className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5">
                          <span>{exec.platform}</span>
                          <span>•</span>
                          <span className="text-emerald-400 font-mono font-semibold">{exec.unc}</span>
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {exec.badge}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 mb-4">{exec.desc}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-800/80">
                  <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    Status: <strong className="text-zinc-200">{exec.status}</strong>
                  </span>
                  <a
                    href={exec.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-emerald-600 text-xs font-semibold text-white transition"
                  >
                    Download Page <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Universal Loadstring Starter */}
        <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-zinc-900 to-zinc-900/90 p-6 mb-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <div className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 font-bold uppercase">
                <Flame className="h-3.5 w-3.5" /> Universal Multi-Hub Starter Script
              </div>
              <h3 className="text-lg font-bold text-white mt-1">Blox Fruits Auto-Farm Universal Loader</h3>
            </div>
            <button
              onClick={() => handleCopy('loadstring(game:HttpGet("https://raw.githubusercontent.com/realredz/BloxFruits/refs/heads/main/Source.lua"))()', 'starter')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition shadow-lg shadow-emerald-500/20"
            >
              {copiedScript === 'starter' ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedScript === 'starter' ? 'Copied to Clipboard!' : 'Copy Quick Loadstring'}
            </button>
          </div>
          <div className="p-3 rounded-xl bg-black/70 border border-zinc-800 text-xs font-mono text-emerald-300 break-all select-all">
            loadstring(game:HttpGet("https://raw.githubusercontent.com/realredz/BloxFruits/refs/heads/main/Source.lua"))()
          </div>
        </div>

        {/* FAQs */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 sm:p-8">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-emerald-400" /> Frequently Asked Questions (FAQ)
          </h3>
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <div key={i} className="rounded-xl border border-zinc-800/80 bg-zinc-900/80 p-4">
                <h4 className="text-sm font-bold text-emerald-300 mb-1.5">{faq.q}</h4>
                <p className="text-xs text-zinc-300 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
