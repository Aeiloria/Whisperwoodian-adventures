import React, { useState } from 'react';
import { Hero, EquipmentItem, BattleSkill } from '../types';
import { HeroAvatar } from './HeroAvatar';
import { ALL_EQUIPMENT } from '../data/equipment';
import { soundService } from '../services/audioService';
import { 
  Users, 
  Shield, 
  Sword, 
  Sparkles, 
  ArrowLeftRight, 
  Award, 
  Dna, 
  BookOpen, 
  X, 
  Check, 
  Flame, 
  Droplet, 
  Wind, 
  Gem,
  Plus,
  Heart
} from 'lucide-react';

interface PartyViewProps {
  roster: Hero[];
  frontlineHeroIds: (string | null)[];
  reserveHeroIds: (string | null)[];
  inventory: { item: EquipmentItem; quantity: number }[];
  onUpdateFormation: (front: (string | null)[], reserve: (string | null)[]) => void;
  onUpdateHeroEquipment: (heroId: string, slot: 'weapon' | 'armor' | 'badge' | 'grasta', item?: EquipmentItem) => void;
  onUpdateHeroEquippedSkills: (heroId: string, skillIds: string[]) => void;
  onOpenAbilityBoard: (hero: Hero) => void;
  onClose: () => void;
}

export const PartyView: React.FC<PartyViewProps> = ({
  roster,
  frontlineHeroIds,
  reserveHeroIds,
  inventory,
  onUpdateFormation,
  onUpdateHeroEquipment,
  onUpdateHeroEquippedSkills,
  onOpenAbilityBoard,
  onClose,
}) => {
  const [selectedHeroId, setSelectedHeroId] = useState<string>(
    frontlineHeroIds.find(id => id !== null) || roster[0]?.id || ''
  );
  const [activeTab, setActiveTab] = useState<'status' | 'skills' | 'equip' | 'lore'>('status');
  const [equipSlotModal, setEquipSlotModal] = useState<'weapon' | 'armor' | 'badge' | 'grasta' | null>(null);

  const selectedHero = roster.find(h => h.id === selectedHeroId) || roster[0];

  const handleSwapSlot = (sourceType: 'front' | 'reserve', sourceIndex: number, targetHeroId: string) => {
    soundService.playSfx('switch');
    const newFront = [...frontlineHeroIds];
    const newReserve = [...reserveHeroIds];

    // Remove target hero from existing slots if present
    const existingFrontIdx = newFront.indexOf(targetHeroId);
    const existingReserveIdx = newReserve.indexOf(targetHeroId);

    if (sourceType === 'front') {
      const oldHeroInSlot = newFront[sourceIndex];
      newFront[sourceIndex] = targetHeroId;
      if (existingFrontIdx !== -1) newFront[existingFrontIdx] = oldHeroInSlot;
      if (existingReserveIdx !== -1) newReserve[existingReserveIdx] = oldHeroInSlot;
    } else {
      const oldHeroInSlot = newReserve[sourceIndex];
      newReserve[sourceIndex] = targetHeroId;
      if (existingFrontIdx !== -1) newFront[existingFrontIdx] = oldHeroInSlot;
      if (existingReserveIdx !== -1) newReserve[existingReserveIdx] = oldHeroInSlot;
    }

    onUpdateFormation(newFront, newReserve);
  };

  const handleToggleSkill = (skillId: string) => {
    if (!selectedHero) return;
    soundService.playSfx('click');

    const currentSkills = [...selectedHero.equippedSkillIds];
    if (currentSkills.includes(skillId)) {
      if (currentSkills.length <= 1) return; // Keep at least 1 skill
      const filtered = currentSkills.filter(id => id !== skillId);
      onUpdateHeroEquippedSkills(selectedHero.id, filtered);
    } else {
      if (currentSkills.length >= 3) {
        // Replace oldest non-default skill
        const updated = [currentSkills[1], currentSkills[2], skillId].filter(Boolean);
        onUpdateHeroEquippedSkills(selectedHero.id, updated);
      } else {
        onUpdateHeroEquippedSkills(selectedHero.id, [...currentSkills, skillId]);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 select-none font-sans">
      <div className="w-full max-w-6xl h-full max-h-[92vh] bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#606c38]/60 shadow-2xl flex flex-col overflow-hidden">
        {/* --- HEADER --- */}
        <header className="px-6 py-4 bg-[#283618] border-b border-[#606c38]/50 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-[#dda15e]" />
            <div>
              <h2 className="text-lg font-serif-jrpg font-bold text-[#fefae0]">Party Management & Formation</h2>
              <p className="text-xs text-[#dda15e]/80">Organize 4 Frontline combatants + 2 Reserve slots</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#1a2410] hover:bg-[#34451f] text-[#dda15e] hover:text-[#fefae0] transition border border-[#606c38]/40"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* --- MAIN SPLIT VIEW --- */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* --- LEFT: FORMATION TILES & ROSTER (Columns 1-5) --- */}
          <div className="lg:col-span-5 p-4 border-r border-[#606c38]/40 flex flex-col gap-4 overflow-y-auto bg-[#131b0c]/50">
            {/* Frontline Formation (4 Slots) */}
            <div>
              <div className="text-xs font-bold text-[#fefae0] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sword className="w-3.5 h-3.5 text-[#bc6c25]" />
                <span>Frontline (4 Vanguard Combatants)</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map(slotIdx => {
                  const heroId = frontlineHeroIds[slotIdx];
                  const hero = roster.find(h => h.id === heroId);
                  const isSelected = selectedHero?.id === hero?.id;

                  return (
                    <div
                      key={`front_${slotIdx}`}
                      onClick={() => hero && setSelectedHeroId(hero.id)}
                      className={`relative flex flex-col items-center p-2 rounded-xl border-2 transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#283618] border-[#dda15e] ring-2 ring-[#dda15e]/50 shadow-md'
                          : 'bg-[#1a2410]/80 border-[#606c38]/50 hover:border-[#dda15e]/50'
                      }`}
                    >
                      <span className="text-[9px] font-mono text-[#dda15e] mb-1">Front {slotIdx + 1}</span>
                      {hero ? (
                        <>
                          <HeroAvatar hero={hero} size="sm" showBadge={false} />
                          <span className="text-[10px] font-serif-jrpg font-bold text-[#fefae0] mt-1 truncate w-full text-center">
                            {hero.name}
                          </span>
                        </>
                      ) : (
                        <div className="w-10 h-10 rounded-lg border border-dashed border-[#606c38] flex items-center justify-center text-[#dda15e]/50">
                          <Plus className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reserve Formation (2 Slots) */}
            <div>
              <div className="text-xs font-bold text-[#fefae0] uppercase tracking-wider mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#dda15e]" />
                  <span>Reserve (2 Sub Combatants - HP/MP Regen)</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[0, 1].map(slotIdx => {
                  const heroId = reserveHeroIds[slotIdx];
                  const hero = roster.find(h => h.id === heroId);
                  const isSelected = selectedHero?.id === hero?.id;

                  return (
                    <div
                      key={`reserve_${slotIdx}`}
                      onClick={() => hero && setSelectedHeroId(hero.id)}
                      className={`relative flex items-center gap-2 p-2 rounded-xl border-2 transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#283618] border-[#bc6c25] ring-2 ring-[#bc6c25]/40 shadow-md'
                          : 'bg-[#1a2410]/80 border-[#606c38]/50 hover:border-[#dda15e]/50'
                      }`}
                    >
                      {hero ? (
                        <>
                          <HeroAvatar hero={hero} size="sm" showBadge={false} />
                          <div className="overflow-hidden">
                            <span className="text-[9px] font-mono text-[#dda15e]">Sub {slotIdx + 1}</span>
                            <div className="text-xs font-serif-jrpg font-bold text-[#fefae0] truncate">{hero.name}</div>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-10 rounded-lg border border-dashed border-[#606c38] flex items-center justify-center text-[#dda15e]/50 text-xs">
                          Empty Sub Slot
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Complete Champion Roster Picker */}
            <div className="mt-auto">
              <div className="text-xs font-bold text-[#dda15e] uppercase tracking-wider mb-2">
                All Champions ({roster.length})
              </div>
              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                {roster.map(hero => {
                  const isSelected = selectedHero?.id === hero.id;
                  const isFront = frontlineHeroIds.includes(hero.id);
                  const isReserve = reserveHeroIds.includes(hero.id);

                  return (
                    <div
                      key={hero.id}
                      onClick={() => setSelectedHeroId(hero.id)}
                      className={`flex flex-col items-center p-2 rounded-xl border transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#283618] border-[#dda15e] ring-2 ring-[#dda15e]/40 shadow'
                          : 'bg-[#1a2410] border-[#606c38]/40 hover:border-[#606c38]'
                      }`}
                    >
                      <HeroAvatar hero={hero} size="sm" />
                      <span className="text-[10px] font-serif-jrpg font-bold text-[#fefae0] mt-1 truncate w-full text-center">
                        {hero.name}
                      </span>
                      <span className="text-[9px] font-mono text-[#dda15e]">
                        {isFront ? '⚡ Front' : isReserve ? '🛡️ Sub' : 'Standby'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* --- RIGHT: HERO DETAILS & TABS (Columns 6-12) --- */}
          {selectedHero && (
            <div className="lg:col-span-7 p-6 flex flex-col gap-4 overflow-y-auto bg-[#1a2410]/60">
              {/* Hero Profile Banner */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-[#283618] to-[#1a2410] border border-[#606c38]/60 shadow-md">
                <div className="flex items-center gap-4">
                  <HeroAvatar hero={selectedHero} size="lg" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-serif-jrpg font-black text-[#fefae0]">{selectedHero.name}</h3>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#283618] border border-[#dda15e] text-[#dda15e] font-bold">
                        {selectedHero.stars} ★
                      </span>
                    </div>
                    <div className="text-xs text-[#dda15e] font-medium">{selectedHero.title}</div>
                    <div className="text-[11px] text-[#fefae0]/70 mt-1">
                      Origin: <span className="text-[#fefae0]">{selectedHero.eraOrigin}</span> • Element: <span className="text-[#dda15e] uppercase font-mono">{selectedHero.element}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={() => onOpenAbilityBoard(selectedHero)}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#606c38] to-[#283618] hover:from-[#738243] hover:to-[#34451f] text-[#fefae0] font-bold text-xs shadow-md border border-[#dda15e]/50 transition flex items-center gap-1.5"
                  >
                    <Dna className="w-4 h-4 text-[#dda15e]" />
                    <span>Ability Grid ({selectedHero.ap} AP)</span>
                  </button>

                  <div className="text-xs font-mono text-[#fefae0]">
                    Level <span className="text-base font-bold text-[#dda15e]">{selectedHero.level}</span>
                    <span className="text-[#dda15e]/60 text-[10px]"> / 80</span>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-2 border-b border-[#606c38]/40 pb-2">
                {[
                  { id: 'status', label: 'Status & Stats' },
                  { id: 'skills', label: `Battle Skills (${selectedHero.equippedSkillIds.length}/3)` },
                  { id: 'equip', label: 'Equipment & Grasta' },
                  { id: 'lore', label: 'Lore & Valor Chant' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      activeTab === tab.id
                        ? 'bg-[#dda15e] text-[#131b0c] shadow-md shadow-[#dda15e]/20'
                        : 'bg-[#283618] text-[#fefae0]/80 hover:text-[#fefae0]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* TAB 1: STATUS & STATS */}
              {activeTab === 'status' && (
                <div className="flex flex-col gap-3">
                  {/* Cozy Folk & Friendship Card */}
                  <div className="p-4 rounded-2xl bg-[#283618] border border-[#dda15e]/50 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#dda15e] uppercase tracking-wider">Humblewood Folk:</span>
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-[#131b0c] border border-[#606c38] text-[#fefae0]">
                          {selectedHero.folkRace || 'Woodlander'}
                        </span>
                      </div>
                      <div className="text-xs text-[#fefae0]/85">
                        <span className="text-[#dda15e] font-semibold">Favorite Tea/Treat: </span>
                        {selectedHero.favoriteTea || 'Sunlit Chamomile Infusion'}
                      </div>
                      <div className="text-xs text-[#fefae0]/85">
                        <span className="text-[#dda15e] font-semibold">Cozy Hobby: </span>
                        {selectedHero.cozyHobby || 'Strolling through sunlit canopy walkways'}
                      </div>
                    </div>

                    <div className="flex flex-col items-start sm:items-end gap-1 bg-[#131b0c]/60 p-2.5 rounded-xl border border-[#606c38]/40">
                      <span className="text-[10px] font-bold text-[#dda15e] uppercase">Companion Bond</span>
                      <div className="flex items-center gap-1 text-rose-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Heart
                            key={i}
                            className={`w-4 h-4 ${
                              i < (selectedHero.friendshipHearts || 3)
                                ? 'fill-rose-400 text-rose-400 animate-pulse'
                                : 'text-stone-600'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-mono text-[#dda15e]/80">
                        Level {selectedHero.friendshipHearts || 3} Affinity
                      </span>
                    </div>
                  </div>

                  {/* Battle & Adventure Stats Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { label: 'HP', val: `${selectedHero.currentStats.hp} / ${selectedHero.currentStats.maxHp}`, icon: '❤️' },
                      { label: 'MP', val: `${selectedHero.currentStats.mp} / ${selectedHero.currentStats.maxMp}`, icon: '💧' },
                      { label: 'STR', val: selectedHero.currentStats.str, icon: '⚔️' },
                      { label: 'INT', val: selectedHero.currentStats.int, icon: '🪄' },
                      { label: 'END', val: selectedHero.currentStats.end, icon: '🛡️' },
                      { label: 'SPR', val: selectedHero.currentStats.spr, icon: '✨' },
                      { label: 'SPD', val: selectedHero.currentStats.spd, icon: '⚡' },
                      { label: 'LCK', val: selectedHero.currentStats.lck, icon: '🎯' },
                    ].map(stat => (
                      <div key={stat.label} className="p-2.5 rounded-xl bg-[#283618] border border-[#606c38]/60 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span>{stat.icon}</span>
                          <span className="text-xs text-[#dda15e] font-medium">{stat.label}</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-[#fefae0]">{stat.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: BATTLE SKILLS */}
              {activeTab === 'skills' && (
                <div className="flex flex-col gap-2">
                  <div className="text-xs text-[#dda15e] italic mb-1">
                    Equip up to 3 active battle skills. Tapping equips or un-equips skills for combat.
                  </div>
                  {selectedHero.allSkills.map(skill => {
                    const isEquipped = selectedHero.equippedSkillIds.includes(skill.id);

                    return (
                      <div
                        key={skill.id}
                        onClick={() => handleToggleSkill(skill.id)}
                        className={`p-3 rounded-xl border-2 transition cursor-pointer flex items-center justify-between ${
                          isEquipped
                            ? 'bg-[#283618] border-[#dda15e] shadow-md'
                            : 'bg-[#1a2410] border-[#606c38]/40 hover:border-[#606c38]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${isEquipped ? 'bg-[#bc6c25] text-[#fefae0]' : 'bg-[#283618] text-[#dda15e]'}`}>
                            {isEquipped ? <Check className="w-4 h-4" /> : '⚡'}
                          </div>
                          <div>
                            <div className="font-serif-jrpg font-bold text-sm text-[#fefae0] flex items-center gap-2">
                              <span>{skill.name}</span>
                              <span className="text-[10px] font-mono text-[#dda15e]">({skill.mpCost} MP)</span>
                            </div>
                            <div className="text-xs text-[#fefae0]/70">{skill.description}</div>
                          </div>
                        </div>

                        <div className="text-right font-mono text-xs">
                          <span className="px-2 py-0.5 rounded bg-[#283618] text-[#dda15e] uppercase border border-[#606c38]/50">
                            {skill.element}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 3: EQUIPMENT */}
              {activeTab === 'equip' && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { slot: 'weapon', label: 'Weapon', item: selectedHero.equippedWeapon },
                    { slot: 'armor', label: 'Armor', item: selectedHero.equippedArmor },
                    { slot: 'badge', label: 'Badge', item: selectedHero.equippedBadge },
                    { slot: 'grasta', label: 'Gene Grasta', item: selectedHero.equippedGrasta },
                  ].map(slotObj => (
                    <div
                      key={slotObj.slot}
                      className="p-3 rounded-2xl bg-[#283618] border border-[#606c38]/60 flex flex-col justify-between"
                    >
                      <div className="text-xs font-bold text-[#dda15e] uppercase mb-2">{slotObj.label}</div>
                      {slotObj.item ? (
                        <div className="flex flex-col gap-1">
                          <div className="font-serif-jrpg font-bold text-sm text-[#dda15e]">{slotObj.item.name}</div>
                          <div className="text-xs text-[#fefae0]/70">{slotObj.item.description}</div>
                        </div>
                      ) : (
                        <div className="text-xs text-[#fefae0]/40 italic">None equipped</div>
                      )}

                      <button
                        onClick={() => setEquipSlotModal(slotObj.slot as any)}
                        className="mt-3 py-1.5 px-3 rounded-lg bg-[#1a2410] hover:bg-[#34451f] text-[#fefae0] text-xs font-bold transition flex items-center justify-center gap-1 border border-[#606c38]/40"
                      >
                        <span>Change {slotObj.label}</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 4: LORE & VALOR CHANT */}
              {activeTab === 'lore' && (
                <div className="flex flex-col gap-4">
                  {/* Valor Chant Card */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-[#283618] via-[#1a2410] to-[#283618] border-2 border-[#dda15e] shadow-xl">
                    <div className="text-xs font-bold text-[#dda15e] uppercase tracking-widest flex items-center gap-1.5 mb-1">
                      <Sparkles className="w-4 h-4" />
                      <span>Valor Chant (VC Lv.{selectedHero.valorChant.level})</span>
                    </div>
                    <div className="text-lg font-serif-jrpg font-black text-[#fefae0]">{selectedHero.valorChant.name}</div>
                    <p className="text-xs text-[#dda15e] mt-1">{selectedHero.valorChant.description}</p>
                    <div className="mt-3 p-2 bg-[#131b0c]/60 rounded-lg text-xs italic text-[#fefae0] border-l-2 border-[#dda15e]">
                      "{selectedHero.valorChant.dialogueQuote}"
                    </div>
                  </div>

                  {/* Lore Bio */}
                  <div className="p-4 rounded-2xl bg-[#283618] border border-[#606c38]/60">
                    <div className="text-xs font-bold text-[#dda15e] uppercase tracking-widest mb-2">Backstory & Chronicle</div>
                    <p className="text-xs text-[#fefae0]/80 leading-relaxed">{selectedHero.lore}</p>
                    <div className="mt-4 pt-3 border-t border-[#606c38]/40 text-xs italic text-[#dda15e]">
                      "{selectedHero.quote}"
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* --- EQUIPMENT SELECTION MODAL --- */}
      {equipSlotModal && (
        <div className="fixed inset-0 z-60 bg-[#131b0c]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#1a2410] rounded-2xl border border-[#606c38] p-4 shadow-2xl flex flex-col gap-3 text-[#fefae0]">
            <div className="flex items-center justify-between pb-2 border-b border-[#606c38]/50">
              <h3 className="font-serif-jrpg font-bold text-sm text-[#dda15e] uppercase">
                Select {equipSlotModal}
              </h3>
              <button onClick={() => setEquipSlotModal(null)} className="text-[#dda15e] hover:text-[#fefae0]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
              <button
                onClick={() => {
                  onUpdateHeroEquipment(selectedHero.id, equipSlotModal, undefined);
                  setEquipSlotModal(null);
                }}
                className="p-2.5 rounded-xl bg-[#283618] border border-[#bc6c25] text-left text-xs text-[#dda15e] hover:bg-[#34451f] font-bold"
              >
                (Unequip current item)
              </button>

              {inventory
                .filter(inv => inv.item.type === equipSlotModal)
                .map(inv => (
                  <div
                    key={inv.item.id}
                    onClick={() => {
                      onUpdateHeroEquipment(selectedHero.id, equipSlotModal, inv.item);
                      setEquipSlotModal(null);
                    }}
                    className="p-2.5 rounded-xl bg-[#283618] border border-[#606c38]/50 hover:border-[#dda15e] cursor-pointer transition flex items-center justify-between"
                  >
                    <div>
                      <div className="font-serif-jrpg font-bold text-xs text-[#fefae0]">{inv.item.name}</div>
                      <div className="text-[11px] text-[#dda15e]/80">{inv.item.description}</div>
                    </div>
                    <span className="text-xs font-mono text-[#dda15e]">x{inv.quantity}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
