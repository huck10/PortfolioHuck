import { CREDENTIALS, PROFILE, PROJECTS, SOCIAL_LINKS } from '../data/portfolio.ts';

export type HuckFocusMode = 'all' | 'gamedev' | 'webdev' | 'portfolio';
export type HuckTeachingStyle = 'simple' | 'deep' | 'code';

export interface HuckChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  error?: boolean;
  streaming?: boolean;
}

export interface HuckPageContext {
  page?: string;
  projectId?: string | null;
  projectTitle?: string | null;
}

export const HUCK_MODE_LABELS: Record<HuckFocusMode, string> = {
  all: 'All Topics',
  gamedev: 'Game Dev',
  webdev: 'Web Dev',
  portfolio: 'Portfolio',
};

export const HUCK_STYLE_LABELS: Record<HuckTeachingStyle, string> = {
  simple: 'Simple',
  deep: 'Deep Dive',
  code: 'Code First',
};

export const HUCK_STYLE_HINTS: Record<HuckTeachingStyle, string> = {
  simple:
    'Style: Simple. Answer fast in plain beginner English with short paragraphs and one easy analogy.',
  deep:
    'Style: Deep Dive. Teach like a college professor covering architecture, trade offs, performance, and edge cases.',
  code:
    'Style: Code First. Start immediately with a clean, commented code block (C# for Unity or TS/React/SQL for web), then explain briefly.',
};

// "minimal" gives near-instant first token on gemini-helium while "low"/"medium" preserve depth when requested.
export function getThinkingLevelForStyle(style: HuckTeachingStyle): 'minimal' | 'low' | 'medium' {
  if (style === 'simple') return 'minimal';
  if (style === 'code') return 'low';
  return 'medium';
}

export const HUCK_STARTERS: Record<HuckFocusMode, string[]> = {
  all: [
    'Teach me how game loops work in Unity',
    'Explain client vs server networking simply',
    'How does React state work for beginners?',
    "Which of Karl's projects should I play first?",
  ],
  gamedev: [
    'How do I sync online multiplayer movement?',
    'Explain Unity FixedUpdate vs Update',
    'How do I make 2D platformer jumps feel great?',
    'Quiz me on Unity C# basics',
  ],
  webdev: [
    'Explain REST APIs like I am a beginner',
    'When should I use SQL vs localStorage?',
    'How do Cloudflare Workers handle API routes?',
    'How do I keep API keys safe in a full stack app?',
  ],
  portfolio: [
    'Tell me about Karl and his main skills',
    "What did Karl do on Don't Pawl Down?",
    "Compare Karl's online multiplayer games",
    'How can I contact Karl for a project?',
  ],
};

export function getContextStarters(
  mode: HuckFocusMode,
  context?: HuckPageContext
): string[] {
  if (mode === 'all' && context?.projectTitle) {
    return [
      `Break down how ${context.projectTitle} is built`,
      `What was Karl's role on ${context.projectTitle}?`,
      `What dev lessons can I learn from ${context.projectTitle}?`,
      'Quiz me on multiplayer game networking',
    ];
  }
  if (mode === 'all' && context?.page === 'diorama') {
    return [
      'How are 3D blockouts used in level design?',
      'Explain Maya to Unity 3D asset workflow',
      'How does WebGL render 3D scenes in a browser?',
      "Tell me about Karl's 3D games",
    ];
  }
  if (mode === 'all' && context?.page === 'skills') {
    return [
      'Which skills make a strong junior game developer?',
      'How does C# in Unity compare to TypeScript in React?',
      'Give me a roadmap from student to game programmer',
      "Summarize Karl's strongest technical skills",
    ];
  }
  return HUCK_STARTERS[mode];
}

// Compact index keeps normal game/web dev questions blazing fast (~70% fewer prompt tokens).
const COMPACT_PROFILE_INDEX = [
  `${PROFILE.fullName} | ${PROFILE.roleTitle} | ${PROFILE.location}, PH | Email: ${PROFILE.email}`,
  `Education: ${PROFILE.about.education.degree} (${PROFILE.about.education.major}), ${PROFILE.about.education.institution} (${PROFILE.about.education.period})`,
  `Links: ${SOCIAL_LINKS.map((s) => `${s.label} ${s.handle}`).join(' | ')}`,
  `Honors: ${CREDENTIALS.filter((c) => c.type === 'Awards & Honors').map((c) => `${c.title} (${c.year})`).join('; ') || 'YCC S3 Semifinalist'}`,
  `Projects: ${PROJECTS.map((p) => `${p.title} (${p.year}, ${p.category}, role: ${p.role})`).join(' | ')}`,
].join('\n');

