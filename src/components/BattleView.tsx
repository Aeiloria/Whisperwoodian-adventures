import React, { useState, useEffect } from 'react';
import { Hero, Enemy, BattleSkill, SelectedTurnAction, DamageFloater, BattleTurnLog, ActiveStatusEffect } from '../types';
import { ALL_ENEMIES } from '../data/enemies';
import { HeroAvatar } from './HeroAvatar';
import { AnotherForceOverlay } from './AnotherForceOverlay';
import { soundService } from '../services/audioService';
import confetti from 'canvas-confetti';
import { 
  Flame, 
  Shield, 
  Heart, 
  Zap, 
  RotateCw, 
  Sparkles, 
  ArrowLeftRight, 
  Target, 
  CheckCircle, 
  AlertTriangle,
  Award,
  ChevronRight,
  Crosshair,
  Volume2,
  VolumeX
} from 'lucide-react';

interface BattleViewProps {
  initialFrontline: Hero[];
  initialReserve: Hero[];
  enemyIds: string[];
  isHorror?: boolean;
  onBattleVictory: (expGained: number, goldGained: number, updatedHeroes: Hero[], drops: any[]) => void;
  onBattleDefeat: () => void;
  onEscape?: () => void;
}

export const BattleView: React.FC<BattleViewProps> = ({
  initialFrontline,
  initialReserve,
  enemyIds,
  isHorror = false,
  onBattleVictory,
  onBattleDefeat,
  onEscape,
}) => {
  // Party state (up to 4 front, 2 sub)
  const [frontline, setFrontline] = useState<Hero[]>(JSON.parse(JSON.stringify(initialFrontline)));
  const [reserve, setReserve] = useState<Hero[]>(JSON.parse(JSON.stringify(initialReserve)));
  
  // Enemies list
  const [enemies, setEnemies] = useState<Enemy[]>(() => {
    return enemyIds.map((id, index) => {
      const template = ALL_ENEMIES[id] || ALL_ENEMIES.cytosol_spore;
      return {
        ...JSON.parse(JSON.stringify(template)),
        id: `${template.id}_${index}`,
      };
    });
  });

  const [selectedEnemyIndex, setSelectedEnemyIndex] = useState<number>(0);

  // Turn management
  const [turnNumber, setTurnNumber] = useState<number>(1);
  const [battlePhase, setBattlePhase] = useState<'select' | 'executing' | 'af_mode' | 'victory' | 'defeat'>('select');
  const [activeHeroIndex, setActiveHeroIndex] = useState<number>(0);
  
  // Selected actions for all 4 frontliners
  const [turnActions, setTurnActions] = useState<SelectedTurnAction[]>([
    { type: 'attack' },
    { type: 'attack' },
    { type: 'attack' },
    { type: 'attack' },
  ]);

  // Another Force gauge (0 - 100%)
  const [afGauge, setAfGauge] = useState<number>(50); // Starts half full for fun!
  
  // Active Valor Chant animation banner
  const [activeVcBanner, setActiveVcBanner] = useState<{ heroName: string; vcName: string; quote: string } | null>(null);

  // Floating damage numbers & action combat log
  const [damageFloaters, setDamageFloaters] = useState<DamageFloater[]>([]);
  const [combatLogs, setCombatLogs] = useState<BattleTurnLog[]>([
    { id: 'log_start', message: 'Encounter initiated! Select actions or swap with Reserve.', type: 'info' }
  ]);

  // Rewards summary on victory
  const [victoryRewards, setVictoryRewards] = useState<{ exp: number; gold: number; drops: any[]; levelUps: string[] } | null>(null);

  // Play battle music
  useEffect(() => {
    const isBossOrHorror = isHorror || enemies.some(e => e.isBoss || e.isHorror);
    soundService.playBgm(isBossOrHorror ? 'boss' : 'battle');
  }, [isHorror, enemies]);

  // Set default actions when frontline changes
  useEffect(() => {
    setTurnActions(frontline.map(() => ({ type: 'attack', targetEnemyIndex: selectedEnemyIndex })));
  }, [frontline, selectedEnemyIndex]);

  const addDamageFloater = (floater: Omit<DamageFloater, 'id'>) => {
    const id = `floater_${Date.now()}_${Math.random()}`;
    setDamageFloaters(prev => [...prev, { ...floater, id }]);
    setTimeout(() => {
      setDamageFloaters(prev => prev.filter(f => f.id !== id));
    }, 1200);
  };

  const addCombatLog = (message: string, type: BattleTurnLog['type'] = 'info') => {
    setCombatLogs(prev => [{ id: `log_${Date.now()}_${Math.random()}`, message, type }, ...prev.slice(0, 15)]);
  };

  // --- ACTION SELECTION HANDLERS ---
  const handleSelectSkill = (heroIdx: number, skill: BattleSkill) => {
    soundService.playSfx('click');
    setTurnActions(prev => {
      const updated = [...prev];
      updated[heroIdx] = {
        type: 'skill',
        skillId: skill.id,
        targetEnemyIndex: selectedEnemyIndex,
      };
      return updated;
    });

    // Advance to next hero selection if available
    if (heroIdx < frontline.length - 1) {
      setActiveHeroIndex(heroIdx + 1);
    }
  };

  const handleSelectNormalAttack = (heroIdx: number) => {
    soundService.playSfx('click');
    setTurnActions(prev => {
      const updated = [...prev];
      updated[heroIdx] = {
        type: 'attack',
        targetEnemyIndex: selectedEnemyIndex,
      };
      return updated;
    });

    if (heroIdx < frontline.length - 1) {
      setActiveHeroIndex(heroIdx + 1);
    }
  };

  const handleSelectSwitch = (frontIdx: number, reserveIdx: number) => {
    soundService.playSfx('switch');
    setTurnActions(prev => {
      const updated = [...prev];
      updated[frontIdx] = {
        type: 'switch',
        switchTargetIndex: reserveIdx,
      };
      return updated;
    });

    if (frontIdx < frontline.length - 1) {
      setActiveHeroIndex(frontIdx + 1);
    }
  };

  // --- TRIGGER ANOTHER FORCE ---
  const handlePacifyWildlife = () => {
    soundService.playSfx('sparkle');
    addCombatLog('🕊️ You shared a warm herbal tea and sweet berry treat with the wild creatures! They feel calm and befriend your party.', 'af');
    setTimeout(() => {
      handleVictory();
    }, 600);
  };

  const handleTriggerAnotherForce = () => {
    if (afGauge < 50 || battlePhase !== 'select') return;
    setBattlePhase('af_mode');
  };

  const handleAfAttack = (heroIdx: number, skill: BattleSkill, comboMultiplier: number) => {
    const target = enemies[selectedEnemyIndex] || enemies[0];
    if (!target) return;

    const hero = frontline[heroIdx];
    const isMagic = skill.isMagic;
    const baseStat = isMagic ? hero.currentStats.int : hero.currentStats.str;
    const enemyDef = isMagic ? target.spr : target.end;

    let elementMult = 1.0;
    const isWeak = target.weaknesses.includes(skill.element);
    const isResist = target.resistances.includes(skill.element);
    if (isWeak) elementMult = 2.0;
    if (isResist) elementMult = 0.5;

    const baseDmg = Math.max(20, Math.round((baseStat * 2.2 - enemyDef * 0.7) * skill.powerMultiplier * elementMult));
    const finalDmg = Math.round(baseDmg * (comboMultiplier / 100));

    setEnemies(prev =>
      prev.map((e, idx) => {
        if (idx === selectedEnemyIndex) {
          return { ...e, hp: Math.max(0, e.hp - finalDmg) };
        }
        return e;
      })
    );

    addDamageFloater({
      targetId: `enemy_${selectedEnemyIndex}`,
      targetType: 'enemy',
      value: finalDmg,
      isWeak,
      isResist,
      isCrit: true,
      element: skill.element,
      x: 65,
      y: 35,
    });
  };

  const handleAfComplete = (totalAfDamage: number, maxCombo: number) => {
    setAfGauge(0);
    setBattlePhase('select');
    addCombatLog(`ANOTHER FORCE finished! Dealt ${totalAfDamage.toLocaleString()} damage with ${maxCombo}% Combo!`, 'af');

    // Check if enemies are defeated
    const remainingEnemies = enemies.filter(e => e.hp > 0);
    if (remainingEnemies.length === 0) {
      handleVictory();
    }
  };

  // --- TURN EXECUTION ENGINE ---
  const handleExecuteTurn = async () => {
    if (battlePhase !== 'select') return;
    setBattlePhase('executing');

    // 1. Process Frontline / Reserve Switches & Valor Chants
    const nextFront = [...frontline];
    const nextReserve = [...reserve];
    const activatedVcs: { heroName: string; vcName: string; quote: string }[] = [];

    turnActions.forEach((act, fIdx) => {
      if (act.type === 'switch' && act.switchTargetIndex !== undefined) {
        const rIdx = act.switchTargetIndex;
        const frontHero = nextFront[fIdx];
        const reserveHero = nextReserve[rIdx];

        if (frontHero && reserveHero) {
          nextFront[fIdx] = reserveHero;
          nextReserve[rIdx] = frontHero;

          activatedVcs.push({
            heroName: reserveHero.name,
            vcName: reserveHero.valorChant.name,
            quote: reserveHero.valorChant.dialogueQuote,
          });

          addCombatLog(`Valor Chant: ${reserveHero.name} enters! "${reserveHero.valorChant.name}"`, 'vc');
        }
      }
    });

    if (activatedVcs.length > 0) {
      setActiveVcBanner(activatedVcs[0]);
      soundService.playSfx('buff');
      await new Promise(r => setTimeout(r, 1200));
      setActiveVcBanner(null);
    }

    setFrontline(nextFront);
    setReserve(nextReserve);

    // 2. Build Turn Queue based on SPD
    interface CombatantTurn {
      isHero: boolean;
      index: number;
      spd: number;
    }

    const turnQueue: CombatantTurn[] = [
      ...nextFront.map((h, i) => ({ isHero: true, index: i, spd: h.currentStats.spd })),
      ...enemies.filter(e => e.hp > 0).map((e, i) => ({ isHero: false, index: i, spd: e.spd })),
    ].sort((a, b) => b.spd - a.spd);

    // 3. Execute Actions in Order
    for (const combatant of turnQueue) {
      if (combatant.isHero) {
        const hero = nextFront[combatant.index];
        if (!hero || hero.currentStats.hp <= 0) continue;

        const action = turnActions[combatant.index];
        if (!action || action.type === 'switch') continue;

        const targetEnemy = enemies.find(e => e.hp > 0);
        if (!targetEnemy) break;

        // Perform attack/skill
        let skill: BattleSkill;
        if (action.type === 'skill' && action.skillId) {
          skill = hero.allSkills.find(s => s.id === action.skillId) || hero.allSkills[0];
        } else {
          skill = hero.allSkills[0]; // Basic attack
        }

        // Deduct MP
        if (skill.mpCost > 0) {
          setFrontline(curr => {
            const updated = [...curr];
            if (updated[combatant.index]) {
              updated[combatant.index].currentStats.mp = Math.max(0, updated[combatant.index].currentStats.mp - skill.mpCost);
            }
            return updated;
          });
        }

        // Play SFX & Calculate damage
        soundService.playSfx(skill.animationStyle === 'heal' ? 'heal' : skill.animationStyle === 'blast' ? 'magic' : 'slash');

        if (skill.targetType === 'all_allies' || skill.targetType === 'single_ally') {
          // Healing / Buffing skill
          const healVal = skill.effect?.healPercent 
            ? Math.round((hero.currentStats.maxHp * skill.effect.healPercent) / 100) 
            : Math.round(hero.currentStats.int * 2.5);

          setFrontline(curr =>
            curr.map(h => ({
              ...h,
              currentStats: {
                ...h.currentStats,
                hp: Math.min(h.currentStats.maxHp, h.currentStats.hp + healVal),
              }
            }))
          );

          addDamageFloater({
            targetId: `hero_${combatant.index}`,
            targetType: 'hero',
            value: `+${healVal}`,
            isHeal: true,
            x: 25 + combatant.index * 12,
            y: 45,
          });

          addCombatLog(`${hero.name} cast ${skill.name}, restoring ${healVal} HP!`, 'heal');
        } else {
          // Offensive attack
          const isMagic = skill.isMagic;
          const atkStat = isMagic ? hero.currentStats.int : hero.currentStats.str;
          const defStat = isMagic ? targetEnemy.spr : targetEnemy.end;

          let elemMult = 1.0;
          const isWeak = targetEnemy.weaknesses.includes(skill.element);
          const isResist = targetEnemy.resistances.includes(skill.element);
          if (isWeak) elemMult = 2.0;
          if (isResist) elemMult = 0.5;

          const isCrit = Math.random() < (hero.currentStats.lck * 0.015);
          const critMult = isCrit ? 1.5 : 1.0;

          const damage = Math.max(
            15,
            Math.round((atkStat * 2.4 - defStat * 0.7) * skill.powerMultiplier * elemMult * critMult)
          );

          // Charge AF gauge
          setAfGauge(prev => Math.min(100, prev + (isWeak ? 14 : 7)));

          // Apply damage to enemy
          setEnemies(curr =>
            curr.map(e => {
              if (e.id === targetEnemy.id) {
                return { ...e, hp: Math.max(0, e.hp - damage) };
              }
              return e;
            })
          );

          addDamageFloater({
            targetId: `enemy_${combatant.index}`,
            targetType: 'enemy',
            value: damage,
            isCrit,
            isWeak,
            isResist,
            element: skill.element,
            x: 65,
            y: 35,
          });

          addCombatLog(`${hero.name} used ${skill.name} on ${targetEnemy.name} for ${damage} damage!`, 'damage');
        }

        await new Promise(r => setTimeout(r, 600));
      } else {
        // Enemy Turn
        const enemy = enemies[combatant.index];
        if (!enemy || enemy.hp <= 0) continue;

        const liveHeroes = nextFront.filter(h => h.currentStats.hp > 0);
        if (liveHeroes.length === 0) break;

        const targetHeroIdx = Math.floor(Math.random() * liveHeroes.length);
        const targetHero = liveHeroes[targetHeroIdx];
        const frontTargetIdx = nextFront.findIndex(h => h.id === targetHero.id);

        const skill = enemy.skills[0] || {
          id: 'basic_enemy_atk',
          name: 'Strike',
          powerMultiplier: 1.0,
          element: enemy.element,
        };

        const heroEnd = targetHero.currentStats.end;
        const enemyDmg = Math.max(12, Math.round((enemy.str * 2.0 - heroEnd * 0.6) * skill.powerMultiplier));

        soundService.playSfx('thrust');

        setFrontline(curr =>
          curr.map((h, i) => {
            if (i === frontTargetIdx) {
              return {
                ...h,
                currentStats: {
                  ...h.currentStats,
                  hp: Math.max(0, h.currentStats.hp - enemyDmg),
                }
              };
            }
            return h;
          })
        );

        addDamageFloater({
          targetId: `hero_${frontTargetIdx}`,
          targetType: 'hero',
          value: enemyDmg,
          x: 25 + frontTargetIdx * 12,
          y: 45,
        });

        addCombatLog(`${enemy.name} used ${skill.name} on ${targetHero.name} for ${enemyDmg} damage!`, 'damage');

        await new Promise(r => setTimeout(r, 600));
      }
    }

    // 4. End of Turn: Passive Reserve 10% HP/MP Regeneration!
    setReserve(curr =>
      curr.map(h => ({
        ...h,
        currentStats: {
          ...h.currentStats,
          hp: Math.min(h.currentStats.maxHp, h.currentStats.hp + Math.round(h.currentStats.maxHp * 0.1)),
          mp: Math.min(h.currentStats.maxMp, h.currentStats.mp + Math.round(h.currentStats.maxMp * 0.1)),
        }
      }))
    );

    // 5. Check Victory / Defeat Condition
    const allEnemiesDefeated = enemies.every(e => e.hp <= 0);
    const allHeroesFallen = nextFront.every(h => h.currentStats.hp <= 0);

    if (allEnemiesDefeated) {
      handleVictory();
    } else if (allHeroesFallen) {
      handleDefeat();
    } else {
      setTurnNumber(prev => prev + 1);
      setActiveHeroIndex(0);
      setBattlePhase('select');
    }
  };

  const handleVictory = () => {
    setBattlePhase('victory');
    soundService.playSfx('victory');

    // Calculate total EXP and Gold
    let totalExp = enemies.reduce((sum, e) => sum + e.expReward, 0);
    let totalGold = enemies.reduce((sum, e) => sum + e.goldReward, 0);

    // Level up check
    const levelUps: string[] = [];
    const updatedFrontline = frontline.map(hero => {
      let exp = hero.exp + totalExp;
      let level = hero.level;
      let maxExp = hero.maxExp;
      let ap = hero.ap;
      const stats = { ...hero.currentStats };

      while (exp >= maxExp && level < 80) {
        exp -= maxExp;
        level += 1;
        maxExp = Math.round(maxExp * 1.4);
        ap += 1; // +1 AP per level up!
        stats.maxHp += 25;
        stats.hp = stats.maxHp;
        stats.maxMp += 10;
        stats.mp = stats.maxMp;
        stats.str += 3;
        stats.int += 3;
        stats.spd += 2;
        stats.end += 2;
        stats.spr += 2;
        levelUps.push(`${hero.name} reached Level ${level}! (+1 AP)`);
      }

      return {
        ...hero,
        level,
        exp,
        maxExp,
        ap,
        currentStats: stats,
      };
    });

    setVictoryRewards({
      exp: totalExp,
      gold: totalGold,
      drops: [],
      levelUps,
    });

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const handleDefeat = () => {
    setBattlePhase('defeat');
    soundService.playSfx('defeat');
  };

  const currentEnemy = enemies[selectedEnemyIndex] || enemies[0];
  const activeHero = frontline[activeHeroIndex];

  return (
    <div className="relative w-full h-full min-h-[600px] flex flex-col bg-[#131b0c] text-[#fefae0] select-none overflow-hidden font-sans">
      {/* Background Animated Battle Arena Canvas */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#606c38]/30 via-[#283618]/70 to-[#131b0c] bg-scanlines" />

      {/* --- BATTLE TOP HEADER --- */}
      <header className="relative z-20 flex items-center justify-between px-4 py-2.5 bg-[#1a2410]/95 backdrop-blur-md border-b border-[#606c38]/40 shadow-md">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-[#606c38] border border-[#dda15e]/50 text-[#fefae0] font-mono text-xs font-bold rounded-lg uppercase shadow-sm">
            Turn {turnNumber}
          </span>
          <span className="text-xs text-[#dda15e] font-medium">
            {isHorror ? '⚠️ FEAR HORROR ENCOUNTER' : 'Paramecia Encounter'}
          </span>
        </div>

        {/* ANOTHER FORCE (AF) GAUGE & TRIGGER */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-[#dda15e] uppercase tracking-wider">Another Force</span>
            <div className="relative w-36 sm:w-56 h-4 bg-[#131b0c] rounded-full p-0.5 border border-[#606c38]/60 overflow-hidden shadow-inner">
              {/* Half-way 50% marker */}
              <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-[#fefae0]/40 z-10" />
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  afGauge >= 100
                    ? 'bg-gradient-to-r from-[#dda15e] via-[#bc6c25] to-[#a25819] animate-pulse shadow-lg shadow-[#bc6c25]/50'
                    : afGauge >= 50
                    ? 'bg-gradient-to-r from-[#606c38] to-[#dda15e]'
                    : 'bg-[#283618]'
                }`}
                style={{ width: `${afGauge}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-[#dda15e]">{Math.round(afGauge)}%</span>
          </div>

          <button
            disabled={afGauge < 50 || battlePhase !== 'select'}
            onClick={handleTriggerAnotherForce}
            className={`px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider transition transform active:scale-95 flex items-center gap-1.5 shadow-lg ${
              afGauge >= 50 && battlePhase === 'select'
                ? 'bg-gradient-to-r from-[#bc6c25] via-[#dda15e] to-[#bc6c25] text-[#131b0c] animate-pulse ring-2 ring-[#dda15e] cursor-pointer'
                : 'bg-[#283618] text-[#fefae0]/40 cursor-not-allowed border border-[#606c38]/40'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>AF Trigger</span>
          </button>
        </div>
      </header>

      {/* --- VALOR CHANT BANNER CUT-IN --- */}
      {activeVcBanner && (
        <div className="absolute top-16 left-0 right-0 z-40 bg-gradient-to-r from-[#131b0c] via-[#283618] to-[#131b0c] border-y-2 border-[#dda15e] py-3 px-6 shadow-2xl flex items-center justify-between animate-bounce">
          <div>
            <div className="text-xs text-[#dda15e] font-bold uppercase tracking-widest">Valor Chant Activated!</div>
            <div className="text-lg font-serif-jrpg font-black text-[#fefae0]">{activeVcBanner.vcName}</div>
          </div>
          <div className="text-sm italic text-[#dda15e] font-serif font-medium max-w-md">
            "{activeVcBanner.quote}"
          </div>
        </div>
      )}

      {/* --- MAIN COMBAT ARENA --- */}
      <div className="relative flex-1 flex flex-col justify-between p-4 overflow-hidden">
        {/* Floating Damage Numbers */}
        {damageFloaters.map(f => (
          <div
            key={f.id}
            className={`absolute z-30 font-black pointer-events-none transition-all duration-700 transform -translate-x-1/2 -translate-y-8 animate-bounce ${
              f.isHeal ? 'text-[#606c38] text-2xl font-mono drop-shadow-[0_0_8px_#fefae0]' :
              f.isCrit ? 'text-[#dda15e] text-3xl font-black drop-shadow-[0_0_12px_rgba(221,161,94,0.9)]' :
              'text-[#fefae0] text-xl font-bold'
            }`}
            style={{ left: `${f.x}%`, top: `${f.y}%` }}
          >
            {f.isWeak && <span className="block text-[10px] text-[#dda15e] uppercase tracking-widest">WEAK!</span>}
            {f.isResist && <span className="block text-[10px] text-[#dda15e]/70 uppercase tracking-widest">RESIST</span>}
            {f.value}
          </div>
        ))}

        {/* --- TOP HALF: ENEMIES LINEUP --- */}
        <div className="flex items-center justify-center gap-6 py-4">
          {enemies.map((enemy, idx) => {
            const isTargeted = selectedEnemyIndex === idx;
            const hpPercent = Math.max(0, (enemy.hp / enemy.maxHp) * 100);

            return (
              <div
                key={enemy.id}
                onClick={() => setSelectedEnemyIndex(idx)}
                className={`group relative flex flex-col items-center p-3 rounded-2xl cursor-pointer transition-all duration-200 ${
                  isTargeted
                    ? 'bg-[#283618]/95 border-2 border-[#dda15e] shadow-xl shadow-[#dda15e]/30 scale-105'
                    : 'bg-[#1a2410]/80 border border-[#606c38]/50 hover:border-[#dda15e]/70 opacity-90'
                } ${enemy.hp <= 0 ? 'opacity-30 grayscale' : ''}`}
              >
                {/* Target Reticle Indicator */}
                {isTargeted && (
                  <div className="absolute -top-3 bg-[#bc6c25] text-[#fefae0] text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md border border-[#dda15e]/50">
                    <Target className="w-3 h-3" />
                    <span>TARGET</span>
                  </div>
                )}

                {/* Enemy Sprite & Shape */}
                <div className="w-24 h-24 flex items-center justify-center relative">
                  <div
                    className="w-20 h-20 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-lg"
                    style={{
                      backgroundColor: `${enemy.spriteColor}22`,
                      borderColor: enemy.spriteColor,
                      borderWidth: '2px',
                    }}
                  >
                    <span className="text-3xl">
                      {enemy.spriteShape === 'phage' ? '🦠' :
                       enemy.spriteShape === 'void_colossus' ? '👹' :
                       enemy.spriteShape === 'archaea_golem' ? '🗿' : '🧫'}
                    </span>
                  </div>
                </div>

                {/* Enemy Name & Level */}
                <div className="font-serif-jrpg font-bold text-xs text-[#fefae0] mt-1">
                  {enemy.name} <span className="text-[10px] text-[#dda15e] font-mono">Lv.{enemy.level}</span>
                </div>

                {/* HP Bar */}
                <div className="w-28 h-2 bg-[#131b0c] rounded-full overflow-hidden border border-[#606c38]/60 mt-1.5">
                  <div
                    className="h-full bg-[#bc6c25] transition-all duration-300"
                    style={{ width: `${hpPercent}%` }}
                  />
                </div>
                <div className="text-[10px] font-mono text-[#dda15e] mt-0.5">
                  {enemy.hp} / {enemy.maxHp}
                </div>

                {/* Weakness Icons */}
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-[9px] text-[#fefae0]/70">Weak:</span>
                  {enemy.weaknesses.map(w => (
                    <span key={w} className="text-[9px] px-1 bg-[#283618] border border-[#dda15e]/60 text-[#dda15e] rounded uppercase font-semibold">
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* --- BOTTOM HALF: 4 FRONTLINE HEROES & 2 RESERVE SLOTS --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mt-auto">
          {/* 4 Frontline Combatants (Columns 1-8) */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {frontline.map((hero, idx) => {
              const isSelectedHero = activeHeroIndex === idx;
              const action = turnActions[idx];
              const hpPercent = (hero.currentStats.hp / hero.currentStats.maxHp) * 100;
              const mpPercent = (hero.currentStats.mp / hero.currentStats.maxMp) * 100;

              return (
                <div
                  key={hero.id}
                  onClick={() => setActiveHeroIndex(idx)}
                  className={`relative flex flex-col p-3 rounded-2xl border-b-4 transition-all cursor-pointer shadow-md ${
                    isSelectedHero
                      ? 'bg-[#fefae0] text-[#283618] border-[#bc6c25] ring-2 ring-[#dda15e] scale-[1.02] shadow-xl'
                      : 'bg-[#fefae0]/90 text-[#283618] border-[#bc6c25]/50 hover:bg-[#fefae0]'
                  } ${hero.currentStats.hp <= 0 ? 'opacity-30 grayscale' : ''}`}
                >
                  {/* Hero Header */}
                  <div className="flex items-center gap-2 mb-1.5">
                    <HeroAvatar hero={hero} size="sm" showBadge={false} isDead={hero.currentStats.hp <= 0} />
                    <div className="overflow-hidden">
                      <div className="font-serif-jrpg font-bold text-xs text-[#283618] truncate">{hero.name}</div>
                      <div className="text-[10px] text-[#606c38] font-bold capitalize">{hero.element}</div>
                    </div>
                  </div>

                  {/* HP Gauge */}
                  <div className="w-full h-2 bg-[#283618]/20 rounded-full overflow-hidden border border-[#283618]/30 mb-1">
                    <div
                      className="h-full bg-[#606c38] transition-all duration-300"
                      style={{ width: `${Math.max(0, hpPercent)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-[#283618] font-bold mb-1">
                    <span>HP</span>
                    <span>{hero.currentStats.hp}/{hero.currentStats.maxHp}</span>
                  </div>

                  {/* MP Gauge */}
                  <div className="w-full h-1.5 bg-[#283618]/20 rounded-full overflow-hidden border border-[#283618]/30 mb-0.5">
                    <div
                      className="h-full bg-[#bc6c25] transition-all duration-300"
                      style={{ width: `${Math.max(0, mpPercent)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-[#606c38] font-semibold mb-2">
                    <span>MP</span>
                    <span>{hero.currentStats.mp}/{hero.currentStats.maxMp}</span>
                  </div>

                  {/* Chosen Action Badge */}
                  <div className="mt-auto px-2 py-1 rounded-xl bg-[#283618] text-[#fefae0] text-[10px] font-semibold text-center truncate shadow-sm">
                    {action?.type === 'switch' ? (
                      <span className="text-[#dda15e] flex items-center justify-center gap-1 font-bold">
                        <ArrowLeftRight className="w-3 h-3" /> Swap Sub
                      </span>
                    ) : action?.type === 'skill' ? (
                      <span className="text-[#dda15e] truncate font-bold">
                        {hero.allSkills.find(s => s.id === action.skillId)?.name || 'Skill'}
                      </span>
                    ) : (
                      <span className="text-[#fefae0]">⚔️ Attack</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 2 Reserve Sub-line Slots (Columns 9-12) */}
          <div className="lg:col-span-4 flex flex-col bg-[#1a2410]/90 p-3 rounded-2xl border border-[#606c38]/50 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[#fefae0] uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#dda15e]" />
                <span>Reserve Slots (Regen 10%)</span>
              </span>
              <span className="text-[10px] text-[#dda15e] italic">Triggers VC on Swap</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {reserve.map((hero, rIdx) => (
                <div
                  key={hero.id}
                  onClick={() => handleSelectSwitch(activeHeroIndex, rIdx)}
                  className="flex flex-col p-2 bg-[#283618] rounded-xl border border-[#606c38]/60 hover:border-[#dda15e] cursor-pointer transition transform active:scale-95 group shadow"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <HeroAvatar hero={hero} size="sm" showBadge={false} />
                    <div className="overflow-hidden">
                      <div className="font-serif-jrpg font-bold text-xs text-[#fefae0] truncate">{hero.name}</div>
                      <div className="text-[9px] text-[#dda15e]">Sub {rIdx + 1}</div>
                    </div>
                  </div>

                  <div className="text-[9px] font-mono text-[#dda15e] font-semibold">
                    HP: {hero.currentStats.hp}/{hero.currentStats.maxHp}
                  </div>

                  <button className="mt-1.5 w-full py-1 bg-[#bc6c25] hover:bg-[#a25819] text-[#fefae0] border border-[#dda15e]/50 rounded text-[10px] font-bold transition flex items-center justify-center gap-1 shadow-sm">
                    <ArrowLeftRight className="w-3 h-3" />
                    <span>Swap in</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* --- ACTION COMMAND CONTROL DECK --- */}
      {battlePhase === 'select' && activeHero && (
        <footer className="relative z-20 px-4 py-3 bg-[#1a2410]/95 border-t border-[#606c38]/40 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
          {/* Left: Current Acting Hero Banner */}
          <div className="flex items-center gap-2.5">
            <HeroAvatar hero={activeHero} size="sm" showBadge={false} />
            <div>
              <div className="font-serif-jrpg font-bold text-sm text-[#fefae0] flex items-center gap-2">
                <span>{activeHero.name}'s Action</span>
                <span className="text-[11px] font-mono text-[#dda15e] font-bold">MP: {activeHero.currentStats.mp}</span>
              </div>
              <div className="text-[11px] text-[#dda15e]/80">
                Valor Chant: <span className="text-[#fefae0] font-semibold">{activeHero.valorChant.name}</span>
              </div>
            </div>
          </div>

          {/* Center: Hero Skill Buttons (Equipped Skills + Normal Attack + Pacify) */}
          <div className="flex items-center gap-2 overflow-x-auto py-1">
            {/* Peaceful Pacify Treat (Slow Life) */}
            <button
              onClick={handlePacifyWildlife}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-700 hover:to-teal-700 text-[#fefae0] border border-emerald-400/60 text-xs font-bold transition transform active:scale-95 flex items-center gap-1.5 shadow-md"
              title="Soothe creatures peacefully with warm tea & sweet berries"
            >
              <span>🍵</span>
              <span>Pacify Wildlife</span>
            </button>

            {/* Normal Attack */}
            <button
              onClick={() => handleSelectNormalAttack(activeHeroIndex)}
              className="px-3.5 py-2 rounded-xl bg-[#283618] hover:bg-[#384c22] text-[#fefae0] border border-[#606c38]/60 text-xs font-bold transition transform active:scale-95 flex items-center gap-1.5 shadow"
            >
              <span>⚔️</span>
              <span>Attack</span>
            </button>

            {/* Equipped Skills */}
            {activeHero.allSkills
              .filter(s => activeHero.equippedSkillIds.includes(s.id))
              .map(skill => {
                const canCast = activeHero.currentStats.mp >= skill.mpCost;

                return (
                  <button
                    key={skill.id}
                    disabled={!canCast}
                    onClick={() => handleSelectSkill(activeHeroIndex, skill)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition transform active:scale-95 flex items-center gap-2 shadow-sm ${
                      canCast
                        ? 'bg-gradient-to-r from-[#283618] to-[#34451f] hover:from-[#34451f] hover:to-[#425727] text-[#fefae0] border border-[#dda15e]/50'
                        : 'bg-[#131b0c] text-[#fefae0]/30 border border-[#606c38]/30 cursor-not-allowed'
                    }`}
                  >
                    <span>{skill.element === 'pyrenoid' ? '🔥' : skill.element === 'osmotic' ? '💧' : skill.element === 'astral' ? '✨' : '⚡'}</span>
                    <div className="text-left">
                      <div className="truncate max-w-[120px]">{skill.name}</div>
                      <div className="text-[9px] font-mono text-[#dda15e] font-semibold">{skill.mpCost} MP</div>
                    </div>
                  </button>
                );
              })}
          </div>

          {/* Right: EXECUTE TURN BUTTON */}
          <button
            onClick={handleExecuteTurn}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#bc6c25] via-[#dda15e] to-[#bc6c25] hover:from-[#a55a1a] hover:to-[#c88d4d] text-[#131b0c] font-black text-sm uppercase tracking-wider shadow-lg shadow-[#bc6c25]/30 transition transform active:scale-95 flex items-center gap-2"
          >
            <span>Execute Turn</span>
            <ChevronRight className="w-4 h-4 text-[#131b0c]" />
          </button>
        </footer>
      )}

      {/* --- ANOTHER FORCE OVERLAY MODAL --- */}
      {battlePhase === 'af_mode' && currentEnemy && (
        <AnotherForceOverlay
          heroes={frontline}
          enemy={currentEnemy}
          initialAfGauge={afGauge}
          onAfAttack={handleAfAttack}
          onAfComplete={handleAfComplete}
        />
      )}

      {/* --- VICTORY SUMMARY MODAL --- */}
      {battlePhase === 'victory' && victoryRewards && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#1a2410] rounded-3xl border-2 border-[#dda15e] p-6 shadow-2xl flex flex-col items-center text-center animate-bounce" style={{ animationDuration: '0.8s' }}>
            <div className="w-16 h-16 rounded-full bg-[#dda15e] text-[#131b0c] flex items-center justify-center text-3xl font-black mb-3 shadow-lg shadow-[#dda15e]/50">
              🏆
            </div>
            <h2 className="text-2xl font-serif-jrpg font-black text-[#dda15e] uppercase tracking-widest mb-1">
              VICTORY!
            </h2>
            <p className="text-xs text-[#fefae0]/80 mb-4">Membrane threats successfully neutralized.</p>

            {/* Rewards Grid */}
            <div className="w-full grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 bg-[#283618] rounded-xl border border-[#606c38]/60">
                <div className="text-xs text-[#dda15e] uppercase font-semibold">EXP Gained</div>
                <div className="text-xl font-mono font-bold text-[#fefae0]">+{((victoryRewards?.exp ?? 0)).toLocaleString()}</div>
              </div>
              <div className="p-3 bg-[#283618] rounded-xl border border-[#606c38]/60">
                <div className="text-xs text-[#dda15e] uppercase font-semibold">Gold Rewarded</div>
                <div className="text-xl font-mono font-bold text-[#dda15e]">+{((victoryRewards?.gold ?? 0)).toLocaleString()} G</div>
              </div>
            </div>

            {/* Level Ups List */}
            {victoryRewards.levelUps.length > 0 && (
              <div className="w-full p-3 bg-[#283618] border border-[#606c38] rounded-xl mb-4 text-left">
                <div className="text-xs font-bold text-[#dda15e] uppercase mb-1 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" /> Level Ups & Ability Points Awarded:
                </div>
                {victoryRewards.levelUps.map((txt, i) => (
                  <div key={i} className="text-xs text-[#fefae0] font-semibold">{txt}</div>
                ))}
              </div>
            )}

            <button
              onClick={() => onBattleVictory(victoryRewards.exp, victoryRewards.gold, frontline, victoryRewards.drops)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#bc6c25] to-[#dda15e] hover:from-[#a55a1a] hover:to-[#c88d4d] text-[#131b0c] font-black uppercase tracking-wider text-sm shadow-xl transition transform active:scale-95"
            >
              Claim Rewards & Return to Field
            </button>
          </div>
        </div>
      )}

      {/* --- DEFEAT MODAL --- */}
      {battlePhase === 'defeat' && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#131b0c] rounded-3xl border-2 border-[#bc6c25] p-6 text-center shadow-2xl">
            <div className="text-4xl mb-3">💀</div>
            <h2 className="text-2xl font-serif-jrpg font-black text-[#bc6c25] uppercase tracking-widest mb-2">
              PARTY DEFEATED
            </h2>
            <p className="text-xs text-[#fefae0]/80 mb-6">
              The cellular structure destabilized. Your party has been transported back to the safe restoration chamber.
            </p>
            <button
              onClick={onBattleDefeat}
              className="w-full py-3 rounded-xl bg-[#bc6c25] hover:bg-[#a25819] text-[#fefae0] font-black uppercase text-sm shadow-lg shadow-[#bc6c25]/50 transition"
            >
              Return to Nucleus Inn
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
