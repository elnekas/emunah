import assert from 'node:assert/strict';
import test from 'node:test';
import {libraryPath, linkedLessons, sourcesForLesson} from '../src/data/source-library.js';

test('classes with substantial A16 and A18 applications appear in both catalogue directions', () => {
  for (const [lesson, source] of [
    ['A16', 'EMU-NATIVE-2026-11-04-R37'],
    ['A18', 'EMU-NATIVE-2026-07-27-R22'],
  ]) {
    assert.ok(linkedLessons(source).includes(lesson));
    assert.equal(sourcesForLesson(lesson).filter(key => key === source).length, 1);
    assert.equal(new URL(libraryPath({lesson}), 'https://example.test').searchParams.get('lesson'), lesson);
  }
});
