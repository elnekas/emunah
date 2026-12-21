import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import {
  loadDialogueCatalog,
  resolveCharacter,
  resolveMefaresh,
  DIALOGUE_COPY,
} from '@/lib/olam-katan-dialogue';
import DialogueInvitation from '@/components/olam-katan/DialogueInvitation';
import DialogueChat from '@/components/olam-katan/DialogueChat';
import BeitMidrashHall from '@/components/olam-katan/BeitMidrashHall';
import SefariaPilot, { pilotEntryLabel } from '@/components/olam-katan/SefariaPilot';
import '@/styles/olam-katan-dialogue.css';
import '@/styles/dialogue-reading.css';

export default function OlamKatanDialogue({ onDismiss }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const initialMode = params.get('mode') === 'beit-midrash' ? 'beit-midrash' : 'character';
  const lang = ['en', 'es', 'he'].includes(params.get('lang')) ? params.get('lang') : 'en';
  const embedded = params.get('embedded') === '1';
  const inline = params.get('inline') === '1';
  const archetypeParam = params.get('archetype') || '';
  const charParam = params.get('char') || '';
  const actorName = params.get('actorName') || '';
  const mefareshParam = params.get('mefaresh') || '';
  const parshaParam = params.get('parsha') ? Number(params.get('parsha')) : null;

  const [catalog, setCatalog] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [pilotOpen, setPilotOpen] = useState(() => params.get('pilot') === '1');
  const [selectedCharId, setSelectedCharId] = useState(charParam);
  const [selectedMefareshId, setSelectedMefareshId] = useState(mefareshParam);
  const [activeParshaId, setActiveParshaId] = useState(parshaParam);
  const [stage, setStage] = useState(
    inline && initialMode === 'character'
      ? 'chat'
      : initialMode === 'beit-midrash' && !mefareshParam
        ? 'hall'
        : 'invite'
  );

  useEffect(() => {
    let active = true;
    loadDialogueCatalog()
      .then((data) => { if (active) setCatalog(data); })
      .catch((e) => { if (active) setLoadError(e.message); });
    return () => { active = false; };
  }, []);

  const closeExperience = () => {
    if (onDismiss) return onDismiss();
    if (embedded && window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'ok-dialogue-close' }, window.location.origin);
    } else {
      navigate('/courses/inner-parsha');
    }
  };

  const activeParsha = useMemo(() => {
    if (!catalog || !activeParshaId) return null;
    return catalog.parshiyot.find((p) => p.id === activeParshaId) || null;
  }, [catalog, activeParshaId]);

  const activeFigure = useMemo(() => {
    if (!catalog) return null;
    if (initialMode === 'beit-midrash') {
      return resolveMefaresh(catalog, selectedMefareshId);
    }
    return resolveCharacter(catalog, {
      archetypeId: archetypeParam,
      characterId: selectedCharId, actorName, inline,
    });
  }, [catalog, initialMode, selectedMefareshId, archetypeParam, selectedCharId, actorName, inline]);

  const t = DIALOGUE_COPY[lang] || DIALOGUE_COPY.en;

  if (loadError || (!pilotOpen && inline && catalog && !activeFigure)) {
    return (
      <div className="okd-root okd-center" lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'}>
        <p className="text-sm text-amber-200">{loadError || ({en:'No chat profile found for this character.', es:'No se encontró el perfil de este personaje.', he:'לא נמצא פרופיל לדמות זו.'})[lang]}</p>
        <button type="button" onClick={closeExperience} className="okd-btn-ghost mt-4">
          {t.returnWorld}
        </button>
      </div>
    );
  }

  if (!catalog) {
    return (
      <div className={`okd-root okd-center${inline ? ' okd-root-inline' : ''}`} lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'}>
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className={`okd-root${inline ? ' okd-root-inline' : ''}`} lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'}>
      {pilotOpen && (
        <SefariaPilot
          catalog={catalog}
          initialPersona={initialMode === 'beit-midrash' ? selectedMefareshId || activeFigure?.id : activeFigure?.id}
          initialRole={initialMode === 'beit-midrash' ? 'mefaresh' : 'character'}
          initialParshaId={activeParsha?.id}
          initialLang={lang}
          onClose={() => {
            if (initialMode === 'beit-midrash' && !activeFigure) {
              setSelectedMefareshId('');
              setStage('hall');
            }
            setPilotOpen(false);
          }}
        />
      )}
      {!pilotOpen && (stage === 'chat' || stage === 'hall') && (
        <div style={{ display: 'flex', justifyContent: 'end', padding: '0.25rem 0.6rem' }}>
          <button type="button" className="okd-btn-chip okd-btn-chip-xs" onClick={() => setPilotOpen(true)}>
            {pilotEntryLabel(lang)}
          </button>
        </div>
      )}
      <div style={{ display: pilotOpen ? 'none' : 'contents' }}>
      {initialMode === 'beit-midrash' && stage === 'hall' && (
        <BeitMidrashHall
          catalog={catalog}
          parshaId={activeParshaId}
          onParshaChange={setActiveParshaId}
          lang={lang}
          onSelectMefaresh={(m) => {
            setSelectedMefareshId(m.id);
            setStage('invite');
          }}
          onClose={closeExperience}
        />
      )}

      {stage === 'invite' && activeFigure && (
        <DialogueInvitation
          mode={initialMode === 'beit-midrash' ? 'mefaresh' : 'character'}
          figure={activeFigure}
          parsha={activeParsha}
          lang={lang}
          onSelectMember={(memberId) => setSelectedCharId(memberId)}
          onStart={() => setStage('chat')}
          onDecline={() => {
            if (initialMode === 'beit-midrash') {
              setSelectedMefareshId('');
              setStage('hall');
            } else {
              closeExperience();
            }
          }}
          backLabel={initialMode === 'beit-midrash' ? t.backHall : t.returnWorld}
        />
      )}

      {stage === 'chat' && activeFigure && (
        <DialogueChat
          key={`${initialMode}-${activeFigure.id}-${activeParshaId || 'all'}`}
          mode={initialMode === 'beit-midrash' ? 'mefaresh' : 'character'}
          figure={activeFigure}
          parsha={activeParsha}
          lang={lang}
          inline={inline}
          onSelectMember={(memberId) => setSelectedCharId(memberId)}
          onEnd={() => {
            if (initialMode === 'beit-midrash') {
              setSelectedMefareshId('');
              setStage('hall');
            } else {
              closeExperience();
            }
          }}
        />
      )}
      </div>
    </div>
  );
}