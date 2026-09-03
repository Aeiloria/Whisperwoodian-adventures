import React from 'react';
import { Hero, ElementType, WeaponType } from '../types';

interface HeroAvatarProps {
  hero: Hero;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  isAnimated?: boolean;
  isDead?: boolean;
  className?: string;
}

export const HeroAvatar: React.FC<HeroAvatarProps> = ({
  hero,
  size = 'md',
  showBadge = true,
  isAnimated = false,
  isDead = false,
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-10 h-10 text-xs',
    md: 'w-14 h-14 text-sm',
    lg: 'w-20 h-20 text-base',
    xl: 'w-28 h-28 text-lg',
  };

  const weaponIconMap: Record<WeaponType, string> = {
    cilia_blade: '⚔️',
    flagella_spear: '🔱',
    cytosol_hammer: '🔨',
    ribosome_dagger: '🗡️',
    centriole_bow: '🏹',
    organelle_staff: '🪄',
  };

  const folkIconEmoji: Record<string, string> = {
    Corvum: '🪶',
    Jerbeen: '🐭',
    Cervan: '🦌',
    Hhedge: '🦔',
    Luma: '🕊️',
    Mapach: '🦝',
    Raptor: '🦅',
    Gallus: '🐓',
    Strig: '🦉',
    Vulpin: '🦊',
  };

  return (
    <div
      className={`relative rounded-2xl border-2 overflow-hidden flex items-center justify-center font-bold shadow-lg transition-transform ${sizeMap[size]} ${
        isDead ? 'grayscale opacity-40' : ''
      } ${isAnimated ? 'hover:scale-105' : ''} ${className}`}
      style={{
        borderColor: hero.colorTheme?.primary || '#606c38',
        boxShadow: `0 0 16px ${hero.colorTheme?.glow || 'rgba(96, 108, 56, 0.4)'}`,
      }}
    >
      {/* Background themed gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${hero.colorTheme?.bgGradient || 'from-stone-900 to-amber-950'} opacity-90`}
      />

      {/* Stylized vector character art for Humblewood races */}
      <svg
        className="w-full h-full p-1 relative z-10"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`grad-${hero.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={hero.colorTheme?.accent || '#dda15e'} />
            <stop offset="100%" stopColor={hero.colorTheme?.primary || '#bc6c25'} />
          </linearGradient>
        </defs>

        {/* Aura halo */}
        <circle cx="50" cy="50" r="42" stroke={hero.colorTheme?.accent || '#dda15e'} strokeWidth="1.5" strokeDasharray="3 3" className="animate-spin" style={{ animationDuration: '30s' }} />

        {/* Specialized race & character features */}
        {/* Sage Willow Living Tree Antlers & Lanterns */}
        {(hero.id === 'sage_willow' || hero.folkRace === 'Deerkin') && (
          <g stroke="#15803d" strokeWidth="2.5" strokeLinecap="round">
            <path d="M36 28 C26 12, 16 16, 10 6 M24 18 C14 18, 16 10, 8 12" />
            <path d="M64 28 C74 12, 84 16, 90 6 M76 18 C86 18, 84 10, 92 12" />
            {/* Glowing Leaves & Lanterns */}
            <circle cx="10" cy="6" r="3" fill="#84cc16" />
            <circle cx="90" cy="6" r="3" fill="#84cc16" />
            <circle cx="8" cy="12" r="2" fill="#fbbf24" />
            <circle cx="92" cy="12" r="2" fill="#fbbf24" />
            {hero.id === 'sage_willow' && (
              <g fill="#fbbf24">
                <circle cx="20" cy="8" r="2" />
                <circle cx="80" cy="8" r="2" />
              </g>
            )}
          </g>
        )}

        {/* Zarea Foxxkin Big Fluffy Ears & Peep Pin */}
        {(hero.id === 'zarea' || hero.folkRace === 'Foxxkin' || hero.folkRace === 'Vulpin') && (
          <g>
            <polygon points="20,32 30,8 42,26" fill="#f97316" stroke="#9a3412" strokeWidth="1.5" />
            <polygon points="24,28 30,14 38,24" fill="#ffedd5" />
            <polygon points="80,32 70,8 58,26" fill="#f97316" stroke="#9a3412" strokeWidth="1.5" />
            <polygon points="76,28 70,14 62,24" fill="#ffedd5" />
            {/* Peep Pin on Cloak */}
            {hero.id === 'zarea' && (
              <g>
                <circle cx="34" cy="72" r="4" fill="#84cc16" stroke="#3f6212" strokeWidth="1" />
                <circle cx="33" cy="71" r="0.8" fill="#1c1917" />
                <circle cx="35" cy="71" r="0.8" fill="#1c1917" />
              </g>
            )}
          </g>
        )}

        {/* Ash Mercer Nestkin Cozy Hood & Mug */}
        {hero.id === 'ash_mercer' && (
          <g>
            <path d="M28 25 C28 10, 72 10, 72 25 C72 38, 70 48, 70 48 L30 48 Z" fill="#0284c7" opacity="0.9" />
            {/* Ceramic Mug */}
            <rect x="42" y="78" width="16" height="14" rx="3" fill="#bae6fd" stroke="#0369a1" strokeWidth="1" />
            <path d="M58 81 C62 81, 62 89, 58 89" stroke="#0369a1" strokeWidth="1" fill="none" />
            <path d="M48 74 Q50 71 48 68 M52 74 Q54 71 52 68" stroke="#f0f9ff" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
          </g>
        )}

        {/* Elowen Deerkin Silver Antlers & Water Resonator */}
        {hero.id === 'elowen_deerkin' && (
          <g stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round">
            <path d="M34 26 C22 10, 14 14, 8 4 M22 16 C12 16, 14 8, 6 10" />
            <path d="M66 26 C78 10, 86 14, 92 4 M78 16 C88 16, 86 8, 94 10" />
            <circle cx="8" cy="4" r="3" fill="#38bdf8" />
            <circle cx="92" cy="4" r="3" fill="#38bdf8" />
            {/* Dewdrop crystals */}
            <circle cx="50" cy="20" r="2" fill="#bae6fd" />
          </g>
        )}

        {/* Bram Bearkin Heavy Bear Ears & Smithing Markings */}
        {(hero.id === 'bram_bearkin' || hero.folkRace === 'Bearkin') && (
          <g>
            <circle cx="28" cy="22" r="10" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
            <circle cx="28" cy="22" r="5" fill="#d97706" opacity="0.8" />
            <circle cx="72" cy="22" r="10" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
            <circle cx="72" cy="22" r="5" fill="#d97706" opacity="0.8" />
            {/* Forge Hammer Emblem on Chest */}
            <rect x="46" y="70" width="8" height="12" rx="1" fill="#f59e0b" />
          </g>
        )}

        {/* Moonthistle Fae Iridescent Wings & Sacred Play Ribbons */}
        {(hero.id === 'moonthistle_fae' || hero.folkRace === 'Fae') && (
          <g>
            {/* Fae Wings */}
            <path d="M26 36 C10 15, 0 35, 14 55 C22 45, 26 40, 30 38 Z" fill="#e879f9" opacity="0.7" stroke="#c084fc" strokeWidth="1" />
            <path d="M74 36 C90 15, 100 35, 86 55 C78 45, 74 40, 70 38 Z" fill="#e879f9" opacity="0.7" stroke="#c084fc" strokeWidth="1" />
            {/* Rainbow Sparkles */}
            <circle cx="20" cy="24" r="2" fill="#fde047" />
            <circle cx="80" cy="24" r="2" fill="#38bdf8" />
            <circle cx="50" cy="18" r="2" fill="#f43f5e" />
          </g>
        )}

        {/* Mycelian Weaver Keylontic Crystalline Filigree */}
        {hero.id === 'mycelian_weaver' && (
          <g>
            {/* Quartz Spire Crown */}
            <polygon points="50,6 44,22 56,22" fill="#22d3ee" stroke="#0891b2" strokeWidth="1" />
            <polygon points="36,12 34,26 44,24" fill="#a855f7" stroke="#7e22ce" strokeWidth="1" />
            <polygon points="64,12 66,26 56,24" fill="#a855f7" stroke="#7e22ce" strokeWidth="1" />
            {/* Piezo-Neural glowing lines */}
            <path d="M42 34 Q50 30 58 34" stroke="#67e8f9" strokeWidth="1.5" fill="none" />
            <circle cx="50" cy="30" r="2" fill="#a855f7" />
          </g>
        )}

        {/* Echo Nightbloom Owlkin Star Hood */}
        {(hero.id === 'echo_nightbloom' || hero.folkRace === 'Owlkin' || hero.folkRace === 'Strig') && (
          <g>
            {/* Owl Ear Tufts */}
            <polygon points="34,26 28,12 40,20" fill="#6366f1" stroke="#312e81" strokeWidth="1.5" />
            <polygon points="66,26 72,12 60,20" fill="#6366f1" stroke="#312e81" strokeWidth="1.5" />
            {/* Star markings */}
            <circle cx="50" cy="22" r="1.5" fill="#fde047" />
            <circle cx="38" cy="26" r="1" fill="#fde047" />
            <circle cx="62" cy="26" r="1" fill="#fde047" />
          </g>
        )}

        {/* Cedar Finch Ravenkin Feathers & Golden Kintsugi Lines */}
        {hero.id === 'cedar_finch' && (
          <g>
            <path d="M38 34 Q45 42 40 50 Q50 46 54 52" stroke="#eab308" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <circle cx="40" cy="50" r="1.5" fill="#eab308" />
          </g>
        )}

        {/* Cervan Antlers */}
        {(hero.folkRace === 'Cervan' || hero.id === 'rowan') && hero.id !== 'sage_willow' && (
          <g stroke="#a16207" strokeWidth="2.5" strokeLinecap="round">
            <path d="M38 28 C30 14, 22 18, 16 8 M28 20 C20 18, 22 12, 14 14" />
            <path d="M62 28 C70 14, 78 18, 84 8 M72 20 C80 18, 78 12, 86 14" />
            <circle cx="16" cy="8" r="2" fill="#84cc16" />
            <circle cx="84" cy="8" r="2" fill="#84cc16" />
          </g>
        )}

        {/* Jerbeen Big Mouse Ears */}
        {(hero.folkRace === 'Jerbeen' || hero.id === 'pip') && (
          <g>
            <circle cx="26" cy="24" r="16" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            <circle cx="26" cy="24" r="10" fill="#fbcfe8" opacity="0.8" />
            <circle cx="74" cy="24" r="16" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            <circle cx="74" cy="24" r="10" fill="#fbcfe8" opacity="0.8" />
          </g>
        )}

        {/* Hhedge Spines */}
        {(hero.folkRace === 'Hhedge' || hero.folkRace === 'Hedgekin' || hero.id === 'hanna') && (
          <path d="M25 25 L35 15 L45 20 L50 10 L55 20 L65 15 L75 25 L82 38 L78 52 L22 52 L18 38 Z" fill="#0891b2" stroke="#164e63" strokeWidth="1.5" />
        )}

        {/* Head Shape */}
        <circle cx="50" cy="42" r="18" fill={`url(#grad-${hero.id})`} stroke="#ffffff" strokeWidth="1.5" />

        {/* Corvum Spectacles */}
        {(hero.folkRace === 'Corvum' || hero.id === 'corin') && (
          <g stroke="#f59e0b" strokeWidth="1.5" fill="none">
            <circle cx="43" cy="40" r="5" fill="#ffffff" fillOpacity="0.2" />
            <circle cx="57" cy="40" r="5" fill="#ffffff" fillOpacity="0.2" />
            <path d="M48 40 L52 40" />
            <path d="M38 40 L34 38" />
            <path d="M62 40 L66 38" />
          </g>
        )}

        {/* Mapach Mask & Whiskers */}
        {(hero.folkRace === 'Mapach' || hero.id === 'bram') && (
          <g>
            <path d="M35 40 Q50 48 65 40 Q68 35 60 36 Q50 38 40 36 Q32 35 35 40 Z" fill="#1c1917" opacity="0.8" />
            <line x1="28" y1="46" x2="40" y2="44" stroke="#fefae0" strokeWidth="1" />
            <line x1="72" y1="46" x2="60" y2="44" stroke="#fefae0" strokeWidth="1" />
          </g>
        )}

        {/* Eyes */}
        <circle cx="44" cy="40" r="2.5" fill="#ffffff" />
        <circle cx="56" cy="40" r="2.5" fill="#ffffff" />
        <circle cx="44" cy="40" r="1.2" fill="#1c1917" />
        <circle cx="56" cy="40" r="1.2" fill="#1c1917" />

        {/* Beak for Birdfolk or Snout for Humblefolk */}
        {['Corvum', 'Gallus', 'Luma', 'Raptor', 'Strig'].includes(hero.folkRace || '') || ['kaelen', 'lysa', 'corin', 'vesper'].includes(hero.id) ? (
          <polygon points="46,45 54,45 50,52" fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
        ) : (
          <ellipse cx="50" cy="46" rx="3" ry="2" fill="#1c1917" />
        )}

        {/* Body / Cozy Cloak / Knit Scarf */}
        <path d="M28 65 Q50 55 72 65 L78 95 L22 95 Z" fill={`url(#grad-${hero.id})`} opacity="0.95" />
        <circle cx="50" cy="74" r="6" fill="#fefae0" opacity="0.9" />
        <circle cx="50" cy="74" r="3" fill={hero.colorTheme?.primary || '#bc6c25'} />
      </svg>

      {/* Rarity Stars */}
      {showBadge && (
        <div className="absolute top-1 left-1 bg-[#131b0c]/80 backdrop-blur-xs px-1.5 py-0.5 rounded-full text-[9px] text-amber-300 font-bold flex items-center gap-0.5 z-20 border border-[#606c38]/50">
          <span>{hero.stars}</span>
          <span className="text-amber-400">★</span>
        </div>
      )}

      {/* Folk Race Indicator */}
      {showBadge && hero.folkRace && (
        <div className="absolute top-1 right-1 bg-[#131b0c]/80 backdrop-blur-xs px-1 rounded-full text-[10px] z-20 border border-[#606c38]/40">
          {folkIconEmoji[hero.folkRace] || '🌿'}
        </div>
      )}

      {/* Weapon Icon */}
      {showBadge && (
        <div className="absolute bottom-1 right-1 bg-[#131b0c]/85 backdrop-blur-xs px-1 rounded text-[10px] flex items-center gap-1 z-20 border border-[#606c38]/40">
          <span className="text-xs">{weaponIconMap[hero.weaponType]}</span>
        </div>
      )}

      {/* Level Tag */}
      {showBadge && (
        <div className="absolute bottom-1 left-1 bg-[#131b0c]/90 border border-[#606c38]/60 px-1 rounded text-[9px] text-[#dda15e] font-mono z-20">
          Lv.{hero.level}
        </div>
      )}
    </div>
  );
};
