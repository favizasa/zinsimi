import type { AvatarCharacter, AvatarEmotion, Locale } from './types';

export const SUPPORTED_LOCALES: {
  code: Locale;
  short: string;
  label: string;
}[] = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'es', short: 'ES', label: 'Español' },
  { code: 'zh', short: 'ZH', label: '中文' },
  { code: 'hi', short: 'HI', label: 'हिन्दी' },
  { code: 'fr', short: 'FR', label: 'Français' },
];

export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: 'English',
  es: 'Spanish',
  zh: 'Mandarin Chinese (Simplified)',
  hi: 'Hindi',
  fr: 'French',
};

interface EmotionCopy {
  label: string;
  tagline: string;
}

interface TopicCopy {
  title: string;
  category: string;
  description: string;
  concepts: Record<string, string>;
}

export interface LocaleDictionary {
  badge: string;
  heroSubtitleBefore: string;
  heroSubtitleBold: string;
  heroSubtitleAfter: string;
  quickDemoBtn: string;
  step1Title: string;
  step2Title: string;
  loadingTopics: string;
  sparksStartBefore: string;
  sparksStartBold: string;
  sparksStartMiddle: string;
  sparksToolsBold: string;
  startTeachingBtn: (name: string) => string;
  wakingApprentice: string;
  characters: Record<AvatarCharacter, { name: string; role: string }>;
  colorLabel: (char: AvatarCharacter, name: string) => string;
  difficulty: Record<string, string>;
  topicsBySlug: Record<string, TopicCopy>;
  emotions: Record<AvatarEmotion, EmotionCopy>;
  arena: {
    teachingTo: string;
    sparks: string;
    streak: string;
    changeTopic: string;
    examStatus: (name: string) => string;
    thinkingStatus: (name: string) => string;
    intelligenceLevel: string;
    confusionLevel: string;
    toolsHeader: string;
    lupaName: string;
    lupaCost: string;
    bombillaName: string;
    bombillaCost: string;
    palaName: string;
    palaCost: string;
    ringBellBtn: (name: string) => string;
    takingExamBtn: string;
    freeBadge: string;
    errorFoundIn: (key: string) => string;
    believedLabel: (name: string) => string;
    diagnosisLabel: string;
    intelligenceDelta: string;
    confusionDelta: string;
    sparksDelta: string;
    takingNotes: (name: string) => string;
    inputPlaceholder: (topicTitle: string, name: string) => string;
    teachBtn: string;
    overwhelmTip: (name: string) => string;
    examPassedBadge: string;
    examFailedBadge: string;
    examScoreTitle: (score: number, total: number) => string;
    answeredLabel: (name: string) => string;
    tutorFeedbackLabel: string;
    keepTeachingBtn: string;
    chooseAnotherTopicBtn: string;
  };
  toolsApi: {
    notEnoughSparks: (cost: number, current: number) => string;
    lupaTitle: string;
    lupaEmpty: string;
    lupaFilled: string;
    bombillaTitle: string;
    bombillaWrong: (key: string) => string;
    bombillaMissing: (label: string) => string;
    bombillaDoneTitle: string;
    bombillaDoneHint: string;
    palaCleanTitle: string;
    palaCleanMsg: string;
    palaFoundTitle: string;
    palaFoundMsg: string;
  };
}

