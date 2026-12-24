import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalize,searchKey,validLink} from '../src/lib/torah-lexicon.js';
import {r047Film,r047NavigableTime,r047MediaClockMatches} from '../src/data/recording-r047.js';
import {t35Film} from '../src/data/recording-t35.js';
const lex=JSON.parse(readFileSync(new URL('../public/torah-lexicon/entries.json',import.meta.url)));
const index=new Map(lex.map(e=>[e.id,e]));
const refs=e=>e.links.map(l=>l.href);
const byTerm=(e,t)=>[...Object.values(e.term),...e.aliases].some(a=>normalize(a)===normalize(t));
const search=(e,q)=>normalize(q).split(/\s+/).every(t=>searchKey(e).includes(t));
const A1=index.get('the-stage'), A16=index.get('inner-stage'), truth=index.get('truth'), decision=index.get('emet-vesheker-decision');
const src=(key,t)=>'/?view=sources&source='+key+(t===undefined?'':'&t='+t);
const r47=(t)=>src('EMU-L26-R047',t);
test('all 228 original glossary ids remain resolvable, without preventing future additions',()=>{
 const prior='achorai adam-gadol adam-harishon ahavah al-pi-hashem am-yisrael ameilut anavah ani-b-metziut arevut asarah-btevet asei-tov ashkenazim autopilot avodah-zarah ayin-tovah-and-ayin-raah baalei-teshuvah babel bechirah beit-din-authority beit-hamikdash beit-midrash binah-ba-lev birah-doleket bitachon bittul brit-milah bushah chalal-panui chametz-and-matzah chanukah chayim-and-chibur chesed cheshbon-ha-nefesh chodesh choice-of-boundaries chok chomat-ha-hagana chomat-havdalah conditional-divine-will continuous-creation daat darkness-and-interpretation daven devikut dibur dimui-atzmi dimyon divine-independence divine-knowledge dramatis-personae edom eicha eish-tamid ekiyeh-asher-ekiyeh el-shaddai emet-vesheker-decision emunah emunah-amina emunah-tfeilah etz-haim five-pillars-of-dignity gan-eden gehinom geulah-and-galut gevurah gog-umagog guf ha-makom-ha-pnimi hakarat-hatov hakshavah hamakom hanhagat-hayichud hanhagat-mishpat hashem hashkata havdalah hester-panim hishtadlut hitpa-el homer identity-beyond-labels inner-sanctuary inner-stage intention-and-pattern intercalation ishmael istakel-be-oraita-u-bara-alma izzun kadmon kapparah kashrut kavanah kaved kavod keri keruvim kiddush-hachodesh kinah komemiyut korban kotzer-ruach lamah-nigara lashon-hara lehitpalel lev lev-tov light-outward lo-bashamayim-hi lunisolar-calendar ma-aseh machloket makom malachim malchut manganon-ha-bikorti mashiach matzor megillah melachot melech menucha-gufanit mesirut-nefesh mesorah metzar metzar-yam metziut-muchrach midah-keneged-midah middot-ha-rachamim midot mishkan mishkan-pnimi mishpat mitzrayim moach mochin-de-gadlut moil-eino-moil moshes-added-day muskalim-rishonim nachshon-ben-aminadav nahma-de-kisufa nechamah nedarim nefesh nefesh-ha-behamit nekudat-habechirah neshama nikuz-ha-keev nistar nitzchi olam olam-ha-yedidus olam-katan olam-shanah-nefesh omer-count onaat-devarim or-ein-sof panim panim-el-hashem parashah parnasah protective-roles pshitut rachamim ratzo-va-shov ratzon renewal reshimu revelation rishonim rosh-chodesh ruach ruchani safek self-control self-creation sephardim shabbat shalem shalom sham shanah shemittah-and-yovel shevirat-ha-kelim shirah shleimut shochad sign-and-meaning simchah sinat-chinam sur-mera synthesis taavah taharah tallit tamim-tihyeh tefilah teshuvah tetragrammaton tevah tiferet tisha-b-av tochachah tohu-and-tikkun torah-and-mitzvot tov-vara-decision two-luminaries tzadik tzadikim-gemurim tzedakah tzimtzum tzimtzum-in-reshut tzurah tzurat-adam ve-ahavta-l-rei-acha-kamocha vidui weighted-pros-cons witness yesod yetzer-hara yichud yichudiut yirah yirah-shota zarus zehirut zerizut zman'.split(' ');
 assert.equal(prior.length,228);assert.equal(new Set(prior).size,228);assert(prior.every(id=>index.has(id)));assert.equal(index.size,lex.length);
 for(const e of [A1,A16,truth]) {
  assert(e.definition.en&&e.definition.es&&e.term.he);assert.deepEqual(Object.keys(e).sort(),['aliases','courses','definition','id','links','sources','term']);
  assert.equal(e.sources.length,0);assert(e.links.every(l=>validLink(l.href)));
 }
});
test('The Stage and Inner Stage have distinct headline matches, sourced lessons, recordings, and discoverable Hebrew titles',()=>{
 for(const q of ['The Stage','El escenario','הבמה']){assert(search(A1,q));assert(byTerm(A1,q));assert(!byTerm(A16,q));}
 for(const q of ['Inner Stage','Escenario interior','הבמה הפנימית']){assert(search(A16,q));assert(byTerm(A16,q));assert(!byTerm(A1,q));}
 for(const href of ['/lesson/A01',src('T27'),src('T28'),r47(2132.6)]){assert(refs(A1).includes(href));assert(!refs(A16).includes(href));}
 for(const href of ['/lesson/A16',src('T35')]){assert(refs(A16).includes(href));assert(!refs(A1).includes(href));}
 const first=t35Film.beats[0];assert.equal(first.lesson,'A16');assert.equal(first.ordinal,2);assert.equal(first.start,0);
});
test('truth in R047 does not redefine the existing A17 decision filter',()=>{
 for(const q of ['truth','verdad','emet','אֱמֶת'])assert(search(truth,q));
 assert(!search(truth,'decision filter')&&search(decision,'decision filter'));
 assert.deepEqual(refs(truth),[r47(691.7)]);
 for(const href of ['/lesson/A17',src('EMU-L26-R045',460.49),src('EMU-L26-R046',365.5)])assert(refs(decision).includes(href));
 assert(!refs(decision).some(h=>h.includes('R047')));
});
test('new glossary seeks point to approved, navigable times on the exact original R047 clock',()=>{
 for(const [e,t,id,lesson,ordinal] of [[truth,691.7,'R047.P20',undefined,undefined],[A1,2132.6,'R047.P56','A01',5]]){
  assert(refs(e).includes(r47(t)));assert(r047MediaClockMatches(2632.725333)&&!r047MediaClockMatches(2600));assert(r047NavigableTime(t));
  const beat=r047Film.beats.find(b=>b.start<=t&&t<b.end);assert(beat&&!beat.navigationHold&&beat.fullClassOnly);
  assert.equal(beat.id,id);assert.equal(beat.lesson||undefined,lesson);assert.equal(beat.ordinal||undefined,ordinal);
 }
});
