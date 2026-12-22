// Reader, commentary, character, item and faculty links keep the study runtime.
export function useIslandStage(params) {
  if (params.has('mefaresh')) return false;
  const mode = params.get('atlas');
  if (mode && mode !== 'islands') return false;
  const entry = params.get('entry');
  if (!entry) return mode === 'islands';
  return /^parsha:([1-9]|[1-4]\d|5[0-4])$/.test(entry);
}

export function installStageChoice() {
  const picker = document.getElementById('view-picker');
  if (!picker) return;
  picker.addEventListener('change', event => {
    if (picker.value !== 'islands') return;
    event.stopImmediatePropagation();
    const url = new URL(location.href);
    const scene = document.body.dataset.scene;
    const stage = scene === 'stage' || scene === 'character';
    const id = document.getElementById(stage ? 'parsha-select' : 'macro-timeline-slider').value;
    url.searchParams.set('entry', 'parsha:' + (Number(id) || 9));
    url.searchParams.set('level', stage ? 'stage' : scene === 'adam' ? 'adam' : 'olam');
    url.searchParams.set('aliyah', stage ? +document.getElementById('aliyah-slider').value + 1 : 1);
    url.searchParams.set('atlas', 'islands');
    url.searchParams.delete('mefaresh');
    location.assign(url);
  }, true);
}