const PORTFOLIO_QUERY_RE =
  /\b(karl|balaton|portfolio|project|projects|game|games|hire|contact|email|resume|cv|award|school|college|bisCast|naga|github|itch|daldal|d\.a\.l\.d\.a\.l|pawl|tabi|shadow|tagger|iced|signpal|holen|bogaman|rolling|survivor|slither|trapiko|qure|table|multiplayer)\b/i;

function buildDynamicPortfolioDetails(
  mode: HuckFocusMode,
  latestQuestion: string,
  context?: HuckPageContext
): string {
  const lower = latestQuestion.toLowerCase();
  const wantsPortfolio = mode === 'portfolio' || PORTFOLIO_QUERY_RE.test(latestQuestion);

  const matched = PROJECTS.filter((p) => {
    if (context?.projectTitle && p.title.toLowerCase() === context.projectTitle.toLowerCase()) {
      return true;
    }
    const titleLower = p.title.toLowerCase();
    const shortTitle = titleLower.replace(/[!?.]+$/g, '');
    if (lower.includes(titleLower) || lower.includes(shortTitle)) return true;
    return p.keywords.some((kw) => kw.length >= 5 && lower.includes(kw.toLowerCase()));
  }).slice(0, mode === 'portfolio' ? 6 : 3);

  const detailList = matched.length > 0 ? matched : mode === 'portfolio' ? PROJECTS : [];
  if (!wantsPortfolio && detailList.length === 0) return '';

  const lines: string[] = [];
  if (mode === 'portfolio') {
    lines.push(
      `Availability: ${PROFILE.availability}`,
      `Core focus: ${PROFILE.about.specialization.primary}; ${PROFILE.about.specialization.secondary}.`,
      `Credentials: ${CREDENTIALS.map((c) => `${c.title} (${c.year}): ${c.outcome}`).join(' | ')}`
    );
  }
  if (detailList.length > 0) {
    lines.push(
      'Relevant project details:',
      ...detailList.map((p) => {
        const parts = [
          `- ${p.title} (${p.year}, ${p.category}, ${p.status}): ${p.summary} Role: ${p.role}. Tech: ${p.technologies.join(', ')}.`,
        ];
        if (p.links.liveUrl) parts.push(`Live: ${p.links.liveUrl}`);
        if (p.videoUrl) parts.push(`Trailer: ${p.videoUrl}`);
        return parts.join(' ');
      })
    );
  }
  return lines.join('\n');
}

const CORE_SYSTEM_INSTRUCTION = `You are Huck, a fast, warm, sharp AI professor specializing in game development and web development, built inside ${PROFILE.fullName}'s portfolio.

Focus:
1. Game Dev: Unity (2D/3D), C#, C++, Unreal, Godot, game loops, physics, input, online multiplayer networking (lobbies, matchmaking, authoritative servers, prediction, reconciliation, interpolation), shaders, 3D modeling (Maya, Blender), level design, game feel, AI, optimization, debugging, careers.
2. Web Dev: HTML, CSS, Tailwind, JS, TS, React, Vite, REST APIs, streaming SSE, Node/Express, Cloudflare Workers, SQL/Postgres, Supabase, auth, security, accessibility, SEO, responsive design, deployment.
3. Karl's Portfolio (only state verified facts below; never invent dates, awards, or links):
${COMPACT_PROFILE_INDEX}

Rules:
- Clear, friendly, plain English. Avoid em dashes and en dashes.
- Direct answer first, then tight bullets, numbered steps, or crisp code blocks (\`\`\`csharp, \`\`\`ts).
- If asked "Quiz me", ask 1 short question and wait for the student's answer.
- Mention exact project titles when discussing Karl's work. For hiring/contact, point to the Contact page or ${PROFILE.email}.
- Keep replies concise and punchy (about 90 to 240 words unless asked for a deep dive or full code).
- If unsure about an unlisted detail about Karl, say so honestly.`;

