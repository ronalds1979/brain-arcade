import { createId } from './pin';
import type { GameWithQuestions, Question } from '@/types/game';

export interface StarterTemplateMeta {
  key:
    | 'abc-fe-modulo-1'
    | 'abc-fe-modulo-2'
    | 'cosmic-trivia'
    | 'history-timeline'
    | 'code-sprint';
  title: string;
  description: string;
  category: string;
  cover_color: string;
  badge: string;
}

export const STARTER_TEMPLATES: StarterTemplateMeta[] = [
  {
    key: 'abc-fe-modulo-1',
    title: 'ABC de la Fe — Módulo 1: La Biblia y Crecimiento',
    description:
      'Curso ABC de la Fe (IEG): La Biblia, el Canon, la Oración, la Iglesia Local y el Testimonio Personal.',
    category: 'Biblia y Fe',
    cover_color: '#7c3aed',
    badge: '10 Qs · 4 Modos',
  },
  {
    key: 'abc-fe-modulo-2',
    title: 'ABC de la Fe — Módulo 2: Doctrinas Fundamentales',
    description:
      'Curso ABC de la Fe (IEG): Credos históricos, Trinidad, Salvación, Justificación, Ordenanzas y Vida Eterna.',
    category: 'Doctrina',
    cover_color: '#06b6d4',
    badge: '10 Qs · 4 Modos',
  },
  {
    key: 'cosmic-trivia',
    title: 'Cosmic Arcade Trivia',
    description: 'Space, astrophysics, and sci-fi challenges showcasing all 4 question modes.',
    category: 'Science',
    cover_color: '#7c3aed',
    badge: '4 Modes',
  },
  {
    key: 'history-timeline',
    title: 'World History Timeline',
    description: 'Chronological puzzles, landmark dates, and civilization rapid-fire.',
    category: 'History',
    cover_color: '#06b6d4',
    badge: 'Timeline',
  },
  {
    key: 'code-sprint',
    title: 'Code & Logic Sprint',
    description: 'Developer fundamentals, Big-O logic, and syntax speed trivia.',
    category: 'Computer Science',
    cover_color: '#f5a600',
    badge: 'Tech',
  },
];

