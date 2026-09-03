import React, { useState } from 'react';
import { Hero } from '../types';
import { INITIAL_HEROES } from '../data/heroes';
import { HeroAvatar } from './HeroAvatar';
import { soundService } from '../services/audioService';
import confetti from 'canvas-confetti';
import { Sparkles, X, Star, Heart, RotateCcw, Flame, Coffee } from 'lucide-react';

interface GalleryOfDreamsProps {
  chronosOrganelles: number;
  stardust: number;
  roster: Hero[];
  onSummonSuccess: (newHeroes: Hero[], spentOrganelles: number, stardustGained: number) => void;
  onClose: () => void;
}

export const GalleryOfDreams: React.FC<GalleryOfDreamsProps> = ({
  chronosOrganelles = 0,
  stardust = 0,
  roster,
  onSummonSuccess,
  onClose,
}) => {
  const [isSummoning, setIsSummoning] = useState<boolean>(false);
  const [summonResults, setSummonResults] = useState<{ hero: Hero; isNew: boolean }[] | null>(null);

  const pool: Hero[] = JSON.parse(JSON.stringify(INITIAL_HEROES));

  const performSummon = (count: 1 | 10) => {
    const cost = count === 1 ? 100 : 1000;
    if (chronosOrganelles < cost) {
      soundService.playSfx('defeat');
      return;
    }

    soundService.playSfx('af_activate');
    setIsSummoning(true);

    setTimeout(() => {
      const results: { hero: Hero; isNew: boolean }[] = [];
      let totalStardust = 0;

      for (let i = 0; i < count; i++) {
        const isGuaranteedSlot = count === 10 && i === 9;
        const rand = Math.random();

        let chosenHero: Hero;
        if (isGuaranteedSlot || rand < 0.35) {
          const fiveStars = pool.filter(h => h.stars >= 5);
          chosenHero = fiveStars[Math.floor(Math.random() * fiveStars.length)];
        } else {
          chosenHero = pool[Math.floor(Math.random() * pool.length)];
        }

        const alreadyOwned = roster.some(h => h.id === chosenHero.id);
        if (alreadyOwned) {
          totalStardust += chosenHero.stars * 10;
        }

        results.push({
          hero: chosenHero,
          isNew: !alreadyOwned,
        });
      }

      setSummonResults(results);
      setIsSummoning(false);
      soundService.playSfx('victory');

      confetti({
        particleCount: count === 10 ? 120 : 50,
        spread: 80,
        origin: { y: 0.5 },
      });

      const extractedHeroes = results.map(r => r.hero);
      onSummonSuccess(extractedHeroes, cost, totalStardust);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-5xl h-full max-h-[90vh] bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#dda15e] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="px-6 py-4 bg-[#283618] border-b border-[#606c38]/60 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <Flame className="w-6 h-6 text-[#dda15e] animate-pulse" />
            <div>
              <h2 className="text-lg font-serif-jrpg font-black text-[#fefae0]">
                Campfire of Dreams & Companions
              </h2>
              <p className="text-xs text-[#dda15e]/80">Welcome Birdfolk & Humblefolk travelers to share tea by the hearth</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#131b0c] border border-[#606c38] text-xs font-mono font-bold text-[#dda15e]">
              <Sparkles className="w-3.5 h-3.5 text-[#dda15e]" />
              <span>{(chronosOrganelles ?? 0).toLocaleString()} Acorns</span>
            </div>

            <button onClick={onClose} className="p-2 rounded-xl bg-[#1a2410] hover:bg-[#34451f] text-[#dda15e] hover:text-[#fefae0] border border-[#606c38]/40 transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Summon Banner */}
        {!summonResults && !isSummoning && (
          <div className="flex-1 p-6 flex flex-col justify-between items-center text-center bg-[#131b0c]/50 overflow-y-auto">
            <div className="w-full max-w-3xl p-6 rounded-3xl bg-gradient-to-r from-[#283618] via-[#1a2410] to-[#283618] border-2 border-[#dda15e] shadow-2xl flex flex-col items-center">
              <div className="text-xs font-mono px-3 py-1 rounded-full bg-[#131b0c] border border-[#dda15e] text-[#dda15e] font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <Coffee className="w-3 h-3" /> Humblewood Folk Rate-Up
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif-jrpg font-black text-[#dda15e] tracking-wide mb-2">
                Hearthside Forest Encounter
              </h3>
              <p className="text-xs text-[#fefae0]/85 max-w-lg mb-6 leading-relaxed">
                Invite Corvum archivists, Jerbeen bakers, Cervan herbalists, Luma minstrels, and Hhedge artisans to join your party around the hearth. 10-Pull guarantees a 5★ or 4★ companion!
              </p>

              {/* Showcase Heroes */}
              <div className="flex flex-wrap justify-center items-center gap-4 mb-2">
                {pool.map(hero => (
                  <div key={hero.id} className="flex flex-col items-center p-2 rounded-2xl bg-[#131b0c]/60 border border-[#606c38]/60">
                    <HeroAvatar hero={hero} size="md" />
                    <span className="text-[11px] font-serif-jrpg font-bold text-[#fefae0] mt-1">{hero.name}</span>
                    <span className="text-[9px] font-mono text-[#dda15e]">{hero.folkRace || 'Folk'}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Summon Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
              <button
                onClick={() => performSummon(1)}
                disabled={chronosOrganelles < 100}
                className={`px-6 py-3 rounded-2xl text-xs font-bold font-serif-jrpg transition transform active:scale-95 flex items-center gap-2 shadow-lg ${
                  chronosOrganelles >= 100
                    ? 'bg-gradient-to-r from-[#bc6c25] to-[#dda15e] hover:from-[#a55a1a] hover:to-[#c88d4d] text-[#131b0c] border border-[#fefae0]/40'
                    : 'bg-[#283618] text-[#fefae0]/40 cursor-not-allowed border border-[#606c38]/40'
                }`}
              >
                <Coffee className="w-4 h-4" />
                <span>Share Tea & Invite (100 Acorns)</span>
              </button>

              <button
                onClick={() => performSummon(10)}
                disabled={chronosOrganelles < 1000}
                className={`px-8 py-3.5 rounded-2xl text-sm font-bold font-serif-jrpg transition transform active:scale-95 flex items-center gap-2 shadow-xl ${
                  chronosOrganelles >= 1000
                    ? 'bg-gradient-to-r from-[#dda15e] via-[#e9b872] to-[#bc6c25] hover:brightness-110 text-[#131b0c] border-2 border-[#fefae0] animate-pulse'
                    : 'bg-[#283618] text-[#fefae0]/40 cursor-not-allowed border border-[#606c38]/40'
                }`}
              >
                <Flame className="w-4 h-4" />
                <span>Host Hearthside Feast (10-Pull / 1,000 Acorns)</span>
              </button>
            </div>
          </div>
        )}

        {/* Loading Summon Animation */}
        {isSummoning && (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#131b0c]/80 text-center">
            <Flame className="w-16 h-16 text-[#dda15e] animate-bounce mb-4" />
            <h3 className="text-xl font-serif-jrpg font-bold text-[#dda15e]">Tending the Hearth Fire...</h3>
            <p className="text-xs text-[#fefae0]/70 mt-1">Woodland travelers are following the warm tea aroma to your camp</p>
          </div>
        )}

        {/* Results Screen */}
        {summonResults && (
          <div className="flex-1 p-6 flex flex-col justify-between bg-[#131b0c]/60 overflow-y-auto">
            <div className="text-center mb-4">
              <h3 className="text-xl font-serif-jrpg font-bold text-[#dda15e]">New Companions Welcomed!</h3>
              <p className="text-xs text-[#fefae0]/80">They have settled comfortably around your camp kettle</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-4xl mx-auto my-auto w-full">
              {summonResults.map((res, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-[#283618] border border-[#dda15e]/60 flex flex-col items-center shadow-lg relative group"
                >
                  {res.isNew && (
                    <span className="absolute -top-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold uppercase tracking-wider">
                      New Friend!
                    </span>
                  )}

                  <HeroAvatar hero={res.hero} size="lg" />
                  <div className="font-serif-jrpg font-bold text-xs text-[#fefae0] mt-2 text-center">
                    {res.hero.name}
                  </div>
                  <div className="text-[10px] text-[#dda15e] font-mono">
                    {res.hero.folkRace || 'Folk'} • {res.hero.stars}★
                  </div>
                  <div className="flex items-center gap-0.5 text-rose-400 mt-1">
                    {Array.from({ length: res.hero.friendshipHearts || 3 }).map((_, i) => (
                      <Heart key={i} className="w-2.5 h-2.5 fill-rose-400" />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-4 mt-6">
              <button
                onClick={() => setSummonResults(null)}
                className="px-6 py-2.5 rounded-2xl bg-[#283618] hover:bg-[#34451f] text-[#dda15e] hover:text-[#fefae0] text-xs font-bold border border-[#606c38] transition flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Return to Hearth</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
