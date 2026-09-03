import React from 'react';
import { ALL_MAP_ZONES } from '../data/maps';
import { soundService } from '../services/audioService';
import { Compass, MapPin, X, ArrowRight } from 'lucide-react';

interface WorldMapViewProps {
  currentZoneId: string;
  onSelectZone: (zoneId: string) => void;
  onClose: () => void;
}

export const WorldMapView: React.FC<WorldMapViewProps> = ({
  currentZoneId,
  onSelectZone,
  onClose,
}) => {
  const eras = [
    {
      id: 'primordial',
      name: 'Antiquity: The Archaic Genesis',
      zones: ['primordial_mire'],
      color: 'from-[#283618] via-[#1a2410] to-[#283618] border-[#dda15e]',
    },
    {
      id: 'nucleus',
      name: 'The Present: Era of Organelles',
      zones: ['nucleus_city', 'cytosol_plains'],
      color: 'from-[#1a2410] via-[#283618] to-[#1a2410] border-[#606c38]',
    },
    {
      id: 'cosmic_membrane',
      name: 'The Far Horizon: Cosmic Membrane',
      zones: ['cosmic_membrane'],
      color: 'from-[#283618] via-[#1a2410] to-[#283618] border-[#bc6c25]',
    },
    {
      id: 'organelle_rift',
      name: 'Beyond Spacetime: Organelle Sanctuary',
      zones: ['organelle_rift'],
      color: 'from-[#1a2410] via-[#283618] to-[#1a2410] border-[#dda15e]',
    },
  ];

  const handleTravel = (zoneId: string) => {
    soundService.playSfx('click');
    onSelectZone(zoneId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-4xl h-full max-h-[85vh] bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#606c38] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="px-6 py-4 bg-[#283618] border-b border-[#606c38]/60 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <Compass className="w-6 h-6 text-[#dda15e] animate-spin" style={{ animationDuration: '20s' }} />
            <div>
              <h2 className="text-lg font-serif-jrpg font-bold text-[#fefae0]">Spacetime Compass (World Map)</h2>
              <p className="text-xs text-[#dda15e]/80">Traverse across timelines and cellular eras of Paramecia</p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 rounded-xl bg-[#1a2410] hover:bg-[#34451f] text-[#dda15e] hover:text-[#fefae0] border border-[#606c38]/40 transition">
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Map Grid */}
        <div className="flex-1 p-6 flex flex-col gap-4 overflow-y-auto bg-[#131b0c]/40">
          {eras.map(era => (
            <div
              key={era.id}
              className={`p-4 rounded-2xl bg-gradient-to-r ${era.color} border-2 shadow-lg flex flex-col gap-3`}
            >
              <div className="text-xs font-bold text-[#dda15e] uppercase tracking-widest font-mono">
                {era.name}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {era.zones.map(zId => {
                  const zone = ALL_MAP_ZONES[zId];
                  if (!zone) return null;
                  const isCurrent = currentZoneId === zId;

                  return (
                    <div
                      key={zId}
                      onClick={() => handleTravel(zId)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        isCurrent
                          ? 'bg-[#283618] border-[#dda15e] ring-2 ring-[#dda15e]/40 shadow-md'
                          : 'bg-[#131b0c]/80 border-[#606c38]/50 hover:border-[#dda15e]/50 hover:scale-[1.02]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <MapPin className={`w-4 h-4 ${isCurrent ? 'text-[#dda15e] animate-bounce' : 'text-[#dda15e]/60'}`} />
                        <div>
                          <div className="font-serif-jrpg font-bold text-xs text-[#fefae0]">{zone.name}</div>
                          <div className="text-[10px] text-[#dda15e]/80 truncate max-w-xs">{zone.description}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isCurrent ? (
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-[#dda15e] text-[#131b0c] font-bold uppercase">
                            Current Location
                          </span>
                        ) : (
                          <span className="p-1.5 rounded-lg bg-[#283618] text-[#dda15e] border border-[#606c38]/50">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
