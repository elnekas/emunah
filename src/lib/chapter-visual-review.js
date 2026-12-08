// Source-reviewed presentation corrections. Keys are exact canonical headings, not ordinals.
const make = (kind, title, caption, columns, rows, takeaway, center = '') => ({
  kind, title, caption, columns, center, steps: rows.map(([p, primary, secondary]) => ({ p, primary, secondary })), takeaway,
});
const contrast = (...args) => make('contrast', ...args);
const flow = (title, caption, rows, takeaway) => make('stages', title, caption, [], rows, takeaway);
const corrections = {
  en: {
    'Pshitut: Hashem’s Absolute Simplicity': figure => ({ ...figure, steps: figure.steps.map((step, i) =>
      i === 0 ? { ...step, secondary: 'Does not rely on separate faculties' } : step) }),
    'Distinguishing Realms: Physical, Spiritual, and the Divine Source': () => contrast(
      'Two dimensions of creation', 'Both dimensions are created. Hashem is their source, not another level within them.',
      ['Physical', 'Spiritual'], [[0, 'Matter that occupies space', 'Ideas that take up no physical space'], [1, 'The phone itself', 'The fact that it belongs to someone']],
      'Hashem is distinct from both created dimensions.'),
    'Shabbat: Sanctuary in Time': () => contrast(
      'One set of labors, two sanctuaries', 'The melachot connect the building of the Mishkan with the keeping of Shabbat.',
      ['Mishkan · space', 'Shabbat · time'], [[0, 'The Mishkan is a sanctuary in space.', 'Shabbat is a sanctuary in time.'], [1, 'Use the melachot to build a dwelling.', 'Refrain from those same melachot.']],
      'The lesson treats restraint as a way to build sacred time.'),
    'Neshama, Intellect, and the Physical Interface': () => make(
      'facets', 'Intellect and its physical interface', 'Three examples of the relationship explored in the lesson, rather than causes in a chain.', [],
      [[0, 'Intellect', 'Memory and thought are expressed through physical systems.'], [1, 'Memory', 'Changes in the brain can change access to memories.'], [2, 'Treatment and expectation', 'The lesson uses medication and placebo responses to discuss mind–body interaction.']],
      'This is a framework for the lesson, not a claim that belief replaces treatment.', 'Neshama and body'),
    'The Architecture of After-the-Fact Justification': () => flow(
      'Reaction → feeling → explanation', 'In this model, a convincing explanation can come last.',
      [[0, 'Kaved · automatic response', 'A bodily or defensive reaction starts before conscious interpretation.'], [0, 'Lev · feeling', 'The reaction is experienced as emotion.'], [2, 'Moach · explanation', 'The intellect looks back and supplies a story for what happened.']],
      'Check when the story appeared: it may be explaining a reaction rather than identifying its cause.'),
    'The Necessity of Divine Concealment': figure => ({ ...figure, steps: figure.steps.map((step, i) => i === 0
      ? { ...step, primary: 'Hashem’s presence is not immediately obvious', secondary: 'Hester Panim makes room for meaningful choice' } : step) }),
    'The Harmonious Interplay of Two Governance Models': () => make(
      'facets', 'Two modes at work at the same time', 'These describe different aspects of the same history, not successive stages.', [],
      [[0, 'Hanagat Mishpat · justice', 'Our choices matter and shape what happens.'], [1, 'Hanagat HaYichud · unity', 'Creation has a purpose that is not dependent on any one choice.']],
      'We are accountable for what we choose without controlling the final outcome.', 'Divine governance'),
    'Five Pillars of Dignity: Mapping the Commandments': () => make(
      'analogy', 'Five pillars of dignity', 'The lesson reads each pair across the two tablets.', ['Pillar', 'Pair of commandments'],
      [[1, 'Existence', 'Recognize Hashem · Do not murder'], [1, 'Relationships', 'Reject idolatry · Do not commit adultery'], [1, 'Place and name', 'Do not take Hashem’s name in vain · Do not kidnap'], [1, 'Truthful testimony', 'Keep Shabbat · Do not bear false witness'], [2, 'Merit, rank, and possessions', 'Honor parents · Do not covet']],
      'Each pair names a dimension of another person’s dignity.'),
    'From Boundary to Benevolence: Protecting the Human Core': () => contrast(
      'Protect dignity, then actively care for it', 'The second step builds on the first; it does not replace it.',
      ['Hillel · do no harm', 'Rabbi Akiva · love your neighbor'], [[1, 'Do not inflict on someone else what you would hate to experience.', 'Take an active interest in what protects or strengthens their dignity.']],
      'Ask what you should refrain from doing, then what care you can offer.'),
  },
  es: {
    'Distinguiendo reinos: el físico, el espiritual y la Fuente Divina': () => contrast(
      'Dos dimensiones de la creación', 'Ambas dimensiones son creadas. Hashem es su fuente, no otro nivel dentro de ellas.',
      ['Física', 'Espiritual'], [[0, 'Materia que ocupa espacio', 'Ideas que no ocupan espacio físico'], [1, 'El teléfono', 'El hecho de que le pertenece a alguien']],
      'Hashem es distinto de ambas dimensiones creadas.'),
    'Shabat: Santuario en el tiempo': () => contrast(
      'Las mismas labores, dos santuarios', 'Las melajot vinculan la construcción del Mishkán con la observancia de Shabat.',
      ['Mishkán · espacio', 'Shabat · tiempo'], [[0, 'El Mishkán es un santuario en el espacio.', 'Shabat es un santuario en el tiempo.'], [1, 'Se usan las melajot para construir una morada.', 'Nos abstenemos de esas mismas melajot.']],
      'La lección presenta la abstención como una manera de construir tiempo sagrado.'),
    'Neshama, intelecto y la interfaz física': () => make(
      'facets', 'El intelecto y su interfaz física', 'Tres ejemplos de la relación que explora la lección, no una cadena de causas.', [],
      [[0, 'Intelecto', 'La memoria y el pensamiento se expresan a través de sistemas físicos.'], [1, 'Memoria', 'Los cambios en el cerebro pueden afectar el acceso a los recuerdos.'], [2, 'Tratamiento y expectativas', 'La lección recurre a los medicamentos y al efecto placebo para hablar de la interacción entre mente y cuerpo.']],
      'Es un marco para la lección, no una afirmación de que la creencia sustituya al tratamiento.', 'Neshama y cuerpo'),
    'La arquitectura de la justificación retrospectiva': () => flow(
      'Reacción → emoción → explicación', 'En este modelo, una explicación convincente puede aparecer al final.',
      [[0, 'Kaved · respuesta automática', 'La reacción corporal o defensiva comienza antes de la interpretación consciente.'], [0, 'Lev · emoción', 'La reacción se experimenta como una emoción.'], [2, 'Moach · explicación', 'El intelecto elabora después un relato de lo que pasó.']],
      'Fíjate cuándo apareció el relato: puede explicar una reacción sin identificar su causa.'),
    'La necesidad del ocultamiento divino': figure => ({ ...figure, steps: figure.steps.map((step, i) => i === 0
      ? { ...step, primary: 'La presencia de Hashem no es inmediatamente evidente', secondary: 'Hester Panim deja espacio para elegir' } : step) }),
    'La Interacción Armoniosa de Dos Modelos de Gobierno': () => make(
      'facets', 'Dos modos que actúan a la vez', 'Describen dos aspectos de la misma historia, no etapas sucesivas.', [],
      [[0, 'Hanagat Mishpat · justicia', 'Lo que elegimos importa e influye en lo que sucede.'], [1, 'Hanagat HaYichud · unidad', 'La creación tiene un propósito que no depende de una sola decisión.']],
      'Respondemos por lo que elegimos sin controlar el desenlace.', 'Gobierno divino'),
    'Cinco Pilares de la Dignidad: Mapeando los Mandamientos': () => make(
      'analogy', 'Cinco pilares de la dignidad', 'La lección lee cada par de mandamientos en paralelo entre las dos tablas.', ['Pilar', 'Par de mandamientos'],
      [[1, 'Existencia', 'Reconocer a Hashem · No asesinar'], [1, 'Relaciones', 'Rechazar la idolatría · No cometer adulterio'], [1, 'Lugar y nombre', 'No tomar en vano el nombre de Hashem · No secuestrar'], [1, 'Testimonio veraz', 'Guardar Shabat · No dar falso testimonio'], [2, 'Mérito, rango y posesiones', 'Honrar a los padres · No codiciar']],
      'Cada par señala una dimensión de la dignidad del prójimo.'),
    'Del Límite a la Benevolencia: Protegiendo el Núcleo Humano': () => contrast(
      'De no dañar a cuidar activamente', 'El segundo paso se apoya en el primero, no lo reemplaza.',
      ['Hillel · no dañar', 'Rabí Akiva · amar al prójimo'], [[0, 'No le hagas a otro lo que detestarías que te hicieran.', 'Busca activamente lo que pueda proteger o fortalecer su dignidad.']],
      'Pregúntate qué debes evitar y qué cuidado puedes ofrecer.'),
  },
};
export function getChapterVisual(chapter, language = 'en') {
  if (!chapter?.figure) return chapter;
  const transform = Object.hasOwn(corrections[language] ?? {}, chapter.heading) ? corrections[language][chapter.heading] : null;
  return transform ? { ...chapter, figure: transform(chapter.figure) } : chapter;
}
