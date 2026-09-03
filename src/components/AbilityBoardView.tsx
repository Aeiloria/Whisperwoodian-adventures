import React from 'react';
import { Hero, AbilityBoardNode } from '../types';
import { HeroAvatar } from './HeroAvatar';
import { soundService } from '../services/audioService';
import { Dna, Sparkles, X, Check, Lock, ChevronRight, Award } from 'lucide-react';

interface AbilityBoardViewProps {
  hero: Hero;
  onUnlockNode: (heroId: string, nodeId: string) => void;
  onClose: () => void;
}

export const AbilityBoardView: React.FC<AbilityBoardViewProps> = ({
  hero,
  onUnlockNode,
  onClose,
}) => {
  const handleNodeClick = (node: AbilityBoardNode) => {
    if (node.unlocked) return;

    // Check prerequisites
    const hasPrereqs = node.requiredNodeIds.every(reqId =>
      hero.boardNodes.some(n => n.id === reqId && n.unlocked)
    );

    if (!hasPrereqs || hero.ap < node.costAP) {
      soundService.playSfx('defeat');
      return;
    }

    soundService.playSfx('levelup');
    onUnlockNode(hero.id, node.id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-4xl h-full max-h-[85vh] bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#606c38] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="px-6 py-4 bg-[#283618] border-b border-[#606c38]/60 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <HeroAvatar hero={hero} size="sm" showBadge={false} />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-serif-jrpg font-bold text-[#fefae0]">
                  {hero.name}'s Ability Sphere Grid
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#606c38] border border-[#dda15e] text-[#fefae0] font-mono font-bold">
                  {hero.ap} AP Available
                </span>
              </div>
              <p className="text-xs text-[#dda15e]/80">Spend Ability Points (AP) earned on Level Up to unlock stats & skills</p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 rounded-xl bg-[#1a2410] hover:bg-[#34451f] text-[#dda15e] hover:text-[#fefae0] border border-[#606c38]/40 transition">
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Ability Grid Board Canvas */}
        <div className="flex-1 p-6 overflow-y-auto bg-[#131b0c]/60 flex flex-col gap-4 relative">
          <div className="text-xs text-[#dda15e] italic mb-2">
            Click available nodes connected to unlocked abilities to infuse cellular potential.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {hero.boardNodes.map(node => {
              const hasPrereqs = node.requiredNodeIds.length === 0 || node.requiredNodeIds.every(reqId =>
                hero.boardNodes.some(n => n.id === reqId && n.unlocked)
              );
              const canUnlock = !node.unlocked && hasPrereqs && hero.ap >= node.costAP;

              return (
                <div
                  key={node.id}
                  onClick={() => handleNodeClick(node)}
                  className={`relative p-4 rounded-2xl border-2 transition-all flex flex-col justify-between cursor-pointer ${
                    node.unlocked
                      ? 'bg-[#283618] border-[#606c38] shadow-md'
                      : canUnlock
                      ? 'bg-[#283618]/90 border-[#dda15e] hover:border-[#dda15e] ring-2 ring-[#dda15e]/40 hover:scale-[1.02] shadow-lg'
                      : 'bg-[#1a2410]/60 border-[#606c38]/30 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold ${
                        node.unlocked ? 'bg-[#606c38] text-[#fefae0]' : canUnlock ? 'bg-[#bc6c25] text-[#fefae0] animate-pulse' : 'bg-[#1a2410] text-[#dda15e]/40'
                      }`}>
                        {node.unlocked ? <Check className="w-4 h-4" /> : canUnlock ? <Sparkles className="w-4 h-4 text-[#dda15e]" /> : <Lock className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="font-serif-jrpg font-bold text-xs text-[#fefae0]">{node.name}</div>
                        <div className="text-[11px] text-[#dda15e] font-medium">{node.description}</div>
                      </div>
                    </div>

                    {!node.unlocked && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#131b0c] border border-[#606c38]/50 text-[#dda15e] font-bold">
                        {node.costAP} AP
                      </span>
                    )}
                  </div>

                  {/* Status Banner */}
                  <div className="mt-3 pt-2 border-t border-[#606c38]/40 text-right">
                    {node.unlocked ? (
                      <span className="text-[10px] font-mono text-[#dda15e] uppercase font-bold">✓ Unlocked</span>
                    ) : canUnlock ? (
                      <span className="text-[10px] font-mono text-[#fefae0] uppercase font-bold animate-pulse">
                        Click to Unlock ({node.costAP} AP)
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-[#fefae0]/40 uppercase">Locked</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
