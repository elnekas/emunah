import { correctA10Article } from '../data/a10-source-correction.js';

const isRemoteMarkdown = (value) => /^https?:\/\//i.test(value || '');

async function fetchMarkdown(value) {
  if (!value) return null;
  if (!isRemoteMarkdown(value)) return value;

  const response = await fetch(value);
  if (!response.ok) throw new Error(`Article request failed: ${response.status}`);
  return response.text();
}

export async function hydrateLessonArticles(lesson) {
  const [en, es] = await Promise.allSettled([
    fetchMarkdown(lesson.article_en),
    fetchMarkdown(lesson.article_es),
  ]);

  return {
    ...lesson,
    article_markdown_en: en.status === 'fulfilled' ? correctA10Article(lesson.lesson_key, 'en', en.value) : null,
    article_markdown_es: es.status === 'fulfilled' ? correctA10Article(lesson.lesson_key, 'es', es.value) : null,
    article_error_en: en.status === 'rejected',
    article_error_es: es.status === 'rejected',
  };
}

export function getStructuredHeading(section, language) {
  return language === 'es'
    ? section.heading_es || section.heading || section.title_es
    : section.heading_en || section.heading || section.title_en;
}

export function getStructuredSections(value) {
  if (Array.isArray(value)) return value;
  return Array.isArray(value?.sections) ? value.sections : [];
}