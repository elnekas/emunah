const roles = {
  opening: ['Opening question', 'Pregunta inicial'], premise: ['Starting point', 'Punto de partida'],
  development: ['Development', 'Desarrollo'], tension: ['Tension', 'Tensión'],
  bridge: ['Connection', 'Conexión'], resolution: ['Resolution', 'Resolución'], takeaway: ['Takeaway', 'Idea clave'],
};
export const sceneRole = (role, language) => roles[role]?.[language === 'es' ? 1 : 0] || (language === 'es' ? 'Idea de la lección' : 'Lesson idea');
