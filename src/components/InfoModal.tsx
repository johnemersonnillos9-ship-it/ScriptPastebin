import React, { useState } from 'react';
import { X, Shield, FileText, Mail, Info, AlertTriangle, CheckCircle2, Copy, Check } from 'lucide-react';

export type InfoModalType = 'about' | 'contact' | 'privacy' | 'disclaimer' | 'dmca' | null;

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ type, onClose }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  if (!type) return null;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('sanjoaiden@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-850 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950/70">
          <div className="flex items-center gap-2.5">
            {type === 'about' && <Info className="w-5 h-5 text-emerald-400" />}
            {type === 'contact' && <Mail className="w-5 h-5 text-sky-400" />}
            {type === 'privacy' && <Shield className="w-5 h-5 text-indigo-400" />}
            {type === 'disclaimer' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
            {type === 'dmca' && <FileText className="w-5 h-5 text-rose-400" />}

            <h2 className="text-lg font-bold text-white uppercase tracking-wide">
              {type === 'about' && 'About ScriptPastebin'}
              {type === 'contact' && 'Contact Us'}
              {type === 'privacy' && 'Privacy Policy'}
              {type === 'disclaimer' && 'Disclaimer'}
              {type === 'dmca' && 'DMCA & Copyright Policy'}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm text-zinc-300 leading-relaxed font-normal">
          
          {type === 'about' && (
            <div className="space-y-4">
              <p>
                <strong className="text-white">ScriptPastebin</strong> is a leading community platform for discovering, sharing, and testing game enhancement scripts, Lua code snippets, and loadstrings.
              </p>
              <p>
                Our mission is to provide clean, working, and updated scripts tested with popular mobile and desktop executors such as Delta, Fluxus, Arceus X, and Codex.
              </p>
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
                <h4 className="font-bold text-emerald-400">Why ScriptPastebin?</h4>
                <ul className="space-y-1.5 text-xs text-zinc-400">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Verified no-key and updated hub loadstrings
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Mobile & PC execution guides and instant one-click copy
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Clean, responsive, ad-free reading experience
                  </li>
                </ul>
              </div>
            </div>
          )}

          {type === 'contact' && (
            <div className="space-y-4">
              <p>
                Have questions, script updates, or partnership requests? Feel free to reach out to our team.
              </p>
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-3">
                <div>
                  <label className="text-xs text-zinc-400 block font-semibold mb-1.5">Official Contact Email:</label>
                  <div className="flex items-center gap-2">
                    <div className="bg-black/60 px-3 py-2 rounded-lg border border-zinc-800 text-emerald-400 font-mono text-xs flex-1">
                      sanjoaiden@gmail.com
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs px-3 py-2 rounded-lg border border-zinc-700 flex items-center gap-1.5 transition-colors font-semibold"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Email</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block font-semibold mb-1">Response Time:</label>
                  <span className="text-zinc-300 text-xs">Within 24-48 business hours</span>
                </div>
              </div>
            </div>
          )}

          {type === 'privacy' && (
            <div className="space-y-3">
              <p>
                At <strong className="text-white">ScriptPastebin</strong>, your privacy is important to us. We do not require visitors to register personal accounts to browse, copy, or download scripts.
              </p>
              <h4 className="font-bold text-white text-sm pt-2">Data Collection & Cookies</h4>
              <p className="text-xs text-zinc-400">
                We may log standard non-personally identifiable metrics (such as script view counts and copy metrics) to enhance site performance and ensure service availability. We do not sell or rent personal information to third parties.
              </p>
            </div>
          )}

          {type === 'disclaimer' && (
            <div className="space-y-3">
              <div className="p-3 bg-amber-950/40 border border-amber-500/40 rounded-xl text-amber-200 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>
                  All scripts, loadstrings, and Lua codes published on ScriptPastebin are provided solely for educational, reverse-engineering, and testing purposes.
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                ScriptPastebin does not host any game servers or proprietary binaries. Users are solely responsible for compliance with the terms of service of any third-party game platform.
              </p>
            </div>
          )}

          {type === 'dmca' && (
            <div className="space-y-4">
              <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-200 text-xs flex items-start gap-2">
                <Shield className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>
                  ScriptPastebin respects the intellectual property rights of others and adheres strictly to the provisions of the Digital Millennium Copyright Act (DMCA).
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                If you are a copyright owner or an authorized representative thereof and believe that any content hosted or referenced on this website infringes upon your copyright, you may submit a formal DMCA takedown notification to:
              </p>
              <div className="flex items-center gap-2">
                <div className="bg-zinc-950 px-3 py-2 rounded-lg border border-zinc-800 text-xs font-mono text-emerald-400 flex-1">
                  sanjoaiden@gmail.com
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs px-3 py-2 rounded-lg border border-zinc-700 flex items-center gap-1.5 transition-colors font-semibold"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-zinc-500">
                Please include the exact URL of the material, proof of authorization, and your contact details. Valid requests are processed within 24 hours.
              </p>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950/70 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-lg transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
