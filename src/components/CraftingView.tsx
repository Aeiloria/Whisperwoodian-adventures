import React, { useState } from 'react';
import { EquipmentItem, Hero, TeaRecipe } from '../types';
import { ALL_EQUIPMENT } from '../data/equipment';
import { ALL_TEA_RECIPES } from '../data/recipes';
import { soundService } from '../services/audioService';
import { Coffee, Sparkles, X, Check, Heart, Cake, Hammer, Flame, Layers, Info } from 'lucide-react';

interface CraftingViewProps {
  gold: number;
  inventory: { item: EquipmentItem; quantity: number }[];
  roster: Hero[];
  onCraftSuccess: (craftedItem: EquipmentItem, costGold: number, consumedMats: { itemId: string; count: number }[]) => void;
  onBrewTeaSuccess?: (recipe: TeaRecipe, servedHeroId?: string) => void;
  onClose: () => void;
}

export const CraftingView: React.FC<CraftingViewProps> = ({
  gold = 0,
  inventory,
  roster = [],
  onCraftSuccess,
  onBrewTeaSuccess,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'tea' | 'bakery' | 'craft' | 'gear'>('tea');
  const [brewingRecipe, setBrewingRecipe] = useState<TeaRecipe | null>(null);
  const [isBrewing, setIsBrewing] = useState(false);
  const [servedCompanionId, setServedCompanionId] = useState<string>(roster[0]?.id || 'corin');
  const [recentBrewToast, setRecentBrewToast] = useState<string | null>(null);

  const craftableItems = Object.values(ALL_EQUIPMENT).filter(item => item.craftCost !== undefined);

  const getMaterialCount = (matId: string): number => {
    const found = inventory.find(inv => inv.item.id === matId);
    return found ? found.quantity : 0;
  };

  const filteredRecipes = ALL_TEA_RECIPES.filter(r => {
    if (activeTab === 'tea') return r.category === 'tea';
    if (activeTab === 'bakery') return r.category === 'pastry';
    if (activeTab === 'craft') return r.category === 'craft' || r.category === 'remedy';
    return true;
  });

  const handleBrewTea = (recipe: TeaRecipe) => {
    const canAfford = recipe.ingredients.every(ing => getMaterialCount(ing.itemId) >= ing.count);
    if (!canAfford) {
      soundService.playSfx('defeat');
      return;
    }

    setIsBrewing(true);
    soundService.playSfx('sparkle');

    setTimeout(() => {
      setIsBrewing(false);
      soundService.playSfx('levelup');
      const servedHero = roster.find(h => h.id === servedCompanionId);
      const isFavorite = recipe.favoriteHeroIds.includes(servedCompanionId);
      const toast = isFavorite
        ? `🍵 Perfectly brewed ${recipe.name}! ${servedHero?.name || 'Your companion'} loved their favorite treat! (+3 Friendship ❤️)`
        : `🍵 Steeped ${recipe.name}! Shared with ${servedHero?.name || 'the party'}. (+1 Friendship ❤️)`;

      setRecentBrewToast(toast);
      setTimeout(() => setRecentBrewToast(null), 5000);

      // Consume materials
      const consumedMats = recipe.ingredients.map(ing => ({ itemId: ing.itemId, count: ing.count }));
      const craftedDummyItem: EquipmentItem = {
        id: `tea_${recipe.id}`,
        name: recipe.name,
        type: 'consumable',
        rarity: 3,
        description: recipe.description,
        stats: {},
        icon: recipe.icon,
        sellPrice: 50,
      };

      onCraftSuccess(craftedDummyItem, 0, consumedMats);
      if (onBrewTeaSuccess) {
        onBrewTeaSuccess(recipe, servedCompanionId);
      }
    }, 1200);
  };

  const handleCraftGear = (item: EquipmentItem) => {
    if (!item.craftCost) return;

    if (gold < item.craftCost.gold) {
      soundService.playSfx('defeat');
      return;
    }

    const canAffordMats = item.craftCost.materials.every(m => getMaterialCount(m.itemId) >= m.count);
    if (!canAffordMats) {
      soundService.playSfx('defeat');
      return;
    }

    soundService.playSfx('levelup');
    onCraftSuccess(item, item.craftCost.gold, item.craftCost.materials);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-4xl h-full max-h-[90vh] bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#606c38] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="px-6 py-4 bg-[#283618] border-b border-[#606c38]/60 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#dda15e]/20 border border-[#dda15e]/40 flex items-center justify-center text-[#dda15e]">
              <Coffee className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-serif-jrpg font-bold text-[#fefae0]">Hanna's Hearth Workshop & Tea House</h2>
              <p className="text-xs text-[#dda15e]/80">Steep fragrant forest herbal teas, bake warm pies, & craft wooden heirlooms</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1 bg-[#131b0c] border border-[#606c38] rounded-xl text-xs font-mono font-bold text-[#dda15e]">
              🪙 {(gold ?? 0).toLocaleString()} G
            </div>
            <button onClick={onClose} className="p-2 rounded-xl bg-[#1a2410] hover:bg-[#34451f] text-[#dda15e] hover:text-[#fefae0] border border-[#606c38]/40 transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Toast Notification */}
        {recentBrewToast && (
          <div className="bg-[#283618] border-b border-[#dda15e] px-6 py-2.5 text-xs text-[#fefae0] font-medium flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#dda15e]" />
              <span>{recentBrewToast}</span>
            </div>
            <button onClick={() => setRecentBrewToast(null)} className="text-[#dda15e] hover:text-[#fefae0]">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Category Tabs */}
        <div className="px-6 py-3 bg-[#17220e] border-b border-[#606c38]/40 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('tea')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'tea'
                  ? 'bg-[#bc6c25] text-[#fefae0] shadow-md border border-[#dda15e]'
                  : 'bg-[#283618]/60 text-[#fefae0]/70 hover:bg-[#283618] hover:text-[#fefae0]'
              }`}
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>Herbal Teas</span>
            </button>
            <button
              onClick={() => setActiveTab('bakery')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'bakery'
                  ? 'bg-[#bc6c25] text-[#fefae0] shadow-md border border-[#dda15e]'
                  : 'bg-[#283618]/60 text-[#fefae0]/70 hover:bg-[#283618] hover:text-[#fefae0]'
              }`}
            >
              <Cake className="w-3.5 h-3.5" />
              <span>Hearth Bakery</span>
            </button>
            <button
              onClick={() => setActiveTab('craft')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'craft'
                  ? 'bg-[#bc6c25] text-[#fefae0] shadow-md border border-[#dda15e]'
                  : 'bg-[#283618]/60 text-[#fefae0]/70 hover:bg-[#283618] hover:text-[#fefae0]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Woodland Crafts</span>
            </button>
            <button
              onClick={() => setActiveTab('gear')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'gear'
                  ? 'bg-[#bc6c25] text-[#fefae0] shadow-md border border-[#dda15e]'
                  : 'bg-[#283618]/60 text-[#fefae0]/70 hover:bg-[#283618] hover:text-[#fefae0]'
              }`}
            >
              <Hammer className="w-3.5 h-3.5" />
              <span>Adventurer Gear</span>
            </button>
          </div>

          {activeTab !== 'gear' && roster.length > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#dda15e] font-semibold flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" /> Share with:
              </span>
              <select
                value={servedCompanionId}
                onChange={(e) => setServedCompanionId(e.target.value)}
                className="bg-[#131b0c] border border-[#606c38] text-[#fefae0] text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-[#dda15e]"
              >
                {roster.map(hero => (
                  <option key={hero.id} value={hero.id}>
                    {hero.name} ({hero.folkRace || 'Companion'})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto bg-[#131b0c]/40">
          {activeTab !== 'gear' ? (
            filteredRecipes.map(recipe => {
              const canBrew = recipe.ingredients.every(ing => getMaterialCount(ing.itemId) >= ing.count);
              const favoriteCompanions = roster.filter(h => recipe.favoriteHeroIds.includes(h.id));

              return (
                <div
                  key={recipe.id}
                  className="p-4 rounded-2xl bg-[#283618] border border-[#606c38]/60 hover:border-[#dda15e]/60 flex flex-col justify-between transition shadow-md group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">
                          {recipe.category === 'tea' ? '🍵' : recipe.category === 'pastry' ? '🥧' : '🪵'}
                        </span>
                        <h3 className="font-serif-jrpg font-bold text-sm text-[#fefae0] group-hover:text-[#dda15e] transition">
                          {recipe.name}
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#131b0c] border border-[#606c38] text-[#dda15e] font-medium">
                        {recipe.aroma}
                      </span>
                    </div>

                    <p className="text-xs text-[#fefae0]/80 mb-2.5 leading-relaxed">{recipe.description}</p>

                    {/* Cozy Buff Highlight */}
                    <div className="p-2.5 rounded-xl bg-[#17220e] border border-[#dda15e]/30 mb-3 flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-[#dda15e] shrink-0 mt-0.5" />
                      <div className="text-[11px]">
                        <span className="font-bold text-[#dda15e]">{recipe.cozyBuff.name}: </span>
                        <span className="text-[#fefae0]/90">{recipe.cozyBuff.description}</span>
                      </div>
                    </div>

                    {/* Ingredients Required */}
                    <div className="flex flex-col gap-1 bg-[#1a2410] p-2.5 rounded-xl border border-[#606c38]/50 mb-3">
                      <span className="text-[10px] font-bold text-[#dda15e] uppercase tracking-wider">
                        Foraged Ingredients:
                      </span>
                      {recipe.ingredients.map(ing => {
                        const owned = getMaterialCount(ing.itemId);
                        const isSatisfied = owned >= ing.count;

                        return (
                          <div key={ing.itemId} className="flex items-center justify-between text-xs font-mono">
                            <span className={isSatisfied ? 'text-[#fefae0]' : 'text-[#bc6c25]'}>
                              {ing.name}
                            </span>
                            <span className={isSatisfied ? 'text-[#dda15e] font-bold' : 'text-[#bc6c25]'}>
                              {owned} / {ing.count}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {favoriteCompanions.length > 0 && (
                      <div className="text-[11px] text-[#dda15e]/90 flex items-center gap-1 mb-2">
                        <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
                        <span>Loved by: {favoriteCompanions.map(c => c.name).join(', ')}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#606c38]/40">
                    <span className="text-xs font-mono text-[#dda15e]">
                      +{recipe.rewardExperience} Cozy EXP
                    </span>

                    <button
                      disabled={!canBrew || isBrewing}
                      onClick={() => handleBrewTea(recipe)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition transform active:scale-95 flex items-center gap-1.5 ${
                        canBrew
                          ? 'bg-gradient-to-r from-[#bc6c25] to-[#dda15e] hover:from-[#a55a1a] hover:to-[#c88d4d] text-[#131b0c] shadow-md shadow-[#bc6c25]/30'
                          : 'bg-[#1a2410] text-[#fefae0]/30 cursor-not-allowed border border-[#606c38]/40'
                      }`}
                    >
                      {recipe.category === 'tea' ? (
                        <Coffee className="w-3.5 h-3.5" />
                      ) : recipe.category === 'pastry' ? (
                        <Cake className="w-3.5 h-3.5" />
                      ) : (
                        <Hammer className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isBrewing
                          ? 'Steeping...'
                          : recipe.category === 'tea'
                          ? 'Steep & Serve Tea'
                          : recipe.category === 'pastry'
                          ? 'Bake Hearth Pie'
                          : 'Whittle Craft'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            craftableItems.map(item => {
              if (!item.craftCost) return null;
              const hasGold = gold >= item.craftCost.gold;
              const hasMats = item.craftCost.materials.every(m => getMaterialCount(m.itemId) >= m.count);
              const canCraft = hasGold && hasMats;

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#283618] border border-[#606c38]/60 hover:border-[#dda15e]/50 flex flex-col justify-between transition shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <h3 className="font-serif-jrpg font-bold text-sm text-[#fefae0]">{item.name}</h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#131b0c] border border-[#dda15e] text-[#dda15e] font-bold">
                        {item.rarity} ★
                      </span>
                    </div>
                    <p className="text-xs text-[#fefae0]/70 mb-3">{item.description}</p>

                    <div className="flex flex-col gap-1 bg-[#1a2410] p-2.5 rounded-xl border border-[#606c38]/50 mb-3">
                      <span className="text-[10px] font-bold text-[#dda15e] uppercase">Required Materials:</span>
                      {item.craftCost.materials.map(mat => {
                        const ownedCount = getMaterialCount(mat.itemId);
                        const matItem = ALL_EQUIPMENT[mat.itemId];
                        const isSatisfied = ownedCount >= mat.count;

                        return (
                          <div key={mat.itemId} className="flex items-center justify-between text-xs font-mono">
                            <span className={isSatisfied ? 'text-[#fefae0]' : 'text-[#bc6c25]'}>
                              {matItem?.name || mat.itemId}
                            </span>
                            <span className={isSatisfied ? 'text-[#dda15e] font-bold' : 'text-[#bc6c25]'}>
                              {ownedCount} / {mat.count}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#606c38]/40">
                    <span className="text-xs font-mono font-bold text-[#dda15e]">
                      Cost: {item.craftCost.gold} G
                    </span>

                    <button
                      disabled={!canCraft}
                      onClick={() => handleCraftGear(item)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition transform active:scale-95 flex items-center gap-1.5 ${
                        canCraft
                          ? 'bg-gradient-to-r from-[#bc6c25] to-[#dda15e] hover:from-[#a55a1a] hover:to-[#c88d4d] text-[#131b0c] shadow-md shadow-[#bc6c25]/30'
                          : 'bg-[#1a2410] text-[#fefae0]/30 cursor-not-allowed border border-[#606c38]/40'
                      }`}
                    >
                      <Hammer className="w-3.5 h-3.5" />
                      <span>Craft Gear</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
