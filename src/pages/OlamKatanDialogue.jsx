import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import {
  loadDialogueCatalog,
  resolveCharacter,
  canonicalAtlasCharacter,
  resolveMefaresh,
  DIALOGUE_COPY,
} from '@/lib/olam-katan-dialogue';
import {useAuth} from '@/lib/AuthContext';
import {hasYaakovStudyOwner} from '@/lib/olam-reviewed-study/yaakov-boundary.mjs';
import {loadAdamTorahSeed,attachExplicitAdamSeed,isExplicitAdam} from '@/lib/olam-reviewed-study/adam-native-seed.mjs';
import {loadChavahTorahSeed,attachExplicitChavahSeed,isExplicitChavah} from '@/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {loadYaakovSourceSeed,attachExplicitYaakovSeed,isExplicitYaakov} from '@/lib/olam-reviewed-study/yaakov-native-seed.mjs';
import {loadSarahSourceSeed,attachExplicitSarahSeed,isExplicitSarah} from '@/lib/olam-reviewed-study/sarah-native-seed.mjs';
import {loadRivkahSourceSeed,attachExplicitRivkahSeed,isExplicitRivkah} from '@/lib/olam-reviewed-study/rivkah-native-seed.mjs';
import {loadYitzchakSourceSeed,attachExplicitYitzchakSeed,isExplicitYitzchak} from '@/lib/olam-reviewed-study/yitzchak-native-seed.mjs';
import {loadRachelSourceSeed,attachExplicitRachelSeed,isExplicitRachel} from '@/lib/olam-reviewed-study/rachel-native-seed.mjs';
import {loadLeahSourceSeed,attachExplicitLeahSeed,isExplicitLeah} from '@/lib/olam-reviewed-study/leah-native-seed.mjs';
import {loadNoachSourceSeed,attachExplicitNoachSeed,isExplicitNoach} from '@/lib/olam-reviewed-study/noach-native-seed.mjs';
import {loadYehudahSourceSeed,attachExplicitYehudahSeed,isExplicitYehudah} from '@/lib/olam-reviewed-study/yehudah-native-seed.mjs';
import {loadEsavSourceSeed,attachExplicitEsavSeed,isExplicitEsav} from '@/lib/olam-reviewed-study/esav-native-seed.mjs';
import {loadMiriamSourceSeed,attachExplicitMiriamSeed,isExplicitMiriam} from '@/lib/olam-reviewed-study/miriam-native-seed.mjs';
import {loadYehoshuaSourceSeed,attachExplicitYehoshuaSeed,isExplicitYehoshua} from '@/lib/olam-reviewed-study/yehoshua-native-seed.mjs';
import {loadAharonSourceSeed,attachExplicitAharonSeed,isExplicitAharon} from '@/lib/olam-reviewed-study/aharon-native-seed.mjs';
import {loadBilamSourceSeed,attachExplicitBilamSeed,isExplicitBilam} from '@/lib/olam-reviewed-study/bilam-native-seed.mjs';
import {loadPharaohSourceSeed,attachExplicitPharaohSeed,isExplicitPharaoh} from '@/lib/olam-reviewed-study/pharaoh-native-seed.mjs';
import {hasNoachStudyOwner} from '@/lib/olam-reviewed-study/noach-boundary.mjs';
import {hasNefeshStudyOwner} from '@/lib/olam-reviewed-study/nefesh-scope.mjs';
import {hasTzadokStudyOwner} from '@/lib/olam-reviewed-study/tzadok-scope.mjs';
import DialogueInvitation from '@/components/olam-katan/DialogueInvitation';
import DialogueChat from '@/components/olam-katan/DialogueChat';
import BeitMidrashHall from '@/components/olam-katan/BeitMidrashHall';
import '@/styles/olam-katan-dialogue.css';
import '@/styles/dialogue-reading.css';

