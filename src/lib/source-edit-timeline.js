/**
 * Piecewise edit-list clock for a shortened recording. All inputs are original
 * source seconds unless explicitly named "edited". Only whole, approved kept
 * spans are concatenated; there is no automatic silence/cut inference here.
 */

const finiteFromZero = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;

function locateAtOrBefore(items, key, value) {
  let first = 0;
  let last = items.length;
  while (first < last) {
    const mid = Math.floor((first + last) / 2);
    if (items[mid][key] <= value) first = mid + 1;
    else last = mid;
  }
  return first - 1;
}

function assertPolicy(value, allowed, name) {
  if (!allowed.includes(value)) throw new RangeError('Unknown ' + name + ' policy: ' + String(value));
}

/**
 * @param {number} sourceDuration original recording runtime in seconds
 * @param {{start:number,end:number}[]} [keptSpans] positive, ordered, non-overlapping source spans;
 *        omit to use the original unedited clock. An explicit [] means no media.
 */
export function createSourceEditTimeline(sourceDuration, keptSpans) {
  if (!finiteFromZero(sourceDuration)) throw new RangeError('Invalid source duration');
  const input = keptSpans === undefined ? (sourceDuration ? [{start:0, end:sourceDuration}] : []) : keptSpans;
  if (!Array.isArray(input)) throw new TypeError('Kept spans must be an array');
  let editedDuration = 0;
  let priorEnd = 0;
  const spans = Object.freeze([...input].map((range, index) => {
    const {start, end} = range || {};
    if (!finiteFromZero(start) || !finiteFromZero(end) || start >= end || end > sourceDuration || start < priorEnd) {
      throw new RangeError('Invalid kept span at index ' + index);
    }
    const editedStart = editedDuration;
    editedDuration += end - start;
    if (!(editedDuration > editedStart)) throw new RangeError('Kept span collapses on the edited clock at index ' + index);
    priorEnd = end;
    return Object.freeze({start, end, editedStart, editedEnd:editedDuration});
  }));

  /**
   * At cut points use half-open kept ranges [start, end). Exact end-of-media is
   * mappable only if the final kept span ends at the source runtime. For a
   * deleted timestamp default to null; explicit "next"/"previous" snap to the
   * respective existing boundary, and return null if no such boundary exists.
   */
  function sourceToEdited(time, {removed = 'null'} = {}) {
    assertPolicy(removed, ['null','next','previous'], 'removed timestamp');
    if (!finiteFromZero(time) || time > sourceDuration || !spans.length) return null;
    const index = locateAtOrBefore(spans, 'start', time);
    const candidate = spans[index];
    if (candidate && (time < candidate.end || (time === sourceDuration && candidate.end === sourceDuration))) {
      if (time === candidate.end) return candidate.editedEnd;
      return candidate.editedStart + (time - candidate.start);
    }
    if (removed === 'next') return spans[index + 1]?.editedStart ?? null;
    if (removed === 'previous') return candidate?.editedEnd ?? null;
    return null;
  }

  /**
   * An edited-time splice has two original edges. Pick the following kept
   * material by default, or the preceding span's exclusive end when requested.
   * At the exact edited runtime return the last kept source end.
   */
  function editedToSource(time, {boundary = 'next'} = {}) {
    assertPolicy(boundary, ['next','previous'], 'edited boundary');
    if (!finiteFromZero(time) || time > editedDuration || !spans.length) return null;
    const index = locateAtOrBefore(spans, 'editedStart', time);
    const found = spans[index];
    if (time === editedDuration) return found.end;
    if (time === found.editedStart) return boundary === 'previous' && index > 0 ? spans[index - 1].end : found.start;
    return Math.min(found.end, found.start + (time - found.editedStart));
  }

  /**
   * Intersect a source range with kept material. Preserve separate source
   * fragments even if they touch on the edited clock, for auditable provenance.
   * Outside ranges are rejected, not silently clamped. Fully removed and
   * zero-duration intervals produce no fragments.
   */
  function mapSourceInterval(start, end) {
    if (!finiteFromZero(start) || !finiteFromZero(end) || start > end || end > sourceDuration) {
      throw new RangeError('Invalid source interval');
    }
    const mapped = [];
    if (start === end) return mapped;
    for (let i = Math.max(0, locateAtOrBefore(spans, 'start', start)); i < spans.length; i++) {
      const span = spans[i];
      if (span.start >= end) break;
      const sourceStart = Math.max(start, span.start);
      const sourceEnd = Math.min(end, span.end);
      if (sourceStart >= sourceEnd) continue;
      mapped.push({
        sourceStart,
        sourceEnd,
        start: span.editedStart + (sourceStart - span.start),
        end: sourceEnd === span.end ? span.editedEnd : span.editedStart + (sourceEnd - span.start),
      });
    }
    return mapped;
  }

  /**
   * Remap standalone visual changes, diagram highlights or Torah mentions.
   * Input .at remains authoritative; output adds .sourceAt and .editedAt without
   * changing .at so copied links cannot silently change clocks. Removed cues
   * are omitted; use auditSourceCues to inspect what needs editorial review.
   */
  function auditSourceCues(cues) {
    if (!Array.isArray(cues)) throw new TypeError('Source cues must be an array');
    const kept = [];
    const review = [];
    cues.forEach((cue, order) => {
      const sourceAt = cue?.at;
      const editedAt = sourceToEdited(sourceAt);
      if (editedAt !== null) {
        // Preserve caller order for coincident mentions, while ensuring all cues play in sequence.
        kept.push({order, value:{...cue, sourceAt, editedAt}});
      } else {
        review.push({order, cue, reason: finiteFromZero(sourceAt) && sourceAt <= sourceDuration ? 'removed' : 'invalid'});
      }
    });
    kept.sort((a, b) => a.value.editedAt - b.value.editedAt || a.order - b.order);
    return {kept:kept.map(entry => entry.value), review};
  }

  function remapSourceCues(cues) {
    return auditSourceCues(cues).kept;
  }

  return Object.freeze({sourceDuration, editedDuration, spans, sourceToEdited, editedToSource, mapSourceInterval, remapSourceCues, auditSourceCues});
}

