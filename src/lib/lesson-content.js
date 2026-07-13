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
    article_markdown_en: en.status === 'fulfilled' ? en.value : null,
    article_markdown_es: es.status === 'fulfilled' ? es.value : null,
  };
}

export function getStructuredSections(value) {
  if (Array.isArray(value)) return value;
  return Array.isArray(value?.sections) ? value.sections : [];
}