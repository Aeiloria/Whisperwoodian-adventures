import React, { useState } from 'react';
import { GuideCreature } from '../types';
import { CANONICAL_GUIDE_CREATURES } from '../data/sanctuary';
import { soundService } from '../services/audioService';
import { Sparkles, X, Check, Heart, Shield, Compass, Feather } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GuideCreaturesModalProps {
  activeGuideCreatureId?: string;
  onSelectGuideCreature: (creatureId: string) => void;
  onClose: () => void;
}

export const GuideCreaturesModal: React.FC<GuideCreaturesModalProps> = ({
  activeGuideCreatureId = 'barnaby_peeps',
  onSelectGuideCreature,
  onClose,
}) => {
  const [selectedCreature, setSelectedCreature] = useState<GuideCreature>(
    CANONICAL_GUIDE_CREATURES.find(c => c.id === activeGuideCreatureId) || CANONICAL_GUIDE_CREATURES[0]
  );
  const [communeMessage, setCommuneMessage] = useState<string | null>(null);

  const handleAttune = (creature: GuideCreature) => {
    soundService.playSfx('buff');
    onSelectGuideCreature(creature.id);
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  const handleCommune = (creature: GuideCreature) => {
    soundService.playKeylonticHarmonic(528, 1.2);
    const messages: Record<string, string> = {
      lantern_moth: 'The Lantern Moth flutters in warm amber spirals around you. A quiet, safe pathway through the brush begins to glow softly in the dusk.',
      dream_stag: 'The Dream Stag meets your gaze with starlight-filled eyes, bowing its silver crystal antlers. An ancestral calm steadies your breath.',
      star_owl: 'The Star Owl rests silently upon a high branch, its porcelain mask catching the moonlight. You feel heard without needing to utter a single word.',
      whisper_fox: 'The Whisper Fox sweeps its twin starry tails and darts behind a mossy root, revealing a hidden sideways path you hadn’t noticed before.',
      barnaby_peeps: 'Barnaby the Moss-Piglet wiggles happily in a patch of sunlit clover, making soft contented gurgles. Rest is the greatest medicine.',
    };
    setCommuneMessage(messages[creature.id] || 'You feel a gentle wave of reciprocal presence.');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-4xl h-full max-h-[85vh] bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#dda15e] shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <header className="px-6 py-4 bg-[#283618] border-b border-[#606c38]/60 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#131b0c] border border-[#dda15e] flex items-center justify-center text-xl shadow-inner">
              🦋
            </div>
            <div>
              <h2 className="text-lg font-serif-jrpg font-bold text-[#fefae0]">
                Sanctuary Guide Creatures
              </h2>
              <p className="text-xs text-[#dda15e]/80">
                Non-verbal spirit kin & guides of Whisperwood Sanctuary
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

        {/* Content Layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          
          {/* Left: Creature Selector List */}
          <div className="md:col-span-5 p-4 border-r border-[#606c38]/40 bg-[#131b0c]/60 overflow-y-auto space-y-2.5">
            <span className="text-[10px] uppercase font-mono tracking-wider text-[#dda15e] font-bold block mb-1">
              Select Spirit Attunement
            </span>
            {CANONICAL_GUIDE_CREATURES.map(creature => {
              const isSelected = selectedCreature.id === creature.id;
              const isAttuned = activeGuideCreatureId === creature.id;

              return (
                <button
                  key={creature.id}
                  onClick={() => {
                    setSelectedCreature(creature);
                    setCommuneMessage(null);
                    soundService.playSfx('click');
                  }}
                  className={`w-full p-3 rounded-2xl text-left border transition flex items-center justify-between ${
                    isSelected
                      ? 'bg-[#283618] border-[#dda15e] shadow-md shadow-[#dda15e]/15'
                      : 'bg-[#1a2410]/80 border-[#606c38]/40 hover:border-[#606c38] hover:bg-[#283618]/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border"
                      style={{ 
                        borderColor: creature.color,
                        backgroundColor: `${creature.color}15`,
                      }}
                    >
                      {creature.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-serif-jrpg font-bold text-sm text-[#fefae0]">
                          {creature.name}
                        </h4>
                        {isAttuned && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500 text-[#131b0c] font-black uppercase">
                            Attuned
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#dda15e]/80 truncate max-w-[170px]">
                        {creature.title}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Creature Deep Dive & Attunement Panel */}
          <div className="md:col-span-7 p-6 overflow-y-auto bg-[#1a2410]/40 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              
              {/* Creature Banner */}
              <div 
                className="p-5 rounded-2xl border-2 bg-gradient-to-br from-[#283618] to-[#131b0c] shadow-lg flex items-center gap-4"
                style={{ borderColor: selectedCreature.color }}
              >
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl border shadow-inner shrink-0"
                  style={{ 
                    borderColor: selectedCreature.color,
                    backgroundColor: `${selectedCreature.color}25`
                  }}
                >
                  {selectedCreature.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif-jrpg font-bold text-lg text-[#fefae0]">
                      {selectedCreature.name}
                    </h3>
                    <span 
                      className="text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold"
                      style={{ 
                        borderColor: selectedCreature.color,
                        color: selectedCreature.color,
                        backgroundColor: `${selectedCreature.color}15`
                      }}
                    >
                      {selectedCreature.signal}
                    </span>
                  </div>
                  <p className="text-xs text-[#dda15e] font-serif-jrpg italic">
                    {selectedCreature.title}
                  </p>
                </div>
              </div>

              {/* Visual Appearance & Lore */}
              <div className="space-y-2">
                <div className="p-3.5 rounded-xl bg-[#131b0c] border border-[#606c38]/50 text-xs">
                  <span className="text-[10px] font-mono text-[#dda15e] uppercase block font-bold mb-1">
                    Visual Manifestation
                  </span>
                  <p className="text-[#fefae0]/90 leading-relaxed">
                    {selectedCreature.visual}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#131b0c] border border-[#606c38]/50 text-xs">
                  <span className="text-[10px] font-mono text-[#dda15e] uppercase block font-bold mb-1">
                    Sanctuary Lore & Purpose
                  </span>
                  <p className="text-[#fefae0]/90 leading-relaxed">
                    {selectedCreature.lore}
                  </p>
                </div>
              </div>

              {/* Resonance Field Bonus */}
              <div className="p-4 rounded-xl bg-[#283618] border border-[#dda15e]/50 shadow-inner">
                <div className="flex items-center gap-2 text-xs font-serif-jrpg font-bold text-[#dda15e] mb-1">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Attuned Passive Resonance: {selectedCreature.resonanceBonus.name}</span>
                </div>
                <p className="text-xs text-[#fefae0]/90">
                  {selectedCreature.resonanceBonus.description}
                </p>
              </div>

              {/* Commune Feedback Message */}
              {communeMessage && (
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-xs text-emerald-200 animate-fadeIn">
                  <p className="italic">"{communeMessage}"</p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-3 border-t border-[#606c38]/40">
              <button
                onClick={() => handleCommune(selectedCreature)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#131b0c] hover:bg-[#283618] text-[#dda15e] border border-[#606c38] text-xs font-bold transition flex items-center justify-center gap-2 shadow"
              >
                <span>✨</span>
                <span>Commune in Silence</span>
              </button>

              <button
                onClick={() => handleAttune(selectedCreature)}
                disabled={activeGuideCreatureId === selectedCreature.id}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 shadow-lg ${
                  activeGuideCreatureId === selectedCreature.id
                    ? 'bg-[#283618] text-[#fefae0]/50 border border-[#606c38] cursor-not-allowed'
                    : 'bg-[#dda15e] hover:bg-[#bc6c25] text-[#131b0c] border border-amber-300'
                }`}
              >
                {activeGuideCreatureId === selectedCreature.id ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Currently Attuned</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Attune Resonance</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
