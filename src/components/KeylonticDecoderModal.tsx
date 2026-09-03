import React, { useState } from 'react';
import { KeylonticCode } from '../types';
import { KEYLONTIC_CODES_CATALOG } from '../data/sanctuary';
import { soundService } from '../services/audioService';
import { Sparkles, X, Volume2, CheckCircle2, Award, BookOpen, Layers } from 'lucide-react';
import confetti from 'canvas-confetti';

interface KeylonticDecoderModalProps {
  decodedIds?: string[];
  onDecodeSuccess: (codeId: string, acornReward: number, stardustReward: number) => void;
  onClose: () => void;
}

export const KeylonticDecoderModal: React.FC<KeylonticDecoderModalProps> = ({
  decodedIds = [],
  onDecodeSuccess,
  onClose,
}) => {
  const [selectedCode, setSelectedCode] = useState<KeylonticCode>(KEYLONTIC_CODES_CATALOG[0]);
  const [isPlayingSound, setIsPlayingSound] = useState<boolean>(false);

  const isDecoded = (id: string) => decodedIds.includes(id);

  const handlePlayFrequency = (code: KeylonticCode) => {
    const freqNumber = parseInt(code.frequencyHz.replace(/\D/g, ''), 10) || 528;
    setIsPlayingSound(true);
    soundService.playKeylonticHarmonic(freqNumber, 2.0);
    setTimeout(() => setIsPlayingSound(false), 2000);
  };

  const handleDecode = (code: KeylonticCode) => {
    if (isDecoded(code.id)) return;

    const freqNumber = parseInt(code.frequencyHz.replace(/\D/g, ''), 10) || 528;
    soundService.playKeylonticHarmonic(freqNumber, 1.5);
    soundService.playSfx('sparkle');

    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 },
    });

    onDecodeSuccess(code.id, 100, 20);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-4xl h-full max-h-[88vh] bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#dda15e] shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <header className="px-6 py-4 bg-[#283618] border-b border-[#606c38]/60 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#131b0c] border border-[#dda15e] flex items-center justify-center text-xl shadow-inner">
              💎
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-serif-jrpg font-bold text-[#fefae0]">
                  Keylontic Codes & Solfeggio Language Decoders
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#dda15e] text-[#131b0c] font-black uppercase">
                  Piezo-Harmonics
                </span>
              </div>
              <p className="text-xs text-[#dda15e]/80">
                Resonant frequencies of Luminae, High-Gnomish, Sentisounds & Living Weft-Kind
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

        {/* Layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          
          {/* Left: Glyph Matrix List */}
          <div className="md:col-span-5 p-4 border-r border-[#606c38]/40 bg-[#131b0c]/60 overflow-y-auto space-y-2.5">
            <span className="text-[10px] uppercase font-mono tracking-wider text-[#dda15e] font-bold block mb-1">
              Discovered Inscriptions ({decodedIds.length}/{KEYLONTIC_CODES_CATALOG.length} Decoded)
            </span>
            {KEYLONTIC_CODES_CATALOG.map(code => {
              const isSelected = selectedCode.id === code.id;
              const decoded = isDecoded(code.id);

              return (
                <button
                  key={code.id}
                  onClick={() => {
                    setSelectedCode(code);
                    soundService.playSfx('click');
                  }}
                  className={`w-full p-3 rounded-2xl text-left border transition flex items-center justify-between ${
                    isSelected
                      ? 'bg-[#283618] border-[#dda15e] shadow-md shadow-[#dda15e]/15'
                      : 'bg-[#1a2410]/80 border-[#606c38]/40 hover:border-[#606c38] hover:bg-[#283618]/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#131b0c] border border-[#dda15e]/60 flex items-center justify-center text-2xl font-serif text-[#dda15e] shrink-0">
                      {code.glyph}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-serif-jrpg font-bold text-sm text-[#fefae0]">
                          {code.name}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-[#dda15e]/80">
                        <span className="font-mono">{code.frequencyHz}</span>
                        <span>•</span>
                        <span>{code.dialect}</span>
                      </div>
                    </div>
                  </div>

                  {decoded ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      Undeciphered
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Decoding & Resonant Synthesizer Panel */}
          <div className="md:col-span-7 p-6 overflow-y-auto bg-[#1a2410]/40 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              
              {/* Glyph Banner */}
              <div className="p-5 rounded-2xl border-2 border-[#dda15e] bg-gradient-to-br from-[#283618] to-[#131b0c] shadow-lg flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#131b0c] border-2 border-[#dda15e] flex items-center justify-center text-4xl text-[#dda15e] shadow-inner shrink-0">
                    {selectedCode.glyph}
                  </div>
                  <div>
                    <h3 className="font-serif-jrpg font-bold text-base text-[#fefae0]">
                      {selectedCode.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#131b0c] border border-[#606c38] text-[#dda15e] font-bold">
                        {selectedCode.dialect}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-500 text-indigo-300 font-bold">
                        🎵 {selectedCode.frequencyHz}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Audio Tone Trigger */}
                <button
                  onClick={() => handlePlayFrequency(selectedCode)}
                  className={`p-3 rounded-2xl border transition shadow flex flex-col items-center gap-1 ${
                    isPlayingSound
                      ? 'bg-amber-400 text-[#131b0c] border-amber-300 scale-105 animate-pulse'
                      : 'bg-[#131b0c] text-[#dda15e] border-[#606c38] hover:bg-[#283618]'
                  }`}
                  title="Play Solfeggio Harmonic Synthesizer"
                >
                  <Volume2 className="w-5 h-5" />
                  <span className="text-[9px] font-mono font-black uppercase">Chime</span>
                </button>
              </div>

              {/* Translation & Lore */}
              <div className="p-4 rounded-xl bg-[#131b0c] border border-[#606c38]/60 space-y-2">
                <span className="text-[10px] font-mono text-[#dda15e] uppercase font-bold block">
                  Harmonic Translation
                </span>
                <p className="text-sm font-serif-jrpg text-[#fefae0] italic leading-relaxed">
                  {selectedCode.translation}
                </p>
                <div className="pt-2 border-t border-[#606c38]/30 text-xs text-[#fefae0]/80">
                  <strong className="text-[#dda15e]">Esoteric Meaning:</strong> {selectedCode.esotericMeaning}
                </div>
              </div>

              {/* Harmonic Gameplay Resonance */}
              <div className="p-4 rounded-xl bg-[#283618] border border-[#dda15e]/50 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-[#dda15e]">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Resonance Harmony Effect</span>
                </div>
                <p className="text-[#fefae0]/90">
                  {selectedCode.harmonicEffect}
                </p>
              </div>

            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-[#606c38]/40">
              {isDecoded(selectedCode.id) ? (
                <div className="w-full py-2.5 px-4 rounded-xl bg-[#131b0c] text-emerald-400 border border-emerald-500/50 text-xs font-bold flex items-center justify-center gap-2 shadow">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Frequency Deciphered & Harmonized with Whisperwood</span>
                </div>
              ) : (
                <button
                  onClick={() => handleDecode(selectedCode)}
                  className="w-full py-3 px-4 rounded-xl bg-[#dda15e] hover:bg-[#bc6c25] text-[#131b0c] font-black text-xs transition flex items-center justify-center gap-2 shadow-lg hover:scale-[1.01]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Decipher Inscription (+100 Acorns & +20 Stardust)</span>
                </button>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
