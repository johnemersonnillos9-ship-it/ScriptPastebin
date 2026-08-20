import React, { useState, useRef } from 'react';
import { Heart, QrCode, X, ShieldCheck, Sparkles, Edit3, Save, Smartphone, Maximize2, Download, ZoomOut, Upload, CheckCircle2 } from 'lucide-react';
import { DonationConfig } from '../types';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  donationConfig: DonationConfig;
  isAdmin: boolean;
  onUpdateConfig?: (updated: Partial<DonationConfig>) => Promise<boolean>;
  onTriggerToast: (msg: string) => void;
}

export const DonationModal: React.FC<DonationModalProps> = ({
  isOpen,
  onClose,
  donationConfig,
  isAdmin,
  onUpdateConfig,
  onTriggerToast
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [editName, setEditName] = useState(donationConfig.name || 'J.E');
  const [editNote, setEditNote] = useState(donationConfig.note || 'Voluntary tips help keep all Roblox scripts updated, verified, and free 24/7!');
  const [editQrUrl, setEditQrUrl] = useState(donationConfig.qrImageUrl || '/src/assets/images/real_gcash_qr_1787075430202.jpg');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const currentQrImage = donationConfig.qrImageUrl || '/src/assets/images/real_gcash_qr_1787075430202.jpg';

  const handleQuickUpload = async (file: File) => {
    try {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === 'string') {
          const base64Image = reader.result;
          
          try {
            await fetch('/api/config/quick-upload-qr', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                qrImageUrl: base64Image,
                name: donationConfig.name || 'J.E',
                note: donationConfig.note
              })
            });
          } catch (e) {
            console.warn('API update notice:', e);
          }

          if (onUpdateConfig) {
            await onUpdateConfig({ qrImageUrl: base64Image });
          }
          setIsUploading(false);
          onTriggerToast('✅ GCash QR photo successfully updated!');
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setIsUploading(false);
      onTriggerToast('Failed to upload image. Subukan ulit.');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleQuickUpload(file);
    }
  };

  const handleSaveEdit = async () => {
    if (!onUpdateConfig) return;
    setIsSaving(true);
    const success = await onUpdateConfig({
      name: editName.trim(),
      note: editNote.trim(),
      qrImageUrl: editQrUrl.trim()
    });
    setIsSaving(false);
    if (success) {
      setIsEditing(false);
      onTriggerToast('GCash QR settings updated successfully!');
    }
  };

  const handleDownloadQr = () => {
    const link = document.createElement('a');
    link.href = currentQrImage;
    link.download = 'GCash_QR_J.E.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onTriggerToast('QR Code saved! Pwede mo itong i-upload sa GCash scan.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      
      {/* Hidden File Input for Direct Upload / Change */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      <div 
        className={`bg-zinc-900 border border-blue-500/30 rounded-2xl w-full overflow-hidden shadow-2xl shadow-blue-500/15 flex flex-col transition-all duration-300 ${
          isFullscreen ? 'max-w-2xl max-h-[96vh]' : 'max-w-md max-h-[92vh]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-5 sm:px-6 py-4 flex items-center justify-between text-white relative shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 shadow-inner">
              <Heart className="w-5 h-5 text-pink-300 fill-pink-300 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg tracking-tight flex items-center gap-2">
                Support / Tip Creator
                <span className="bg-blue-950/70 text-[11px] uppercase font-black px-2.5 py-0.5 rounded-full border border-white/20">
                  GCash QR
                </span>
              </h3>
              <p className="text-xs text-blue-100/90 font-medium">Scan to Tip via GCash or InstaPay</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-xl transition-colors hidden sm:block"
              title={isFullscreen ? "Standard View" : "Enlarge View"}
            >
              {isFullscreen ? <ZoomOut className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-xl transition-colors"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-zinc-200">
          {!isEditing ? (
            <>
              {/* Extra Large, High Contrast QR Code Display */}
              <div className="flex flex-col items-center justify-center bg-zinc-950 p-4 rounded-2xl border border-zinc-800 shadow-inner relative group">
                
                {/* QR Image Box */}
                <div 
                  className={`bg-white p-3.5 sm:p-4 rounded-2xl shadow-2xl border-2 border-zinc-200/90 flex items-center justify-center transition-all ${
                    isFullscreen ? 'max-w-[380px]' : 'max-w-[280px] sm:max-w-[310px]'
                  } w-full`}
                >
                  <img
                    src={currentQrImage}
                    alt="GCash QR Code"
                    className="w-full h-auto object-contain rounded-xl aspect-square"
                    referrerPolicy="no-referrer"
                  />
                </div>
                
                {/* Recipient & Action buttons */}
                <div className="mt-3.5 text-center space-y-2 w-full max-w-sm">
                  <div className="inline-flex items-center justify-center gap-2 text-xs font-bold text-blue-400 bg-blue-950/80 px-3.5 py-1.5 rounded-full border border-blue-800/60 shadow-sm">
                    <QrCode className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>Scan via GCash or Any Banking App</span>
                  </div>
                  
                  <div className="text-xs text-zinc-400 font-medium">
                    Recipient: <strong className="text-white font-bold text-sm tracking-wide">{donationConfig.name || 'J.E'}</strong>
                  </div>

                  {/* Actions */}
                  <div className="pt-1 flex items-center justify-center gap-2">
                    <button
                      onClick={handleDownloadQr}
                      className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-xl border border-zinc-700 flex items-center justify-center gap-2 transition-colors shadow-sm"
                      title="Download image to upload in GCash app"
                    >
                      <Download className="w-4 h-4 text-blue-400" />
                      <span>I-save ang QR sa Gallery</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Safe Voluntary Note */}
              <div className="text-xs text-zinc-300 bg-blue-950/20 border border-blue-900/40 p-3.5 rounded-xl flex items-start gap-2.5 shadow-sm">
                <Sparkles className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {donationConfig.note || '100% Voluntary! Kahit magkanong tip ay malaking tulong para mapanatiling updated, tested, at libre ang lahat ng Roblox scripts! Maraming salamat!'}
                </p>
              </div>

              {/* Instructions */}
              <div className="bg-zinc-950/60 rounded-xl p-3 border border-zinc-800/80 text-xs text-zinc-400 space-y-1">
                <div className="font-bold text-zinc-200 flex items-center gap-1.5 text-[11px]">
                  <Smartphone className="w-3.5 h-3.5 text-blue-400" />
                  Mabilis na Paraan sa GCash:
                </div>
                <p className="text-[11px] text-zinc-300">
                  Buksan ang GCash &gt; Pindutin ang <strong>QR / Scan</strong> &gt; Itapat ang camera sa screen o i-upload mula sa Gallery.
                </p>
              </div>

              {/* Admin Quick Edit Button */}
              {isAdmin && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-semibold rounded-xl border border-zinc-700/60 flex items-center justify-center gap-2 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-blue-400" />
                  Admin: I-edit ang QR Code Image & Settings
                </button>
              )}
            </>
          ) : (
            /* Admin Editing Form */
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                  Palitan ang QR Code & Settings
                </span>
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-xs text-zinc-400 hover:text-zinc-200"
                >
                  Cancel
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Display Name:
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-blue-500"
                  placeholder="e.g. J.E"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Custom Thank You Note:
                </label>
                <textarea
                  rows={2}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-blue-500"
                  placeholder="Thank you message..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Piliin ang screenshot photo mula sa device:
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setEditQrUrl(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full text-xs text-zinc-400 file:mr-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  onClick={handleSaveEdit}
                  disabled={isSaving}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-blue-600/30 transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isSaving ? 'Saving to Cloud...' : 'Save Settings'}
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="py-2 px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3 bg-zinc-950/80 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500">
          <span className="flex items-center gap-1.5 text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            100% Safe QR Scan • Walang Personal Phone #
          </span>
          <button
            onClick={onClose}
            className="px-3.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
