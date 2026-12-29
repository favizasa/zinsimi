import type { ExamQuestion, Locale, TopicConcept } from './types';

export type MainThemeId = 'programming' | 'science' | 'humanities';

export interface MainThemeMeta {
  id: MainThemeId;
  icon: 'code' | 'flask' | 'book';
  copy: Record<Locale, { title: string; description: string }>;
}

export interface CurriculumSubtopic {
  slug: string;
  themeId: MainThemeId;
  difficulty: 'basico' | 'intermedio' | 'avanzado';
  localized: Record<
    Locale,
    {
      title: string;
      description: string;
      concepts: Record<string, string>;
    }
  >;
  concepts: TopicConcept[];
  common_misconceptions: string[];
  exam_questions: ExamQuestion[];
}

export const MAIN_THEMES: MainThemeMeta[] = [
  {
    id: 'programming',
    icon: 'code',
    copy: {
      en: {
        title: 'Programming & Logic',
        description: 'Recursion, binary search algorithms, and how computer memory works.',
      },
      es: {
        title: 'Programación y Lógica',
        description: 'Recursividad, búsqueda binaria y cómo funciona la memoria.',
      },
      zh: {
        title: '编程与计算机逻辑',
        description: '递归调用、二分查找算法以及计算机内存原理。',
      },
      hi: {
        title: 'प्रोग्रामिंग और तर्क',
        description: 'रिकर्शन, बाइनरी सर्च एल्गोरिदम और कंप्यूटर मेमोरी।',
      },
      fr: {
        title: 'Programmation & Logique',
        description: 'Récursivité, recherche binaire et fonctionnement de la mémoire.',
      },
    },
  },
  {
    id: 'science',
    icon: 'flask',
    copy: {
      en: {
        title: 'Natural Sciences',
        description: 'Photosynthesis, Newton’s laws of motion, and DNA genetics.',
      },
      es: {
        title: 'Ciencias Naturales',
        description: 'Fotosíntesis, leyes del movimiento de Newton y genética del ADN.',
      },
      zh: {
        title: '自然科学',
        description: '光合作用、牛顿运动定律与 DNA 遗传密码。',
      },
      hi: {
        title: 'प्राकृतिक विज्ञान',
        description: 'प्रकाश संश्लेषण, न्यूटन के गति नियम और डीएनए आनुवंशिकी।',
      },
      fr: {
        title: 'Sciences Naturelles',
        description: 'Photosynthèse, lois du mouvement de Newton et génétique ADN.',
      },
    },
  },
  {
    id: 'humanities',
    icon: 'book',
    copy: {
      en: {
        title: 'Literature & History',
        description: 'Storytelling structure, metaphors, and ancient democracy.',
      },
      es: {
        title: 'Literatura e Historia',
        description: 'Estructura narrativa, metáforas y democracia en la antigüedad.',
      },
      zh: {
        title: '文学与世界历史',
        description: '叙事结构与英雄之旅、修辞隐喻及古代民主制度。',
      },
      hi: {
        title: 'साहित्य और इतिहास',
        description: 'कहानी की संरचना, रूपक अलंकार और प्राचीन लोकतंत्र।',
      },
      fr: {
        title: 'Littérature & Histoire',
        description: 'Structure narrative, métaphores et démocratie antique.',
      },
    },
  },
];

