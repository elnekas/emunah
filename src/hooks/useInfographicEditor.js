import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { hydrateLessonArticles, getStructuredSections } from '@/lib/lesson-content';

const blockId = (index = 0) => `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`;
const defaultImageStyle = 'Modern ethereal editorial illustration with sophisticated contemporary composition, luminous layered watercolor washes, crisp hand-drawn linework, floating dimensional symbolic objects, warm parchment, mineral gold, coral, indigo and turquoise accents, soft cinematic global illumination, atmospheric depth, expressive movement, elegant negative space, premium educational infographic quality, no written words, no letters, landscape 4:3. Depict only the specific concept described in the block prompt. Do not depict the Beit Hamikdash, a temple, Jerusalem, columns, courtyards, or monumental religious architecture unless that exact subject is explicitly required by the block concept.';

const planSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    subtitle: { type: 'string' },
    blocks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['key_point', 'illustration'] },
          role: { type: 'string', enum: ['opening', 'premise', 'development', 'tension', 'bridge', 'resolution', 'takeaway'] },
          heading: { type: 'string' },
          body: { type: 'string' },
          relation_to_next: { type: 'string' },
          image_prompt: { type: 'string' },
        },
        required: ['type', 'heading', 'body'],
      },
    },
  },
  required: ['title', 'subtitle', 'blocks'],
};

export default function useInfographicEditor(lesson, onSaved) {
  const stored = lesson.diagram?.blocks ? lesson.diagram : {};
  const [draft, setDraft] = useState({
    title: stored.title || lesson.title_en || '',
    subtitle: stored.subtitle || lesson.take_home_en || '',
    ...stored,
    image_style: stored.image_style || defaultImageStyle,
    blocks: Array.isArray(stored.blocks) ? stored.blocks.map((block, index) => ({ ...block, id: String(block.id || blockId(index)) })) : [],
  });
  const [busy, setBusy] = useState('');
  const [imageBusy, setImageBusy] = useState('');
  const [message, setMessage] = useState('');

  const updateBlock = (id, value) => setDraft((current) => ({
    ...current,
    blocks: current.blocks.map((block) => block.id === id ? value : block),
  }));
  const addBlock = (type) => setDraft((current) => ({
    ...current,
    blocks: [...current.blocks, { id: blockId(current.blocks.length), type, heading: '', body: '', image_url: '', image_prompt: '' }],
  }));
  const removeBlock = (id) => setDraft((current) => ({
    ...current,
    blocks: current.blocks.filter((block) => block.id !== id),
  }));
  const moveBlock = ({ source, destination }) => {
    if (!destination) return;
    setDraft((current) => {
      const blocks = [...current.blocks];
      const [item] = blocks.splice(source.index, 1);
      blocks.splice(destination.index, 0, item);
      return { ...current, blocks };
    });
  };

  const createImage = async (block, style = draft.image_style) => {
    const prompt = `${block.image_prompt || `${block.heading}. ${block.body}`}. ${style}`;
    const result = await base44.integrations.Core.GenerateImage({ prompt });
    return result.url;
  };
  const makeImage = async (block) => {
    setImageBusy(block.id);
    setMessage('Creating illustration…');
    try {
      const image_url = await createImage(block);
      updateBlock(block.id, { ...block, image_url });
      setMessage('Illustration ready');
    } catch (error) {
      setMessage(error.message || 'Illustration could not be created');
    } finally {
      setImageBusy('');
    }
  };

  const generate = async () => {
    setBusy('generate');
    setMessage('Mapping the article’s argument…');
    try {
      const hydrated = await hydrateLessonArticles(lesson);
      if (hydrated.article_error_en) throw new Error('The article could not be loaded. Restore the article link before generating.');
      const source = hydrated.article_markdown_en || JSON.stringify(lesson.ordered_sections_en || {});
      if (!hydrated.article_markdown_en && !getStructuredSections(lesson.ordered_sections_en).length) throw new Error('Add article content before generating an infographic.');
      const prompt = `Build a detailed, editable visual argument map for this lesson. Do not reproduce the full article and do not merely list section headings. Trace the reasoning across the complete article: opening question, foundational premises, conceptual developments, tensions or misconceptions, logical bridges, resolution, and final takeaway. Create 7 to 10 ordered nodes, with enough detail to make each reasoning step understandable on its own. Use 3 or 4 illustration nodes at the moments where a visual metaphor best clarifies the logic. For every node include a role and a short relation_to_next explaining why the next idea follows. Illustration prompts must describe a meaningful visual metaphor, spatial relationship, or architectural scene—not decoration. Avoid quotations and invented claims.\n\nLesson: ${lesson.title_en}\nCore question: ${lesson.core_question_en || ''}\nParadigm shift: ${lesson.paradigm_shift_en || ''}\nArticle:\n${String(source).slice(0, 20000)}`;
      const plan = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: planSchema });
      const blocks = (plan.blocks || []).map((block, index) => ({ ...block, id: blockId(index), image_url: '' }));
      setMessage('Creating conceptual illustrations…');
      const illustratedBlocks = await Promise.all(blocks.map(async (block) => {
        if (block.type !== 'illustration') return block;
        try {
          return { ...block, image_url: await createImage(block, draft.image_style) };
        } catch {
          return block;
        }
      }));
      setDraft((current) => ({ ...current, title: plan.title || lesson.title_en, subtitle: plan.subtitle || '', blocks: illustratedBlocks }));
      const missingImages = illustratedBlocks.filter(block => block.type === 'illustration' && !block.image_url).length;
      setMessage(missingImages ? `Draft ready; ${missingImages} illustration(s) failed. Retry them individually, then save.` : 'Draft ready — review and save to apply it to the lesson.');
    } catch (error) {
      setMessage(error.message || 'The infographic could not be created');
    } finally {
      setBusy('');
    }
  };

  const save = async () => {
    setBusy('save');
    setMessage('Saving…');
    try {
      await base44.entities.LessonContent.update(lesson.id, { diagram: draft, infographic_status: 'in_production' });
      onSaved?.(draft);
      setMessage('Infographic saved');
    } catch (error) {
      setMessage(error.message || 'The infographic could not be saved');
    } finally {
      setBusy('');
    }
  };

  return { draft, setDraft, busy, imageBusy, message, updateBlock, addBlock, removeBlock, moveBlock, makeImage, generate, save };
}