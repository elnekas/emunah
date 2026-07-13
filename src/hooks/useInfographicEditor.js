import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { hydrateLessonArticles } from '@/lib/lesson-content';

const blockId = (index = 0) => `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`;
const imageStyle = 'Editorial symbolic illustration, warm parchment and weathered stone palette, deep obsidian ink, restrained indigo accent, refined archival printmaking, minimal composition, no text, no letters, landscape 4:3';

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
          heading: { type: 'string' },
          body: { type: 'string' },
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
    blocks: stored.blocks || [],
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

  const createImage = async (block) => {
    const prompt = `${block.image_prompt || `${block.heading}. ${block.body}`}. ${imageStyle}`;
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
    setMessage('Reading the article…');
    try {
      const hydrated = await hydrateLessonArticles(lesson);
      const source = hydrated.article_markdown_en || lesson.article_en || JSON.stringify(lesson.ordered_sections_en || {});
      const prompt = `Create an editable infographic plan for this lesson. Distill the argument, not just headings. Return exactly five concise blocks in a coherent narrative order: three key_point blocks and two illustration blocks. Illustration blocks need a precise symbolic image_prompt. Avoid quotations and invented claims.\n\nLesson: ${lesson.title_en}\nCore question: ${lesson.core_question_en || ''}\nArticle:\n${String(source).slice(0, 16000)}`;
      const plan = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: planSchema });
      const blocks = (plan.blocks || []).map((block, index) => ({ ...block, id: blockId(index), image_url: '' }));
      setMessage('Creating illustrations…');
      const illustratedBlocks = await Promise.all(blocks.map(async (block) => {
        if (block.type !== 'illustration') return block;
        try {
          return { ...block, image_url: await createImage(block) };
        } catch {
          return block;
        }
      }));
      setDraft({ title: plan.title || lesson.title_en, subtitle: plan.subtitle || '', blocks: illustratedBlocks });
      setMessage('Infographic ready — every part remains editable');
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