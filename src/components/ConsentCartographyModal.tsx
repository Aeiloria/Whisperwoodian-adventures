import React from 'react';
import { ConsentThreshold } from '../types';
import { CONSENT_THRESHOLDS_INFO, ConsentThresholdDetail } from '../data/sanctuary';
import { soundService } from '../services/audioService';
import { X, Shield, Check, Info, Sparkles, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ConsentCartographyModalProps {
  currentThreshold?: ConsentThreshold;
  onSelectThreshold: (threshold: ConsentThreshold) => void;
  onClose: () => void;
}

export const ConsentCartographyModal: React.FC<ConsentCartographyModalProps> = ({
  currentThreshold = 'green',
  onSelectThreshold,
  onClose,
}) => {
  const handleSelect = (th: ConsentThreshold) => {
    soundService.playSfx('buff');
    onSelectThreshold(th);
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.6 },
    });
  };

  const thresholdsList: ConsentThresholdDetail[] = Object.values(CONSENT_THRESHOLDS_INFO);

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-4xl h-full max-h-[88vh] bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#606c38] shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <header className="px-6 py-4 bg-[#283618] border-b border-[#606c38]/60 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#131b0c] border border-[#dda15e] flex items-center justify-center text-xl shadow-inner">
              🧭
            </div>
            <div>
              <h2 className="text-lg font-serif-jrpg font-bold text-[#fefae0]">
                Consent Cartography — The Sovereign Thresholds
              </h2>
              <p className="text-xs text-[#dda15e]/80 italic">
                “Care without consent becomes control; boundaries protect belonging.”
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#1a2410] hover:bg-[#34451f] text-[#dda15e] hover:text-[#fefae0] border border-[#606c38]/40 transition shadow"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Philosophy Intro */}
        <div className="px-6 py-3 bg-[#131b0c]/70 border-b border-[#606c38]/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#fefae0]/80">
            <Info className="w-4 h-4 text-[#dda15e] shrink-0" />
            <span>
              In Whisperwood, sovereignty and relationship are reciprocal. Selecting your threshold communicates your current relational stance to spirits, flora, and travelers.
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-mono uppercase text-[#dda15e] font-bold">Active Stance:</span>
            <span 
              className="text-xs font-mono font-black px-2.5 py-0.5 rounded-full uppercase border shadow-sm"
              style={{
                borderColor: CONSENT_THRESHOLDS_INFO[currentThreshold].colorHex,
                backgroundColor: `${CONSENT_THRESHOLDS_INFO[currentThreshold].colorHex}20`,
                color: CONSENT_THRESHOLDS_INFO[currentThreshold].colorHex,
              }}
            >
              {CONSENT_THRESHOLDS_INFO[currentThreshold].icon} {currentThreshold}
            </span>
          </div>
        </div>

        {/* Four Thresholds Grid */}
        <div className="flex-1 p-6 overflow-y-auto bg-[#131b0c]/40 grid grid-cols-1 md:grid-cols-2 gap-4">
          {thresholdsList.map(item => {
            const isSelected = currentThreshold === item.threshold;

            return (
              <div
                key={item.threshold}
                className={`p-5 rounded-2xl border-2 transition-all flex flex-col justify-between relative shadow-lg ${
                  isSelected
                    ? 'bg-[#283618] shadow-md scale-[1.01]'
                    : 'bg-[#1a2410]/80 hover:bg-[#283618]/50 opacity-90 hover:opacity-100'
                }`}
                style={{
                  borderColor: isSelected ? item.colorHex : '#606c3880',
                }}
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border shadow-inner"
                        style={{
                          borderColor: item.colorHex,
                          backgroundColor: `${item.colorHex}20`,
                        }}
                      >
                        {item.icon}
                      </div>
                      <div>
                        <h3 className="font-serif-jrpg font-bold text-sm text-[#fefae0]">
                          {item.name}
                        </h3>
                        <p className="text-[11px] font-mono text-[#dda15e]/80">
                          {item.badge}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <span 
                        className="text-[10px] font-mono px-2 py-0.5 rounded-full font-black uppercase border"
                        style={{
                          borderColor: item.colorHex,
                          backgroundColor: `${item.colorHex}25`,
                          color: item.colorHex,
                        }}
                      >
                        Active
                      </span>
                    )}
                  </div>

                  {/* Description & Etiquette */}
                  <div className="text-xs space-y-2.5 mb-4">
                    <p className="text-[#fefae0]/90 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="p-2.5 rounded-xl bg-[#131b0c] border border-[#606c38]/50">
                      <span className="text-[10px] font-mono text-[#dda15e] uppercase font-bold block mb-0.5">
                        Threshold Etiquette
                      </span>
                      <p className="text-[#fefae0]/80 text-[11px] italic">
                        {item.etiquette}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stance Activation Button */}
                <button
                  onClick={() => handleSelect(item.threshold)}
                  disabled={isSelected}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow ${
                    isSelected
                      ? 'bg-[#131b0c] text-[#fefae0]/60 border border-[#606c38] cursor-default'
                      : 'hover:scale-[1.02] text-[#131b0c]'
                  }`}
                  style={{
                    backgroundColor: isSelected ? undefined : item.colorHex,
                  }}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Currently Standing in this Threshold</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Adopt {item.name}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
        <footer className="px-6 py-3 bg-[#283618] border-t border-[#606c38]/50 flex items-center justify-between text-xs text-[#dda15e]/80">
          <span>Whisperwood Accord §4.2: All thresholds are sovereign and non-negotiable.</span>
          <span className="font-mono text-[11px]">Point 0: Veyr Sanctuary Canon</span>
        </footer>

      </div>
    </div>
  );
};
