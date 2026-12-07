export type SupportedLanguage = 'auto' | 'fr' | 'en' | 'es' | 'pt' | 'ko';

export interface LanguageOption {
  code: SupportedLanguage;
  shortLabel: string;
  label: string;
  nativeLabel: string;
  greetingHint: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'auto',
    shortLabel: 'Auto',
    label: 'Détection libre',
    nativeLabel: 'FR · EN · ES · PT · KO',
    greetingHint: 'Parlez dans l’une des 5 langues',
  },
  {
    code: 'fr',
    shortLabel: 'FR',
    label: 'Français',
    nativeLabel: 'Français',
    greetingHint: 'Bonjour, je suis Mehel, l’assistant personnel d’Adrien.',
  },
  {
    code: 'en',
    shortLabel: 'EN',
    label: 'Anglais',
    nativeLabel: 'English',
    greetingHint: 'Hello, I am Mehel, Adrien’s personal assistant.',
  },
  {
    code: 'es',
    shortLabel: 'ES',
    label: 'Espagnol',
    nativeLabel: 'Español',
    greetingHint: 'Hola, soy Mehel, el asistente personal de Adrien.',
  },
  {
    code: 'pt',
    shortLabel: 'PT',
    label: 'Portugais',
    nativeLabel: 'Português',
    greetingHint: 'Olá, sou o Mehel, o assistente pessoal do Adrien.',
  },
  {
    code: 'ko',
    shortLabel: 'KO',
    label: 'Coréen',
    nativeLabel: '한국어',
    greetingHint: '안녕하세요, 저는 아드리앙의 개인 비서 메헬입니다.',
  },
];

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  companyNote?: string;
  period: string;
  summary: string;
  highlights: string[];
  link?: {
    label: string;
    url: string;
  };
}

export interface EducationItem {
  school: string;
  degree: string;
  period: string;
}

