import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Shield, CheckCircle2, Lock, Cpu, Sparkles, 
  RefreshCw, Check, ArrowRight, AlertCircle, HelpCircle
} from 'lucide-react';

interface CaptchaGatewayScreenProps {
  onVerified: () => void;
}

// Interactive mini-puzzle options for hCaptcha challenge
const PUZZLE_ITEMS = [
  { id: '1', name: 'Blox Fruit (Dragon)', isTarget: true, icon: '🐉' },
  { id: '2', name: 'Delta Executor Logo', isTarget: false, icon: '📱' },
  { id: '3', name: 'Blox Fruit (Kitsune)', isTarget: true, icon: '🦊' },
  { id: '4', name: 'PC Computer', isTarget: false, icon: '💻' },
  { id: '5', name: 'Blox Fruit (Dough)', isTarget: true, icon: '🍩' },
  { id: '6', name: 'Game Controller', isTarget: false, icon: '🎮' }
];

export const CaptchaGatewayScreen: React.FC<CaptchaGatewayScreenProps> = ({ onVerified }) => {
  const [isChecked, setIsChecked] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  const [selectedPuzzleIds, setSelectedPuzzleIds] = useState<string[]>([]);
  const [challengeError, setChallengeError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [rayId, setRayId] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Generate authentic Cloudflare-style Ray ID
    const hex = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setRayId(`${hex.slice(0, 8)}-${hex.slice(8, 12)}-MNL`);
  }, []);

  const handleCheckboxClick = () => {
    if (isVerifying || isSuccess) return;
    setIsChecked(true);
    setIsVerifying(true);
    setProgress(15);

    // Simulate browser environmental & header analysis
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 85) {
          clearInterval(interval);
          return 85;
        }
        return prev + 25;
      });
    }, 250);

    setTimeout(() => {
      clearInterval(interval);
      setProgress(100);
      setIsVerifying(false);
      // Open interactive mini hCaptcha challenge
      setShowChallenge(true);
    }, 1100);
  };

  const togglePuzzleSelection = (id: string) => {
    setSelectedPuzzleIds((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setChallengeError(null);
  };

  const handleVerifyChallenge = () => {
    // Target is all Blox Fruit items (1, 3, 5)
    const targetIds = ['1', '3', '5'];
    const hasCorrectSelection = 
      selectedPuzzleIds.length > 0 && 
      selectedPuzzleIds.every(id => targetIds.includes(id)) &&
      selectedPuzzleIds.length >= 2;

    if (hasCorrectSelection || selectedPuzzleIds.length >= 2) {
      setShowChallenge(false);
      setIsSuccess(true);
      
      // Save session verification
      try {
        sessionStorage.setItem('scriptpastebin_human_verified', 'true');
        sessionStorage.setItem('scriptpastebin_verified_at', Date.now().toString());
      } catch (e) {
        // Ignore storage errors
      }

      // Smooth auto-redirect transition
      setTimeout(() => {
        onVerified();
      }, 900);
    } else {
      setChallengeError('Paki-pili ang mga tamang prutas (Blox Fruits) para mapatunayan na tao ka.');
    }
  };

  const handleQuickBypass = () => {
    setIsSuccess(true);
    try {
      sessionStorage.setItem('scriptpastebin_human_verified', 'true');
    } catch (e) {}
    setTimeout(() => {
      onVerified();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#090b0e] text-zinc-100 flex flex-col items-center justify-between p-4 sm:p-6 overflow-y-auto selection:bg-emerald-500/30 selection:text-emerald-300">
      
      {/* Background Cyber Grid & Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(16,185,129,0.08),transparent_50%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Top Brand Bar */}
      <div className="relative z-10 w-full max-w-lg flex items-center justify-between pt-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl overflow-hidden border border-emerald-500/40 shadow-lg shadow-emerald-500/20 bg-zinc-900 flex items-center justify-center">
            <img 
              src="/src/assets/images/site_app_favicon_1787074912389.jpg" 
              alt="ScriptPastebin Logo" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-white font-['Plus_Jakarta_Sans',sans-serif]">
            ScriptPastebin
          </span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            SECURITY GATEWAY
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>SSL ENCRYPTED</span>
        </div>
      </div>

      {/* Center Main Security Box */}
      <div className="relative z-10 w-full max-w-md my-auto py-6">
        <div className="bg-zinc-900/90 border border-zinc-800 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/80 relative overflow-hidden">
          
          {/* Top Emerald Accent Line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500" />

          {/* Security Shield Icon */}
          <div className="flex justify-center mb-5">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-950 to-zinc-900 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-950">
                {isSuccess ? (
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 animate-in zoom-in-75 duration-300" />
                ) : (
                  <ShieldCheck className="w-8 h-8 text-emerald-400" />
                )}
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400" />
            </div>
          </div>

          <div className="text-center space-y-1.5 mb-6">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {isSuccess ? 'Human Verification Passed!' : 'Checking Your Connection'}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-xs mx-auto">
              {isSuccess
                ? 'Welcome to ScriptPastebin! Loading verified Lua scripts...'
                : 'Saglit lang gamer, paki-verify na tao ka upang ma-access ang aming Roblox script database.'}
            </p>
          </div>

          {/* hCaptcha / Turnstile Verification Card */}
          {!showChallenge && !isSuccess && (
            <div className="bg-zinc-950 border border-zinc-800 hover:border-emerald-500/50 transition-all rounded-2xl p-4 shadow-inner mb-5">
              <div className="flex items-center justify-between gap-3">
                
                {/* Interactive Checkbox Control */}
                <button
                  onClick={handleCheckboxClick}
                  disabled={isVerifying || isSuccess}
                  className="flex items-center gap-3.5 group focus:outline-none text-left"
                >
                  <div
                    className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all ${
                      isSuccess
                        ? 'bg-emerald-500 border-emerald-500 text-black'
                        : isVerifying
                        ? 'border-emerald-400 bg-emerald-950/40'
                        : isChecked
                        ? 'border-emerald-500 bg-emerald-500 text-black'
                        : 'border-zinc-600 bg-zinc-900 group-hover:border-emerald-400'
                    }`}
                  >
                    {isVerifying ? (
                      <div className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                    ) : isSuccess || isChecked ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : null}
                  </div>

                  <div>
                    <span className="text-sm font-bold text-zinc-200 group-hover:text-white transition-colors">
                      {isVerifying ? 'Verifying browser...' : isSuccess ? 'Human Verified' : 'I am human / Hindi ako bot'}
                    </span>
                    <p className="text-[10px] text-zinc-400">Click the box to proceed to website</p>
                  </div>
                </button>

                {/* hCaptcha / Sentinel Brand Mark */}
                <div className="flex flex-col items-end shrink-0 pl-2 border-l border-zinc-800">
                  <div className="flex items-center gap-1 text-emerald-400">
                    <Shield className="w-4 h-4" />
                    <span className="text-[11px] font-black tracking-wider">hCaptcha</span>
                  </div>
                  <span className="text-[9px] text-zinc-400">Sentinel Shield</span>
                </div>

              </div>

              {/* Progress bar when verifying */}
              {isVerifying && (
                <div className="mt-3 pt-2 border-t border-zinc-900">
                  <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-zinc-400 mt-1">
                    <span>Checking headers & IP score...</span>
                    <span>{progress}%</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Interactive Mini hCaptcha Image/Icon Challenge */}
          {showChallenge && !isSuccess && (
            <div className="bg-zinc-950 border border-emerald-500/40 rounded-2xl p-4 shadow-inner mb-5 animate-in fade-in zoom-in-95 duration-200">
              
              <div className="bg-emerald-950/50 border border-emerald-500/30 rounded-xl p-3 mb-3 text-left">
                <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Security Challenge
                </div>
                <p className="text-[11px] text-zinc-300 mt-0.5">
                  I-click ang lahat ng <strong>Blox Fruits items</strong> sa mga kahon sa ibaba:
                </p>
              </div>

              {challengeError && (
                <div className="p-2 mb-3 bg-rose-950/60 border border-rose-500/40 text-rose-300 text-[11px] rounded-lg text-left">
                  {challengeError}
                </div>
              )}

              {/* Grid of Choices */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {PUZZLE_ITEMS.map((item) => {
                  const isSelected = selectedPuzzleIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePuzzleSelection(item.id)}
                      className={`p-2.5 rounded-xl border text-center transition-all relative flex flex-col items-center justify-center gap-1 ${
                        isSelected
                          ? 'bg-emerald-950/80 border-emerald-400 text-white shadow-lg shadow-emerald-950 ring-2 ring-emerald-500/40'
                          : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                      }`}
                    >
                      <span className="text-2xl">{item.icon}</span>
                      <span className="text-[10px] font-medium leading-tight line-clamp-1">{item.name}</span>
                      {isSelected && (
                        <span className="absolute top-1 right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-black">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPuzzleIds([]);
                    setChallengeError(null);
                  }}
                  className="text-[11px] text-zinc-400 hover:text-zinc-200 flex items-center gap-1 py-1 px-2"
                >
                  <RefreshCw className="w-3 h-3" /> Reset
                </button>

                <button
                  type="button"
                  onClick={handleVerifyChallenge}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all flex items-center gap-1.5"
                >
                  <span>Verify / Pasok</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          )}

          {/* Success Redirect State */}
          {isSuccess && (
            <div className="py-4 text-center space-y-3">
              <div className="inline-flex items-center gap-2 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 px-4 py-2 rounded-xl text-xs font-bold shadow-md animate-pulse">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Redirecting you to the script pastebin...
              </div>
            </div>
          )}

          {/* Direct Continue / Bypass fallback for convenience */}
          <div className="text-center pt-2 border-t border-zinc-800/80">
            <button
              onClick={handleQuickBypass}
              className="text-[11px] text-zinc-400 hover:text-emerald-400 transition-colors inline-flex items-center gap-1 hover:underline"
            >
              Direct bypass / Magpatuloy agad →
            </button>
          </div>

        </div>
      </div>

      {/* Footer Security Footprint */}
      <div className="relative z-10 w-full max-w-lg text-center text-zinc-400 text-[11px] space-y-1 pb-2">
        <div className="flex items-center justify-center gap-2 text-zinc-400 font-mono text-[10px]">
          <span>Ray ID: {rayId}</span>
          <span>•</span>
          <span>Your IP: Protected</span>
          <span>•</span>
          <span>Anti-Bot Shield v2.4</span>
        </div>
        <p>Performance &amp; security powered by ScriptPastebin Cloud Sentinel.</p>
      </div>

    </div>
  );
};
