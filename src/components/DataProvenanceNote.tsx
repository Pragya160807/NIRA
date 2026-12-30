import React from 'react';
import { useApp } from '../context/AppContext';

export const DataProvenanceNote: React.FC<{
  type: 'demo' | 'live';
  text: string;
  className?: string;
}> = ({ type, text, className = '' }) => {
  const { t } = useApp();
  return (
    <p className={`text-xs text-[#4C6870] leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-0.5 ${className}`}>
      <span className={type === 'live' ? 'font-medium text-[#4E724C]' : 'font-medium text-[#9A5F24]'}>
        {type === 'live' ? t.myWater.liveTag : t.myWater.demoTag}
      </span>
      <span aria-hidden="true">·</span>
      <span>{text}</span>
    </p>
  );
};
