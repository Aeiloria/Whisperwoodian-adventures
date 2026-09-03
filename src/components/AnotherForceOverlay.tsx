import React, { useState, useEffect } from 'react';
import { Hero, Enemy, BattleSkill } from '../types';
import { HeroAvatar } from './HeroAvatar';
import { soundService } from '../services/audioService';
import { Sparkles, Flame, Zap, ZapOff } from 'lucide-react';

interface AnotherForceOverlayProps {
  heroes: Hero[];
  enemy: Enemy;
  initialAfGauge: number;
  onAfAttack: (heroIndex: number, skill: BattleSkill, comboMultiplier: number) => void;
  onAfComplete: (totalDamage: number, maxCombo: number) => void;
}

export const AnotherForceOverlay: React.FC<AnotherForceOverlayProps> = ({
  heroes,
  enemy,
  initialAfGauge,
  onAfAttack,
  onAfComplete,
}) => {
  const [afGauge, setAfGauge] = useState<number>(initialAfGauge);
  const [comboMultiplier, setComboMultiplier] = useState<number>(100); // 100% to 500%+
  const [totalAfDamage, setTotalAfDamage] = useState<number>(0);
  const [heroCooldowns, setHeroCooldowns] = useState<number[]>([0, 0, 0, 0]); // 0 to 100%
  const [finishingBlast, setFinishingBlast] = useState<boolean>(false);

  useEffect(() => {
    soundService.playBgm('af');
    soundService.playSfx('af_activate');

    // AF depletion tick timer
    const interval = setInterval(() => {
      setAfGauge(prev => {
        const nextVal = prev - 1.8;
        if (nextVal <= 0) {
          clearInterval(interval);
          triggerFinishingStrike();
          return 0;
        }
        return nextVal;
      });

      // Recover hero cooldowns dynamically based on combo
      setHeroCooldowns(prev =>
        prev.map((cd, idx) => {
          if (cd <= 0) return 0;
          const heroSpd = heroes[idx]?.currentStats.spd || 20;
          const recoveryRate = (heroSpd * 0.4) + (comboMultiplier * 0.05);
          return Math.max(0, cd - recoveryRate);
        })
      );
    }, 50);

    return () => clearInterval(interval);
  }, [heroes, comboMultiplier]);

  const handleHeroSkillTap = (heroIndex: number, skill: BattleSkill) => {
    if (heroCooldowns[heroIndex] > 0 || afGauge <= 0) return;

    soundService.playSfx('af_hit');

    // Calculate AF damage
    const hero = heroes[heroIndex];
    const isMagic = skill.isMagic;
    const baseStat = isMagic ? hero.currentStats.int : hero.currentStats.str;
    const enemyDef = isMagic ? enemy.spr : enemy.end;

    // Check elemental weakness/resist
    let elementMult = 1.0;
    if (enemy.weaknesses.includes(skill.element)) elementMult = 2.0;
    if (enemy.resistances.includes(skill.element)) elementMult = 0.5;

    const baseDmg = Math.max(20, Math.round((baseStat * 2.5 - enemyDef * 0.8) * skill.powerMultiplier * elementMult));
    const finalDmg = Math.round(baseDmg * (comboMultiplier / 100));

    // Increase combo percentage
    const comboBoost = (skill.hitCount * 12) + (elementMult === 2.0 ? 15 : 8);
    setComboMultiplier(prev => prev + comboBoost);
    setTotalAfDamage(prev => prev + finalDmg);

    // Put hero on AF cooldown
    setHeroCooldowns(prev => {
      const nextCds = [...prev];
      nextCds[heroIndex] = 100;
      return nextCds;
    });

    onAfAttack(heroIndex, skill, comboMultiplier + comboBoost);
  };

  const triggerFinishingStrike = () => {
    setFinishingBlast(true);
    soundService.playSfx('victory');

    // Add finishing strike bonus damage
    const finishBonus = Math.round(totalAfDamage * 0.35 + 500);
    setTotalAfDamage(prev => prev + finishBonus);

    setTimeout(() => {
      onAfComplete(totalAfDamage + finishBonus, comboMultiplier);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/90 backdrop-blur-md flex flex-col justify-between p-4 select-none animate-af-shake overflow-hidden font-sans">
      {/* Background Natural Tone Warp FX */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-gradient-to-r from-[#bc6c25]/30 via-[#606c38]/40 to-[#dda15e]/30 animate-pulse" />

      {/* --- AF HEADER & COMBO MULTIPLIER --- */}
      <div className="relative z-10 flex items-center justify-between px-6 py-3 bg-[#1a2410]/95 rounded-2xl border-2 border-[#dda15e] shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 bg-[#bc6c25] text-[#fefae0] font-black text-sm rounded-lg uppercase tracking-widest animate-pulse flex items-center gap-1.5 shadow-lg shadow-[#bc6c25]/50">
            <Flame className="w-4 h-4 text-[#dda15e]" />
            <span>ANOTHER FORCE</span>
          </div>

          {/* AF Gauge Bar */}
          <div className="w-48 sm:w-80 h-5 bg-[#131b0c] rounded-full p-0.5 border border-[#dda15e]/70 overflow-hidden shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-[#606c38] via-[#dda15e] to-[#bc6c25] rounded-full transition-all duration-75"
              style={{ width: `${afGauge}%` }}
            />
          </div>
        </div>

        {/* Combo Multiplier & Running Damage Counter */}
        <div className="text-right">
          <div className="text-2xl sm:text-4xl font-black font-mono text-[#dda15e] tracking-tight drop-shadow-md">
            {comboMultiplier}% <span className="text-xs text-[#fefae0]">COMBO</span>
          </div>
          <div className="text-sm font-mono text-[#fefae0] font-bold">
            Total Rush: <span className="text-[#dda15e] text-base">{(totalAfDamage ?? 0).toLocaleString()}</span> DMG
          </div>
        </div>
      </div>

      {/* --- FINISHING COMBO CUT-IN OVERLAY --- */}
      {finishingBlast && (
        <div className="absolute inset-0 z-40 bg-[#131b0c]/95 flex flex-col items-center justify-center animate-pulse">
          <div className="text-4xl sm:text-6xl font-black font-serif-jrpg text-[#dda15e] tracking-widest drop-shadow-[0_0_35px_rgba(221,161,94,0.9)] mb-4">
            FINISHING STRIKE!
          </div>
          <div className="text-2xl font-mono text-[#fefae0]">
            TOTAL DAMAGE: <span className="text-[#dda15e] font-black text-4xl">{(totalAfDamage ?? 0).toLocaleString()}</span>
          </div>
        </div>
      )}

      {/* --- TARGET ENEMY HEALTH BAR --- */}
      <div className="relative z-10 flex flex-col items-center my-auto">
        <div className="px-6 py-2 rounded-2xl bg-[#1a2410]/95 border border-[#606c38]/60 text-center shadow-xl">
          <div className="font-serif-jrpg font-bold text-lg text-[#fefae0]">{enemy.name}</div>
          <div className="w-64 h-3 bg-[#131b0c] rounded-full overflow-hidden border border-[#606c38] mt-1">
            <div
              className="h-full bg-[#bc6c25] transition-all duration-100"
              style={{ width: `${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%` }}
            />
          </div>
          <div className="text-[11px] font-mono text-[#dda15e] mt-0.5">
            HP {Math.max(0, enemy.hp)} / {enemy.maxHp}
          </div>
        </div>
      </div>

      {/* --- 4 FRONTLINE HERO RAPID SKILL PANELS --- */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {heroes.slice(0, 4).map((hero, idx) => {
          const isReady = heroCooldowns[idx] <= 0;

          return (
            <div
              key={hero.id}
              className={`flex flex-col p-3 rounded-2xl border-2 transition-all ${
                isReady
                  ? 'bg-[#283618]/95 border-[#dda15e] shadow-lg shadow-[#dda15e]/30'
                  : 'bg-[#131b0c]/80 border-[#606c38]/40 opacity-60'
              }`}
            >
              {/* Hero Info */}
              <div className="flex items-center gap-2 mb-2">
                <HeroAvatar hero={hero} size="sm" showBadge={false} />
                <div className="overflow-hidden">
                  <div className="font-serif-jrpg font-bold text-xs text-[#fefae0] truncate">{hero.name}</div>
                  <div className="text-[10px] text-[#dda15e] capitalize">{hero.element}</div>
                </div>
              </div>

              {/* Cooldown Gauge */}
              <div className="w-full h-1.5 bg-[#131b0c] rounded-full overflow-hidden mb-2 border border-[#606c38]/40">
                <div
                  className="h-full bg-[#606c38] transition-all duration-75"
                  style={{ width: `${100 - heroCooldowns[idx]}%` }}
                />
              </div>

              {/* Tap Skill Buttons */}
              <div className="grid grid-cols-2 gap-1.5">
                {hero.allSkills
                  .filter(s => hero.equippedSkillIds.includes(s.id))
                  .slice(0, 2)
                  .map(skill => (
                    <button
                      key={skill.id}
                      disabled={!isReady}
                      onClick={() => handleHeroSkillTap(idx, skill)}
                      className={`py-2.5 px-2 rounded-xl text-xs font-bold transition transform active:scale-90 flex flex-col items-center text-center ${
                        isReady
                          ? 'bg-gradient-to-br from-[#bc6c25] to-[#dda15e] text-[#131b0c] hover:from-[#a55a1a] hover:to-[#c88d4d] shadow-md ring-2 ring-[#dda15e]'
                          : 'bg-[#1e2a14] text-[#fefae0]/30 cursor-not-allowed'
                      }`}
                    >
                      <span className="truncate w-full">{skill.name}</span>
                      <span className="text-[10px] opacity-80">{skill.hitCount}x Hits</span>
                    </button>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
