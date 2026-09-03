import React from 'react';
import { DialogueNode } from '../types';
import { soundService } from '../services/audioService';
import { MessageSquare, ChevronRight } from 'lucide-react';

interface DialogueModalProps {
  dialogue: DialogueNode;
  onChoiceSelect: (nextDialogueId?: string, action?: string) => void;
  onClose: () => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  dialogue,
  onChoiceSelect,
  onClose,
}) => {
  const handleSelectChoice = (choice: { label: string; nextDialogueId?: string; onSelectAction?: string }) => {
    soundService.playSfx('click');
    onChoiceSelect(choice.nextDialogueId, choice.onSelectAction);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/80 backdrop-blur-sm flex items-end justify-center p-4 sm:p-8 select-none font-sans">
      <div className="w-full max-w-4xl bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#dda15e] shadow-2xl p-6 flex flex-col gap-4 animate-float">
        {/* Speaker Name Banner */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-md border border-[#dda15e]"
            style={{ backgroundColor: dialogue.avatarColor || '#606c38', color: '#fefae0' }}
          >
            💬
          </div>
          <div>
            <div className="font-serif-jrpg font-bold text-base text-[#dda15e]">
              {dialogue.speaker}
            </div>
            {dialogue.speakerTitle && (
              <div className="text-[11px] text-[#dda15e]/80">{dialogue.speakerTitle}</div>
            )}
          </div>
        </div>

        {/* Dialogue Body Text */}
        <p className="text-sm sm:text-base text-[#fefae0] leading-relaxed font-medium pl-1">
          {dialogue.text}
        </p>

        {/* Interaction Choices / Next Prompt */}
        <div className="mt-2 pt-3 border-t border-[#606c38]/50 flex flex-col sm:flex-row items-center justify-end gap-2">
          {dialogue.choices && dialogue.choices.length > 0 ? (
            dialogue.choices.map((choice, i) => (
              <button
                key={i}
                onClick={() => handleSelectChoice(choice)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#fefae0] hover:text-[#dda15e] border border-[#606c38] hover:border-[#dda15e] text-xs font-bold transition flex items-center justify-between gap-2 shadow-md"
              >
                <span>{choice.label}</span>
                <ChevronRight className="w-4 h-4 text-[#dda15e]" />
              </button>
            ))
          ) : (
            <button
              onClick={() => onChoiceSelect(dialogue.nextDialogueId)}
              className="px-6 py-2.5 rounded-xl bg-[#dda15e] hover:bg-[#c88d4d] text-[#131b0c] font-bold text-xs uppercase tracking-wider transition flex items-center gap-1.5 shadow-md shadow-[#dda15e]/20"
            >
              <span>Continue</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