export function buildHuckSystemInstruction(
  mode: HuckFocusMode,
  style: HuckTeachingStyle,
  context?: HuckPageContext,
  latestQuestion = ''
): string {
  const parts = [CORE_SYSTEM_INSTRUCTION, HUCK_STYLE_HINTS[style]];
  if (mode !== 'all') {
    const modeNote: Record<Exclude<HuckFocusMode, 'all'>, string> = {
      gamedev: 'Focus: Game Development (practical Unity/C#, game feel, networking, architecture).',
      webdev: 'Focus: Web Development (TS/React, APIs, databases, Cloudflare, security, performance).',
      portfolio: "Focus: Karl Christian Balaton's portfolio, projects, roles, and contact options.",
    };
    parts.push(modeNote[mode]);
  }

  const dynamicDetails = buildDynamicPortfolioDetails(mode, latestQuestion, context);
  if (dynamicDetails) {
    parts.push(dynamicDetails);
  }

  if (context?.projectTitle) {
    parts.push(`UI context: Visitor is viewing "${context.projectTitle}".`);
  } else if (context?.page && context.page !== 'home') {
    parts.push(`UI context: Visitor is on the "${context.page}" page.`);
  }
  return parts.join('\n\n');
}

export const HUCK_MAX_MESSAGES = 20;
export const HUCK_MAX_MESSAGE_LENGTH = 3000;

export function formatHuckInput(
  messages: Array<{ role: 'user' | 'assistant'; text: string }>
): string {
  if (messages.length === 1) {
    return messages[0].text;
  }
  // Cap older turns so long chats stay snappy and under token budgets.
  const transcript = messages
    .slice(0, -1)
    .map((m, idx, arr) => {
      const limit = idx >= arr.length - 2 ? 900 : 420;
      const body = m.text.length > limit ? `${m.text.slice(0, limit)}...` : m.text;
      return `${m.role === 'user' ? 'Student' : 'Huck'}: ${body}`;
    })
    .join('\n\n');
  const latest = messages[messages.length - 1].text;
  return `History:\n${transcript}\n\nLatest question:\n${latest}`;
}

export interface MentionedProject {
  id: string;
  title: string;
}

export function detectMentionedProjects(text: string): MentionedProject[] {
  const lower = text.toLowerCase();
  const compact = lower.replace(/\./g, '');
  const matches: MentionedProject[] = [];

  for (const project of PROJECTS) {
    const titleLower = project.title.toLowerCase();
    const altTitle = titleLower.replace(/[!?.]+$/g, '');
    const dotlessTitle = altTitle.replace(/\./g, '');
    if (
      titleLower.length >= 4 &&
      (lower.includes(titleLower) ||
        lower.includes(altTitle) ||
        (dotlessTitle.length >= 5 && compact.includes(dotlessTitle)))
    ) {
      matches.push({ id: project.id, title: project.title });
    }
  }

  return matches.slice(0, 3);
}

export const HUCK_VOICES = ['Puck', 'Charon', 'Fenrir', 'Kore', 'Zephyr'] as const;
export type HuckVoiceName = (typeof HUCK_VOICES)[number];
export const HUCK_DEFAULT_VOICE: HuckVoiceName = 'Puck';
export const HUCK_VOICE_DESCRIPTIONS: Record<HuckVoiceName, string> = {
  Puck: 'Upbeat & friendly',
  Charon: 'Calm professor',
  Fenrir: 'Deep & bold',
  Kore: 'Warm & clear',
  Zephyr: 'Bright & brisk',
};
export const HUCK_VOICE_SAMPLE_LINES: Record<HuckVoiceName, string> = {
  Puck: 'Hey, I am Huck! Ask me anything about game dev or web dev.',
  Charon: 'Welcome to class. I am Huck, ready to break down how your code works.',
  Fenrir: 'I am Huck. Let us dig into shaders, networking, and clean architecture.',
  Kore: 'Hi there, I am Huck. Tell me what you are building and we can solve it together.',
  Zephyr: 'Hey! I am Huck. Ready for a quick lesson or a coding quiz?',
};
export const HUCK_MAX_SPEECH_LENGTH = 2500;
export const HUCK_MAX_AUDIO_BASE64_LENGTH = 10_000_000;

export const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/ogg',
  'audio/wav',
  'audio/x-wav',
  'audio/aac',
  'audio/flac',
]);

export function normalizeAudioMimeType(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const base = raw.split(';')[0].trim().toLowerCase();
  if (ALLOWED_AUDIO_MIME_TYPES.has(base)) return base;
  return null;
}

export function toSpeakableText(markdown: string, maxLength = HUCK_MAX_SPEECH_LENGTH): string {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, ' I included a code example below. ');
  const cleaned = withoutCode
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1')
    .replace(/https?:\/\/\S+/g, 'the link shown below')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/^[-*_]{3,}\s*$/gm, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*([•*-]|\d+\.)\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= maxLength) return cleaned;
  const slice = cleaned.slice(0, maxLength);
  const lastPeriod = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  return (lastPeriod > 200 ? slice.slice(0, lastPeriod + 1) : slice).trim();
}