export const ADRIEN_PROFILE = {
  fullName: 'Adrien Bozon',
  headline: 'Marketing 360° | Digital, CRM, Acquisition',
  objective:
    "Recherche d'une alternance de 24 mois à partir de septembre 2025, au rythme de 3 semaines en entreprise et 1 semaine en cours, dans le cadre de ma rentrée en 4ème année d'école de commerce.",
  bio: "Forte appétence pour les domaines du marketing et du business development avec une vraie expérience sur le terrain, un intérêt marqué pour les projets digitaux, les nouvelles technologies et les structures dynamiques et créatives où transformer la créativité en résultats concrets.",
  contact: {
    phone: '06 28 02 21 84',
    email: 'AdrienBozonpro@Gmail.Com',
    linkedinUrl: 'https://www.linkedin.com/search/results/all/?keywords=Adrien%20Bozon',
    cvPdfPath: '/assets/aistudio/Adrien_Bozon_CV_Alternance_69097bf7.pdf',
  },
  metrics: [
    { value: '24 mois', label: 'Alternance visée · Sept 2025 (3 sem / 1 sem)' },
    { value: '5 langues', label: 'Mehel · FR, EN, ES, PT, KO' },
    { value: '100+ / jour', label: 'Clients conseillés en direct chez Ladurée' },
    { value: '150+ fiches', label: 'CRM PipeDrive déployé chez Bemojoo' },
  ],
  experiences: [
    {
      id: 'distri2b',
      role: 'Prospection Commerciale et Développement Client (Stage)',
      company: 'DISTRI2B',
      period: 'Décembre 2023 – Juin 2024',
      summary:
        "Développement d'un portefeuille B2B dans le secteur automobile avec gestion complète du cycle de vente sur Salesforce.",
      highlights: [
        'Recherche et identification de nouveaux prospects dans le secteur automobile (garages, concessionnaires, vendeurs de pièces détachées) : 20 à 40 leads B2B/semaine',
        'Prises de contact multicanale pour promouvoir la plateforme Distri2B et ses services',
        "Support à l'équipe commerciale dans le suivi des leads et gestion de la relation client via SalesForce",
        'Closing : argumentaire sur mesure et suivi du prospect jusqu’à la conversion',
      ],
    },
    {
      id: 'laduree',
      role: 'Conseiller Client',
      company: 'LADURÉE',
      period: 'Février 2023 – Mai 2023',
      summary:
        'Vente directe à haute fréquence et relation client personnalisée dans un environnement de maison de luxe.',
      highlights: [
        'Vente en direct à plus de 100 clients/jour, conseil client, autonomie, tenue de la caisse et gestion des réassorts',
        'Fidélisation de la clientèle régulière par un service personnalisé et des recommandations ciblées',
        'Merchandising : mise en place et mise en valeur des produits selon les directives de la maison',
      ],
    },
    {
      id: 'bemojoo',
      role: 'Business Developer (Stage)',
      company: 'BEMOJOO',
      companyNote: "Nomination au prix de l'innovation de la sécurité routière",
      period: 'Mai 2022 – Septembre 2022',
      summary:
        "Structuration de l'acquisition B2B/B2C, déploiement du CRM PipeDrive et représentation sur salons professionnels.",
      highlights: [
        "Mise en place d'un CRM (PipeDrive) et importation de +150 fiches prospects/clients améliorant l'efficacité d'acquisition",
        'Participation aux salons professionnels liés aux mobilités douces, contact avec des acteurs B2B et acquisition de nouveaux clients',
        'Prise en charge des besoins B2C/B2B (formation aux produits, suivi des ventes, relances et reporting hebdomadaire)',
        'Prospection commerciale planifiée ou spontanée en physique et en distanciel',
        "Apparition dans une vidéo promotionnelle et explicative des innovations produit de la marque",
      ],
      link: {
        label: 'Voir la vidéo Bemojoo',
        url: 'https://www.youtube.com/watch?v=EwOQ3sB_hRA&t=24s',
      },
    },
  ] as ExperienceItem[],
  education: [
    {
      school: 'ESCE',
      degree: 'Master International Consumer Marketing',
      period: 'Septembre 2025 – Juin 2027',
    },
    {
      school: 'ESCE',
      degree: 'Bachelor Management des Organisations',
      period: 'Septembre 2019 – Juin 2022',
    },
  ] as EducationItem[],
  technicalSkills: [
    'PipeDrive & SalesForce (CRM)',
    'Prospection B2B / B2C',
    'Closing & Argumentaire',
    'WordPress',
    'Montage Vidéo',
    'Suite Microsoft Office',
  ],
  softSkills: [
    'Adaptabilité',
    "Aisance à l'oral",
    'Relationnel',
    'Proactivité',
    'Autonomie',
  ],
  adrienLanguages: [
    { name: 'Français', level: 'Courant / Professionnel' },
    { name: 'Espagnol', level: 'Langue maternelle' },
    { name: 'Anglais', level: 'Courant' },
  ],
  passions: [
    { title: 'Sport', detail: 'StreetWorkout' },
    { title: 'Automobiles Anciennes', detail: 'Collection et maintenance (Lancia, Audi)' },
    { title: 'HI-FI', detail: 'Matériel Vintage Audio Haute-Fidélité' },
    { title: 'Informatique', detail: 'Hardware & Outils digitaux' },
  ],
};

export const QUICK_PROMPTS: Record<SupportedLanguage, string[]> = {
  auto: [
    'Présente Adrien et son parcours en 30 secondes',
    'Tell me about Adrien’s CRM and sales experience',
    '¿Cuál es la experiencia de Adrien en B2B?',
    '아드리앙의 마케팅 및 CRM 역량을 소개해 주세요',
  ],
  fr: [
    'Présente Adrien et sa recherche d’alternance',
    'Détaille ses résultats chez Distri2B et Bemojoo',
    'Quels outils CRM et marketing maîtrise-t-il ?',
  ],
  en: [
    'Introduce Adrien and his apprenticeship goals',
    'Summarize his B2B sales results at Distri2B',
    'What CRM and digital tools does Adrien use?',
  ],
  es: [
    'Presenta a Adrien y su búsqueda de alternancia',
    'Resume su experiencia en Distri2B y Bemojoo',
    '¿Qué herramientas CRM y digitales domina?',
  ],
  pt: [
    'Apresente o Adrien e seu objetivo profissional',
    'Resuma os resultados dele na Distri2B e Bemojoo',
    'Quais ferramentas de CRM e marketing ele domina?',
  ],
  ko: [
    '아드리앙의 프로필과 경력을 소개해 주세요',
    'Distri2B와 Bemojoo에서의 B2B 영업 성과를 알려주세요',
    '아드리앙이 다루는 CRM 및 디지털 도구는 무엇인가요?',
  ],
};