export const CURRICULUM_SUBTOPICS: CurriculumSubtopic[] = [
  // ==================== TEMA 1: PROGRAMACIÓN Y LÓGICA ====================
  {
    slug: 'recursividad-pila',
    themeId: 'programming',
    difficulty: 'intermedio',
    localized: {
      en: {
        title: 'Recursion & The Call Stack',
        description: 'Teach how a function calls itself safely without causing Stack Overflow.',
        concepts: {
          autollamada: 'Self-Call',
          caso_base: 'Base Case',
          paso_recursivo: 'Recursive Step',
          call_stack: 'Call Stack & Stack Overflow',
        },
      },
      es: {
        title: 'Recursividad y Pila de Llamadas',
        description: 'Enséñale cómo una función se llama a sí misma sin explotar la memoria.',
        concepts: {
          autollamada: 'Autollamada',
          caso_base: 'Caso Base',
          paso_recursivo: 'Paso Recursivo',
          call_stack: 'Pila de Llamadas y Stack Overflow',
        },
      },
      zh: {
        title: '递归与调用栈',
        description: '教会学徒函数如何安全地调用自身而不会导致栈溢出。',
        concepts: {
          autollamada: '自我调用',
          caso_base: '基准条件',
          paso_recursivo: '递归步骤',
          call_stack: '调用栈与栈溢出',
        },
      },
      hi: {
        title: 'रिकर्शन और कॉल स्टैक',
        description: 'सिखाएँ कि फ़ंक्शन मेमोरी भरे बिना खुद को कैसे कॉल करता है।',
        concepts: {
          autollamada: 'स्व-कॉल',
          caso_base: 'बेस केस',
          paso_recursivo: 'रिकर्सिव चरण',
          call_stack: 'कॉल स्टैक और स्टैक ओवरफ़्लो',
        },
      },
      fr: {
        title: "Récursivité et Pile d'Appels",
        description: "Apprenez comment une fonction s'appelle elle-même sans saturer la mémoire.",
        concepts: {
          autollamada: 'Auto-appel',
          caso_base: 'Cas de Base',
          paso_recursivo: 'Étape Récursive',
          call_stack: "Pile d'Appels & Stack Overflow",
        },
      },
    },
    concepts: [
      {
        key: 'autollamada',
        label: 'Self-Call',
        truth: 'A recursive function solves a problem by calling itself on a smaller version of the same problem.',
      },
      {
        key: 'caso_base',
        label: 'Base Case',
        truth: 'The mandatory stopping condition that halts recursive calls and returns a direct value.',
      },
      {
        key: 'paso_recursivo',
        label: 'Recursive Step',
        truth: 'Each recursive call must move the input closer to the base case; otherwise it loops forever.',
      },
      {
        key: 'call_stack',
        label: 'Call Stack',
        truth: 'Pending function calls wait in the LIFO Call Stack; missing a base case fills memory and causes Stack Overflow.',
      },
    ],
    common_misconceptions: [
      'Thinking recursion does not need a stopping condition.',
      'Thinking recursive calls run simultaneously without waiting in a stack.',
    ],
    exam_questions: [
      { id: 'q1', question: 'What happens if a recursive function has no base case?' },
      { id: 'q2', question: 'Why must each recursive step modify the input toward the base case?' },
      { id: 'q3', question: 'How does the Call Stack store pending recursive function calls?' },
    ],
  },
  {
    slug: 'busqueda-binaria-logaritmos',
    themeId: 'programming',
    difficulty: 'intermedio',
    localized: {
      en: {
        title: 'Binary Search & O(log n)',
        description: 'Explain how halving a sorted list finds items in logarithmic steps.',
        concepts: {
          requisito_orden: 'Sorted Data',
          mitad_descarte: 'Divide & Discard',
          logaritmo_base_2: 'Base-2 Logarithm',
          comparacion_lineal: 'Faster than O(n)',
        },
      },
      es: {
        title: 'Búsqueda Binaria y Logaritmos O(log n)',
        description: 'Explica cómo partir una lista ordenada a la mitad busca datos en pocos pasos.',
        concepts: {
          requisito_orden: 'Datos Ordenados',
          mitad_descarte: 'Dividir y Descartar',
          logaritmo_base_2: 'Logaritmo Base 2',
          comparacion_lineal: 'Ventaja frente a O(n)',
        },
      },
      zh: {
        title: '二分查找与对数 O(log n)',
        description: '解释如何通过不断折半有序列表在对数步数内找到目标。',
        concepts: {
          requisito_orden: '有序数据',
          mitad_descarte: '折半排除',
          logaritmo_base_2: '以2为底的对数',
          comparacion_lineal: '快于线性查找 O(n)',
        },
      },
      hi: {
        title: 'बाइनरी सर्च और O(log n)',
        description: 'समझाएँ कि क्रमबद्ध सूची को आधा बाँटकर कुछ ही कदमों में खोज कैसे होती है।',
        concepts: {
          requisito_orden: 'क्रमबद्ध डेटा',
          mitad_descarte: 'आधा बाँटना और छोड़ना',
          logaritmo_base_2: 'बेस-2 लॉगरिदम',
          comparacion_lineal: 'O(n) से तेज़',
        },
      },
      fr: {
        title: 'Recherche Binaire & O(log n)',
        description: 'Expliquez comment diviser une liste triée en deux accélère la recherche.',
        concepts: {
          requisito_orden: 'Données Triées',
          mitad_descarte: 'Diviser et Écarter',
          logaritmo_base_2: 'Logarithme Base 2',
          comparacion_lineal: 'Plus rapide que O(n)',
        },
      },
    },
    concepts: [
      {
        key: 'requisito_orden',
        label: 'Sorted Data',
        truth: 'Binary search only works accurately if the array or list is sorted beforehand.',
      },
      {
        key: 'mitad_descarte',
        label: 'Divide & Discard',
        truth: 'At each step, compare the middle element with the target and discard the half where it cannot exist.',
      },
      {
        key: 'logaritmo_base_2',
        label: 'Base-2 Logarithm',
        truth: 'Repeatedly dividing n elements by 2 takes at most log2(n) steps (e.g., 6 steps for 64 items).',
      },
      {
        key: 'comparacion_lineal',
        label: 'Faster than O(n)',
        truth: 'Unlike linear search O(n) which checks one by one, O(log n) scales effortlessly to millions of items.',
      },
    ],
    common_misconceptions: [
      'Believing binary search works on unsorted arrays.',
      'Confusing O(log n) with checking every item one by one.',
    ],
    exam_questions: [
      { id: 'q1', question: 'Why must a list be sorted before running Binary Search?' },
      { id: 'q2', question: 'How many maximum steps does Binary Search take on 64 items?' },
      { id: 'q3', question: 'Why is O(log n) much faster than linear search O(n) on huge datasets?' },
    ],
  },
  {
    slug: 'memoria-valor-referencia',
    themeId: 'programming',
    difficulty: 'basico',
    localized: {
      en: {
        title: 'Memory: Pass by Value vs. Reference',
        description: 'Visualize memory boxes, pointers, and why editing an object alters the original.',
        concepts: {
          paso_valor: 'Pass by Value',
          paso_referencia: 'Pass by Reference',
          stack_vs_heap: 'Primitives vs. Objects',
          efecto_secundario: 'Mutation Risk',
        },
      },
      es: {
        title: 'Memoria: Paso por Valor vs. Referencia',
        description: 'Visualiza cajitas de memoria y por qué modificar un objeto cambia el original.',
        concepts: {
          paso_valor: 'Paso por Valor',
          paso_referencia: 'Paso por Referencia',
          stack_vs_heap: 'Primitivos vs. Objetos',
          efecto_secundario: 'Riesgo de Mutación',
        },
      },
      zh: {
        title: '内存：值传递 vs 引用传递',
        description: '理解内存盒子与指针，以及为什么修改对象有时会改变原数据。',
        concepts: {
          paso_valor: '按值传递',
          paso_referencia: '按引用传递',
          stack_vs_heap: '基本类型 vs 对象',
          efecto_secundario: '意外修改风险',
        },
      },
      hi: {
        title: 'मेमोरी: पास बाय वैल्यू बनाम रेफ़रेंस',
        description: 'समझाएँ कि ऑब्जेक्ट बदलने पर कभी-कभी मूल डेटा क्यों बदल जाता है।',
        concepts: {
          paso_valor: 'पास बाय वैल्यू',
          paso_referencia: 'पास बाय रेफ़रेंस',
          stack_vs_heap: 'प्रिमिटिव बनाम ऑब्जेक्ट',
          efecto_secundario: 'म्यूटेशन जोखिम',
        },
      },
      fr: {
        title: 'Mémoire : Valeur vs. Référence',
        description: 'Visualisez les cases mémoire et pourquoi modifier un objet change l’original.',
        concepts: {
          paso_valor: 'Passage par Valeur',
          paso_referencia: 'Passage par Référence',
          stack_vs_heap: 'Primitives vs. Objets',
          efecto_secundario: 'Risque de Mutation',
        },
      },
    },
    concepts: [
      {
        key: 'paso_valor',
        label: 'Pass by Value',
        truth: 'Creates an independent copy of the data in a new memory location; changing the copy leaves the original intact.',
      },
      {
        key: 'paso_referencia',
        label: 'Pass by Reference',
        truth: 'Shares the memory address pointing to the same data; modifying it through the reference changes the original.',
      },
      {
        key: 'stack_vs_heap',
        label: 'Primitives vs. Objects',
        truth: 'Simple primitives (numbers, booleans) are copied by value, while complex objects and arrays are passed by reference.',
      },
      {
        key: 'efecto_secundario',
        label: 'Mutation Risk',
        truth: 'Sharing references saves memory on large structures, but mutating shared objects can cause unexpected side-effect bugs.',
      },
    ],
    common_misconceptions: [
      'Thinking copying an object variable duplicates all its inner data automatically.',
      'Thinking changing a copied number alters the original variable.',
    ],
    exam_questions: [
      { id: 'q1', question: 'What happens to the original variable when you modify a copy passed by value?' },
      { id: 'q2', question: 'Why does changing a property on a copied object also change the original object?' },
      { id: 'q3', question: 'What is the main advantage and risk of passing large structures by reference?' },
    ],
  },

  // ==================== TEMA 2: CIENCIAS NATURALES ====================
  {
    slug: 'fotosintesis-energia',
    themeId: 'science',
    difficulty: 'basico',
    localized: {
      en: {
        title: 'Photosynthesis & Plant Energy',
        description: 'Explain how plants turn sunlight, water, and CO2 into glucose and oxygen.',
        concepts: {
          ingredientes_luz: 'Sunlight, Water & CO2',
          clorofila_hojas: 'Chlorophyll & Chloroplasts',
          glucosa_energia: 'Glucose (Plant Food)',
          oxigeno_liberado: 'Oxygen Release',
        },
      },
      es: {
        title: 'Fotosíntesis y Energía Vegetal',
        description: 'Explica cómo las plantas transforman luz solar, agua y CO2 en glucosa y oxígeno.',
        concepts: {
          ingredientes_luz: 'Luz Solar, Agua y CO2',
          clorofila_hojas: 'Clorofila y Cloroplastos',
          glucosa_energia: 'Glucosa (Alimento)',
          oxigeno_liberado: 'Liberación de Oxígeno',
        },
      },
      zh: {
        title: '光合作用与植物能量',
        description: '解释植物如何将阳光、水和二氧化碳转化为葡萄糖和氧气。',
        concepts: {
          ingredientes_luz: '阳光、水与二氧化碳',
          clorofila_hojas: '叶绿素与叶绿体',
          glucosa_energia: '葡萄糖（能量）',
          oxigeno_liberado: '释放氧气',
        },
      },
      hi: {
        title: 'प्रकाश संश्लेषण (Photosynthesis)',
        description: 'समझाएँ कि पौधे सूर्य के प्रकाश, पानी और CO2 से ऊर्जा व ऑक्सीजन कैसे बनाते हैं।',
        concepts: {
          ingredientes_luz: 'सूर्य प्रकाश, जल और CO2',
          clorofila_hojas: 'क्लोरोफिल और क्लोरोप्लास्ट',
          glucosa_energia: 'ग्लूकोज (ऊर्जा)',
          oxigeno_liberado: 'ऑक्सीजन का उत्सर्जन',
        },
      },
      fr: {
        title: 'Photosynthèse & Énergie Végétale',
        description: 'Expliquez comment les plantes transforment lumière, eau et CO2 en glucose et oxygène.',
        concepts: {
          ingredientes_luz: 'Lumière, Eau & CO2',
          clorofila_hojas: 'Chlorophylle & Chloroplastes',
          glucosa_energia: 'Glucose (Énergie)',
          oxigeno_liberado: "Libération d'Oxygène",
        },
      },
    },
    concepts: [
      {
        key: 'ingredientes_luz',
        label: 'Sunlight, Water & CO2',
        truth: 'Plants absorb sunlight through leaves, water through roots, and carbon dioxide (CO2) from the air.',
      },
      {
        key: 'clorofila_hojas',
        label: 'Chlorophyll & Chloroplasts',
        truth: 'Chlorophyll inside chloroplasts captures light energy and gives plants their green color.',
      },
      {
        key: 'glucosa_energia',
        label: 'Glucose (Plant Food)',
        truth: 'Light energy converts water and CO2 into glucose, a sugar that fuels plant growth.',
      },
      {
        key: 'oxigeno_liberado',
        label: 'Oxygen Release',
        truth: 'As a byproduct of photosynthesis, plants release oxygen (O2) back into the atmosphere.',
      },
    ],
    common_misconceptions: [
      'Thinking plants get their food mainly from soil instead of making glucose from light, water, and CO2.',
      'Thinking plants absorb oxygen and release CO2 during photosynthesis.',
    ],
    exam_questions: [
      { id: 'q1', question: 'What three main inputs do plants need to perform photosynthesis?' },
      { id: 'q2', question: 'What is the role of chlorophyll inside plant cells?' },
      { id: 'q3', question: 'What two main outputs are produced at the end of photosynthesis?' },
    ],
  },
  {
    slug: 'leyes-newton-movimiento',
    themeId: 'science',
    difficulty: 'intermedio',
    localized: {
      en: {
        title: "Newton's 3 Laws of Motion",
        description: 'Teach inertia, F = m·a acceleration, and equal-and-opposite action-reaction forces.',
        concepts: {
          primera_inercia: '1st Law: Inertia',
          segunda_fuerza: '2nd Law: F = m × a',
          tercera_accion: '3rd Law: Action & Reaction',
          friccion_espacio: 'Role of Friction',
        },
      },
      es: {
        title: 'Las 3 Leyes del Movimiento de Newton',
        description: 'Enseña la inercia, la fórmula F = m·a y la ley de acción y reacción.',
        concepts: {
          primera_inercia: '1ª Ley: Inercia',
          segunda_fuerza: '2ª Ley: F = m × a',
          tercera_accion: '3ª Ley: Acción y Reacción',
          friccion_espacio: 'Efecto de la Fricción',
        },
      },
      zh: {
        title: '牛顿三大运动定律',
        description: '讲解惯性定律、F = m·a 加速度定律以及作用力与反作用力。',
        concepts: {
          primera_inercia: '第一定律：惯性',
          segunda_fuerza: '第二定律：F = m × a',
          tercera_accion: '第三定律：作用与反作用',
          friccion_espacio: '摩擦力的影响',
        },
      },
      hi: {
        title: 'न्यूटन के गति के 3 नियम',
        description: 'जड़त्व, F = m·a और क्रिया-प्रतिक्रिया के नियमों को सरल उदाहरणों से सिखाएँ।',
        concepts: {
          primera_inercia: 'पहला नियम: जड़त्व (Inertia)',
          segunda_fuerza: 'दूसरा नियम: F = m × a',
          tercera_accion: 'तीसरा नियम: क्रिया-प्रतिक्रिया',
          friccion_espacio: 'घर्षण (Friction) की भूमिका',
        },
      },
      fr: {
        title: 'Les 3 Lois du Mouvement de Newton',
        description: "Expliquez l'inertie, F = m·a et le principe d'action-réaction.",
        concepts: {
          primera_inercia: '1re Loi : Inertie',
          segunda_fuerza: '2e Loi : F = m × a',
          tercera_accion: '3e Loi : Action & Réaction',
          friccion_espacio: 'Rôle du Frottement',
        },
      },
    },
    concepts: [
      {
        key: 'primera_inercia',
        label: '1st Law: Inertia',
        truth: 'An object at rest stays at rest and an object in motion keeps moving at constant velocity unless acted on by a net force.',
      },
      {
        key: 'segunda_fuerza',
        label: '2nd Law: F = m × a',
        truth: 'Force equals mass times acceleration (F = ma): heavier objects need more force to achieve the same acceleration.',
      },
      {
        key: 'tercera_accion',
        label: '3rd Law: Action & Reaction',
        truth: 'For every action force, there is an equal and opposite reaction force acting on the interacting object.',
      },
      {
        key: 'friccion_espacio',
        label: 'Role of Friction',
        truth: 'On Earth, moving objects eventually stop because external forces like friction and air resistance slow them down.',
      },
    ],
    common_misconceptions: [
      'Believing an object needs a continuous force just to keep moving at constant speed in space.',
      'Thinking heavier objects accelerate faster with the same push.',
    ],
    exam_questions: [
      { id: 'q1', question: 'According to Newton’s First Law, why does a rolling ball eventually stop on grass?' },
      { id: 'q2', question: 'If you push a light cart and a heavy truck with the same force, which accelerates more and why?' },
      { id: 'q3', question: 'How does a rocket launch upward using Newton’s Third Law?' },
    ],
  },
  {
    slug: 'adn-genetica-celula',
    themeId: 'science',
    difficulty: 'basico',
    localized: {
      en: {
        title: 'DNA & The Genetic Code',
        description: 'Explain the double helix, base pairs (A-T, C-G), and how genes build proteins.',
        concepts: {
          doble_helice: 'Double Helix Structure',
          pares_bases: 'Base Pairs (A-T, C-G)',
          genes_proteinas: 'Genes & Proteins',
          herencia_celulas: 'Heredity & Cell Division',
        },
      },
      es: {
        title: 'ADN y Código Genético',
        description: 'Explica la doble hélice, los pares de bases (A-T, C-G) y cómo los genes crean proteínas.',
        concepts: {
          doble_helice: 'Doble Hélice',
          pares_bases: 'Pares de Bases (A-T, C-G)',
          genes_proteinas: 'Genes y Proteínas',
          herencia_celulas: 'Herencia Celular',
        },
      },
      zh: {
        title: 'DNA 与遗传密码',
        description: '解释双螺旋结构、碱基配对 (A-T, C-G) 以及基因如何指导合成蛋白质。',
        concepts: {
          doble_helice: '双螺旋结构',
          pares_bases: '碱基配对 (A-T, C-G)',
          genes_proteinas: '基因与蛋白质',
          herencia_celulas: '遗传与细胞复制',
        },
      },
      hi: {
        title: 'डीएनए (DNA) और आनुवंशिक कोड',
        description: 'डबल हेलिक्स, बेस पेयर (A-T, C-G) और जीन से प्रोटीन बनने की प्रक्रिया समझाएँ।',
        concepts: {
          doble_helice: 'डबल हेलिक्स संरचना',
          pares_bases: 'बेस पेयर (A-T, C-G)',
          genes_proteinas: 'जीन और प्रोटीन',
          herencia_celulas: 'आनुवंशिकता',
        },
      },
      fr: {
        title: 'ADN & Code Génétique',
        description: 'Expliquez la double hélice, les paires de bases (A-T, C-G) et la synthèse des protéines.',
        concepts: {
          doble_helice: 'Structure en Double Hélice',
          pares_bases: 'Paires de Bases (A-T, C-G)',
          genes_proteinas: 'Gènes & Protéines',
          herencia_celulas: 'Hérédité Cellulaire',
        },
      },
    },
    concepts: [
      {
        key: 'doble_helice',
        label: 'Double Helix',
        truth: 'DNA is shaped like a twisted ladder called a double helix, stored inside the cell nucleus.',
      },
      {
        key: 'pares_bases',
        label: 'Base Pairs (A-T, C-G)',
        truth: 'Four chemical bases pair specifically: Adenine (A) with Thymine (T), and Cytosine (C) with Guanine (G).',
      },
      {
        key: 'genes_proteinas',
        label: 'Genes & Proteins',
        truth: 'Genes are specific segments of DNA that act as recipes for building proteins that shape traits.',
      },
      {
        key: 'herencia_celulas',
        label: 'Heredity',
        truth: 'DNA replicates before cells divide so genetic instructions pass accurately from parents to offspring.',
      },
    ],
    common_misconceptions: [
      'Pairing Adenine (A) with Guanine (G) instead of Thymine (T).',
      'Thinking DNA is a protein itself rather than the instruction manual that builds proteins.',
    ],
    exam_questions: [
      { id: 'q1', question: 'Which chemical bases pair together inside the DNA double helix?' },
      { id: 'q2', question: 'What is a gene and what does it instruct the cell to build?' },
      { id: 'q3', question: 'Why must DNA replicate before a cell divides?' },
    ],
  },

  // ==================== TEMA 3: LITERATURA E HISTORIA ====================
  {
    slug: 'estructura-narrativa-heroe',
    themeId: 'humanities',
    difficulty: 'basico',
    localized: {
      en: {
        title: "Narrative Arc & The Hero's Journey",
        description: 'Teach how great stories flow from inciting incident and climax to resolution.',
        concepts: {
          planteamiento_incidente: 'Setup & Inciting Incident',
          nudo_conflicto: 'Rising Action & Conflict',
          climax_giro: 'Climax (Turning Point)',
          desenlace_arco: 'Resolution & Character Arc',
        },
      },
      es: {
        title: 'Estructura Narrativa y Viaje del Héroe',
        description: 'Enseña cómo las grandes historias avanzan del detonante y clímax al desenlace.',
        concepts: {
          planteamiento_incidente: 'Inicio y Detonante',
          nudo_conflicto: 'Nudo y Conflicto',
          climax_giro: 'Clímax (Punto Máximo)',
          desenlace_arco: 'Desenlace y Evolución',
        },
      },
      zh: {
        title: '叙事弧线与英雄之旅',
        description: '讲解经典故事如何从激励事件、冲突升级走向高潮与结局。',
        concepts: {
          planteamiento_incidente: '开端与激励事件',
          nudo_conflicto: '冲突升级',
          climax_giro: '故事高潮',
          desenlace_arco: '结局与角色弧光',
        },
      },
      hi: {
        title: 'कहानी की संरचना और नायक की यात्रा',
        description: 'समझाएँ कि अच्छी कहानियाँ आरंभ, संघर्ष, चरमोत्कर्ष (Climax) और अंत तक कैसे बढ़ती हैं।',
        concepts: {
          planteamiento_incidente: 'आरंभ और मुख्य घटना',
          nudo_conflicto: 'संघर्ष का विकास',
          climax_giro: 'चरमोत्कर्ष (Climax)',
          desenlace_arco: 'समाधान और चरित्र बदलाव',
        },
      },
      fr: {
        title: 'Arc Narratif & Voyage du Héros',
        description: "Expliquez comment un récit progresse de l'élément déclencheur au climax et dénouement.",
        concepts: {
          planteamiento_incidente: 'Situation Initiale & Déclencheur',
          nudo_conflicto: 'Péripéties & Conflit',
          climax_giro: 'Climax (Point Culminant)',
          desenlace_arco: 'Dénouement & Évolution',
        },
      },
    },
    concepts: [
      {
        key: 'planteamiento_incidente',
        label: 'Setup & Inciting Incident',
        truth: 'The setup introduces the protagonist’s normal world until an inciting incident disrupts it and sparks the quest.',
      },
      {
        key: 'nudo_conflicto',
        label: 'Rising Action & Conflict',
        truth: 'Rising action builds tension through obstacles and internal or external conflict.',
      },
      {
        key: 'climax_giro',
        label: 'Climax',
        truth: 'The climax is the peak moment of tension where the protagonist faces the central conflict decisively.',
      },
      {
        key: 'desenlace_arco',
        label: 'Resolution & Arc',
        truth: 'The resolution ties up loose ends and shows how the protagonist has changed (character arc).',
      },
    ],
    common_misconceptions: [
      'Confusing the inciting incident at the start with the climax near the end.',
      'Thinking conflict only means physical fighting rather than internal or moral dilemmas.',
    ],
    exam_questions: [
      { id: 'q1', question: 'What is the difference between the inciting incident and the climax of a story?' },
      { id: 'q2', question: 'Why is conflict essential during the rising action of a narrative?' },
      { id: 'q3', question: 'What does a character arc show in the resolution?' },
    ],
  },
  {
    slug: 'metafora-lenguaje-figurado',
    themeId: 'humanities',
    difficulty: 'basico',
    localized: {
      en: {
        title: 'Metaphor, Simile & Figurative Language',
        description: 'Explain the difference between direct metaphors, similes, and personification in literature.',
        concepts: {
          metafora_directa: 'Metaphor (Direct Comparison)',
          simil_como: 'Simile ("Like" or "As")',
          personificacion: 'Personification',
          sentido_figurado: 'Literal vs. Figurative',
        },
      },
      es: {
        title: 'Metáfora, Símil y Lenguaje Figurado',
        description: 'Explica la diferencia entre metáfora directa, símil y personificación en literatura.',
        concepts: {
          metafora_directa: 'Metáfora (Comparación Directa)',
          simil_como: 'Símil (Usa "Como")',
          personificacion: 'Personificación',
          sentido_figurado: 'Literal vs. Figurado',
        },
      },
      zh: {
        title: '隐喻、明喻与文学修辞',
        description: '解释文学中隐喻（暗喻）、明喻以及拟人手法的区别。',
        concepts: {
          metafora_directa: '隐喻（直接等同）',
          simil_como: '明喻（使用“像/如同”）',
          personificacion: '拟人手法',
          sentido_figurado: '字面意义 vs 比喻意义',
        },
      },
      hi: {
        title: 'रूपक (Metaphor), उपमा और अलंकार',
        description: 'साहित्य में रूपक, उपमा (Simile) और मानवीकरण के अंतर को उदाहरण सहित समझाएँ।',
        concepts: {
          metafora_directa: 'रूपक (सीधी तुलना)',
          simil_como: 'उपमा ("जैसा/समान")',
          personificacion: 'मानवीकरण (Personification)',
          sentido_figurado: 'शाब्दिक बनाम लाक्षणिक अर्थ',
        },
      },
      fr: {
        title: 'Métaphore, Comparaison & Style',
        description: 'Expliquez la différence entre métaphore, comparaison et personnification.',
        concepts: {
          metafora_directa: 'Métaphore (Sans outil)',
          simil_como: 'Comparaison ("Comme")',
          personificacion: 'Personnification',
          sentido_figurado: 'Sens Propre vs. Figuré',
        },
      },
    },
    concepts: [
      {
        key: 'metafora_directa',
        label: 'Metaphor',
        truth: 'A metaphor equates two unrelated things directly without using "like" or "as" (e.g., "Time is a thief").',
      },
      {
        key: 'simil_como',
        label: 'Simile',
        truth: 'A simile compares two things explicitly using connector words such as "like" or "as" (e.g., "Brave as a lion").',
      },
      {
        key: 'personificacion',
        label: 'Personification',
        truth: 'Personification gives human emotions, actions, or traits to non-human objects or nature (e.g., "The wind whispered").',
      },
      {
        key: 'sentido_figurado',
        label: 'Literal vs. Figurative',
        truth: 'Figurative language conveys vivid imagery and emotion beyond the strict dictionary (literal) meaning of words.',
      },
    ],
    common_misconceptions: [
      'Calling a comparison with "like" or "as" a metaphor instead of a simile.',
      'Interpreting figurative expressions literally.',
    ],
    exam_questions: [
      { id: 'q1', question: 'How can you tell a simile apart from a metaphor?' },
      { id: 'q2', question: 'Give an example of personification and explain why it fits.' },
      { id: 'q3', question: 'Why do writers use figurative language instead of purely literal descriptions?' },
    ],
  },
  {
    slug: 'democracia-atenas-historia',
    themeId: 'humanities',
    difficulty: 'intermedio',
    localized: {
      en: {
        title: 'Athenian Democracy & Civic Power',
        description: 'Teach direct democracy in Ancient Athens, the Assembly, and how it differs from modern republics.',
        concepts: {
          democracia_directa: 'Direct Democracy',
          asamblea_ecclesia: 'The Citizen Assembly',
          limites_ciudadania: 'Historical Limits of Citizenship',
          directa_vs_representativa: 'Direct vs. Representative',
        },
      },
      es: {
        title: 'Democracia Ateniense y Poder Ciudadano',
        description: 'Enseña la democracia directa en la Antigua Atenas y su diferencia con la actual.',
        concepts: {
          democracia_directa: 'Democracia Directa',
          asamblea_ecclesia: 'La Asamblea Ciudadana',
          limites_ciudadania: 'Límites de la Ciudadanía',
          directa_vs_representativa: 'Directa vs. Representativa',
        },
      },
      zh: {
        title: '古雅典民主与公民大会',
        description: '讲解古雅典的直接民主制度、公民大会及其与现代代议制民主的区别。',
        concepts: {
          democracia_directa: '直接民主制',
          asamblea_ecclesia: '公民大会',
          limites_ciudadania: '古代公民权限制',
          directa_vs_representativa: '直接民主 vs 代议制民主',
        },
      },
      hi: {
        title: 'प्राचीन एथेंस का लोकतंत्र',
        description: 'प्राचीन एथेंस के प्रत्यक्ष लोकतंत्र, नागरिक सभा और आधुनिक लोकतंत्र से इसके अंतर को समझाएँ।',
        concepts: {
          democracia_directa: 'प्रत्यक्ष लोकतंत्र',
          asamblea_ecclesia: 'नागरिक सभा (Assembly)',
          limites_ciudadania: 'नागरिकता की सीमाएँ',
          directa_vs_representativa: 'प्रत्यक्ष बनाम प्रतिनिधि लोकतंत्र',
        },
      },
      fr: {
        title: 'Démocratie Athénienne & Citoyenneté',
        description: "Expliquez la démocratie directe à Athènes et sa différence avec la démocratie moderne.",
        concepts: {
          democracia_directa: 'Démocratie Directe',
          asamblea_ecclesia: "L'Assemblée (Ecclésia)",
          limites_ciudadania: 'Limites de la Citoyenneté',
          directa_vs_representativa: 'Directe vs. Représentative',
        },
      },
    },
    concepts: [
      {
        key: 'democracia_directa',
        label: 'Direct Democracy',
        truth: 'In Ancient Athens, eligible citizens voted directly on laws and policies rather than electing representatives.',
      },
      {
        key: 'asamblea_ecclesia',
        label: 'Citizen Assembly',
        truth: 'Citizens gathered in the Assembly (Ecclesia) to debate openly and decide public laws by majority vote.',
      },
      {
        key: 'limites_ciudadania',
        label: 'Limits of Citizenship',
        truth: 'Unlike modern democracies, Athenian voting excluded women, enslaved people, and foreign residents (metics).',
      },
      {
        key: 'directa_vs_representativa',
        label: 'Direct vs. Representative',
        truth: 'Modern countries mostly use representative democracy, where voters elect officials to make laws on their behalf.',
      },
    ],
    common_misconceptions: [
      'Assuming everyone living in Ancient Athens was allowed to vote.',
      'Thinking Athenians elected presidents or senators like modern representative democracies.',
    ],
    exam_questions: [
      { id: 'q1', question: 'How did citizens make laws in Ancient Athens’ direct democracy?' },
      { id: 'q2', question: 'Who was excluded from voting in Ancient Athenian democracy?' },
      { id: 'q3', question: 'How does modern representative democracy differ from Athenian direct democracy?' },
    ],
  },
];

export function getSubtopicBySlug(slug: string): CurriculumSubtopic {
  return (
    CURRICULUM_SUBTOPICS.find((s) => s.slug === slug) ||
    CURRICULUM_SUBTOPICS[0]
  );
}