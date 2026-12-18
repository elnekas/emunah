import React from 'react';
import { Sparkles, MessageCircle, ArrowLeft, BookOpen } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { DIALOGUE_COPY } from '@/lib/olam-katan-dialogue';

export default function DialogueInvitation({
  mode,
  figure,
  parsha,
  lang = 'en',
  onSelectMember,
  onStart,
  onDecline,
  backLabel,
}) {
  const t = DIALOGUE_COPY[lang] || DIALOGUE_COPY.en;
  const isMefaresh = mode === 'mefaresh';
  const members = !isMefaresh && figure?.members?.length > 1 ? figure.members : [];
  const introText = isMefaresh
    ? figure.lens
    : figure.partOfMe || `${figure.name} — ${figure.anchor}`;

  const parshaCount = isMefaresh && parsha
    ? (figure.citations || []).filter((c) => c.parshaId === parsha.id).length
    : 0;

  return (
    <div className="okd-invite-wrap">
      <div className="okd-invite-card">
        <div className="okd-invite-kicker">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isMefaresh ? t.mefareshBadge : t.characterBadge}</span>
        </div>

        <div className="okd-invite-hero">
          <div className="okd-portrait-ring">
            <Image
              src={figure.portraitUrl}
              alt={figure.name}
              className="okd-portrait-img"
              fittingType="fill"
            />
          </div>
          <div className="okd-invite-titles">
            <h1 className="okd-invite-name">{figure.name}</h1>
            {figure.hebrew && (
              <div className="okd-invite-hebrew" lang="he" dir="rtl">
                {figure.hebrew}
              </div>
            )}
            <div className="okd-invite-meta">
              {isMefaresh ? (
                <>
                  <span className="okd-pill">{figure.tradition}</span>
                  <span className="okd-pill okd-pill-muted">{figure.era}</span>
                </>
              ) : (
                <>
                  {figure.tier && <span className="okd-pill">{figure.tier.toUpperCase()}</span>}
                  {figure.anchor && <span className="okd-pill okd-pill-muted">{figure.anchor}</span>}
                </>
              )}
            </div>
          </div>
        </div>

        {members.length > 1 && (
          <div className="okd-member-row">
            <span className="okd-member-label">{t.chooseVoice}</span>
            <div className="okd-member-pills">
              {members.map((m) => {
                const active = figure.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMember?.(m.id)}
                    className={`okd-member-pill ${active ? 'active' : ''}`}
                  >
                    <img src={m.portraitUrl} alt="" className="okd-member-thumb" />
                    <span>{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <p className="okd-invite-intro">{introText}</p>

        {parsha && (
          <div className="okd-parsha-note">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>
              <strong>{parsha.name}</strong> ({parsha.ref})
              {isMefaresh && parshaCount > 0 && ` · ${parshaCount} ${parshaCount === 1 ? t.citation : t.citations}`}
            </span>
          </div>
        )}

        <div className="okd-ephemeral-line">{t.ephemeralNote}</div>

        <div className="okd-invite-actions">
          <button type="button" onClick={onStart} className="okd-btn-primary">
            <MessageCircle className="w-4 h-4" />
            <span>{t.startChat}</span>
          </button>
          <button type="button" onClick={onDecline} className="okd-btn-ghost">
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel || t.returnWorld}</span>
          </button>
        </div>
      </div>
    </div>
  );
}