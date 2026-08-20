import React from 'react';
import { Heart, QrCode, Sparkles, Coffee } from 'lucide-react';
import { DonationConfig } from '../types';

interface DonationCardProps {
  donationConfig: DonationConfig;
  onOpenModal: () => void;
  onTriggerToast?: (msg: string) => void;
  compact?: boolean;
}

export const DonationCard: React.FC<DonationCardProps> = ({
  donationConfig,
  onOpenModal,
  compact = false
}) => {
  if (!donationConfig.enabled) return null;

  if (compact) {
    return (
      <div 
        onClick={onOpenModal}
        className="bg-gradient-to-r from-blue-950/40 via-zinc-900 to-indigo-950/40 border border-blue-500/30 hover:border-blue-500/60 rounded-xl px-3 py-2 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/10 group flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
            <Coffee className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div>
            <div className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
              Tip via GCash QR
              <span className="text-[9px] bg-blue-500/20 text-blue-300 px-1.5 py-0.2 rounded font-medium border border-blue-500/30">
                Voluntary
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Scan QR to Support Creator
            </p>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenModal();
          }}
          className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1 shadow-md shadow-blue-600/20 transition-colors shrink-0"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Scan QR</span>
        </button>
      </div>
    );
  }

  return (
    <div 
      onClick={onOpenModal}
      className="bg-gradient-to-r from-blue-950/60 via-zinc-900 to-indigo-950/60 border border-blue-500/40 hover:border-blue-500/70 rounded-2xl p-4 cursor-pointer transition-all duration-200 hover:shadow-xl hover:shadow-blue-500/10 group relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      {/* Decorative glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none group-hover:bg-blue-500/20 transition-all" />

      {/* Left side: Icon & Title */}
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:scale-105 transition-transform shrink-0">
          <Heart className="w-5 h-5 text-pink-200 fill-pink-200" />
        </div>
        <div>
          <h4 className="text-sm font-extrabold text-white tracking-tight flex items-center gap-2">
            Support the Creator
            <span className="text-[10px] bg-blue-500/20 text-blue-300 font-bold px-2 py-0.5 rounded-full border border-blue-500/30">
              GCash QR
            </span>
          </h4>
          <p className="text-xs text-zinc-400 font-medium mt-0.5">
            100% voluntary tips to help keep all Roblox scripts working & updated!
          </p>
        </div>
      </div>

      {/* Right side: Mini QR thumbnail & Scan CTA button */}
      <div className="flex items-center gap-3 w-full sm:w-auto justify-end shrink-0">
        <div className="bg-white p-1 rounded-lg shrink-0 shadow-md border border-white/20 group-hover:scale-105 transition-transform hidden xs:block">
          <img
            src={donationConfig.qrImageUrl || '/src/assets/images/gcash_qr_code_1787074106367.jpg'}
            alt="GCash QR Preview"
            className="w-9 h-9 object-contain rounded aspect-square"
            referrerPolicy="no-referrer"
          />
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenModal();
          }}
          className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all group-hover:scale-[1.02]"
        >
          <QrCode className="w-4 h-4" />
          <span>Open GCash QR Code</span>
        </button>
      </div>
    </div>
  );
};
