export const normalize=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[׳״’‘'"\x60]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const validLink=h=>typeof h==='string'&&h.startsWith('/')&&!h.startsWith('//')&&!h.includes('\\');
export const safeSource=h=>typeof h==='string'&&/^https:\/\/(?:www\.)?sefaria\.org(?:\/|$)/i.test(h);
export const loc=(value,language)=>typeof value==='string'?value:value?.[language]||value?.en||value?.es||'';
const strings=o=>typeof o==='string'?[o]:Object.values(o||{}).filter(v=>typeof v==='string');
export const searchKey=e=>normalize([...strings(e.term),...(e.aliases||[]).flatMap(strings),...strings(e.definition)].join(' '));
