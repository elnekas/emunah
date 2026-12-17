// Original recording clock, not an excerpt/edited clock. Stable Gemini label IDs.
// T25 subsegments from source chunks C010–C011, checked against the Spanish audio timestamps.
const t25DaatPipeline = 'A01-S02-D01';
const t25DaatVisual = {
  id:'T25-DAAT-PIPELINE',
  variant:'imported',
  url:'/visuals/t25-daat-pipeline.svg',
  order:['sense_input','relevance_sorting','background_noise','memory_categorization'],
  labels:[
    {id:'sense_input',x_pct:14.625,y_pct:22.2,en:'Signals arrive',es:'Llegan señales',
      detail:{en:'The senses pick up touch as well as sights and sounds.',es:'Los sentidos registran el tacto además de las imágenes y los sonidos.'}},
    {id:'relevance_sorting',x_pct:43.25,y_pct:28.7,en:'Sort what matters',es:'Filtrar lo que importa',
      detail:{en:'The mind marks some information as important and leaves the rest in the background.',es:'La mente marca cierta información como importante y deja lo demás en segundo plano.'}},
    {id:'background_noise',x_pct:58,y_pct:72.7,en:'Leave it in the background',es:'Dejar en segundo plano',
      detail:{en:'The feel of the chair or the itch from a sock can go unnoticed.',es:'La textura de la silla o la picazón de un calcetín pueden pasar inadvertidas.'}},
    {id:'memory_categorization',x_pct:81.53,y_pct:25.1,en:'Keep some in memory',es:'Guardar en la memoria',
      detail:{en:'The class compares storing information to saving it on a computer.',es:'La clase compara guardar lo importante con almacenarlo en una computadora.'}}
  ],
  en:{title:'From sensation to memory',alt:'Signals such as the feel of a chair or sock enter a filter. One branch fades away and another goes to storage.',note:'Not every sensation gets stored. The branch shows where signals go.'},
  es:{title:'De los sentidos a la memoria',alt:'Señales como el roce de una silla o un calcetín llegan a un filtro. Una rama se desvanece; la otra lleva a la memoria.',note:'No guardamos todas las señales que nos llegan.'}
};
const t25DaatCues = new Map([
  ['T25-B19', [
    [893.97, 'sense_input'], // "coleccionar datos", then the senses
  ]],
  ['T25-B20', [
    [908, 'relevance_sorting'], // "segundo paso ... procesar"
    [911.56, 'background_noise'], // most input is ignored: chair and socks
  ]],
  ['T25-B21', [
    [932.94, 'background_noise'], // continues "ignorar, no las guardas"
    [940.32, 'relevance_sorting'], // "pasan el filtro ... importante"
  ]],
  ['T25-B22', [
    [944.74, 'relevance_sorting'], // importance / data retained instead of ignored
    [949.84, 'memory_categorization'], // "los pasan a ... memoria"; RAM/disk analogy
  ]],
]);

// A source occurrence may use a tighter diagram without changing the lesson artwork.
export function recordingImportedVisual(canonical, source, beat) {
  return canonical?.id === t25DaatPipeline && source === 'T25' && t25DaatCues.has(beat)
    ? t25DaatVisual : null;
}

// This pilot is opt-in by exact source, beat and visual; no legacy highlights are restored.
export function importedRecordingCues(visual, source, beat, start, end) {
  if (visual?.variant !== 'imported' || visual.id !== t25DaatVisual.id || source !== 'T25') return [];
  return (t25DaatCues.get(beat) || []).flatMap(([at, labelId]) => {
    const highlight = visual.labels.findIndex(label => label.id === labelId);
    return highlight >= 0 && at >= start && at < end
      ? [{ at: at - start, highlight, view: 'diagram' }] : [];
  });
}