export function buildStarterGame(
  key: StarterTemplateMeta['key'],
  creatorId: string
): GameWithQuestions {
  const gameId = createId('game');
  const now = new Date().toISOString();

  const makeQuestion = (
    orderIndex: number,
    partial: Omit<Question, 'id' | 'game_id' | 'order_index' | 'created_at'>
  ): Question => ({
    id: createId('q'),
    game_id: gameId,
    order_index: orderIndex,
    created_at: now,
    ...partial,
  });

  const getMeta = (templateKey: StarterTemplateMeta['key']) =>
    STARTER_TEMPLATES.find((t) => t.key === templateKey)!;

  if (key === 'abc-fe-modulo-1') {
    const meta = getMeta('abc-fe-modulo-1');
    return {
      id: gameId,
      creator_id: creatorId,
      title: meta.title,
      description: meta.description,
      category: meta.category,
      cover_color: meta.cover_color,
      is_public: false,
      created_at: now,
      updated_at: now,
      questions: [
        makeQuestion(0, {
          type: 'quiz',
          prompt: "¿Qué significan las siglas A, B y C en el curso 'ABC de la Fe'?",
          time_limit: 20,
          points_multiplier: 1,
          options: [
            { id: 'a', label: 'Aprender, Bautizarse, Crecer', colorIndex: 0 },
            { id: 'b', label: 'Amar, Bendecir, Compartir', colorIndex: 1 },
            { id: 'c', label: 'Adorar, Buscar, Cantar', colorIndex: 2 },
            { id: 'd', label: 'Alabar, Buscar, Confesar', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'a' },
        }),
        makeQuestion(1, {
          type: 'type_answer',
          prompt: '¿Cuántos libros componen el canon de la Biblia en total? (Escribe el número)',
          time_limit: 20,
          points_multiplier: 1,
          options: [],
          correct_answer: {
            acceptedAnswers: ['66', 'sesenta y seis'],
            caseSensitive: false,
          },
        }),
        makeQuestion(2, {
          type: 'quiz',
          prompt: '¿En qué tres lenguas originales fue escrita la Biblia?',
          time_limit: 20,
          points_multiplier: 1,
          options: [
            { id: 'a', label: 'Hebreo, Arameo y Griego', colorIndex: 0 },
            { id: 'b', label: 'Latín, Griego y Hebreo', colorIndex: 1 },
            { id: 'c', label: 'Arameo, Latín y Copto', colorIndex: 2 },
            { id: 'd', label: 'Hebreo, Siríaco y Latín', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'a' },
        }),
        makeQuestion(3, {
          type: 'puzzle',
          prompt: 'Ordena los primeros 4 libros del Pentateuco (Antiguo Testamento) en orden bíblico:',
          time_limit: 30,
          points_multiplier: 1,
          options: [
            { id: 'genesis', label: 'Génesis', colorIndex: 0 },
            { id: 'exodo', label: 'Éxodo', colorIndex: 1 },
            { id: 'levitico', label: 'Levítico', colorIndex: 2 },
            { id: 'numeros', label: 'Números', colorIndex: 3 },
          ],
          correct_answer: {
            orderedIds: ['genesis', 'exodo', 'levitico', 'numeros'],
          },
        }),
        makeQuestion(4, {
          type: 'quiz',
          prompt: '¿Cómo se llaman los tres primeros Evangelios (Mateo, Marcos y Lucas) por su gran parecido?',
          time_limit: 20,
          points_multiplier: 1,
          options: [
            { id: 'a', label: 'Sinópticos', colorIndex: 0 },
            { id: 'b', label: 'Apócrifos', colorIndex: 1 },
            { id: 'c', label: 'Epístolas', colorIndex: 2 },
            { id: 'd', label: 'Pentateuco', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'a' },
        }),
        makeQuestion(5, {
          type: 'true_false',
          prompt: "Los 'Profetas Mayores' se llaman así porque fueron más importantes espiritualmente que los 'Profetas Menores'.",
          time_limit: 15,
          points_multiplier: 1,
          options: [
            { id: 'true', label: 'Verdadero', colorIndex: 1 },
            { id: 'false', label: 'Falso', colorIndex: 0 },
          ],
          correct_answer: { optionId: 'false' },
        }),
        makeQuestion(6, {
          type: 'quiz',
          prompt: "Según el apartado sobre el canon bíblico, ¿qué significa el término 'apócrifo'?",
          time_limit: 20,
          points_multiplier: 1,
          options: [
            { id: 'a', label: 'Oculto o escondido', colorIndex: 0 },
            { id: 'b', label: 'Inspirado por Dios', colorIndex: 1 },
            { id: 'c', label: 'Traducido al griego', colorIndex: 2 },
            { id: 'd', label: 'Antiguo pacto', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'a' },
        }),
        makeQuestion(7, {
          type: 'puzzle',
          prompt: 'Ordena estos 4 pasos del método de la mano para conocer mejor la Biblia:',
          time_limit: 30,
          points_multiplier: 2,
          options: [
            { id: 'escuchar', label: 'Escuchar la Palabra', colorIndex: 0 },
            { id: 'leer', label: 'Leer la Palabra', colorIndex: 1 },
            { id: 'estudiar', label: 'Estudiar la Palabra', colorIndex: 2 },
            { id: 'memorizar', label: 'Memorizar la Palabra', colorIndex: 3 },
          ],
          correct_answer: {
            orderedIds: ['escuchar', 'leer', 'estudiar', 'memorizar'],
          },
        }),
        makeQuestion(8, {
          type: 'true_false',
          prompt: 'La meditación bíblica consiste en dejar la mente en blanco repitiendo un mantra, igual que la meditación oriental.',
          time_limit: 15,
          points_multiplier: 1,
          options: [
            { id: 'true', label: 'Verdadero', colorIndex: 1 },
            { id: 'false', label: 'Falso', colorIndex: 0 },
          ],
          correct_answer: { optionId: 'false' },
        }),
        makeQuestion(9, {
          type: 'type_answer',
          prompt: "Si la Palabra de Dios es nuestro alimento espiritual, ¿cuál es nuestra 'respiración espiritual'?",
          time_limit: 20,
          points_multiplier: 2,
          options: [],
          correct_answer: {
            acceptedAnswers: ['Oración', 'Oracion', 'La oración', 'La oracion'],
            caseSensitive: false,
          },
        }),
      ],
    };
  }

  if (key === 'abc-fe-modulo-2') {
    const meta = getMeta('abc-fe-modulo-2');
    return {
      id: gameId,
      creator_id: creatorId,
      title: meta.title,
      description: meta.description,
      category: meta.category,
      cover_color: meta.cover_color,
      is_public: false,
      created_at: now,
      updated_at: now,
      questions: [
        makeQuestion(0, {
          type: 'quiz',
          prompt: "Cuando los Credos antiguos mencionan 'la iglesia católica', ¿a qué se refieren?",
          time_limit: 20,
          points_multiplier: 1,
          options: [
            { id: 'a', label: 'A la iglesia universal en todos los tiempos y naciones', colorIndex: 0 },
            { id: 'b', label: 'A la iglesia católico romana', colorIndex: 1 },
            { id: 'c', label: 'Solo a la iglesia de Jerusalén', colorIndex: 2 },
            { id: 'd', label: 'A los obispos de Roma', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'a' },
        }),
        makeQuestion(1, {
          type: 'type_answer',
          prompt: '¿En qué año se convocó el Concilio de Nicea para rechazar la herejía de Arrio?',
          time_limit: 20,
          points_multiplier: 1,
          options: [],
          correct_answer: {
            acceptedAnswers: ['325', 'año 325', '325 d.c.', '325 dc'],
            caseSensitive: false,
          },
        }),
        makeQuestion(2, {
          type: 'quiz',
          prompt: '¿Qué herejía negaba que Jesús tuviera un verdadero cuerpo humano, afirmando que solo parecía ser hombre?',
          time_limit: 20,
          points_multiplier: 1,
          options: [
            { id: 'a', label: 'El gnosticismo', colorIndex: 0 },
            { id: 'b', label: 'El arrianismo', colorIndex: 1 },
            { id: 'c', label: 'El legalismo', colorIndex: 2 },
            { id: 'd', label: 'El relativismo', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'a' },
        }),
        makeQuestion(3, {
          type: 'quiz',
          prompt: 'Según Efesios 2:8-9 (pregunta directa del manual), ¿cuál de estas frases es la única correcta?',
          time_limit: 20,
          points_multiplier: 2,
          options: [
            { id: 'a', label: 'No somos salvos por obras; somos salvos por gracia', colorIndex: 0 },
            { id: 'b', label: 'No somos salvos por obras; somos salvos por fe y obras', colorIndex: 1 },
            { id: 'c', label: 'Somos salvos por nuestras buenas obras', colorIndex: 2 },
            { id: 'd', label: 'Somos salvos por guardar las tradiciones', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'a' },
        }),
        makeQuestion(4, {
          type: 'true_false',
          prompt: 'Según el manual, el Credo de Atanasio fue escrito personalmente por el mismo Atanasio.',
          time_limit: 15,
          points_multiplier: 1,
          options: [
            { id: 'true', label: 'Verdadero', colorIndex: 1 },
            { id: 'false', label: 'Falso', colorIndex: 0 },
          ],
          correct_answer: { optionId: 'false' },
        }),
        makeQuestion(5, {
          type: 'quiz',
          prompt: "¿Qué significa la palabra 'Anatema' (en hebreo 'herem', Gálatas 1:8-9)?",
          time_limit: 20,
          points_multiplier: 1,
          options: [
            { id: 'a', label: 'Dedicado para ser destruido', colorIndex: 0 },
            { id: 'b', label: 'Apartado para bendición', colorIndex: 1 },
            { id: 'c', label: 'Llamado al ministerio', colorIndex: 2 },
            { id: 'd', label: 'Escrito en piedra', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'a' },
        }),
        makeQuestion(6, {
          type: 'puzzle',
          prompt: 'Ordena la cadena de la salvación según Romanos 8:30 (de principio a fin):',
          time_limit: 30,
          points_multiplier: 2,
          options: [
            { id: 'predestino', label: 'Predestinó', colorIndex: 0 },
            { id: 'llamo', label: 'Llamó', colorIndex: 1 },
            { id: 'justifico', label: 'Justificó', colorIndex: 2 },
            { id: 'glorifico', label: 'Glorificó', colorIndex: 3 },
          ],
          correct_answer: {
            orderedIds: ['predestino', 'llamo', 'justifico', 'glorifico'],
          },
        }),
        makeQuestion(7, {
          type: 'quiz',
          prompt: 'Según Filipenses 1:1-2, ¿cuáles son los únicos dos oficiales bíblicos de la iglesia local?',
          time_limit: 20,
          points_multiplier: 1,
          options: [
            { id: 'a', label: 'Obispos (pastores/ancianos) y Diáconos', colorIndex: 0 },
            { id: 'b', label: 'Apóstoles y Profetas', colorIndex: 1 },
            { id: 'c', label: 'Sacerdotes y Levitas', colorIndex: 2 },
            { id: 'd', label: 'Cardenales y Diáconos', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'a' },
        }),
        makeQuestion(8, {
          type: 'true_false',
          prompt: 'Las dos ordenanzas del Señor enseñadas en el manual son el Bautismo (por inmersión del creyente) y la Cena del Señor.',
          time_limit: 15,
          points_multiplier: 1,
          options: [
            { id: 'true', label: 'Verdadero', colorIndex: 1 },
            { id: 'false', label: 'Falso', colorIndex: 0 },
          ],
          correct_answer: { optionId: 'true' },
        }),
        makeQuestion(9, {
          type: 'type_answer',
          prompt: 'Según Apocalipsis 20:15, ¿en qué libro están inscritos los nombres de los justos que heredan la vida eterna?',
          time_limit: 20,
          points_multiplier: 2,
          options: [],
          correct_answer: {
            acceptedAnswers: ['Libro de la Vida', 'El Libro de la Vida', 'libro de la vida', 'el libro de la vida'],
            caseSensitive: false,
          },
        }),
      ],
    };
  }

  if (key === 'history-timeline') {
    const meta = getMeta('history-timeline');
    return {
      id: gameId,
      creator_id: creatorId,
      title: meta.title,
      description: meta.description,
      category: meta.category,
      cover_color: meta.cover_color,
      is_public: false,
      created_at: now,
      updated_at: now,
      questions: [
        makeQuestion(0, {
          type: 'puzzle',
          prompt: 'Order these Space Race milestones from earliest to latest:',
          time_limit: 30,
          points_multiplier: 1,
          options: [
            { id: 'sputnik', label: 'Sputnik 1 launches into orbit', colorIndex: 0 },
            { id: 'gagarin', label: 'Yuri Gagarin orbits Earth', colorIndex: 1 },
            { id: 'apollo11', label: 'Apollo 11 Moon landing', colorIndex: 2 },
            { id: 'voyager1', label: 'Voyager 1 launches', colorIndex: 3 },
          ],
          correct_answer: {
            orderedIds: ['sputnik', 'gagarin', 'apollo11', 'voyager1'],
          },
        }),
        makeQuestion(1, {
          type: 'quiz',
          prompt: 'Which ancient civilization built Machu Picchu in the 15th century?',
          time_limit: 20,
          points_multiplier: 1,
          options: [
            { id: 'a', label: 'Maya', colorIndex: 0 },
            { id: 'b', label: 'Inca', colorIndex: 1 },
            { id: 'c', label: 'Aztec', colorIndex: 2 },
            { id: 'd', label: 'Olmec', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'b' },
        }),
        makeQuestion(2, {
          type: 'true_false',
          prompt: 'The Gutenberg printing press was invented before Christopher Columbus reached the Americas.',
          time_limit: 15,
          points_multiplier: 1,
          options: [
            { id: 'true', label: 'True', colorIndex: 1 },
            { id: 'false', label: 'False', colorIndex: 0 },
          ],
          correct_answer: { optionId: 'true' },
        }),
        makeQuestion(3, {
          type: 'type_answer',
          prompt: 'In what year did the Berlin Wall fall?',
          time_limit: 20,
          points_multiplier: 2,
          options: [],
          correct_answer: {
            acceptedAnswers: ['1989'],
            caseSensitive: false,
          },
        }),
      ],
    };
  }

  if (key === 'code-sprint') {
    const meta = getMeta('code-sprint');
    return {
      id: gameId,
      creator_id: creatorId,
      title: meta.title,
      description: meta.description,
      category: meta.category,
      cover_color: meta.cover_color,
      is_public: false,
      created_at: now,
      updated_at: now,
      questions: [
        makeQuestion(0, {
          type: 'quiz',
          prompt: 'What is the average time complexity of Binary Search on a sorted array?',
          time_limit: 20,
          points_multiplier: 1,
          options: [
            { id: 'a', label: 'O(1)', colorIndex: 0 },
            { id: 'b', label: 'O(log n)', colorIndex: 1 },
            { id: 'c', label: 'O(n)', colorIndex: 2 },
            { id: 'd', label: 'O(n log n)', colorIndex: 3 },
          ],
          correct_answer: { optionId: 'b' },
        }),
        makeQuestion(1, {
          type: 'true_false',
          prompt: 'In HTTP, status code 418 officially stands for "I\'m a teapot".',
          time_limit: 15,
          points_multiplier: 1,
          options: [
            { id: 'true', label: 'True', colorIndex: 1 },
            { id: 'false', label: 'False', colorIndex: 0 },
          ],
          correct_answer: { optionId: 'true' },
        }),
        makeQuestion(2, {
          type: 'puzzle',
          prompt: 'Order these data sizes from smallest to largest:',
          time_limit: 30,
          points_multiplier: 1,
          options: [
            { id: 'bit', label: '1 Bit', colorIndex: 0 },
            { id: 'nibble', label: '1 Nibble (4 bits)', colorIndex: 1 },
            { id: 'byte', label: '1 Byte (8 bits)', colorIndex: 2 },
            { id: 'kb', label: '1 Kilobyte', colorIndex: 3 },
          ],
          correct_answer: { orderedIds: ['bit', 'nibble', 'byte', 'kb'] },
        }),
        makeQuestion(3, {
          type: 'type_answer',
          prompt: 'Which CSS property turns an element into a flex container? (display value)',
          time_limit: 20,
          points_multiplier: 2,
          options: [],
          correct_answer: {
            acceptedAnswers: ['flex', 'display: flex', 'display:flex'],
            caseSensitive: false,
          },
        }),
      ],
    };
  }

  // Default: Cosmic Arcade Trivia
  const meta = getMeta('cosmic-trivia');
  return {
    id: gameId,
    creator_id: creatorId,
    title: meta.title,
    description: meta.description,
    category: meta.category,
    cover_color: meta.cover_color,
    is_public: false,
    created_at: now,
    updated_at: now,
    questions: [
      makeQuestion(0, {
        type: 'quiz',
        prompt: 'Which planet in our solar system has the most confirmed moons?',
        time_limit: 20,
        points_multiplier: 1,
        options: [
          { id: 'a', label: 'Jupiter', colorIndex: 0 },
          { id: 'b', label: 'Saturn', colorIndex: 1 },
          { id: 'c', label: 'Uranus', colorIndex: 2 },
          { id: 'd', label: 'Neptune', colorIndex: 3 },
        ],
        correct_answer: { optionId: 'b' },
      }),
      makeQuestion(1, {
        type: 'true_false',
        prompt: 'Light from the Sun takes roughly 8 minutes and 20 seconds to reach Earth.',
        time_limit: 15,
        points_multiplier: 1,
        options: [
          { id: 'true', label: 'True', colorIndex: 1 },
          { id: 'false', label: 'False', colorIndex: 0 },
        ],
        correct_answer: { optionId: 'true' },
      }),
      makeQuestion(2, {
        type: 'puzzle',
        prompt: 'Arrange these planets from closest to the Sun to farthest:',
        time_limit: 30,
        points_multiplier: 1,
        options: [
          { id: 'mercury', label: 'Mercury', colorIndex: 0 },
          { id: 'venus', label: 'Venus', colorIndex: 1 },
          { id: 'mars', label: 'Mars', colorIndex: 2 },
          { id: 'jupiter', label: 'Jupiter', colorIndex: 3 },
        ],
        correct_answer: { orderedIds: ['mercury', 'venus', 'mars', 'jupiter'] },
      }),
      makeQuestion(3, {
        type: 'type_answer',
        prompt: 'What is the name of the galaxy that contains our Solar System?',
        time_limit: 20,
        points_multiplier: 2,
        options: [],
        correct_answer: {
          acceptedAnswers: ['Milky Way', 'The Milky Way', 'Milky Way Galaxy'],
          caseSensitive: false,
        },
      }),
    ],
  };
}
