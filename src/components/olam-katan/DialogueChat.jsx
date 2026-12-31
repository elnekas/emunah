import React, { useState, useEffect, useRef, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Loader2, ArrowLeft, BookOpen, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import LedgerSources from '@/components/olam-katan/LedgerSources';
import DialogueVoice from '@/components/olam-katan/DialogueVoice';
import { voiceEligible, sameVoiceMessage, storedVoiceReply } from '@/lib/olam-voice-reply.mjs';
import {
  selectLedgerSources, wrapLedgerCitationTurn, annotateLedgerMessages, offeredLedgerIds,
} from '@/lib/olam-katan-ledger-citations';
import {
  DIALOGUE_COPY,
  buildGroundingPayload,
  wrapFirstUserMessage,
  extractDisplayMessage,
  getStarterPrompts,
} from '@/lib/olam-katan-dialogue';

import { loadRamchalCorpus, expandRamchalShelf, selectScopedRamchalTurn } from '@/lib/olam-katan-ramchal-corpus';

import {wrapRamchalTurn, readRamchalReply, readRamchalScopeHistory, ramchalBadge} from '@/lib/olam-katan-ramchal-grounding';
import {isSfornoOrdinary,loadSfornoCorpus,expandSfornoShelf,selectSfornoTurn,wrapSfornoTurn} from '@/lib/olam-reviewed-study/sforno-ordinary-corpus.mjs';
import {isRambanOrdinary,loadRambanCorpus,expandRambanShelf,selectRambanTurn,wrapRambanTurn} from '@/lib/olam-reviewed-study/ramban-ordinary-corpus.mjs';
import {isKliYakarOrdinary,loadKliYakarCorpus,expandKliYakarShelf,selectKliYakarTurn,wrapKliYakarTurn} from '@/lib/olam-reviewed-study/kli-yakar-ordinary-corpus.mjs';
import {isNetzivOrdinary,loadNetzivCorpus,expandNetzivShelf,selectNetzivTurn,wrapNetzivTurn} from '@/lib/olam-reviewed-study/netziv-ordinary-corpus.mjs';
import {isOhrHaChaimOrdinary,loadOhrHaChaimCorpus,expandOhrHaChaimShelf,selectOhrHaChaimTurn,wrapOhrHaChaimTurn} from '@/lib/olam-reviewed-study/ohr-hachaim-ordinary-corpus.mjs';
import {isSfatEmetOrdinary,loadSfatEmetCorpus,expandSfatEmetShelf,selectSfatEmetTurn,wrapSfatEmetTurn} from '@/lib/olam-reviewed-study/sfat-emet-ordinary-corpus.mjs';
import {isMeiHaShiloachOrdinary,loadMeiHaShiloachCorpus,expandMeiHaShiloachShelf,selectMeiHaShiloachTurn,wrapMeiHaShiloachTurn} from '@/lib/olam-reviewed-study/mei-hashiloach-ordinary-corpus.mjs';
import {isShemMiShmuelOrdinary,loadShemMiShmuelCorpus,expandShemMiShmuelShelf,selectShemMiShmuelTurn,wrapShemMiShmuelTurn} from '@/lib/olam-reviewed-study/shem-mishmuel-ordinary-corpus.mjs';
import {isMeorEinayimOrdinary,loadMeorEinayimCorpus,expandMeorEinayimShelf,selectMeorEinayimTurn,wrapMeorEinayimTurn} from '@/lib/olam-reviewed-study/meor-einayim-ordinary-corpus.mjs';
import {isBaalHaTurimOrdinary,loadBaalHaTurimCorpus,expandBaalHaTurimShelf,selectBaalHaTurimTurn,wrapBaalHaTurimTurn} from '@/lib/olam-reviewed-study/baal-haturim-ordinary-corpus.mjs';
import {isTzadokOrdinary,loadTzadokCorpus,expandTzadokShelf,selectTzadokTurn,wrapTzadokTurn} from '@/lib/olam-reviewed-study/tzadok-ordinary-corpus.mjs';
import {isAbarbanelOrdinary,loadAbarbanelCorpus,expandAbarbanelShelf,selectAbarbanelTurn,wrapAbarbanelTurn} from '@/lib/olam-reviewed-study/abarbanel-ordinary-corpus.mjs';
import {isNefeshOrdinary,loadNefeshCorpus,expandNefeshShelf,selectNefeshTurn,wrapNefeshTurn} from '@/lib/olam-reviewed-study/nefesh-ordinary-corpus.mjs';
import {isKedushatLeviOrdinary,loadKedushatLeviCorpus,expandKedushatLeviShelf,selectKedushatLeviTurn,wrapKedushatLeviTurn} from '@/lib/olam-reviewed-study/kedushat-levi-ordinary-corpus.mjs';
import {isMaorVaShemeshOrdinary,loadMaorVaShemeshCorpus,expandMaorVaShemeshShelf,selectMaorVaShemeshTurn,wrapMaorVaShemeshTurn} from '@/lib/olam-reviewed-study/maor-vashemesh-ordinary-corpus.mjs';
import {isDegelMachanehEphraimOrdinary,loadDegelMachanehEphraimCorpus,expandDegelMachanehEphraimShelf,selectDegelMachanehEphraimTurn,wrapDegelMachanehEphraimTurn} from '@/lib/olam-reviewed-study/degel-machaneh-ephraim-ordinary-corpus.mjs';
import {isBneiYissascharOrdinary,loadBneiYissascharCorpus,expandBneiYissascharShelf,selectBneiYissascharTurn,wrapBneiYissascharTurn} from '@/lib/olam-reviewed-study/bnei-yissaschar-ordinary-corpus.mjs';
import {isMalbimOrdinary,loadMalbimCorpus,expandMalbimShelf,selectMalbimTurn,wrapMalbimTurn} from '@/lib/olam-reviewed-study/malbim-ordinary-corpus.mjs';
import {isChasamSoferOrdinary,loadChasamSoferCorpus,expandChasamSoferShelf,selectChasamSoferTurn,wrapChasamSoferTurn} from '@/lib/olam-reviewed-study/chasam-sofer-ordinary-corpus.mjs';
import {isBaalShemTovOrdinary,loadBaalShemTovCorpus,expandBaalShemTovShelf,selectBaalShemTovTurn,wrapBaalShemTovTurn} from '@/lib/olam-reviewed-study/baal-shem-tov-ordinary-corpus.mjs';

import {useNefeshStudy} from './NefeshStudyHost';
import {useTzadokStudy} from './TzadokStudyHost';
import {useReviewedReading} from './ReviewedStudyHost';

const AGENT_NAME = 'olam_katan_dialogue';
const EMPTY_SHELF = Object.freeze([]);

export default function DialogueChat({ mode, figure, parsha, lang = 'en', inline = false, studyAccountId=null, studyIndividual=false, studySage=false, studyNefesh=false, studyPortions=[], onSelectMember, onEnd }) {
  const t = DIALOGUE_COPY[lang] || DIALOGUE_COPY.en;
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [showGrounding, setShowGrounding] = useState(false);
  const seed = figure.citationShelf || EMPTY_SHELF;
  const isRamchal = mode === 'mefaresh' && figure.id === 'ramchal';
  const [extended,setExtended] = useState(null);
  const previousOffer = useRef([]);
  const readingScope=useRef(null);
  useEffect(() => {
    if(!isRamchal)return;
    let current=true;
    loadRamchalCorpus().then(rows=>{if(current)setExtended(rows)});
    return ()=>{current=false};
  },[isRamchal]);
  const isSforno=isSfornoOrdinary(mode,figure);
  const [sfornoCorpus,setSfornoCorpus]=useState(null);
  const sfornoPending=useRef(null);
  const sfornoActive=useRef(false);
  const sfornoScope=useRef(null);
  useEffect(()=>{
    if(!isSforno)return;
    sfornoActive.current=true;
    if(!sfornoPending.current)sfornoPending.current=loadSfornoCorpus();
    let live=true;
    sfornoPending.current.then(rows=>{if(live)setSfornoCorpus(rows)},()=>{if(live)setSfornoCorpus([])});
    return ()=>{live=false;sfornoActive.current=false};
  },[isSforno]);
  const isRamban=isRambanOrdinary(mode,figure);
  const [rambanCorpus,setRambanCorpus]=useState(null);
  const rambanPending=useRef(null);
  const rambanActive=useRef(false);
  const rambanScope=useRef(null);
  useEffect(()=>{
    if(!isRamban)return;
    rambanActive.current=true;
    if(!rambanPending.current)rambanPending.current=loadRambanCorpus();
    let live=true;
    rambanPending.current.then(rows=>{if(live)setRambanCorpus(rows)},()=>{if(live)setRambanCorpus([])});
    return ()=>{live=false;rambanActive.current=false};
  },[isRamban]);
  const isKliYakar=isKliYakarOrdinary(mode,figure);
  const [kliYakarCorpus,setKliYakarCorpus]=useState(null);
  const kliYakarPending=useRef(null);
  const kliYakarActive=useRef(false);
  const kliYakarScope=useRef(null);
  useEffect(()=>{
    if(!isKliYakar)return;
    kliYakarActive.current=true;
    if(!kliYakarPending.current)kliYakarPending.current=loadKliYakarCorpus();
    let live=true;
    kliYakarPending.current.then(rows=>{if(live)setKliYakarCorpus(rows)},()=>{if(live)setKliYakarCorpus([])});
    return ()=>{live=false;kliYakarActive.current=false};
  },[isKliYakar]);
  const isNetziv=isNetzivOrdinary(mode,figure);
  const [netzivCorpus,setNetzivCorpus]=useState(null);
  const netzivPending=useRef(null);
  const netzivActive=useRef(false);
  const netzivScope=useRef(null);
  useEffect(()=>{
    if(!isNetziv)return;
    netzivActive.current=true;
    if(!netzivPending.current)netzivPending.current=loadNetzivCorpus();
    let live=true;
    netzivPending.current.then(rows=>{if(live)setNetzivCorpus(rows)},()=>{if(live)setNetzivCorpus([])});
    return ()=>{live=false;netzivActive.current=false};
  },[isNetziv]);
  const isOhrHaChaim=isOhrHaChaimOrdinary(mode,figure);
  const [ohrHaChaimCorpus,setOhrHaChaimCorpus]=useState(null);
  const ohrHaChaimPending=useRef(null);
  const ohrHaChaimActive=useRef(false);
  const ohrHaChaimScope=useRef(null);
  useEffect(()=>{
    if(!isOhrHaChaim)return;
    ohrHaChaimActive.current=true;
    if(!ohrHaChaimPending.current)ohrHaChaimPending.current=loadOhrHaChaimCorpus();
    let live=true;
    ohrHaChaimPending.current.then(rows=>{if(live)setOhrHaChaimCorpus(rows)},()=>{if(live)setOhrHaChaimCorpus([])});
    return ()=>{live=false;ohrHaChaimActive.current=false};
  },[isOhrHaChaim]);
  const isSfatEmet=isSfatEmetOrdinary(mode,figure);
  const [sfatEmetCorpus,setSfatEmetCorpus]=useState(null);
  const sfatEmetPending=useRef(null);
  const sfatEmetActive=useRef(false);
  const sfatEmetScope=useRef(null);
  useEffect(()=>{
    if(!isSfatEmet)return;
    sfatEmetActive.current=true;
    if(!sfatEmetPending.current)sfatEmetPending.current=loadSfatEmetCorpus();
    let live=true;
    sfatEmetPending.current.then(rows=>{if(live)setSfatEmetCorpus(rows)},()=>{if(live)setSfatEmetCorpus([])});
    return ()=>{live=false;sfatEmetActive.current=false};
  },[isSfatEmet]);
  const isMeiHaShiloach=isMeiHaShiloachOrdinary(mode,figure);
  const [meiHaShiloachCorpus,setMeiHaShiloachCorpus]=useState(null);
  const meiHaShiloachPending=useRef(null);
  const meiHaShiloachActive=useRef(false);
  const meiHaShiloachScope=useRef(null);
  useEffect(()=>{
    if(!isMeiHaShiloach)return;
    meiHaShiloachActive.current=true;
    if(!meiHaShiloachPending.current)meiHaShiloachPending.current=loadMeiHaShiloachCorpus();
    let live=true;
    meiHaShiloachPending.current.then(rows=>{if(live)setMeiHaShiloachCorpus(rows)},()=>{if(live)setMeiHaShiloachCorpus([])});
    return ()=>{live=false;meiHaShiloachActive.current=false};
  },[isMeiHaShiloach]);
  const isShemMiShmuel=isShemMiShmuelOrdinary(mode,figure);
  const [shemMiShmuelCorpus,setShemMiShmuelCorpus]=useState(null);
  const shemMiShmuelPending=useRef(null);
  const shemMiShmuelActive=useRef(false);
  const shemMiShmuelScope=useRef(null);
  useEffect(()=>{
    if(!isShemMiShmuel)return;
    shemMiShmuelActive.current=true;
    if(!shemMiShmuelPending.current)shemMiShmuelPending.current=loadShemMiShmuelCorpus();
    let live=true;
    shemMiShmuelPending.current.then(rows=>{if(live)setShemMiShmuelCorpus(rows)},()=>{if(live)setShemMiShmuelCorpus([])});
    return ()=>{live=false;shemMiShmuelActive.current=false};
  },[isShemMiShmuel]);
  const isMeorEinayim=isMeorEinayimOrdinary(mode,figure);
  const [meorEinayimCorpus,setMeorEinayimCorpus]=useState(null);
  const meorEinayimPending=useRef(null);
  const meorEinayimActive=useRef(false);
  const meorEinayimScope=useRef(null);
  useEffect(()=>{
    if(!isMeorEinayim)return;
    meorEinayimActive.current=true;
    if(!meorEinayimPending.current)meorEinayimPending.current=loadMeorEinayimCorpus();
    let live=true;
    meorEinayimPending.current.then(rows=>{if(live)setMeorEinayimCorpus(rows)},()=>{if(live)setMeorEinayimCorpus([])});
    return ()=>{live=false;meorEinayimActive.current=false};
  },[isMeorEinayim]);
  const isBaalHaTurim=isBaalHaTurimOrdinary(mode,figure);
  const [baalHaTurimCorpus,setBaalHaTurimCorpus]=useState(null);
  const baalHaTurimPending=useRef(null);
  const baalHaTurimActive=useRef(false);
  const baalHaTurimScope=useRef(null);
  useEffect(()=>{
    if(!isBaalHaTurim)return;
    baalHaTurimActive.current=true;
    if(!baalHaTurimPending.current)baalHaTurimPending.current=loadBaalHaTurimCorpus();
    let live=true;
    baalHaTurimPending.current.then(rows=>{if(live)setBaalHaTurimCorpus(rows)},()=>{if(live)setBaalHaTurimCorpus([])});
    return ()=>{live=false;baalHaTurimActive.current=false};
  },[isBaalHaTurim]);
  const isTzadok=isTzadokOrdinary(mode,figure);
  const [tzadokCorpus,setTzadokCorpus]=useState(null);
  const tzadokPending=useRef(null);
  const tzadokActive=useRef(false);
  const tzadokScope=useRef(null);
  useEffect(()=>{
    if(!isTzadok)return;
    tzadokActive.current=true;
    if(!tzadokPending.current)tzadokPending.current=loadTzadokCorpus();
    let live=true;
    tzadokPending.current.then(rows=>{if(live)setTzadokCorpus(rows)},()=>{if(live)setTzadokCorpus([])});
    return ()=>{live=false;tzadokActive.current=false};
  },[isTzadok]);
  const isAbarbanel=isAbarbanelOrdinary(mode,figure);
  const [abarbanelCorpus,setAbarbanelCorpus]=useState(null);
  const abarbanelPending=useRef(null);
  const abarbanelActive=useRef(false);
  const abarbanelScope=useRef(null);
  useEffect(()=>{
    if(!isAbarbanel)return;
    abarbanelActive.current=true;
    if(!abarbanelPending.current)abarbanelPending.current=loadAbarbanelCorpus();
    let live=true;
    abarbanelPending.current.then(rows=>{if(live)setAbarbanelCorpus(rows)},()=>{if(live)setAbarbanelCorpus([])});
    return ()=>{live=false;abarbanelActive.current=false};
  },[isAbarbanel]);
  const isNefesh=isNefeshOrdinary(mode,figure);
  const [nefeshCorpus,setNefeshCorpus]=useState(null);
  const nefeshPending=useRef(null);
  const nefeshActive=useRef(false);
  const nefeshScope=useRef(null);
  useEffect(()=>{
    if(!isNefesh)return;
    nefeshActive.current=true;
    if(!nefeshPending.current)nefeshPending.current=loadNefeshCorpus();
    let live=true;
    nefeshPending.current.then(rows=>{if(live)setNefeshCorpus(rows)},()=>{if(live)setNefeshCorpus([])});
    return ()=>{live=false;nefeshActive.current=false};
  },[isNefesh]);
  const isKedushatLevi=isKedushatLeviOrdinary(mode,figure);
  const [kedushatLeviCorpus,setKedushatLeviCorpus]=useState(null);
  const kedushatLeviPending=useRef(null);
  const kedushatLeviActive=useRef(false);
  const kedushatLeviScope=useRef(null);
  useEffect(()=>{
    if(!isKedushatLevi)return;
    kedushatLeviActive.current=true;
    if(!kedushatLeviPending.current)kedushatLeviPending.current=loadKedushatLeviCorpus();
    let live=true;
    kedushatLeviPending.current.then(rows=>{if(live)setKedushatLeviCorpus(rows)},()=>{if(live)setKedushatLeviCorpus([])});
    return ()=>{live=false;kedushatLeviActive.current=false};
  },[isKedushatLevi]);
  const isMaorVaShemesh=isMaorVaShemeshOrdinary(mode,figure);
  const [maorVaShemeshCorpus,setMaorVaShemeshCorpus]=useState(null);
  const maorVaShemeshPending=useRef(null);
  const maorVaShemeshActive=useRef(false);
  const maorVaShemeshScope=useRef(null);
  useEffect(()=>{
    if(!isMaorVaShemesh)return;
    maorVaShemeshActive.current=true;
    if(!maorVaShemeshPending.current)maorVaShemeshPending.current=loadMaorVaShemeshCorpus();
    let live=true;
    maorVaShemeshPending.current.then(rows=>{if(live)setMaorVaShemeshCorpus(rows)},()=>{if(live)setMaorVaShemeshCorpus([])});
    return ()=>{live=false;maorVaShemeshActive.current=false};
  },[isMaorVaShemesh]);
  const isDegelMachanehEphraim=isDegelMachanehEphraimOrdinary(mode,figure);
  const [degelMachanehEphraimCorpus,setDegelMachanehEphraimCorpus]=useState(null);
  const degelMachanehEphraimPending=useRef(null);
  const degelMachanehEphraimActive=useRef(false);
  const degelMachanehEphraimScope=useRef(null);
  useEffect(()=>{
    if(!isDegelMachanehEphraim)return;
    degelMachanehEphraimActive.current=true;
    if(!degelMachanehEphraimPending.current)degelMachanehEphraimPending.current=loadDegelMachanehEphraimCorpus();
    let live=true;
    degelMachanehEphraimPending.current.then(rows=>{if(live)setDegelMachanehEphraimCorpus(rows)},()=>{if(live)setDegelMachanehEphraimCorpus([])});
    return ()=>{live=false;degelMachanehEphraimActive.current=false};
  },[isDegelMachanehEphraim]);
  const isBneiYissaschar=isBneiYissascharOrdinary(mode,figure);
  const [bneiYissascharCorpus,setBneiYissascharCorpus]=useState(null);
  const bneiYissascharPending=useRef(null);
  const bneiYissascharActive=useRef(false);
  const bneiYissascharScope=useRef(null);
  useEffect(()=>{
    if(!isBneiYissaschar)return;
    bneiYissascharActive.current=true;
    if(!bneiYissascharPending.current)bneiYissascharPending.current=loadBneiYissascharCorpus();
    let live=true;
    bneiYissascharPending.current.then(rows=>{if(live)setBneiYissascharCorpus(rows)},()=>{if(live)setBneiYissascharCorpus([])});
    return ()=>{live=false;bneiYissascharActive.current=false};
  },[isBneiYissaschar]);
  const isMalbim=isMalbimOrdinary(mode,figure);
  const [malbimCorpus,setMalbimCorpus]=useState(null);
  const malbimPending=useRef(null);
  const malbimActive=useRef(false);
  const malbimScope=useRef(null);
  useEffect(()=>{
    if(!isMalbim)return;
    malbimActive.current=true;
    if(!malbimPending.current)malbimPending.current=loadMalbimCorpus();
    let live=true;
    malbimPending.current.then(rows=>{if(live)setMalbimCorpus(rows)},()=>{if(live)setMalbimCorpus([])});
    return ()=>{live=false;malbimActive.current=false};
  },[isMalbim]);
  const isChasamSofer=isChasamSoferOrdinary(mode,figure);
  const [chasamSoferCorpus,setChasamSoferCorpus]=useState(null);
  const chasamSoferPending=useRef(null);
  const chasamSoferActive=useRef(false);
  const chasamSoferScope=useRef(null);
  useEffect(()=>{
    chasamSoferScope.current=null;
    if(!isChasamSofer)return;
    chasamSoferActive.current=true;
    if(!chasamSoferPending.current)chasamSoferPending.current=loadChasamSoferCorpus();
    let live=true;
    chasamSoferPending.current.then(rows=>{if(live)setChasamSoferCorpus(rows)},()=>{if(live)setChasamSoferCorpus([])});
    return ()=>{live=false;chasamSoferActive.current=false};
  },[isChasamSofer]);
  const isBaalShemTov=isBaalShemTovOrdinary(mode,figure);
  const [baalShemTovCorpus,setBaalShemTovCorpus]=useState(null);
  const baalShemTovPending=useRef(null);
  const baalShemTovActive=useRef(false);
  const baalShemTovScope=useRef(null);
  useEffect(()=>{
    baalShemTovScope.current=null;
    if(!isBaalShemTov)return;
    baalShemTovActive.current=true;
    if(!baalShemTovPending.current)baalShemTovPending.current=loadBaalShemTovCorpus();
    let live=true;
    baalShemTovPending.current.then(rows=>{if(live)setBaalShemTovCorpus(rows)},()=>{if(live)setBaalShemTovCorpus([])});
    return ()=>{live=false;baalShemTovActive.current=false};
  },[isBaalShemTov]);
  const ledger = useMemo(()=>isRamchal && extended?.length ? expandRamchalShelf(seed,extended) : isSforno&&sfornoCorpus?.length?expandSfornoShelf(seed,sfornoCorpus):isRamban&&rambanCorpus?.length?expandRambanShelf(seed,rambanCorpus):isKliYakar&&kliYakarCorpus?.length?expandKliYakarShelf(seed,kliYakarCorpus):isNetziv&&netzivCorpus?.length?expandNetzivShelf(seed,netzivCorpus):isOhrHaChaim&&ohrHaChaimCorpus?.length?expandOhrHaChaimShelf(seed,ohrHaChaimCorpus):isSfatEmet&&sfatEmetCorpus?.length?expandSfatEmetShelf(seed,sfatEmetCorpus):isMeiHaShiloach&&meiHaShiloachCorpus?.length?expandMeiHaShiloachShelf(seed,meiHaShiloachCorpus):isShemMiShmuel&&shemMiShmuelCorpus?.length?expandShemMiShmuelShelf(seed,shemMiShmuelCorpus):isMeorEinayim&&meorEinayimCorpus?.length?expandMeorEinayimShelf(seed,meorEinayimCorpus):isBaalHaTurim&&baalHaTurimCorpus?.length?expandBaalHaTurimShelf(seed,baalHaTurimCorpus):isTzadok&&tzadokCorpus?.length?expandTzadokShelf(seed,tzadokCorpus):isAbarbanel&&abarbanelCorpus?.length?expandAbarbanelShelf(seed,abarbanelCorpus):isNefesh&&nefeshCorpus?.length?expandNefeshShelf(seed,nefeshCorpus):isKedushatLevi&&kedushatLeviCorpus?.length?expandKedushatLeviShelf(seed,kedushatLeviCorpus):isMaorVaShemesh&&maorVaShemeshCorpus?.length?expandMaorVaShemeshShelf(seed,maorVaShemeshCorpus):isDegelMachanehEphraim&&degelMachanehEphraimCorpus?.length?expandDegelMachanehEphraimShelf(seed,degelMachanehEphraimCorpus):isBneiYissaschar&&bneiYissascharCorpus?.length?expandBneiYissascharShelf(seed,bneiYissascharCorpus):isMalbim&&malbimCorpus?.length?expandMalbimShelf(seed,malbimCorpus):isChasamSofer&&chasamSoferCorpus?.length?expandChasamSoferShelf(seed,chasamSoferCorpus):isBaalShemTov&&baalShemTovCorpus?.length?expandBaalShemTovShelf(seed,baalShemTovCorpus):seed,[seed,extended,isRamchal,isSforno,sfornoCorpus,isRamban,rambanCorpus,isKliYakar,kliYakarCorpus,isNetziv,netzivCorpus,isOhrHaChaim,ohrHaChaimCorpus,isSfatEmet,sfatEmetCorpus,isMeiHaShiloach,meiHaShiloachCorpus,isShemMiShmuel,shemMiShmuelCorpus,isMeorEinayim,meorEinayimCorpus,isBaalHaTurim,baalHaTurimCorpus,isTzadok,tzadokCorpus,isAbarbanel,abarbanelCorpus,isNefesh,nefeshCorpus,isKedushatLevi,kedushatLeviCorpus,isMaorVaShemesh,maorVaShemeshCorpus,isDegelMachanehEphraim,degelMachanehEphraimCorpus,isBneiYissaschar,bneiYissascharCorpus,isMalbim,malbimCorpus,isChasamSofer,chasamSoferCorpus,isBaalShemTov,baalShemTovCorpus]);
  const bookCount=useMemo(()=>new Set((extended||[]).map(row=>row.corpusBook)).size,[extended]);
  const scrollRef = useRef(null);
  const busyRef = useRef(false);
  const voiceRef = useRef(null);
  const [voiceSnapshot, setVoiceSnapshot] = useState(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const sentFirstRef = useRef(false);

  const lastQuestion = useRef('');

  const starters = useMemo(
    () => getStarterPrompts(mode, figure, parsha, lang),
    [mode, figure, parsha, lang]
  );

  const visibleMessages = useMemo(
    () => {
      if(!isRamchal)return annotateLedgerMessages(messages,ledger);
      const lookup=new Map(ledger.map(x=>[x.id,x]));
      let offered=[];
      return messages.map(msg=>{
        if(msg.role==='user'){offered=offeredLedgerIds(msg.content).map(id=>lookup.get(id)).filter(Boolean);return msg}
        const outcome=readRamchalReply(msg.content,offered);
        return {...msg,content:outcome.text,ledgerSources:outcome.sources};
      });
    },
    [messages, ledger,isRamchal]
  );

  useEffect(() => {
    if (!conversation?.id) return;
    const unsubscribe = base44.agents.subscribeToConversation(conversation.id, (data) => {
      if (Array.isArray(data?.messages)) {
        setMessages(data.messages);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [conversation?.id]);

  useEffect(() => {
    if (scrollRef.current && messages.length) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const lastMessage = messages[messages.length - 1];
  const awaitingReply = !error && (sending || lastMessage?.role === 'user');

  // Speak only the rendered, visible assistant bubble. The adjacent citation
  // drawer, source IDs, role instructions and user prompts are not speech input.
  const voiceAnswer = !sending && !error && voiceEligible(lastMessage)
    && sameVoiceMessage(voiceSnapshot,lastMessage);
  useEffect(() => {
    if (!voiceOpen || sending || error || voiceAnswer || !voiceEligible(lastMessage) || !conversation?.id) return;
    let active=true, timer, attempt=0;
    // addMessage may finish before its response is delivered over the socket.
    // Verify the visible response against the same stored turn when voice is
    // open. The quiet interval throttles reads; it is not a completion signal.
    const delays=[750,1200,2500];
    const check=async()=>{
      try {
        const disk=await base44.agents.getConversation(conversation.id);
        if(!active)return;
        const confirmed=storedVoiceReply(messages,disk?.messages);
        if(confirmed){setVoiceSnapshot(confirmed);return;}
      } catch { /* Optional audio must never change the regular chat. */ }
      if(active && ++attempt<delays.length)timer=setTimeout(check,delays[attempt]);
    };
    timer=setTimeout(check,delays[0]);
    return ()=>{active=false;clearTimeout(timer);};
  },[voiceOpen,sending,error,voiceAnswer,lastMessage,conversation?.id,messages]);
  const readVoiceAnswer = () => {
    if (!voiceAnswer) return '';
    const body = scrollRef.current?.querySelector('[data-okd-voice-answer="latest"]');
    return body?.innerText?.trim() || '';
  };
  const appendVoiceDraft = (words) => setInput(existing =>
    existing.trim() ? existing.trimEnd() + ' ' + words : words);

  const sendText = async (rawText) => {
    const clean = rawText.trim();
    if (!clean || busyRef.current) return;
    voiceRef.current?.stop();
    setVoiceSnapshot(null);
    busyRef.current = true;
    setSending(true);
    setError(null);
    setInput('');

    try {
      let sfornoTurn=null;
      if(isSforno){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!sfornoPending.current)sfornoPending.current=loadSfornoCorpus();
        const docs=await sfornoPending.current;
        if(!sfornoActive.current)return;
        if(docs!==sfornoCorpus)setSfornoCorpus(docs);
        sfornoTurn=selectSfornoTurn(expandSfornoShelf(seed,docs),clean,sfornoScope.current,parsha);
      }
      let rambanTurn=null;
      if(isRamban){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!rambanPending.current)rambanPending.current=loadRambanCorpus();
        const docs=await rambanPending.current;
        if(!rambanActive.current)return;
        if(docs!==rambanCorpus)setRambanCorpus(docs);
        rambanTurn=selectRambanTurn(expandRambanShelf(seed,docs),clean,rambanScope.current,parsha);
      }
      let kliYakarTurn=null;
      if(isKliYakar){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!kliYakarPending.current)kliYakarPending.current=loadKliYakarCorpus();
        const docs=await kliYakarPending.current;
        if(!kliYakarActive.current)return;
        if(docs!==kliYakarCorpus)setKliYakarCorpus(docs);
        kliYakarTurn=selectKliYakarTurn(expandKliYakarShelf(seed,docs),clean,kliYakarScope.current,parsha);
      }
      let netzivTurn=null;
      if(isNetziv){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!netzivPending.current)netzivPending.current=loadNetzivCorpus();
        const docs=await netzivPending.current;
        if(!netzivActive.current)return;
        if(docs!==netzivCorpus)setNetzivCorpus(docs);
        netzivTurn=selectNetzivTurn(expandNetzivShelf(seed,docs),clean,netzivScope.current,parsha);
      }
      let ohrHaChaimTurn=null;
      if(isOhrHaChaim){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!ohrHaChaimPending.current)ohrHaChaimPending.current=loadOhrHaChaimCorpus();
        const docs=await ohrHaChaimPending.current;
        if(!ohrHaChaimActive.current)return;
        if(docs!==ohrHaChaimCorpus)setOhrHaChaimCorpus(docs);
        ohrHaChaimTurn=selectOhrHaChaimTurn(expandOhrHaChaimShelf(seed,docs),clean,ohrHaChaimScope.current,parsha);
      }
      let sfatEmetTurn=null;
      if(isSfatEmet){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!sfatEmetPending.current)sfatEmetPending.current=loadSfatEmetCorpus();
        const docs=await sfatEmetPending.current;
        if(!sfatEmetActive.current)return;
        if(docs!==sfatEmetCorpus)setSfatEmetCorpus(docs);
        sfatEmetTurn=selectSfatEmetTurn(expandSfatEmetShelf(seed,docs),clean,sfatEmetScope.current,parsha);
      }
      let meiHaShiloachTurn=null;
      if(isMeiHaShiloach){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!meiHaShiloachPending.current)meiHaShiloachPending.current=loadMeiHaShiloachCorpus();
        const docs=await meiHaShiloachPending.current;
        if(!meiHaShiloachActive.current)return;
        if(docs!==meiHaShiloachCorpus)setMeiHaShiloachCorpus(docs);
        meiHaShiloachTurn=selectMeiHaShiloachTurn(expandMeiHaShiloachShelf(seed,docs),clean,meiHaShiloachScope.current,parsha);
      }
      let shemMiShmuelTurn=null;
      if(isShemMiShmuel){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!shemMiShmuelPending.current)shemMiShmuelPending.current=loadShemMiShmuelCorpus();
        const docs=await shemMiShmuelPending.current;
        if(!shemMiShmuelActive.current)return;
        if(docs!==shemMiShmuelCorpus)setShemMiShmuelCorpus(docs);
        shemMiShmuelTurn=selectShemMiShmuelTurn(expandShemMiShmuelShelf(seed,docs),clean,shemMiShmuelScope.current,parsha);
      }
      let meorEinayimTurn=null;
      if(isMeorEinayim){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!meorEinayimPending.current)meorEinayimPending.current=loadMeorEinayimCorpus();
        const docs=await meorEinayimPending.current;
        if(!meorEinayimActive.current)return;
        if(docs!==meorEinayimCorpus)setMeorEinayimCorpus(docs);
        meorEinayimTurn=selectMeorEinayimTurn(expandMeorEinayimShelf(seed,docs),clean,meorEinayimScope.current,parsha);
      }
      let baalHaTurimTurn=null;
      if(isBaalHaTurim){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!baalHaTurimPending.current)baalHaTurimPending.current=loadBaalHaTurimCorpus();
        const docs=await baalHaTurimPending.current;
        if(!baalHaTurimActive.current)return;
        if(docs!==baalHaTurimCorpus)setBaalHaTurimCorpus(docs);
        baalHaTurimTurn=selectBaalHaTurimTurn(expandBaalHaTurimShelf(seed,docs),clean,baalHaTurimScope.current,parsha);
      }
      let tzadokTurn=null;
      if(isTzadok){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!tzadokPending.current)tzadokPending.current=loadTzadokCorpus();
        const docs=await tzadokPending.current;
        if(!tzadokActive.current)return;
        if(docs!==tzadokCorpus)setTzadokCorpus(docs);
        tzadokTurn=selectTzadokTurn(expandTzadokShelf(seed,docs),clean,tzadokScope.current,parsha);
      }
      let abarbanelTurn=null;
      if(isAbarbanel){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!abarbanelPending.current)abarbanelPending.current=loadAbarbanelCorpus();
        const docs=await abarbanelPending.current;
        if(!abarbanelActive.current)return;
        if(docs!==abarbanelCorpus)setAbarbanelCorpus(docs);
        abarbanelTurn=selectAbarbanelTurn(expandAbarbanelShelf(seed,docs),clean,abarbanelScope.current,parsha);
      }
      let nefeshTurn=null;
      if(isNefesh){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!nefeshPending.current)nefeshPending.current=loadNefeshCorpus();
        const docs=await nefeshPending.current;
        if(!nefeshActive.current)return;
        if(docs!==nefeshCorpus)setNefeshCorpus(docs);
        nefeshTurn=selectNefeshTurn(expandNefeshShelf(seed,docs),clean,nefeshScope.current,parsha);
      }
      let kedushatLeviTurn=null;
      if(isKedushatLevi){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!kedushatLeviPending.current)kedushatLeviPending.current=loadKedushatLeviCorpus();
        const docs=await kedushatLeviPending.current;
        if(!kedushatLeviActive.current)return;
        if(docs!==kedushatLeviCorpus)setKedushatLeviCorpus(docs);
        kedushatLeviTurn=selectKedushatLeviTurn(expandKedushatLeviShelf(seed,docs),clean,kedushatLeviScope.current,parsha);
      }
      let maorVaShemeshTurn=null;
      if(isMaorVaShemesh){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!maorVaShemeshPending.current)maorVaShemeshPending.current=loadMaorVaShemeshCorpus();
        const docs=await maorVaShemeshPending.current;
        if(!maorVaShemeshActive.current)return;
        if(docs!==maorVaShemeshCorpus)setMaorVaShemeshCorpus(docs);
        maorVaShemeshTurn=selectMaorVaShemeshTurn(expandMaorVaShemeshShelf(seed,docs),clean,maorVaShemeshScope.current,parsha);
      }
      let degelMachanehEphraimTurn=null;
      if(isDegelMachanehEphraim){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!degelMachanehEphraimPending.current)degelMachanehEphraimPending.current=loadDegelMachanehEphraimCorpus();
        const docs=await degelMachanehEphraimPending.current;
        if(!degelMachanehEphraimActive.current)return;
        if(docs!==degelMachanehEphraimCorpus)setDegelMachanehEphraimCorpus(docs);
        degelMachanehEphraimTurn=selectDegelMachanehEphraimTurn(expandDegelMachanehEphraimShelf(seed,docs),clean,degelMachanehEphraimScope.current,parsha);
      }
      let bneiYissascharTurn=null;
      if(isBneiYissaschar){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!bneiYissascharPending.current)bneiYissascharPending.current=loadBneiYissascharCorpus();
        const docs=await bneiYissascharPending.current;
        if(!bneiYissascharActive.current)return;
        if(docs!==bneiYissascharCorpus)setBneiYissascharCorpus(docs);
        bneiYissascharTurn=selectBneiYissascharTurn(expandBneiYissascharShelf(seed,docs),clean,bneiYissascharScope.current,parsha);
      }
      let malbimTurn=null;
      if(isMalbim){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!malbimPending.current)malbimPending.current=loadMalbimCorpus();
        const docs=await malbimPending.current;
        if(!malbimActive.current)return;
        if(docs!==malbimCorpus)setMalbimCorpus(docs);
        malbimTurn=selectMalbimTurn(expandMalbimShelf(seed,docs),clean,malbimScope.current,parsha);
      }
      let chasamSoferTurn=null;
      if(isChasamSofer){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!chasamSoferPending.current)chasamSoferPending.current=loadChasamSoferCorpus();
        const docs=await chasamSoferPending.current;
        if(!chasamSoferActive.current)return;
        if(docs!==chasamSoferCorpus)setChasamSoferCorpus(docs);
        chasamSoferTurn=selectChasamSoferTurn(expandChasamSoferShelf(seed,docs),clean,chasamSoferScope.current,parsha);
      }
      let baalShemTovTurn=null;
      if(isBaalShemTov){
        // One local chat-open request group; join in-flight work, never query
        // a source service per turn. Failure is a warm ordinary fallback.
        if(!baalShemTovPending.current)baalShemTovPending.current=loadBaalShemTovCorpus();
        const docs=await baalShemTovPending.current;
        if(!baalShemTovActive.current)return;
        if(docs!==baalShemTovCorpus)setBaalShemTovCorpus(docs);
        baalShemTovTurn=selectBaalShemTovTurn(expandBaalShemTovShelf(seed,docs),clean,baalShemTovScope.current,parsha);
      }
      let conv = conversation;
      if (!conv) {
        conv = await base44.agents.createConversation({
          agent_name: AGENT_NAME,
          metadata: {
            name: `${figure.name} (${mode})`,
            mode,
            figure_id: figure.id,
            parsha_id: parsha?.id || null,
            ephemeral: true,
          },
        });
        setConversation(conv);
      }

      let selectionShelf=ledger;
      if(isRamchal && !extended){
        const docs=await loadRamchalCorpus();
        if(docs.length){selectionShelf=expandRamchalShelf(seed,docs);setExtended(docs);}
      }
      const saved=isRamchal ? readRamchalScopeHistory(messages) : null;
      const turn=isRamchal ? selectScopedRamchalTurn(selectionShelf,clean,previousOffer.current,saved?.found ? saved.scope : readingScope.current) : null;
      const followUp = /^(why|how so|what about that|tell me more|continue|por qué|dime más|continúa|למה|המשך|ספר עוד)[?!.¿\s]*$/iu.test(clean.replace(/^¿/,''));
      const question = followUp && lastQuestion.current ? lastQuestion.current : clean;
      const groundingText = !sentFirstRef.current || (mode==='mefaresh' && !isRamchal)
        ? buildGroundingPayload({mode,figure,parsha,lang,question}) : '';
      const shelf=baalShemTovTurn?.sources ?? chasamSoferTurn?.sources ?? malbimTurn?.sources ?? bneiYissascharTurn?.sources ?? degelMachanehEphraimTurn?.sources ?? maorVaShemeshTurn?.sources ?? kedushatLeviTurn?.sources ?? nefeshTurn?.sources ?? abarbanelTurn?.sources ?? tzadokTurn?.sources ?? baalHaTurimTurn?.sources ?? meorEinayimTurn?.sources ?? shemMiShmuelTurn?.sources ?? meiHaShiloachTurn?.sources ?? sfatEmetTurn?.sources ?? ohrHaChaimTurn?.sources ?? netzivTurn?.sources ?? kliYakarTurn?.sources ?? rambanTurn?.sources ?? sfornoTurn?.sources ?? turn?.sources ?? selectLedgerSources(seed,{mode,figure,parsha,question});
      const args={grounding:groundingText,message:clean,sources:shelf,scope:turn?.scope || null};
      const payloadContent = isBaalShemTov ? (wrapBaalShemTovTurn({grounding:args.grounding,message:clean,turn:baalShemTovTurn})??wrapFirstUserMessage(groundingText,clean)) : isChasamSofer ? (wrapChasamSoferTurn({grounding:args.grounding,message:clean,turn:chasamSoferTurn})??wrapFirstUserMessage(groundingText,clean)) : isMalbim ? (wrapMalbimTurn({grounding:args.grounding,message:clean,turn:malbimTurn})??wrapFirstUserMessage(groundingText,clean)) : isBneiYissaschar ? (wrapBneiYissascharTurn({grounding:args.grounding,message:clean,turn:bneiYissascharTurn})??wrapFirstUserMessage(groundingText,clean)) : isDegelMachanehEphraim ? (wrapDegelMachanehEphraimTurn({grounding:args.grounding,message:clean,turn:degelMachanehEphraimTurn})??wrapFirstUserMessage(groundingText,clean)) : isMaorVaShemesh ? (wrapMaorVaShemeshTurn({grounding:args.grounding,message:clean,turn:maorVaShemeshTurn})??wrapFirstUserMessage(groundingText,clean)) : isKedushatLevi ? (wrapKedushatLeviTurn({grounding:args.grounding,message:clean,turn:kedushatLeviTurn})??wrapFirstUserMessage(groundingText,clean)) : isNefesh ? (wrapNefeshTurn({grounding:args.grounding,message:clean,turn:nefeshTurn})??wrapFirstUserMessage(groundingText,clean)) : isAbarbanel ? (wrapAbarbanelTurn({grounding:args.grounding,message:clean,turn:abarbanelTurn})??wrapFirstUserMessage(groundingText,clean)) : isTzadok ? (wrapTzadokTurn({grounding:args.grounding,message:clean,turn:tzadokTurn})??wrapFirstUserMessage(groundingText,clean)) : isBaalHaTurim ? (wrapBaalHaTurimTurn({grounding:args.grounding,message:clean,turn:baalHaTurimTurn})??wrapFirstUserMessage(groundingText,clean)) : isMeorEinayim ? (wrapMeorEinayimTurn({grounding:args.grounding,message:clean,turn:meorEinayimTurn})??wrapFirstUserMessage(groundingText,clean)) : isShemMiShmuel ? (wrapShemMiShmuelTurn({grounding:args.grounding,message:clean,turn:shemMiShmuelTurn})??wrapFirstUserMessage(groundingText,clean)) : isMeiHaShiloach ? (wrapMeiHaShiloachTurn({grounding:args.grounding,message:clean,turn:meiHaShiloachTurn})??wrapFirstUserMessage(groundingText,clean)) : isSfatEmet ? (wrapSfatEmetTurn({grounding:args.grounding,message:clean,turn:sfatEmetTurn})??wrapFirstUserMessage(groundingText,clean)) : isOhrHaChaim ? (wrapOhrHaChaimTurn({grounding:args.grounding,message:clean,turn:ohrHaChaimTurn})??wrapFirstUserMessage(groundingText,clean)) : isNetziv ? (wrapNetzivTurn({grounding:args.grounding,message:clean,turn:netzivTurn})??wrapFirstUserMessage(groundingText,clean)) : isKliYakar ? (wrapKliYakarTurn({grounding:args.grounding,message:clean,turn:kliYakarTurn})??wrapFirstUserMessage(groundingText,clean)) : isRamban ? (wrapRambanTurn({grounding:args.grounding,message:clean,turn:rambanTurn})??wrapFirstUserMessage(groundingText,clean)) : isSforno ? (wrapSfornoTurn({grounding:args.grounding,message:clean,turn:sfornoTurn})??wrapFirstUserMessage(groundingText,clean)) : isRamchal ? wrapRamchalTurn(args) :
        (wrapLedgerCitationTurn(args) ?? (groundingText ? wrapFirstUserMessage(groundingText, clean) : clean));

      if(isSforno&&!sfornoActive.current||isRamban&&!rambanActive.current||isKliYakar&&!kliYakarActive.current||isNetziv&&!netzivActive.current||isOhrHaChaim&&!ohrHaChaimActive.current||isSfatEmet&&!sfatEmetActive.current||isMeiHaShiloach&&!meiHaShiloachActive.current||isShemMiShmuel&&!shemMiShmuelActive.current||isMeorEinayim&&!meorEinayimActive.current||isBaalHaTurim&&!baalHaTurimActive.current||isTzadok&&!tzadokActive.current||isAbarbanel&&!abarbanelActive.current||isNefesh&&!nefeshActive.current||isKedushatLevi&&!kedushatLeviActive.current||isMaorVaShemesh&&!maorVaShemeshActive.current||isDegelMachanehEphraim&&!degelMachanehEphraimActive.current||isBneiYissaschar&&!bneiYissascharActive.current||isMalbim&&!malbimActive.current||isChasamSofer&&!chasamSoferActive.current||isBaalShemTov&&!baalShemTovActive.current)return;
      setMessages((prev) => [...prev, { role: 'user', content: isRamchal||isSforno||isRamban||isKliYakar||isNetziv||isOhrHaChaim||isSfatEmet||isMeiHaShiloach||isShemMiShmuel||isMeorEinayim||isBaalHaTurim||isTzadok||isAbarbanel||isNefesh||isKedushatLevi||isMaorVaShemesh||isDegelMachanehEphraim||isBneiYissaschar||isMalbim||isChasamSofer||isBaalShemTov ? payloadContent : clean }]);
      await base44.agents.addMessage(conv, { role: 'user', content: payloadContent });
      if(turn)readingScope.current=turn.scope;
      if(sfornoTurn)sfornoScope.current=sfornoTurn.scope;
      if(rambanTurn)rambanScope.current=rambanTurn.scope;
      if(kliYakarTurn)kliYakarScope.current=kliYakarTurn.scope;
      if(netzivTurn)netzivScope.current=netzivTurn.scope;
      if(ohrHaChaimTurn)ohrHaChaimScope.current=ohrHaChaimTurn.scope;
      if(sfatEmetTurn)sfatEmetScope.current=sfatEmetTurn.scope;
      if(meiHaShiloachTurn)meiHaShiloachScope.current=meiHaShiloachTurn.scope;
      if(shemMiShmuelTurn)shemMiShmuelScope.current=shemMiShmuelTurn.scope;
      if(meorEinayimTurn)meorEinayimScope.current=meorEinayimTurn.scope;
      if(baalHaTurimTurn)baalHaTurimScope.current=baalHaTurimTurn.scope;
      if(tzadokTurn)tzadokScope.current=tzadokTurn.scope;
      if(abarbanelTurn)abarbanelScope.current=abarbanelTurn.scope;
      if(nefeshTurn)nefeshScope.current=nefeshTurn.scope;
      if(kedushatLeviTurn)kedushatLeviScope.current=kedushatLeviTurn.scope;
      if(maorVaShemeshTurn)maorVaShemeshScope.current=maorVaShemeshTurn.scope;
      if(degelMachanehEphraimTurn)degelMachanehEphraimScope.current=degelMachanehEphraimTurn.scope;
      if(bneiYissascharTurn)bneiYissascharScope.current=bneiYissascharTurn.scope;
      if(malbimTurn)malbimScope.current=malbimTurn.scope;
      if(chasamSoferTurn)chasamSoferScope.current=chasamSoferTurn.scope;
      if(baalShemTovTurn)baalShemTovScope.current=baalShemTovTurn.scope;
      previousOffer.current = shelf.map(s=>s.id);
      lastQuestion.current = question;
      sentFirstRef.current = true;

      const updated = await base44.agents.getConversation(conv.id);
      if (Array.isArray(updated?.messages)) {
        const rows = updated.messages;
        const lastUser = rows.filter(m => m.role === 'user').at(-1);
        const lastRow = rows.at(-1);
        setVoiceSnapshot(lastUser?.content === payloadContent && voiceEligible(lastRow) ? lastRow : null);
        setMessages(updated.messages);
      }
    } catch (e) {
      const msg = e?.message || t.chatUnavailable;
      setError([401, 403].includes(e?.status) || /unauth|login|sign in/i.test(msg) ? t.chatUnavailable : msg);
      setInput(clean);
    } finally {
      busyRef.current = false;
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendText(input);
    }
  };

  const members = mode === 'character' && Array.isArray(figure.members) && figure.members.length > 1 ? figure.members : [];

  const reading=useReviewedReading({figure,mode,parsha,lang,inline,accountId:studyAccountId,registryIndividual:studyIndividual,portions:studyPortions,ordinaryBusy:awaitingReply});
  const sage=useTzadokStudy({enabled:mode==='mefaresh'&&studySage,figure,lang,accountId:studyAccountId,ordinaryBusy:awaitingReply});
  const nefesh=useNefeshStudy({enabled:mode==='mefaresh'&&studyNefesh,figure,lang,accountId:studyAccountId,ordinaryBusy:awaitingReply});
  if(nefesh.studyUI)return nefesh.studyUI;
  if(sage.studyUI)return sage.studyUI;
  if(reading.studyUI)return reading.studyUI;
  return (
    <div className={`okd-chat-shell${inline ? ' okd-chat-inline' : ''}`}>
      {inline ? (
        <header className="okd-inline-header">
          <div className="okd-inline-header-top">
            <span className="okd-inline-kicker">
              <Sparkles className="w-3 h-3" />
              <span>{figure.name}</span>
            </span>
            <button
              type="button"
              className="okd-btn-chip okd-btn-chip-xs"
              onClick={() => setShowGrounding((v) => !v)}
            >
              <BookOpen className="w-3 h-3" />
              {showGrounding ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
          {members.length > 0 && onSelectMember && (
            <div className="okd-inline-members">
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMember(m.id)}
                  className={`okd-inline-member-pill${m.id === figure.id ? ' active' : ''}`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          )}
        </header>
      ) : (
        <header className="okd-chat-header">
          <div className="okd-chat-identity">
            <div className="okd-chat-avatar">
              <Image src={figure.portraitUrl} alt={figure.name} className="w-full h-full object-cover" fittingType="fill" />
            </div>
            <div className="min-w-0">
              <div className="okd-chat-title-row">
                <h2>{figure.name}</h2>
                {figure.hebrew && <span lang="he" dir="rtl" className="okd-chat-he">{figure.hebrew}</span>}
              </div>
              <div className="okd-chat-sub">
                {mode === 'mefaresh' ? figure.tradition : (figure.anchor || 'Olam Katan')}
                {parsha ? ` · ${parsha.name}` : ''}
              </div>
            </div>
          </div>

          <div className="okd-chat-header-actions">
            <button
              type="button"
              className="okd-btn-chip"
              onClick={() => setShowGrounding((v) => !v)}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.ledgerGrounding}</span>
              {showGrounding ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <button type="button" className="okd-btn-chip okd-btn-end" onClick={onEnd}>
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.endChat}</span>
            </button>
          </div>
        </header>
      )}

      {!inline && members.length > 0 && onSelectMember && (
        <nav className="okd-full-members" aria-label={lang==='es'?'Elegir personaje':lang==='he'?'בחירת דמות':'Choose character'}>
          {members.map(m => (
            <button key={m.id} type="button" aria-pressed={m.id===figure.id}
              className="okd-btn-chip" onClick={() => onSelectMember(m.id)}>{m.name}</button>
          ))}
        </nav>
      )}
      {showGrounding && (
        <div className="okd-grounding-drawer">
          {mode === 'mefaresh' ? (
            <>
              <p className="okd-grounding-lead">{figure.lens}</p>
              {sage.browseUI}
              {nefesh.browseUI}
              {isChasamSofer&&<p className="okd-starters-note" dir="auto">{lang==='es'?'Explora la enseñanza tal como se transmitió en la colección impresa; no es una transcripción literal. Prueba «Lee Bereshit 1».':lang==='he'?'הלימוד מובא כפי שנמסר בקובץ המודפס, ולא כתמלול מפי המחבר. לדוגמה: ״קרא בראשית 1״.':'Explore a teaching as transmitted in the printed collection, not a verbatim transcript. Try “Read Bereshit 1”.'}</p>}
              {isBaalShemTov&&<p className="okd-starters-note" dir="auto">{lang==='es'?'Lee «Nóaj 1:1». Las enseñanzas se conservan en una antología posterior, no en una transcripción de la voz del maestro.':lang==='he'?'נסו ״קרא נח א:א״. אלו מסורות שנאספו באנתולוגיה מאוחרת, לא תמלול מפי הבעש״ט.':'Try “Read Noach 1:1”. These are teachings transmitted through a later anthology, not a transcript of the teacher’s speech.'}</p>}
              {isMalbim&&<p className="okd-starters-note" dir="auto">{lang==='es'?'Dos ediciones hebreas parciales: Wikisource, Génesis 1–40; Vilna Romm 1892, Génesis 41–50. Pide «Lee Génesis 1:1:1 de Wikisource» o «Lee Génesis 41:1:1 de Vilna 1892». No son una sola edición completa.':lang==='he'?'שתי מהדורות עבריות חלקיות: ויקיטקסט לבראשית א–מ; וילנא ראם 1892 לבראשית מא–נ. שאל ״קרא בראשית 1:1:1 מוויקיטקסט״ או ״קרא בראשית 41:1:1 מווילנא ראם 1892״. אין זו מהדורה אחת שלמה.':'Two partial Hebrew editions: Wikisource, Genesis 1–40; Vilna Romm 1892, Genesis 41–50. Ask “Read Genesis 1:1:1 from Wikisource” or “Read Genesis 41:1:1 from Vilna 1892”. They are not one complete edition.'}</p>}
              <div className="okd-grounding-meta">
                <span>{figure.era}</span>
                <span>·</span>
                <span>{isRamchal&&bookCount ? (lang==='es'?bookCount+' obras disponibles':lang==='he'?bookCount+' חיבורים זמינים':bookCount+' works available') : <>{figure.citationCount} {figure.citationCount === 1 ? t.citation : t.citations}</>}</span>
              </div>
              {figure.atlasExcerpts?.length > 0 && (
                <div className="okd-grounding-excerpt">
                  <strong>{figure.atlasExcerpts[0].title}</strong>
                  <p>{figure.atlasExcerpts[0].english}</p>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="okd-grounding-lead">{figure.partOfMe}</p>
              {reading.browseUI}
              {figure.sources && (
                <p className="okd-grounding-sources"><strong>Sources:</strong> {figure.sources}</p>
              )}
            </>
          )}
        </div>
      )}

      <div ref={scrollRef} className="okd-chat-messages">
        {messages.length === 0 && (
          <div className="okd-starters-wrap">
            <p className="okd-starters-note">{t.ephemeralNote}</p>
            {isChasamSofer&&<p className="okd-starters-note" dir="auto">{lang==='es'?'Explora la enseñanza tal como se transmitió en la colección impresa; no es una transcripción literal. Prueba «Lee Bereshit 1».':lang==='he'?'הלימוד מובא כפי שנמסר בקובץ המודפס, ולא כתמלול מפי המחבר. לדוגמה: ״קרא בראשית 1״.':'Explore a teaching as transmitted in the printed collection, not a verbatim transcript. Try “Read Bereshit 1”.'}</p>}
            {isBaalShemTov&&<p className="okd-starters-note" dir="auto">{lang==='es'?'Lee «Nóaj 1:1». Las enseñanzas se conservan en una antología posterior, no en una transcripción de la voz del maestro.':lang==='he'?'נסו ״קרא נח א:א״. אלו מסורות שנאספו באנתולוגיה מאוחרת, לא תמלול מפי הבעש״ט.':'Try “Read Noach 1:1”. These are teachings transmitted through a later anthology, not a transcript of the teacher’s speech.'}</p>}
            {isMalbim&&<p className="okd-starters-note" dir="auto">{lang==='es'?'Dos ediciones hebreas parciales: Wikisource, Génesis 1–40; Vilna Romm 1892, Génesis 41–50. Pide «Lee Génesis 1:1:1 de Wikisource» o «Lee Génesis 41:1:1 de Vilna 1892». No son una sola edición completa.':lang==='he'?'שתי מהדורות עבריות חלקיות: ויקיטקסט לבראשית א–מ; וילנא ראם 1892 לבראשית מא–נ. שאל ״קרא בראשית 1:1:1 מוויקיטקסט״ או ״קרא בראשית 41:1:1 מווילנא ראם 1892״. אין זו מהדורה אחת שלמה.':'Two partial Hebrew editions: Wikisource, Genesis 1–40; Vilna Romm 1892, Genesis 41–50. Ask “Read Genesis 1:1:1 from Wikisource” or “Read Genesis 41:1:1 from Vilna 1892”. They are not one complete edition.'}</p>}
            <div className="okd-starters-grid">
              {starters.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  className="okd-starter-btn"
                  onClick={() => sendText(prompt)}
                  disabled={sending}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {visibleMessages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          const display = isUser ? extractDisplayMessage(msg.content) : msg.content;
          if (!display) return null;
          return (
            <div key={idx} className={`okd-msg-row ${isUser ? 'user' : 'assistant'}`}>
              {!isUser && (
                <div className="okd-msg-avatar">
                  <Image src={figure.portraitUrl} alt={figure.name} className="w-full h-full object-cover" fittingType="fill" />
                </div>
              )}
              <div className={`okd-bubble ${isUser ? 'user' : 'assistant'}`}>
                {isUser ? (
                  <p>{display}</p>
                ) : (
                  <>
                    <div className="okd-markdown" data-okd-voice-answer={msg.role === 'assistant' && idx === visibleMessages.length - 1 && voiceAnswer ? 'latest' : undefined}>
                      <ReactMarkdown>{display}</ReactMarkdown>
                    </div>
                     {isRamchal && <small className="okd-ramchal-provenance">{ramchalBadge(msg.ledgerSources,lang)}</small>}
                    <LedgerSources sources={msg.ledgerSources} lang={lang} />
                  </>
                )}
              </div>
            </div>
          );
        })}

        {awaitingReply && (
          <div className="okd-msg-row assistant">
            <div className="okd-msg-avatar">
              <Image src={figure.portraitUrl} alt={figure.name} className="w-full h-full object-cover" fittingType="fill" />
            </div>
            <div className="okd-bubble assistant okd-thinking">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t.thinking}</span>
            </div>
          </div>
        )}

        {error && (
          <div className="okd-error-banner" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)}>✕</button>
          </div>
        )}
      </div>

      <DialogueVoice lang={lang} speakerId={figure.id} controllerRef={voiceRef} onOpenChange={setVoiceOpen}
        appendDraft={appendVoiceDraft} readReply={readVoiceAnswer}
        replyReady={!!voiceAnswer} disabled={sending} signedIn={!!studyAccountId} conversationId={conversation?.id} messageId={voiceAnswer?lastMessage?.id:null} replyVersion={voiceAnswer?voiceSnapshot?.content:null} />
      <div className="okd-chat-input-bar">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t.askPlaceholder}
          rows={1}
          className="okd-textarea"
          disabled={sending}
        />
        <button
          type="button"
          className="okd-send-btn"
          onClick={() => sendText(input)}
          disabled={!input.trim() || sending}
          aria-label="Send message"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}