export const TRANSLATIONS: Record<Locale, LocaleDictionary> = {
  en: {
    badge: 'ConstructEd 2026 · Protégé Effect + Dual-Brain AI',
    heroSubtitleBefore: "Don't ask AI for answers: ",
    heroSubtitleBold: 'teach it yourself from scratch',
    heroSubtitleAfter:
      '. Your apprentice only knows what you explain — if you make mistakes, it gets confused; if you master the topic, it unlocks PRO Mode and passes the exam.',
    quickDemoBtn: '1-Click Quick Demo',
    step1Title: '1. Choose & customize your apprentice',
    step2Title: '2. Select what you will teach today',
    loadingTopics: 'Loading verified curriculum from Supabase...',
    sparksStartBefore: 'You start with ',
    sparksStartBold: '30 Sparks ⚡',
    sparksStartMiddle: ' free to use ',
    sparksToolsBold: 'Magnifier, Lightbulb & Shovel',
    startTeachingBtn: (name) => `Start Teaching ${name}!`,
    wakingApprentice: 'Waking up apprentice...',
    characters: {
      alex: { name: 'Alex', role: 'Curious learner' },
      sani: { name: 'Sani', role: 'Diligent note-taker' },
      duck: { name: 'Duck', role: 'Gender-neutral mascot' },
    },
    colorLabel: (char, name) =>
      char === 'duck' ? "Duck's feather color" : `${name}'s skin tone`,
    difficulty: {
      basico: 'Beginner',
      intermedio: 'Intermediate',
      avanzado: 'Advanced',
    },
    topicsBySlug: {
      'recursividad-pila': {
        title: 'Recursion & The Call Stack',
        category: 'Programming & Logic',
        description:
          'Teach your apprentice how a function calls itself safely without blowing up memory (Stack Overflow).',
        concepts: {
          autollamada: 'Self-Call',
          caso_base: 'Base Case',
          paso_recursivo: 'Recursive Step',
          call_stack: 'Call Stack & Stack Overflow',
        },
      },
      'busqueda-binaria-logaritmos': {
        title: 'Binary Search & O(log n) Logarithms',
        category: 'Algorithms & Math',
        description:
          'Explain how halving a problem uses base-2 logarithms to search thousands of items in just a few steps.',
        concepts: {
          requisito_orden: 'Sorted Data',
          mitad_descarte: 'Divide & Discard',
          logaritmo_base_2: 'Base-2 Logarithm Link',
          comparacion_lineal: 'Advantage over O(n)',
        },
      },
      'memoria-valor-referencia': {
        title: 'Memory: Pass by Value vs. Reference',
        category: 'Architecture & Data',
        description:
          'Help your apprentice visualize memory boxes, addresses, and why mutating an object sometimes alters the original.',
        concepts: {
          paso_valor: 'Pass by Value',
          paso_referencia: 'Pass by Reference / Pointer',
          stack_vs_heap: 'Primitives vs. Objects',
          efecto_secundario: 'Mutation Risk',
        },
      },
    },
    emotions: {
      aburrido: { label: 'Bored', tagline: 'Waiting for you to start explaining...' },
      miedoso: { label: 'Nervous', tagline: 'Anxious about not knowing the topic!' },
      abrumado: { label: 'Overwhelmed', tagline: 'Too much information all at once!' },
      confundido: { label: 'Confused', tagline: 'Something in its memory does not add up...' },
      pensativo: { label: 'Thoughtful', tagline: 'Connecting ideas inside its head...' },
      aprendiendo: { label: 'Learning', tagline: 'Taking notes at full speed!' },
      kawaii: { label: 'Kawaii', tagline: 'Loves how clearly you explain!' },
      erudito: { label: 'Scholar', tagline: 'Smart glasses active: structured thinking.' },
      inteligente_pro: { label: 'Smart PRO', tagline: 'PRO Thinking Mode unlocked!' },
    },
    arena: {
      teachingTo: 'Teaching',
      sparks: 'Sparks',
      streak: 'Streak',
      changeTopic: 'Change Topic',
      examStatus: (name) => `${name} is taking the exam using only what you taught...`,
      thinkingStatus: (name) => `${name} is processing your explanation...`,
      intelligenceLevel: 'Intelligence Level',
      confusionLevel: 'Confusion Level',
      toolsHeader: 'Tutor Tools (Redeemable with Earned Sparks)',
      lupaName: 'Magnifier',
      lupaCost: '10 ⚡ Notes',
      bombillaName: 'Lightbulb',
      bombillaCost: '15 ⚡ Hint',
      palaName: 'Shovel',
      palaCost: '20 ⚡ Dig',
      ringBellBtn: (name) => `Ring the School Bell · Send ${name} to Exam`,
      takingExamBtn: 'Taking Final Exam...',
      freeBadge: 'Free',
      errorFoundIn: (key) => `Misconception found in [${key}]`,
      believedLabel: (name) => `${name} believed:`,
      diagnosisLabel: 'Diagnosis:',
      intelligenceDelta: 'Intelligence',
      confusionDelta: 'Confusion',
      sparksDelta: 'Sparks',
      takingNotes: (name) => `${name} is writing notes and thinking...`,
      inputPlaceholder: (topicTitle, name) =>
        `Explain "${topicTitle}" to ${name} in your own words with examples... (Press Enter to send)`,
      teachBtn: 'Teach',
      overwhelmTip: (name) =>
        `Tip: Sending huge walls of text at once can overwhelm ${name}. Go step by step!`,
      examPassedBadge: 'Exam Passed! PRO Mode',
      examFailedBadge: 'Needs Reinforcement',
      examScoreTitle: (score, total) => `Score: ${score} / ${total}`,
      answeredLabel: (name) => `${name} answered:`,
      tutorFeedbackLabel: 'Feedback for you:',
      keepTeachingBtn: 'Keep Teaching',
      chooseAnotherTopicBtn: 'Choose Another Topic',
    },
    toolsApi: {
      notEnoughSparks: (cost, current) =>
        `You need ${cost} sparks to use this tool (you have ${current}). Explain a concept clearly to earn more!`,
      lupaTitle: "Apprentice's Notebook (Magnifier)",
      lupaEmpty: 'The notebook is still blank. Start by explaining the core concept!',
      lupaFilled: 'Here is exactly what your apprentice currently has written in its memory:',
      bombillaTitle: 'Idea Spark (Lightbulb)',
      bombillaWrong: (key) =>
        `Your apprentice stored a twisted idea about "${key}". Clarify it with a concrete example or use the Shovel to dig up the exact error.`,
      bombillaMissing: (label) =>
        `Your apprentice still hasn't grasped "${label}". Try explaining it in your own words with a short example.`,
      bombillaDoneTitle: 'All Concepts Covered!',
      bombillaDoneHint:
        'Your apprentice already covered all key concepts for this topic. Ring the School Bell to start the exam! (0 sparks charged).',
      palaCleanTitle: 'Clean Excavation (Shovel)',
      palaCleanMsg:
        'Good news! You dug through your apprentice’s memory and found zero buried misconceptions. No sparks were charged.',
      palaFoundTitle: 'Misconceptions Unearthed! (Shovel)',
      palaFoundMsg:
        'You found exactly what your apprentice misunderstood. Re-explain these points to fix them:',
    },
  },

  es: {
    badge: 'ConstructEd 2026 · Efecto Protégé + Cerebro Dividido',
    heroSubtitleBefore: 'No le pidas respuestas a la IA: ',
    heroSubtitleBold: 'enséñale tú desde cero',
    heroSubtitleAfter:
      '. Tu aprendiz solo sabe lo que le explicas — si fallas, se confunde; si dominas el tema, desbloquea su Modo PRO y aprueba el examen.',
    quickDemoBtn: 'Demo Rápida en 1 Clic',
    step1Title: '1. Elige y personaliza a tu aprendiz',
    step2Title: '2. Selecciona qué le vas a enseñar hoy',
    loadingTopics: 'Cargando temario verificado desde Supabase...',
    sparksStartBefore: 'Arrancas con ',
    sparksStartBold: '30 Chispas ⚡',
    sparksStartMiddle: ' gratis para usar ',
    sparksToolsBold: 'Lupa, Bombilla y Pala',
    startTeachingBtn: (name) => `¡Empezar a Enseñar a ${name}!`,
    wakingApprentice: 'Despertando aprendiz...',
    characters: {
      alex: { name: 'Alex', role: 'Aprendiz curioso' },
      sani: { name: 'Sani', role: 'Aprendiz aplicada' },
      duck: { name: 'Pato', role: 'Mascota sin género' },
    },
    colorLabel: (char, name) =>
      char === 'duck' ? 'Color de plumaje del Pato' : `Tono de piel de ${name}`,
    difficulty: {
      basico: 'Básico',
      intermedio: 'Intermedio',
      avanzado: 'Avanzado',
    },
    topicsBySlug: {
      'recursividad-pila': {
        title: 'Recursividad y Pila de Llamadas',
        category: 'Programación y Lógica',
        description:
          'Enséñale a tu aprendiz cómo una función se llama a sí misma sin explotar la memoria (Stack Overflow).',
        concepts: {
          autollamada: 'Autollamada',
          caso_base: 'Caso Base',
          paso_recursivo: 'Paso Recursivo',
          call_stack: 'Pila de Llamadas y Stack Overflow',
        },
      },
      'busqueda-binaria-logaritmos': {
        title: 'Búsqueda Binaria y Logaritmos O(log n)',
        category: 'Algoritmos y Logaritmos',
        description:
          'Explica cómo partir un problema a la mitad usa logaritmos base 2 para buscar miles de datos en pocos pasos.',
        concepts: {
          requisito_orden: 'Datos Ordenados',
          mitad_descarte: 'Dividir y Descartar',
          logaritmo_base_2: 'Relación con Logaritmo Base 2',
          comparacion_lineal: 'Ventaja frente a O(n)',
        },
      },
      'memoria-valor-referencia': {
        title: 'Memoria: Paso por Valor vs. Referencia',
        category: 'Arquitectura y Estructuras',
        description:
          'Ayuda a tu aprendiz a entender cajitas de memoria, direcciones y por qué modificar un objeto a veces cambia el original.',
        concepts: {
          paso_valor: 'Paso por Valor',
          paso_referencia: 'Paso por Referencia / Puntero',
          stack_vs_heap: 'Tipos Primitivos vs Objetos',
          efecto_secundario: 'Riesgo de Mutación',
        },
      },
    },
    emotions: {
      aburrido: { label: 'Aburrido', tagline: 'Esperando que empieces a explicar...' },
      miedoso: { label: 'Miedoso', tagline: '¡Nervioso por no dominar el tema!' },
      abrumado: { label: 'Abrumado', tagline: '¡Demasiada información de golpe!' },
      confundido: { label: 'Confundido', tagline: 'Algo en su memoria no cuadra...' },
      pensativo: { label: 'Pensativo', tagline: 'Conectando ideas en su cabeza...' },
      aprendiendo: { label: 'Aprendiendo', tagline: '¡Tomando notas a toda velocidad!' },
      kawaii: { label: 'Kawaii', tagline: '¡Le encanta cómo le explicas!' },
      erudito: { label: 'Erudito', tagline: 'Lentes activados: pensamiento estructurado.' },
      inteligente_pro: { label: 'Inteligente PRO', tagline: '¡Modo Pensamiento PRO desbloqueado!' },
    },
    arena: {
      teachingTo: 'Enseñando a',
      sparks: 'Chispas',
      streak: 'Racha',
      changeTopic: 'Cambiar Tema',
      examStatus: (name) => `${name} está rindiendo el examen usando solo lo que le enseñaste...`,
      thinkingStatus: (name) => `${name} está procesando tu explicación...`,
      intelligenceLevel: 'Nivel de Inteligencia',
      confusionLevel: 'Nivel de Confusión',
      toolsHeader: 'Herramientas del Tutor (Canjeables con Chispas)',
      lupaName: 'Lupa',
      lupaCost: '10 ⚡ Notas',
      bombillaName: 'Bombilla',
      bombillaCost: '15 ⚡ Pista',
      palaName: 'Pala',
      palaCost: '20 ⚡ Excavar',
      ringBellBtn: (name) => `Tocar El Timbre · Mandar a ${name} al Examen`,
      takingExamBtn: 'Rindiendo Examen...',
      freeBadge: 'Gratis',
      errorFoundIn: (key) => `Error encontrado en [${key}]`,
      believedLabel: (name) => `${name} creyó:`,
      diagnosisLabel: 'Diagnóstico:',
      intelligenceDelta: 'Inteligencia',
      confusionDelta: 'Confusión',
      sparksDelta: 'Chispas',
      takingNotes: (name) => `${name} está anotando y pensando...`,
      inputPlaceholder: (topicTitle, name) =>
        `Explícale "${topicTitle}" a ${name} con tus propias palabras y ejemplos... (Enter para enviar)`,
      teachBtn: 'Enseñar',
      overwhelmTip: (name) =>
        `Tip: Si envías explicaciones muy largas de golpe, ${name} se puede abrumar. ¡Ve paso a paso!`,
      examPassedBadge: '¡Examen Aprobado! Modo PRO',
      examFailedBadge: 'Aún falta reforzar',
      examScoreTitle: (score, total) => `Resultado: ${score} / ${total}`,
      answeredLabel: (name) => `${name} respondió:`,
      tutorFeedbackLabel: 'Diagnóstico para ti:',
      keepTeachingBtn: 'Seguir Enseñando',
      chooseAnotherTopicBtn: 'Elegir Otro Tema',
    },
    toolsApi: {
      notEnoughSparks: (cost, current) =>
        `Necesitas ${cost} chispas para usar esta herramienta (tienes ${current}). ¡Explica un concepto bien para ganar más!`,
      lupaTitle: 'Cuaderno del Aprendiz (Lupa)',
      lupaEmpty: 'El cuaderno todavía está en blanco. ¡Empieza explicándole el concepto básico!',
      lupaFilled: 'Esto es exactamente lo que tu aprendiz tiene anotado en su mente ahora mismo:',
      bombillaTitle: 'Chispa de Idea (Bombilla)',
      bombillaWrong: (key) =>
        `Parece que tu aprendiz guardó una idea torcida sobre "${key}". Prueba aclarar ese punto con un ejemplo concreto o usa La Pala para excavar el error exacto.`,
      bombillaMissing: (label) =>
        `Tu aprendiz todavía no tiene claro el concepto de "${label}". Intenta explicárselo con tus propias palabras y un ejemplo corto.`,
      bombillaDoneTitle: '¡Todo cubierto!',
      bombillaDoneHint:
        'Tu aprendiz ya cubrió todos los conceptos clave de este tema. ¡Ya puedes tocar El Timbre y mandarlo al examen! (No se cobraron chispas).',
      palaCleanTitle: 'Excavación Limpia (La Pala)',
      palaCleanMsg:
        '¡Buenas noticias! Excavaste en la mente de tu aprendiz y no hay errores conceptuales enterrados. No se cobraron chispas.',
      palaFoundTitle: '¡Errores Desenterrados! (La Pala)',
      palaFoundMsg:
        'Encontraste exactamente qué entendió mal tu aprendiz. Explícale de nuevo estos puntos para corregirlo:',
    },
  },

  zh: {
    badge: 'ConstructEd 2026 · 费曼学习法 + 双脑AI架构',
    heroSubtitleBefore: '不要直接向AI索要答案：',
    heroSubtitleBold: '从零开始由你来教它',
    heroSubtitleAfter:
      '。你的学徒只懂得你教给它的知识——如果你讲错了，它会陷入困惑；如果你讲透了，它将解锁PRO模式并通过考试。',
    quickDemoBtn: '一键快速演示',
    step1Title: '1. 选择并自定义你的学徒',
    step2Title: '2. 选择今天要教授的课题',
    loadingTopics: '正在从 Supabase 加载课程...',
    sparksStartBefore: '开局免费获得 ',
    sparksStartBold: '30 灵感火花 ⚡',
    sparksStartMiddle: ' 可使用 ',
    sparksToolsBold: '放大镜、灯泡与铁铲',
    startTeachingBtn: (name) => `开始教导 ${name}！`,
    wakingApprentice: '正在唤醒学徒...',
    characters: {
      alex: { name: 'Alex', role: '好奇的学徒' },
      sani: { name: 'Sani', role: '认真的笔记达人' },
      duck: { name: '小鸭', role: '无性别萌宠' },
    },
    colorLabel: (char, name) =>
      char === 'duck' ? '小鸭羽毛颜色' : `${name} 的肤色`,
    difficulty: {
      basico: '初级',
      intermedio: '中级',
      avanzado: '高级',
    },
    topicsBySlug: {
      'recursividad-pila': {
        title: '递归与调用栈 (Call Stack)',
        category: '编程与逻辑',
        description: '教会你的学徒函数如何安全地调用自身，而不会导致内存溢出 (Stack Overflow)。',
        concepts: {
          autollamada: '自我调用',
          caso_base: '基准条件',
          paso_recursivo: '递归步骤',
          call_stack: '调用栈与栈溢出',
        },
      },
      'busqueda-binaria-logaritmos': {
        title: '二分查找与对数复杂度 O(log n)',
        category: '算法与数学',
        description: '解释如何通过不断折半利用以2为底的对数，在几步内搜索数千条数据。',
        concepts: {
          requisito_orden: '有序数据',
          mitad_descarte: '折半排除',
          logaritmo_base_2: '以2为底的对数关系',
          comparacion_lineal: '相比 O(n) 的优势',
        },
      },
      'memoria-valor-referencia': {
        title: '内存：值传递 vs 引用传递',
        category: '计算机架构',
        description: '帮助学徒理解内存盒子与地址，以及为什么修改对象有时会改变原始数据。',
        concepts: {
          paso_valor: '按值传递',
          paso_referencia: '按引用/指针传递',
          stack_vs_heap: '基本类型 vs 对象',
          efecto_secundario: '意外修改风险',
        },
      },
    },
    emotions: {
      aburrido: { label: '无聊', tagline: '正在等你开始讲解...' },
      miedoso: { label: '紧张', tagline: '因为还没学会而感到不安！' },
      abrumado: { label: '不知所措', tagline: '一次性输入太多信息啦！' },
      confundido: { label: '困惑', tagline: '脑海里的概念好像冲突了...' },
      pensativo: { label: '思考中', tagline: '正在大脑里串联知识...' },
      aprendiendo: { label: '学习中', tagline: '正在飞速记笔记！' },
      kawaii: { label: '开心萌化', tagline: '超喜欢你清晰生动的讲解！' },
      erudito: { label: '学者模式', tagline: '智慧眼镜已激活：逻辑清晰。' },
      inteligente_pro: { label: '智者 PRO', tagline: 'PRO 思维模式已解锁！' },
    },
    arena: {
      teachingTo: '正在教导',
      sparks: '火花',
      streak: '连击',
      changeTopic: '切换课题',
      examStatus: (name) => `${name} 正在仅凭你教的知识参加考试...`,
      thinkingStatus: (name) => `${name} 正在消化你的讲解...`,
      intelligenceLevel: '理解度',
      confusionLevel: '困惑度',
      toolsHeader: '导师工具（使用赚取的火花兑换）',
      lupaName: '放大镜',
      lupaCost: '10 ⚡ 笔记',
      bombillaName: '灯泡',
      bombillaCost: '15 ⚡ 提示',
      palaName: '铁铲',
      palaCost: '20 ⚡ 排错',
      ringBellBtn: (name) => `敲响考铃 · 送 ${name} 参加考试`,
      takingExamBtn: '正在参加考试...',
      freeBadge: '免费',
      errorFoundIn: (key) => `在 [${key}] 中发现误解`,
      believedLabel: (name) => `${name} 误以为：`,
      diagnosisLabel: '诊断：',
      intelligenceDelta: '理解度',
      confusionDelta: '困惑度',
      sparksDelta: '火花',
      takingNotes: (name) => `${name} 正在记笔记并思考...`,
      inputPlaceholder: (topicTitle, name) =>
        `用你自己的话和例子向 ${name} 解释“${topicTitle}”...（按 Enter 发送）`,
      teachBtn: '教导',
      overwhelmTip: (name) =>
        `提示：一次发送太长的文字会让 ${name} 感到吃力，请循序渐进！`,
      examPassedBadge: '考试通过！PRO 模式',
      examFailedBadge: '仍需巩固',
      examScoreTitle: (score, total) => `得分：${score} / ${total}`,
      answeredLabel: (name) => `${name} 回答：`,
      tutorFeedbackLabel: '给你的教学反馈：',
      keepTeachingBtn: '继续教导',
      chooseAnotherTopicBtn: '选择其他课题',
    },
    toolsApi: {
      notEnoughSparks: (cost, current) =>
        `使用此工具需要 ${cost} 颗火花（当前拥有 ${current} 颗）。清晰讲解概念即可赚取更多火花！`,
      lupaTitle: '学徒笔记本（放大镜）',
      lupaEmpty: '笔记本还是空白的，先从基础概念开始讲解吧！',
      lupaFilled: '以下是你的学徒目前脑海中记录的笔记：',
      bombillaTitle: '灵感提示（灯泡）',
      bombillaWrong: (key) =>
        `你的学徒对“${key}”存有错误理解。试着用具体例子澄清，或使用铁铲挖掘具体错误。`,
      bombillaMissing: (label) =>
        `你的学徒还没有掌握“${label}”。试着用简短的例子向它解释。`,
      bombillaDoneTitle: '所有核心概念已掌握！',
      bombillaDoneHint: '你的学徒已经掌握了本课题的所有关键点，现在可以敲响考铃参加考试了！（未扣除火花）。',
      palaCleanTitle: '记忆干净（铁铲）',
      palaCleanMsg: '好消息！学徒脑海中没有埋藏任何错误概念，本次未扣除火花。',
      palaFoundTitle: '挖出误解！（铁铲）',
      palaFoundMsg: '已定位学徒理解出错的地方，请重新讲解以下几点来纠正它：',
    },
  },

  hi: {
    badge: 'ConstructEd 2026 · प्रोटेजे प्रभाव + डुअल-ब्रेन AI',
    heroSubtitleBefore: 'AI से उत्तर मत माँगिए: ',
    heroSubtitleBold: 'उसे शुरुआत से खुद पढ़ाइए',
    heroSubtitleAfter:
      '। आपका शिष्य केवल वही जानता है जो आप समझाते हैं — गलती होने पर वह भ्रमित होता है; विषय समझाने पर PRO मोड खुलता है और वह परीक्षा पास करता है।',
    quickDemoBtn: '1-क्लिक त्वरित डेमो',
    step1Title: '1. अपना शिष्य चुनें और सजाएँ',
    step2Title: '2. आज पढ़ाने के लिए विषय चुनें',
    loadingTopics: 'Supabase से पाठ्यक्रम लोड हो रहा है...',
    sparksStartBefore: 'आपको शुरुआत में ',
    sparksStartBold: '30 स्पार्क्स ⚡',
    sparksStartMiddle: ' मुफ़्त मिलते हैं — ',
    sparksToolsBold: 'आवर्धक, बल्ब और फावड़ा',
    startTeachingBtn: (name) => `${name} को पढ़ाना शुरू करें!`,
    wakingApprentice: 'शिष्य को जगाया जा रहा है...',
    characters: {
      alex: { name: 'Alex', role: 'जिज्ञासु शिक्षार्थी' },
      sani: { name: 'Sani', role: 'मेहनती नोट्स लेने वाली' },
      duck: { name: 'बत्तख', role: 'प्यारा शुभंकर' },
    },
    colorLabel: (char, name) =>
      char === 'duck' ? 'बत्तख के पंखों का रंग' : `${name} की त्वचा का रंग`,
    difficulty: {
      basico: 'आसान',
      intermedio: 'मध्यम',
      avanzado: 'कठिन',
    },
    topicsBySlug: {
      'recursividad-pila': {
        title: 'रिकर्शन और कॉल स्टैक (Call Stack)',
        category: 'प्रोग्रामिंग और तर्क',
        description:
          'अपने शिष्य को सिखाएँ कि कोई फ़ंक्शन मेमोरी भरे बिना (Stack Overflow) खुद को कैसे कॉल करता है।',
        concepts: {
          autollamada: 'स्व-कॉल (Self-Call)',
          caso_base: 'बेस केस (Base Case)',
          paso_recursivo: 'रिकर्सिव चरण',
          call_stack: 'कॉल स्टैक और स्टैक ओवरफ़्लो',
        },
      },
      'busqueda-binaria-logaritmos': {
        title: 'बाइनरी सर्च और O(log n) लॉगरिदम',
        category: 'एल्गोरिदम और गणित',
        description:
          'समझाएँ कि सूची को आधा-आधा बाँटकर बेस-2 लॉगरिदम से हज़ारों डेटा कुछ ही कदमों में कैसे खोजे जाते हैं।',
        concepts: {
          requisito_orden: 'क्रमबद्ध डेटा (Sorted)',
          mitad_descarte: 'आधा बाँटना और छोड़ना',
          logaritmo_base_2: 'बेस-2 लॉगरिदम संबंध',
          comparacion_lineal: 'O(n) से बेहतर गति',
        },
      },
      'memoria-valor-referencia': {
        title: 'मेमोरी: पास बाय वैल्यू बनाम रेफ़रेंस',
        category: 'आर्किटेक्चर और डेटा',
        description:
          'समझाएँ कि ऑब्जेक्ट बदलने पर कभी-कभी मूल डेटा क्यों बदल जाता है।',
        concepts: {
          paso_valor: 'पास बाय वैल्यू',
          paso_referencia: 'पास बाय रेफ़रेंस / पॉइंटर',
          stack_vs_heap: 'प्रिमिटिव बनाम ऑब्जेक्ट',
          efecto_secundario: 'म्यूटेशन जोखिम',
        },
      },
    },
    emotions: {
      aburrido: { label: 'ऊबा हुआ', tagline: 'आपके समझाने का इंतज़ार कर रहा है...' },
      miedoso: { label: 'घबराया हुआ', tagline: 'विषय न आने से थोड़ा डरा हुआ!' },
      abrumado: { label: 'बोझिल', tagline: 'एक साथ बहुत ज़्यादा जानकारी!' },
      confundido: { label: 'भ्रमित', tagline: 'दिमाग़ में कुछ बातें उलझ गई हैं...' },
      pensativo: { label: 'विचारमग्न', tagline: 'विचारों को आपस में जोड़ रहा है...' },
      aprendiendo: { label: 'सीख रहा है', tagline: 'तेज़ी से नोट्स लिख रहा है!' },
      kawaii: { label: 'कवाई (खुश)', tagline: 'आपका समझाने का तरीका बहुत पसंद आया!' },
      erudito: { label: 'विद्वान', tagline: 'स्मार्ट चश्मा सक्रिय: व्यवस्थित सोच।' },
      inteligente_pro: { label: 'स्मार्ट PRO', tagline: 'PRO थिंकिंग मोड अनलॉक!' },
    },
    arena: {
      teachingTo: 'पढ़ा रहे हैं:',
      sparks: 'स्पार्क्स',
      streak: 'लगातार सही',
      changeTopic: 'विषय बदलें',
      examStatus: (name) => `${name} केवल आपके सिखाए ज्ञान से परीक्षा दे रहा है...`,
      thinkingStatus: (name) => `${name} आपकी बात समझ रहा है...`,
      intelligenceLevel: 'बुद्धिमत्ता स्तर',
      confusionLevel: 'भ्रम स्तर',
      toolsHeader: 'शिक्षक उपकरण (स्पार्क्स से उपयोग करें)',
      lupaName: 'आवर्धक',
      lupaCost: '10 ⚡ नोट्स',
      bombillaName: 'बल्ब',
      bombillaCost: '15 ⚡ संकेत',
      palaName: 'फावड़ा',
      palaCost: '20 ⚡ खुदाई',
      ringBellBtn: (name) => `घंटी बजाएँ · ${name} को परीक्षा में भेजें`,
      takingExamBtn: 'परीक्षा चल रही है...',
      freeBadge: 'मुफ़्त',
      errorFoundIn: (key) => `[${key}] में ग़लतफ़हमी मिली`,
      believedLabel: (name) => `${name} ने समझा:`,
      diagnosisLabel: 'सुधार सुझाव:',
      intelligenceDelta: 'बुद्धिमत्ता',
      confusionDelta: 'भ्रम',
      sparksDelta: 'स्पार्क्स',
      takingNotes: (name) => `${name} नोट्स लिख रहा है और सोच रहा है...`,
      inputPlaceholder: (topicTitle, name) =>
        `अपने शब्दों और उदाहरणों से ${name} को "${topicTitle}" समझाएँ... (भेजने के लिए Enter दबाएँ)`,
      teachBtn: 'सिखाएँ',
      overwhelmTip: (name) =>
        `सुझाव: एक साथ बहुत लंबा पाठ भेजने से ${name} घबरा सकता है। धीरे-धीरे समझाएँ!`,
      examPassedBadge: 'परीक्षा पास! PRO मोड',
      examFailedBadge: 'और अभ्यास ज़रूरी है',
      examScoreTitle: (score, total) => `अंक: ${score} / ${total}`,
      answeredLabel: (name) => `${name} का उत्तर:`,
      tutorFeedbackLabel: 'आपके लिए फीडबैक:',
      keepTeachingBtn: 'पढ़ाना जारी रखें',
      chooseAnotherTopicBtn: 'दूसरा विषय चुनें',
    },
    toolsApi: {
      notEnoughSparks: (cost, current) =>
        `इस उपकरण के लिए ${cost} स्पार्क्स चाहिए (आपके पास ${current} हैं)। सही समझाकर और स्पार्क्स कमाएँ!`,
      lupaTitle: 'शिष्य की नोटबुक (आवर्धक)',
      lupaEmpty: 'नोटबुक अभी खाली है। बुनियादी अवधारणा समझाकर शुरुआत करें!',
      lupaFilled: 'आपके शिष्य की याददाश्त में अभी यह लिखा है:',
      bombillaTitle: 'विचार संकेत (बल्ब)',
      bombillaWrong: (key) =>
        `आपके शिष्य ने "${key}" के बारे में ग़लत बात याद कर ली है। उदाहरण देकर स्पष्ट करें या फावड़े से ग़लती देखें।`,
      bombillaMissing: (label) =>
        `आपके शिष्य ने अभी "${label}" नहीं समझा है। छोटे उदाहरण के साथ समझाएँ।`,
      bombillaDoneTitle: 'सभी अवधारणाएँ पूरी!',
      bombillaDoneHint:
        'आपके शिष्य ने सभी मुख्य बिंदु सीख लिए हैं। अब घंटी बजाकर परीक्षा लें! (0 स्पार्क्स लगे)।',
      palaCleanTitle: 'साफ़ खुदाई (फावड़ा)',
      palaCleanMsg: 'अच्छी खबर! शिष्य की याददाश्त में कोई ग़लत अवधारणा नहीं मिली। कोई स्पार्क नहीं कटा।',
      palaFoundTitle: 'ग़लतफ़हमी मिली! (फावड़ा)',
      palaFoundMsg: 'शिष्य ने नीचे दिए गए बिंदु ग़लत समझे हैं, इन्हें दोबारा समझाएँ:',
    },
  },

  fr: {
    badge: 'ConstructEd 2026 · Effet Protégé + IA Double-Cerveau',
    heroSubtitleBefore: "Ne demandez pas les réponses à l'IA : ",
    heroSubtitleBold: 'enseignez-lui vous-même',
    heroSubtitleAfter:
      '. Votre apprenti ne sait que ce que vous lui expliquez — en cas d’erreur, il est confus ; si vous maîtrisez le sujet, il débloque le Mode PRO et réussit l’examen.',
    quickDemoBtn: 'Démo Rapide en 1 Clic',
    step1Title: '1. Choisissez et personnalisez votre apprenti',
    step2Title: '2. Sélectionnez le sujet à enseigner',
    loadingTopics: 'Chargement du programme vérifié depuis Supabase...',
    sparksStartBefore: 'Vous démarrez avec ',
    sparksStartBold: '30 Étincelles ⚡',
    sparksStartMiddle: ' offertes pour utiliser ',
    sparksToolsBold: 'Loupe, Ampoule et Pelle',
    startTeachingBtn: (name) => `Commencer à enseigner à ${name} !`,
    wakingApprentice: "Réveil de l'apprenti...",
    characters: {
      alex: { name: 'Alex', role: 'Apprenti curieux' },
      sani: { name: 'Sani', role: 'Apprentie appliquée' },
      duck: { name: 'Canard', role: 'Mascotte neutre' },
    },
    colorLabel: (char, name) =>
      char === 'duck' ? 'Couleur du plumage du Canard' : `Teint de peau de ${name}`,
    difficulty: {
      basico: 'Débutant',
      intermedio: 'Intermédiaire',
      avanzado: 'Avancé',
    },
    topicsBySlug: {
      'recursividad-pila': {
        title: "Récursivité et Pile d'Appels (Call Stack)",
        category: 'Programmation & Logique',
        description:
          "Apprenez à votre élève comment une fonction s'appelle elle-même sans saturer la mémoire (Stack Overflow).",
        concepts: {
          autollamada: 'Auto-appel',
          caso_base: 'Cas de Base',
          paso_recursivo: 'Étape Récursive',
          call_stack: "Pile d'Appels & Stack Overflow",
        },
      },
      'busqueda-binaria-logaritmos': {
        title: 'Recherche Binaire et Logarithmes O(log n)',
        category: 'Algorithmes & Maths',
        description:
          'Expliquez comment diviser un problème par deux utilise les logarithmes en base 2 pour chercher rapidement.',
        concepts: {
          requisito_orden: 'Données Triées',
          mitad_descarte: 'Diviser et Écarter',
          logaritmo_base_2: 'Logarithme Base 2',
          comparacion_lineal: 'Avantage face à O(n)',
        },
      },
      'memoria-valor-referencia': {
        title: 'Mémoire : Passage par Valeur vs Référence',
        category: 'Architecture & Données',
        description:
          'Aidez votre apprenti à comprendre les cases mémoire et pourquoi modifier un objet change parfois l’original.',
        concepts: {
          paso_valor: 'Passage par Valeur',
          paso_referencia: 'Passage par Référence / Pointeur',
          stack_vs_heap: 'Primitives vs Objets',
          efecto_secundario: 'Risque de Mutation',
        },
      },
    },
    emotions: {
      aburrido: { label: 'Ennuyé', tagline: 'Attend que vous commenciez à expliquer...' },
      miedoso: { label: 'Nerveux', tagline: 'Stressé de ne pas maîtriser le sujet !' },
      abrumado: { label: 'Submergé', tagline: "Trop d'informations d'un seul coup !" },
      confundido: { label: 'Confus', tagline: 'Quelque chose cloche dans sa mémoire...' },
      pensativo: { label: 'Pensif', tagline: 'Relie les idées dans sa tête...' },
      aprendiendo: { label: 'Apprend', tagline: 'Prend des notes à toute vitesse !' },
      kawaii: { label: 'Kawaii', tagline: 'Adore la clarté de vos explications !' },
      erudito: { label: 'Érudit', tagline: 'Lunettes activées : pensée structurée.' },
      inteligente_pro: { label: 'Intelligent PRO', tagline: 'Mode Pensée PRO débloqué !' },
    },
    arena: {
      teachingTo: 'Enseigne à',
      sparks: 'Étincelles',
      streak: 'Série',
      changeTopic: 'Changer de Sujet',
      examStatus: (name) => `${name} passe l'examen avec uniquement ce que vous avez enseigné...`,
      thinkingStatus: (name) => `${name} analyse votre explication...`,
      intelligenceLevel: "Niveau d'Intelligence",
      confusionLevel: 'Niveau de Confusion',
      toolsHeader: 'Outils du Tuteur (Échangeables avec vos Étincelles)',
      lupaName: 'Loupe',
      lupaCost: '10 ⚡ Notes',
      bombillaName: 'Ampoule',
      bombillaCost: '15 ⚡ Indice',
      palaName: 'Pelle',
      palaCost: '20 ⚡ Creuser',
      ringBellBtn: (name) => `Sonner la Cloche · Envoyer ${name} à l'Examen`,
      takingExamBtn: "Examen en cours...",
      freeBadge: 'Gratuit',
      errorFoundIn: (key) => `Erreur trouvée dans [${key}]`,
      believedLabel: (name) => `${name} croyait :`,
      diagnosisLabel: 'Diagnostic :',
      intelligenceDelta: 'Intelligence',
      confusionDelta: 'Confusion',
      sparksDelta: 'Étincelles',
      takingNotes: (name) => `${name} prend des notes et réfléchit...`,
      inputPlaceholder: (topicTitle, name) =>
        `Expliquez "${topicTitle}" à ${name} avec vos propres mots et exemples... (Entrée pour envoyer)`,
      teachBtn: 'Enseigner',
      overwhelmTip: (name) =>
        `Astuce : Envoyer un pavé de texte d'un coup peut submerger ${name}. Allez-y étape par étape !`,
      examPassedBadge: 'Examen Réussi ! Mode PRO',
      examFailedBadge: 'À renforcer',
      examScoreTitle: (score, total) => `Score : ${score} / ${total}`,
      answeredLabel: (name) => `${name} a répondu :`,
      tutorFeedbackLabel: 'Retour pédagogique pour vous :',
      keepTeachingBtn: 'Continuer à Enseigner',
      chooseAnotherTopicBtn: 'Choisir un Autre Sujet',
    },
    toolsApi: {
      notEnoughSparks: (cost, current) =>
        `Il vous faut ${cost} étincelles pour cet outil (vous en avez ${current}). Expliquez bien un concept pour en gagner !`,
      lupaTitle: "Carnet de l'Apprenti (Loupe)",
      lupaEmpty: 'Le carnet est encore vierge. Commencez par expliquer le concept de base !',
      lupaFilled: 'Voici exactement ce que votre apprenti a noté dans sa mémoire :',
      bombillaTitle: "Étincelle d'Idée (Ampoule)",
      bombillaWrong: (key) =>
        `Votre apprenti a retenu une idée fausse sur "${key}". Clarifiez ce point avec un exemple ou utilisez la Pelle.`,
      bombillaMissing: (label) =>
        `Votre apprenti n'a pas encore compris "${label}". Expliquez-le avec vos mots et un court exemple.`,
      bombillaDoneTitle: 'Tous les concepts sont couverts !',
      bombillaDoneHint:
        "Votre apprenti maîtrise tous les points clés. Sonnez la cloche pour lancer l'examen ! (0 étincelle débitée).",
      palaCleanTitle: 'Fouille Propre (Pelle)',
      palaCleanMsg:
        'Bonne nouvelle ! Aucune idée reçue trouvée dans la mémoire de votre apprenti. Aucune étincelle débitée.',
      palaFoundTitle: 'Erreurs Déterrées ! (Pelle)',
      palaFoundMsg:
        'Voici ce que votre apprenti a mal compris. Réexpliquez ces points pour le corriger :',
    },
  },
};

