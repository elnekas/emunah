import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, Sparkles, BookOpen } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { DIALOGUE_COPY } from '@/lib/olam-katan-dialogue';

const TRADITIONS = [
  'All',
  'Rishonim & Pshat',
  'Chassidut',
  'Kabbalah & Zohar',
  'Mussar & Modern Thought',
  'Talmud & Midrash',
];

function MefareshCard({ mefaresh, parsha, lang, onSelect }) {
  const t = DIALOGUE_COPY[lang] || DIALOGUE_COPY.en;
  const parshaHits = parsha
    ? (mefaresh.citations || []).filter((c) => c.parshaId === parsha.id).length
    : 0;

  return (
    <button type="button" className="okd-mefaresh-card" onClick={() => onSelect(mefaresh)}>
      <div className="okd-mefaresh-portrait">
        <Image
          src={mefaresh.portraitUrl}
          alt={mefaresh.name}
          className="w-full h-full object-cover"
          fittingType="fill"
        />
      </div>
      <div className="okd-mefaresh-body">
        <div className="okd-mefaresh-top">
          <h3>{mefaresh.name}</h3>
          {mefaresh.hebrew && <span lang="he" dir="rtl">{mefaresh.hebrew}</span>}
        </div>
        <div className="okd-mefaresh-tradition">{mefaresh.tradition}</div>
        <p className="okd-mefaresh-lens">{mefaresh.lens}</p>
        <div className="okd-mefaresh-foot">
          {parshaHits > 0 && (
            <span className="okd-badge-gold">
              ✦ {parshaHits} in {parsha.name}
            </span>
          )}
          <span className="okd-badge-count">
            {mefaresh.id==='ramchal' ? (lang==='es'?'Estudia sus obras':lang==='he'?'לימוד מתוך כתביו':'Explore his works') : <>{mefaresh.citationCount} {mefaresh.citationCount === 1 ? t.citation : t.citations}</>}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function BeitMidrashHall({
  catalog,
  parshaId,
  onParshaChange,
  lang = 'en',
  onSelectMefaresh,
  onClose,
}) {
  const t = DIALOGUE_COPY[lang] || DIALOGUE_COPY.en;
  const [tradition, setTradition] = useState('All');
  const [query, setQuery] = useState('');

  const activeParsha = useMemo(
    () => (parshaId ? catalog.parshiyot.find((p) => p.id === parshaId) || null : null),
    [catalog, parshaId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.mefarshim.filter((m) => {
      if (tradition !== 'All' && m.tradition !== tradition) return false;
      if (q && !m.name.toLowerCase().includes(q) && !(m.hebrew || '').includes(q) && !m.lens.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catalog.mefarshim, tradition, query]);

  const citedInActive = useMemo(() => {
    if (!activeParsha) return [];
    const set = new Set(activeParsha.mefareshIds || []);
    return filtered.filter((m) => set.has(m.id));
  }, [filtered, activeParsha]);

  const remaining = useMemo(() => {
    if (!activeParsha) return filtered;
    const set = new Set(activeParsha.mefareshIds || []);
    return filtered.filter((m) => !set.has(m.id));
  }, [filtered, activeParsha]);

  return (
    <div className="okd-hall-shell">
      <div className="okd-hall-banner">
        <Image
          src={catalog.beitMidrashBanner}
          alt={t.beitMidrashTitle}
          className="okd-hall-banner-img"
          fittingType="fill"
        />
        <div className="okd-hall-banner-scrim" />
        <div className="okd-hall-banner-content">
          <button type="button" onClick={onClose} className="okd-btn-back-light">
            <ArrowLeft className="w-4 h-4" />
            <span>{t.returnWorld}</span>
          </button>
          <div className="okd-hall-kicker">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.mefareshBadge}</span>
          </div>
          <h1>{t.beitMidrashTitle}</h1>
          <p>{t.beitMidrashSub}</p>
        </div>
      </div>

      <div className="okd-hall-controls">
        <label className="okd-parsha-select-wrap">
          <BookOpen className="w-4 h-4" />
          <span className="sr-only">{t.parshaFilter}</span>
          <select
            value={parshaId || ''}
            onChange={(e) => onParshaChange(e.target.value ? Number(e.target.value) : null)}
            className="okd-parsha-select"
          >
            <option value="">{t.allParshiyot}</option>
            {catalog.parshiyot.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id}. {p.name} ({p.hebrew})
              </option>
            ))}
          </select>
        </label>

        <div className="okd-search-wrap">
          <Search className="w-4 h-4" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="okd-search-input"
          />
        </div>
      </div>

      <div className="okd-tradition-pills" role="tablist" aria-label="Tradition filter">
        {TRADITIONS.map((tr) => (
          <button
            key={tr}
            type="button"
            role="tab"
            aria-selected={tradition === tr}
            onClick={() => setTradition(tr)}
            className={`okd-tradition-pill ${tradition === tr ? 'active' : ''}`}
          >
            {tr}
          </button>
        ))}
      </div>

      <div className="okd-hall-scroll">
        {activeParsha && citedInActive.length > 0 && (
          <section className="okd-hall-section">
            <h2 className="okd-hall-section-title">
              ✦ {t.citedInParsha} {activeParsha.name} ({citedInActive.length})
            </h2>
            <div className="okd-mefarshim-grid">
              {citedInActive.map((m) => (
                <MefareshCard
                  key={m.id}
                  mefaresh={m}
                  parsha={activeParsha}
                  lang={lang}
                  onSelect={onSelectMefaresh}
                />
              ))}
            </div>
          </section>
        )}

        <section className="okd-hall-section">
          <h2 className="okd-hall-section-title">
            {t.allMefarshim} ({remaining.length})
          </h2>
          {remaining.length === 0 && citedInActive.length === 0 ? (
            <p className="okd-empty-state">{t.noMatch}</p>
          ) : (
            <div className="okd-mefarshim-grid">
              {remaining.map((m) => (
                <MefareshCard
                  key={m.id}
                  mefaresh={m}
                  parsha={activeParsha}
                  lang={lang}
                  onSelect={onSelectMefaresh}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}