export default function OlamKatanDialogue({ onDismiss }) {
  const [params] = useSearchParams();
  const initialMode = params.get('mode') === 'beit-midrash' ? 'beit-midrash' : 'character';
  const lang = ['en', 'es', 'he'].includes(params.get('lang')) ? params.get('lang') : 'en';
  const embedded = params.get('embedded') === '1';
  const inline = params.get('inline') === '1';
  const directCharacter = initialMode === 'character' && params.get('direct') === '1';
  const archetypeParam = params.get('archetype') || '';
  const charParam = directCharacter ? canonicalAtlasCharacter(params.get('char') || '') : (params.get('char') || '');
  const actorName = params.get('actorName') || '';
  const mefareshParam = params.get('mefaresh') || '';
  const parshaParam = params.get('parsha') ? Number(params.get('parsha')) : null;

  const identity={initialMode,lang,embedded,inline,directCharacter,archetypeParam,charParam,actorName,mefareshParam,parshaParam};
  // Member selection is local within one route; navigating to a different person's
  // URL must start from that person's data before any old shelf can be displayed.
  return <DialogueRoute key={JSON.stringify(Object.values(identity))} {...identity} onDismiss={onDismiss}/>;
}

function DialogueRoute({initialMode,lang,embedded,inline,directCharacter,archetypeParam,charParam,actorName,mefareshParam,parshaParam,onDismiss}){
  const auth=useAuth();
  const studyAccountId=auth.authChecked&&!auth.isLoadingAuth&&auth.isAuthenticated&&typeof auth.user?.id==='string'?auth.user.id:null;
  const navigate = useNavigate();

  const [catalog, setCatalog] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [selectedCharId, setSelectedCharId] = useState(charParam);
  const [selectedMefareshId, setSelectedMefareshId] = useState(mefareshParam);
  const [activeParshaId, setActiveParshaId] = useState(parshaParam);
  const [stage, setStage] = useState(
    (inline || directCharacter) && initialMode === 'character'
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
      characterId: selectedCharId, actorName, inline, strictEntry:directCharacter,
    });
  }, [catalog, initialMode, selectedMefareshId, archetypeParam, selectedCharId, actorName, inline, directCharacter]);

  // The legacy shared catalogue does not load this new asset. Only the actual,
  // explicitly selected individual Adam's chat entry may ask for it; other
  // people and default/composite/actorName fallbacks keep the original path.
  const wantsAdamSeed=stage==='chat'&&initialMode==='character'&&isExplicitAdam(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='adam'&&c.archetypeId==='adam-chavah'&&c.name==='Adam');
  const [adamSeed,setAdamSeed]=useState(null);
  useEffect(()=>{
    if(!wantsAdamSeed||adamSeed!==null)return;
    let active=true;
    loadAdamTorahSeed().then(rows=>{if(active)setAdamSeed(rows);},()=>{if(active)setAdamSeed([]);});
    return ()=>{active=false;};
  },[wantsAdamSeed,adamSeed]);
  const wantsChavahSeed=stage==='chat'&&initialMode==='character'&&isExplicitChavah(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='chavah'&&c.archetypeId==='adam-chavah'&&c.name==='Chavah');
  const [chavahSeed,setChavahSeed]=useState(null);
  useEffect(()=>{
    if(!wantsChavahSeed||chavahSeed!==null)return;
    let active=true;
    loadChavahTorahSeed().then(rows=>{if(active)setChavahSeed(rows);},()=>{if(active)setChavahSeed([]);});
    return ()=>{active=false;};
  },[wantsChavahSeed,chavahSeed]);
  const wantsYaakovSeed=stage==='chat'&&initialMode==='character'&&isExplicitYaakov(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='yaakov'&&c.archetypeId==='yaakov-esav'&&c.name==='Yaakov');
  const [yaakovSeed,setYaakovSeed]=useState(null);
  useEffect(()=>{
    if(!wantsYaakovSeed||yaakovSeed!==null)return;
    let active=true;
    loadYaakovSourceSeed().then(rows=>{if(active)setYaakovSeed(rows);},()=>{if(active)setYaakovSeed([]);});
    return ()=>{active=false;};
  },[wantsYaakovSeed,yaakovSeed]);
  const wantsSarahSeed=stage==='chat'&&initialMode==='character'&&isExplicitSarah(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='sarah'&&c.archetypeId==='avraham-sarah'&&c.name==='Sarah');
  const [sarahSeed,setSarahSeed]=useState(null);
  useEffect(()=>{
    if(!wantsSarahSeed||sarahSeed!==null)return;
    let active=true;
    loadSarahSourceSeed().then(rows=>{if(active)setSarahSeed(rows);},()=>{if(active)setSarahSeed([]);});
    return ()=>{active=false;};
  },[wantsSarahSeed,sarahSeed]);
  const wantsRivkahSeed=stage==='chat'&&initialMode==='character'&&isExplicitRivkah(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='rivkah'&&c.archetypeId==='yitzchak-rivkah'&&c.name==='Rivkah');
  const [rivkahSeed,setRivkahSeed]=useState(null);
  useEffect(()=>{
    if(!wantsRivkahSeed||rivkahSeed!==null)return;
    let active=true;
    loadRivkahSourceSeed().then(rows=>{if(active)setRivkahSeed(rows);},()=>{if(active)setRivkahSeed([]);});
    return ()=>{active=false;};
  },[wantsRivkahSeed,rivkahSeed]);
  const wantsYitzchakSeed=stage==='chat'&&initialMode==='character'&&isExplicitYitzchak(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='yitzchak'&&c.archetypeId==='yitzchak-rivkah'&&c.name==='Yitzchak');
  const [yitzchakSeed,setYitzchakSeed]=useState(null);
  useEffect(()=>{
    if(!wantsYitzchakSeed||yitzchakSeed!==null)return;
    let active=true;
    loadYitzchakSourceSeed().then(rows=>{if(active)setYitzchakSeed(rows);},()=>{if(active)setYitzchakSeed([]);});
    return ()=>{active=false;};
  },[wantsYitzchakSeed,yitzchakSeed]);
  const wantsRachelSeed=stage==='chat'&&initialMode==='character'&&isExplicitRachel(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='rachel'&&c.archetypeId==='rachel-leah'&&c.name==='Rachel');
  const [rachelSeed,setRachelSeed]=useState(null);
  useEffect(()=>{
    if(!wantsRachelSeed||rachelSeed!==null)return;
    let active=true;
    loadRachelSourceSeed().then(rows=>{if(active)setRachelSeed(rows);},()=>{if(active)setRachelSeed([]);});
    return ()=>{active=false;};
  },[wantsRachelSeed,rachelSeed]);
  const wantsLeahSeed=stage==='chat'&&initialMode==='character'&&isExplicitLeah(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='leah'&&c.archetypeId==='rachel-leah'&&c.name==='Leah');
  const [leahSeed,setLeahSeed]=useState(null);
  useEffect(()=>{
    if(!wantsLeahSeed||leahSeed!==null)return;
    let active=true;
    loadLeahSourceSeed().then(rows=>{if(active)setLeahSeed(rows);},()=>{if(active)setLeahSeed([]);});
    return ()=>{active=false;};
  },[wantsLeahSeed,leahSeed]);
  const wantsNoachSeed=stage==='chat'&&initialMode==='character'&&isExplicitNoach(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='noach'&&c.archetypeId==='noach-tevah'&&c.name==='Noach');
  const [noachSeed,setNoachSeed]=useState(null);
  useEffect(()=>{
    if(!wantsNoachSeed||noachSeed!==null)return;
    let active=true;
    loadNoachSourceSeed().then(rows=>{if(active)setNoachSeed(rows);},()=>{if(active)setNoachSeed([]);});
    return ()=>{active=false;};
  },[wantsNoachSeed,noachSeed]);
  const wantsYehudahSeed=stage==='chat'&&initialMode==='character'&&isExplicitYehudah(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='yehudah'&&c.archetypeId==='yosef-yehudah'&&c.name==='Yehudah');
  const [yehudahSeed,setYehudahSeed]=useState(null);
  useEffect(()=>{
    if(!wantsYehudahSeed||yehudahSeed!==null)return;
    let active=true;
    loadYehudahSourceSeed().then(rows=>{if(active)setYehudahSeed(rows);},()=>{if(active)setYehudahSeed([]);});
    return ()=>{active=false;};
  },[wantsYehudahSeed,yehudahSeed]);
  const wantsEsavSeed=stage==='chat'&&initialMode==='character'&&isExplicitEsav(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='esav'&&c.archetypeId==='yaakov-esav'&&c.name==='Esav');
  const [esavSeed,setEsavSeed]=useState(null);
  useEffect(()=>{
    if(!wantsEsavSeed||esavSeed!==null)return;
    let active=true;
    loadEsavSourceSeed().then(rows=>{if(active)setEsavSeed(rows);},()=>{if(active)setEsavSeed([]);});
    return ()=>{active=false;};
  },[wantsEsavSeed,esavSeed]);
  const wantsMiriamSeed=stage==='chat'&&initialMode==='character'&&isExplicitMiriam(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='miriam'&&c.archetypeId==='miriam'&&c.name==='Miriam HaNeviah');
  const [miriamSeed,setMiriamSeed]=useState(null);
  useEffect(()=>{
    if(!wantsMiriamSeed||miriamSeed!==null)return;
    let active=true;
    loadMiriamSourceSeed().then(rows=>{if(active)setMiriamSeed(rows);},()=>{if(active)setMiriamSeed([]);});
    return ()=>{active=false;};
  },[wantsMiriamSeed,miriamSeed]);
  const wantsYehoshuaSeed=stage==='chat'&&initialMode==='character'&&isExplicitYehoshua(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='yehoshua'&&c.archetypeId==='yehoshua'&&c.name==='Yehoshua bin Nun');
  const [yehoshuaSeed,setYehoshuaSeed]=useState(null);
  useEffect(()=>{
    if(!wantsYehoshuaSeed||yehoshuaSeed!==null)return;
    let active=true;
    loadYehoshuaSourceSeed().then(rows=>{if(active)setYehoshuaSeed(rows);},()=>{if(active)setYehoshuaSeed([]);});
    return ()=>{active=false;};
  },[wantsYehoshuaSeed,yehoshuaSeed]);
  const wantsAharonSeed=stage==='chat'&&initialMode==='character'&&isExplicitAharon(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='aharon'&&c.archetypeId==='aharon'&&c.name==='Aharon HaKohen');
  const [aharonSeed,setAharonSeed]=useState(null);
  useEffect(()=>{
    if(!wantsAharonSeed||aharonSeed!==null)return;
    let active=true;
    loadAharonSourceSeed().then(rows=>{if(active)setAharonSeed(rows);},()=>{if(active)setAharonSeed([]);});
    return ()=>{active=false;};
  },[wantsAharonSeed,aharonSeed]);
  const wantsBilamSeed=stage==='chat'&&initialMode==='character'&&isExplicitBilam(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='bilam'&&c.archetypeId==='bilam-balak'&&c.name==='Bilam');
  const [bilamSeed,setBilamSeed]=useState(null);
  useEffect(()=>{
    if(!wantsBilamSeed||bilamSeed!==null)return;
    let active=true;
    loadBilamSourceSeed().then(rows=>{if(active)setBilamSeed(rows);},()=>{if(active)setBilamSeed([]);});
    return ()=>{active=false;};
  },[wantsBilamSeed,bilamSeed]);
  const wantsPharaohSeed=stage==='chat'&&initialMode==='character'&&isExplicitPharaoh(activeFigure,selectedCharId)&&
    catalog?.characters.some(c=>c.id==='pharaoh'&&c.archetypeId==='pharaoh-mitzrayim'&&c.name==='Pharaoh');
  const [pharaohSeed,setPharaohSeed]=useState(null);
  useEffect(()=>{
    if(!wantsPharaohSeed||pharaohSeed!==null)return;
    let active=true;
    loadPharaohSourceSeed().then(rows=>{if(active)setPharaohSeed(rows);},()=>{if(active)setPharaohSeed([]);});
    return ()=>{active=false;};
  },[wantsPharaohSeed,pharaohSeed]);
  const chatFigure=useMemo(()=>{
    if(wantsAdamSeed&&adamSeed!==null)return attachExplicitAdamSeed(activeFigure,selectedCharId,adamSeed);
    if(wantsChavahSeed&&chavahSeed!==null)return attachExplicitChavahSeed(activeFigure,selectedCharId,chavahSeed);
    if(wantsYaakovSeed&&yaakovSeed!==null)return attachExplicitYaakovSeed(activeFigure,selectedCharId,yaakovSeed);
    if(wantsSarahSeed)return attachExplicitSarahSeed(activeFigure,selectedCharId,sarahSeed);
    if(wantsRivkahSeed)return attachExplicitRivkahSeed(activeFigure,selectedCharId,rivkahSeed);
    if(wantsYitzchakSeed)return attachExplicitYitzchakSeed(activeFigure,selectedCharId,yitzchakSeed);
    if(wantsRachelSeed)return attachExplicitRachelSeed(activeFigure,selectedCharId,rachelSeed);
    if(wantsLeahSeed)return attachExplicitLeahSeed(activeFigure,selectedCharId,leahSeed);
    if(wantsNoachSeed)return attachExplicitNoachSeed(activeFigure,selectedCharId,noachSeed);
    if(wantsYehudahSeed)return attachExplicitYehudahSeed(activeFigure,selectedCharId,yehudahSeed);
    if(wantsEsavSeed)return attachExplicitEsavSeed(activeFigure,selectedCharId,esavSeed);
    if(wantsMiriamSeed)return attachExplicitMiriamSeed(activeFigure,selectedCharId,miriamSeed);
    if(wantsYehoshuaSeed)return attachExplicitYehoshuaSeed(activeFigure,selectedCharId,yehoshuaSeed);
    if(wantsAharonSeed)return attachExplicitAharonSeed(activeFigure,selectedCharId,aharonSeed);
    if(wantsBilamSeed)return attachExplicitBilamSeed(activeFigure,selectedCharId,bilamSeed);
    if(wantsPharaohSeed)return attachExplicitPharaohSeed(activeFigure,selectedCharId,pharaohSeed);
    return activeFigure;
  },[wantsAdamSeed,adamSeed,wantsChavahSeed,chavahSeed,wantsYaakovSeed,yaakovSeed,wantsSarahSeed,sarahSeed,wantsRivkahSeed,rivkahSeed,wantsYitzchakSeed,yitzchakSeed,wantsRachelSeed,rachelSeed,wantsLeahSeed,leahSeed,wantsNoachSeed,noachSeed,wantsYehudahSeed,yehudahSeed,wantsEsavSeed,esavSeed,wantsMiriamSeed,miriamSeed,wantsYehoshuaSeed,yehoshuaSeed,wantsAharonSeed,aharonSeed,wantsBilamSeed,bilamSeed,wantsPharaohSeed,pharaohSeed,activeFigure,selectedCharId]);

  const t = DIALOGUE_COPY[lang] || DIALOGUE_COPY.en;

  if (loadError || ((inline || directCharacter) && catalog && !activeFigure)) {
    return (
      <div className="okd-root okd-center" lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'}>
        <p className="text-sm text-amber-200">{loadError || ({en:'No chat profile found for this character.', es:'No se encontró el perfil de este personaje.', he:'לא נמצא פרופיל לדמות זו.'})[lang]}</p>
        <button type="button" onClick={closeExperience} className="okd-btn-ghost mt-4">
          {t.returnWorld}
        </button>
      </div>
    );
  }

  if (!catalog || (wantsAdamSeed && adamSeed===null) || (wantsChavahSeed && chavahSeed===null) || (wantsYaakovSeed && yaakovSeed===null) || (wantsSarahSeed && sarahSeed===null) || (wantsRivkahSeed && rivkahSeed===null) || (wantsYitzchakSeed && yitzchakSeed===null) || (wantsRachelSeed && rachelSeed===null) || (wantsLeahSeed && leahSeed===null) || (wantsNoachSeed && noachSeed===null) || (wantsYehudahSeed && yehudahSeed===null) || (wantsEsavSeed && esavSeed===null) || (wantsMiriamSeed && miriamSeed===null) || (wantsYehoshuaSeed && yehoshuaSeed===null) || (wantsAharonSeed && aharonSeed===null) || (wantsBilamSeed && bilamSeed===null) || (wantsPharaohSeed && pharaohSeed===null)) {
    return (
      <div className={`okd-root okd-center${inline ? ' okd-root-inline' : ''}`} lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'}>
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className={`okd-root${inline ? ' okd-root-inline' : ''}`} lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'}>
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
          key={JSON.stringify([initialMode,activeFigure.id,activeParshaId,lang,studyAccountId,archetypeParam,charParam,actorName,inline])}
          studyAccountId={studyAccountId}
          studyIndividual={initialMode==='character'&&activeFigure.isIndividual===true&&hasNoachStudyOwner(activeFigure,selectedCharId)&&hasYaakovStudyOwner(activeFigure,selectedCharId)&&catalog.characters.some(c=>c.id===activeFigure.id&&c.archetypeId===activeFigure.archetypeId)}
          studySage={hasTzadokStudyOwner(catalog,initialMode,selectedMefareshId,activeFigure)}
          studyNefesh={hasNefeshStudyOwner(catalog,initialMode,selectedMefareshId,activeFigure)}
          studyPortions={catalog.parshiyot}
          mode={initialMode === 'beit-midrash' ? 'mefaresh' : 'character'}
          figure={chatFigure}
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
  );
}