/** Prepare whole visual scenes for an approved edit without altering their original coordinates. */
export function filterSourceScenesForEdit(rows, timeline) {
  return rows.flatMap(row => {
    const start = Math.max(0, row.start);
    const end = Math.min(timeline.sourceDuration, row.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) return [];
    const fragments = timeline.mapSourceInterval(start,end);
    if (!fragments.length) return [];
    const cues = (row.scene?.cues || []).filter(cue =>
      finiteFromZero(cue?.at) && timeline.sourceToEdited(row.start + cue.at) !== null);
    return [{...row, fragments, scene:{...row.scene, cues}}];
  });
}

/** A registered derivative must have its own approved endpoint/media asset and map. */
export function resolveSourceEditPlayback(entry) {
  try {
    if (!entry || typeof entry.revision !== 'string' || !entry.revision.trim() ||
      typeof entry.mediaUrl !== 'string' || !Array.isArray(entry.keptSpans)) return null;
    const url = new URL(entry.mediaUrl, 'https://example.invalid');
    const sameOriginPath = entry.mediaUrl.startsWith('/') && !entry.mediaUrl.startsWith('//') &&
      url.origin === 'https://example.invalid';
    const httpsUrl = entry.mediaUrl.startsWith('https://');
    if ((!sameOriginPath && !httpsUrl) || url.username || url.password || url.pathname === '/functions/publicClassAudio') return null;
    const timeline = createSourceEditTimeline(entry.sourceDuration, entry.keptSpans);
    return timeline.editedDuration > 0 ? {url:entry.mediaUrl,timeline} : null;
  } catch {
    return null;
  }
}
