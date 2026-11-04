import React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function GlossaryTerm({ entry, children }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="gloss-link">{children}</button>
      </PopoverTrigger>
      <PopoverContent className="w-72 rounded-xl border-ig-bdr2 bg-ig-bg2 p-4 shadow-xl">
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-ig-gold">Glossary</p>
        <p className="mt-1 font-heading text-lg font-semibold leading-tight text-ig-tx">{entry.term}</p>
        <p className="mt-2 text-sm leading-6 text-ig-tx2">{entry.definition}</p>
      </PopoverContent>
    </Popover>
  );
}