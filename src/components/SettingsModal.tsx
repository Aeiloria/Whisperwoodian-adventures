import React, { useState } from 'react';
import { GameSaveState } from '../types';
import { getSaveSlotMetadata, saveGameStateToSlot, loadGameStateFromSlot, exportSaveFile, importSaveFile } from '../services/storageService';
import { soundService } from '../services/audioService';
import { Settings, Volume2, VolumeX, Save, Download, Upload, RotateCcw, X, Check } from 'lucide-react';

interface SettingsModalProps {
  gameState: GameSaveState;
  isMuted: boolean;
  onToggleMute: () => void;
  onLoadSaveState: (state: GameSaveState) => void;
  onResetGame: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  gameState,
  isMuted,
  onToggleMute,
  onLoadSaveState,
  onResetGame,
  onClose,
}) => {
  const [saveSlots, setSaveSlots] = useState(getSaveSlotMetadata());
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSaveToSlot = (slot: number) => {
    soundService.playSfx('levelup');
    saveGameStateToSlot(slot, gameState);
    setSaveSlots(getSaveSlotMetadata());
    setStatusMsg(`Game successfully saved to Slot ${slot}!`);
    setTimeout(() => setStatusMsg(null), 2500);
  };

  const handleLoadFromSlot = (slot: number) => {
    const loaded = loadGameStateFromSlot(slot);
    if (!loaded) return;
    soundService.playSfx('click');
    onLoadSaveState(loaded);
    setStatusMsg(`Loaded save from Slot ${slot}!`);
    setTimeout(() => setStatusMsg(null), 2500);
  };

  const handleExport = () => {
    soundService.playSfx('click');
    exportSaveFile(gameState);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const imported = importSaveFile(content);
      if (imported) {
        soundService.playSfx('levelup');
        onLoadSaveState(imported);
        setStatusMsg('Save file successfully imported!');
      } else {
        soundService.playSfx('defeat');
        setStatusMsg('Invalid save file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-2xl bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#606c38] shadow-2xl p-6 flex flex-col gap-5 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#606c38]/50">
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-[#dda15e]" />
            <h2 className="text-lg font-serif-jrpg font-bold text-[#fefae0]">Chronicle Settings & Save Slots</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-[#1a2410] hover:bg-[#34451f] text-[#dda15e] hover:text-[#fefae0] border border-[#606c38]/40 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Toast */}
        {statusMsg && (
          <div className="p-3 rounded-xl bg-[#283618] border border-[#dda15e] text-[#dda15e] text-xs font-bold flex items-center gap-2 animate-bounce shadow-md">
            <Check className="w-4 h-4" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Audio Controls */}
        <div className="p-4 rounded-2xl bg-[#283618] border border-[#606c38]/60 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            {isMuted ? <VolumeX className="w-5 h-5 text-[#bc6c25]" /> : <Volume2 className="w-5 h-5 text-[#dda15e]" />}
            <div>
              <div className="text-sm font-bold text-[#fefae0]">Master Game Audio</div>
              <div className="text-xs text-[#dda15e]/80">JRPG synthesizer BGM and battle SFX</div>
            </div>
          </div>

          <button
            onClick={onToggleMute}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition border ${
              isMuted ? 'bg-[#131b0c] border-[#bc6c25] text-[#bc6c25]' : 'bg-[#606c38] border-[#dda15e] text-[#fefae0]'
            }`}
          >
            {isMuted ? 'Sound Muted' : 'Sound Enabled'}
          </button>
        </div>

        {/* Save Slots */}
        <div className="flex flex-col gap-2">
          <div className="text-xs font-bold text-[#dda15e] uppercase tracking-wider">Manual Save Slots</div>
          <div className="grid grid-cols-1 gap-2">
            {saveSlots.filter(s => s.slot > 0).map(s => (
              <div
                key={s.slot}
                className="p-3 rounded-xl bg-[#283618] border border-[#606c38]/50 flex items-center justify-between"
              >
                <div>
                  <div className="text-sm font-serif-jrpg font-bold text-[#fefae0]">{s.label}</div>
                  <div className="text-[11px] font-mono text-[#dda15e]/70">
                    {s.timestamp ? `Saved: ${new Date(s.timestamp).toLocaleTimeString()}` : 'Empty Slot'}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSaveToSlot(s.slot)}
                    className="px-3 py-1.5 rounded-lg bg-[#606c38] hover:bg-[#738243] border border-[#dda15e]/50 text-[#fefae0] text-xs font-bold transition shadow-sm"
                  >
                    Save
                  </button>
                  {s.timestamp && (
                    <button
                      onClick={() => handleLoadFromSlot(s.slot)}
                      className="px-3 py-1.5 rounded-lg bg-[#bc6c25] hover:bg-[#a55a1a] border border-[#dda15e] text-[#fefae0] text-xs font-bold transition shadow-sm"
                    >
                      Load
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Backup Export / Import */}
        <div className="pt-3 border-t border-[#606c38]/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="px-3 py-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#fefae0] text-xs font-bold transition flex items-center gap-1.5 border border-[#606c38]/50"
            >
              <Download className="w-3.5 h-3.5 text-[#dda15e]" />
              <span>Export JSON</span>
            </button>

            <label className="px-3 py-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#fefae0] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-[#606c38]/50">
              <Upload className="w-3.5 h-3.5 text-[#dda15e]" />
              <span>Import JSON</span>
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>

          <button
            onClick={onResetGame}
            className="px-3 py-2 rounded-xl bg-[#131b0c] hover:bg-[#283618] border border-[#bc6c25] text-[#dda15e] text-xs font-bold transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset New Game</span>
          </button>
        </div>
      </div>
    </div>
  );
};