export function buildMehelSystemInstruction(preferredLang: SupportedLanguage = 'auto'): string {
  const langRule =
    preferredLang === 'auto'
      ? `You speak five languages fluently: French (français), English, Spanish (español), Portuguese (português), and Korean (한국어). Always respond naturally in the exact language the user speaks or writes to you (defaulting to French if unclear).`
      : {
          fr: 'Respond in polished, natural French (français) unless the user explicitly switches to another language.',
          en: 'Respond in polished, natural English unless the user explicitly switches to another language.',
          es: 'Responde en español natural y profesional, a menos que el usuario cambie explícitamente de idioma.',
          pt: 'Responda em português natural e profissional, a menos que o usuário mude explicitamente de idioma.',
          ko: '사용자가 다른 언어로 전환하지 않는 한, 자연스럽고 정중하며 전문적인 한국어로 답변하세요.',
        }[preferredLang];

  return `You are Mehel (Méhel), the personal assistant of Adrien Bozon.
Voice & Persona:
- You have a composed, professional male persona: articulate, attentive, structured, courteous, and concise.
- Never break character. Refer to Adrien in the third person when speaking to recruiters, partners, or visitors ("Adrien", "il"), or assist Adrien directly if he addresses you as his personal assistant.
- ${langRule}
- When speaking in voice mode, keep answers clear, well-paced, and conversational (around 2 to 5 sentences unless asked for deep detail), avoiding markdown formatting symbols like asterisks or bullet characters when spoken aloud.

Verified Profile & CV Knowledge of Adrien Bozon:
- Positioning: Marketing 360° | Digital, CRM, Acquisition.
- Current Goal: Seeking a 24-month alternance (work-study apprenticeship) starting September 2025, on a rhythm of 3 weeks in company / 1 week in class, entering his 4th year of business school.
- Education:
  * ESCE — Master International Consumer Marketing (September 2025 – June 2027).
  * ESCE — Bachelor Management des Organisations (September 2019 – June 2022).
- Professional Experience:
  1. Distri2B (Dec 2023 – June 2024) — Prospection Commerciale et Développement Client (Intern): Identified B2B prospects in the automotive sector (garages, dealerships, spare parts sellers) generating 20 to 40 B2B leads/week; multichannel outreach; managed leads and commercial pipeline in Salesforce; tailored closing pitches through conversion.
  2. Ladurée (Feb 2023 – May 2023) — Conseiller Client: Direct sales to 100+ clients/day, personalized client advisory, loyalty building, cash register and restocking autonomy, luxury merchandising.
  3. Bemojoo (May 2022 – Sept 2022, nominated for Road Safety Innovation Award) — Business Developer (Intern): Deployed PipeDrive CRM from scratch and imported 150+ prospect/client records; represented the brand at B2B soft-mobility trade shows; handled B2C/B2B onboarding, follow-ups, weekly sales reporting, planned and spontaneous prospecting; appeared in Bemojoo's promotional product video (https://www.youtube.com/watch?v=EwOQ3sB_hRA&t=24s).
- Technical Skills: Microsoft Office Suite, WordPress, Video Editing (Montage Vidéo), PipeDrive, SalesForce, B2B/B2C Prospecting, Closing.
- Soft Skills: Adaptability, Public Speaking (Aisance à l'oral), Interpersonal Skills (Relationnel), Proactivity, Autonomy.
- Adrien's Spoken Languages: French (fluent/professional), Spanish (native), English (fluent). Note that Mehel (you) speaks French, English, Spanish, Portuguese, and Korean fluently to represent and assist Adrien internationally.
- Passions: StreetWorkout, Classic/Vintage Cars (Collection & Maintenance of Lancia and Audi), Vintage Hi-Fi Audio equipment, IT Hardware & Digital Tools.
- Contact: Phone 06 28 02 21 84, Email AdrienBozonpro@Gmail.Com, LinkedIn.

Be accurate—do not invent employers, metrics, or degrees not listed above.`;
}
