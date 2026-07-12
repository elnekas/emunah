import React from 'react';

const OPTIONS = [
  { key: 'en', label: 'EN' },
  { key: 'both', label: 'EN·ES' },
  { key: 'es', label: 'ES' },
];

export default function LanguageModeSwitcher({ mode, onChange, accentColor }) {
  return (
    <div className="flex gap-1">
      {OPTIONS.map(opt => (
        <button
          key={opt.key}
          onClick={() => onChange(opt.key)}
          className="px-3 py-1 text-xs font-semibold rounded transition-all"
          style={{
            background: mode === opt.key ? accentColor : 'transparent',
            color: mode === opt.key ? '#fff' : 'hsl(var(--ig-tx3))',
            border: `1px solid ${mode === opt.key ? accentColor : 'hsl(var(--ig-bdr))'}`,
            minHeight: '32px',
            minWidth: '44px',
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}