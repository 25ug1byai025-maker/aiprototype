
import React from 'react';
import { Correction } from '../types';

interface Props {
  correction: Correction;
  onApply: (c: Correction) => void;
}

const CorrectionItem: React.FC<Props> = ({ correction, onApply }) => {
  const typeColors = {
    grammar: 'bg-red-100 text-red-700',
    spelling: 'bg-orange-100 text-orange-700',
    punctuation: 'bg-blue-100 text-blue-700',
    style: 'bg-purple-100 text-purple-700',
    clarity: 'bg-teal-100 text-teal-700'
  };

  return (
    <div className="group p-4 bg-white border border-slate-100 rounded-xl hover:border-sky-300 transition-all hover:shadow-md">
      <div className="flex items-start justify-between mb-2">
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter ${typeColors[correction.type] || 'bg-slate-100 text-slate-700'}`}>
          {correction.type}
        </span>
        <button 
          onClick={() => onApply(correction)}
          className="text-sky-500 hover:text-sky-600 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
          title="Apply this change"
        >
          <i className="fa-solid fa-circle-check"></i>
        </button>
      </div>
      
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className="text-sm line-through text-slate-400 decoration-red-400 decoration-2">{correction.original}</span>
        <i className="fa-solid fa-arrow-right text-xs text-slate-300"></i>
        <span className="text-sm font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">{correction.replacement}</span>
      </div>
      
      <p className="text-xs text-slate-500 leading-relaxed italic">
        {correction.explanation}
      </p>
    </div>
  );
};

export default CorrectionItem;