export function getLocalizedTopicTitle(
  slug: string,
  fallbackTitle: string,
  locale: Locale
): string {
  return TRANSLATIONS[locale]?.topicsBySlug[slug]?.title || fallbackTitle;
}

export function getLocalizedGreeting(
  character: AvatarCharacter,
  topicTitle: string,
  locale: Locale
): string {
  const greetings: Record<Locale, Record<AvatarCharacter, string>> = {
    en: {
      duck: `*yawns and flaps a tiny wing* Quack... "${topicTitle}"? That sounds super long and I don't get any of it yet. Explain it to me in your own words from scratch, please!`,
      sani: `*rests her chin on a blank notebook* Whew, today is "${topicTitle}" and my mind is totally blank... Can you explain it in your own words? I promise to take good notes!`,
      alex: `*stares bored at the ceiling* Honestly, I have zero clue how "${topicTitle}" works. Can you teach me from scratch?`,
    },
    es: {
      duck: `*bosteza y agita una alita* Cuac... ¿"${topicTitle}"? Suena larguísimo y no entiendo nada todavía. ¡Explícamelo con tus palabras desde cero, porfa!`,
      sani: `*apoya la cabeza en su libreta vacía* Uff, hoy toca "${topicTitle}" y tengo la mente en blanco... ¿Me lo explicas con tus propias palabras? Prometo tomar apuntes.`,
      alex: `*mira al techo aburrido* Oye, sinceramente no entiendo nada de "${topicTitle}". ¿Me enseñas tú cómo funciona desde cero?`,
    },
    zh: {
      duck: `*打了个哈欠，扑腾了一下小翅膀* 嘎……“${topicTitle}”？听起来好长呀，我还完全不懂呢。快用你自己的话从头教教我吧！`,
      sani: `*把下巴靠在空白笔记本上* 呼，今天要学“${topicTitle}”，我脑子里还是一片空白……你能用自己的话讲给我听吗？我保证认真记笔记！`,
      alex: `*无聊地盯着天花板* 嗨，说实话我对“${topicTitle}”一窍不通。你能从零开始教我它是怎么回事吗？`,
    },
    hi: {
      duck: `*जम्हाई लेता है और छोटा पंख फड़फड़ाता है* क्वैक... "${topicTitle}"? यह तो बहुत बड़ा नाम है और मुझे अभी कुछ नहीं आता। कृपया मुझे शुरू से अपने शब्दों में समझाओ!`,
      sani: `*खाली नोटबुक पर ठोड़ी टिकाकर* उफ़, आज "${topicTitle}" सीखना है और मेरा दिमाग़ बिल्कुल खाली है... क्या आप अपने शब्दों में समझाएँगे? मैं पक्का नोट्स लिखूँगी!`,
      alex: `*ऊबकर छत की ओर देखते हुए* सच कहूँ तो मुझे "${topicTitle}" बिल्कुल समझ नहीं आता। क्या तुम मुझे शुरू से सिखाओगे?`,
    },
    fr: {
      duck: `*bâille et bat d'une petite aile* Coin... "${topicTitle}" ? Ça a l'air super long et je n'y comprends rien encore. Explique-moi avec tes propres mots depuis le début, s'il te plaît !`,
      sani: `*pose son menton sur son cahier vide* Ouf, aujourd'hui c'est "${topicTitle}" et j'ai l'esprit complètement vide... Tu me l'expliques avec tes mots ? Promis, je prends des notes !`,
      alex: `*regarde le plafond d'un air ennuyé* Franchement, je ne comprends rien à "${topicTitle}". Tu m'apprends comment ça marche depuis zéro ?`,
    },
  };

  return greetings[locale][character];
}