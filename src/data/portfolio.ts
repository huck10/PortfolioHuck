export type ProjectCategory =
  | 'All Projects'
  | 'Game Development'
  | 'Online Multiplayer Games'
  | 'Self-Commissioned Web Games'
  | 'Web Development'
  | 'Other Projects';

export function formatCategoryLabel(category: ProjectCategory | string): string {
  if (category === 'Self-Commissioned Web Games') return 'Client Web Games';
  return category;
}

export type ProjectStatus = 'Completed' | 'In Development' | 'Concept';

export type ProjectSortOption = 'featured' | 'newest' | 'oldest' | 'title';

export interface ProjectMediaItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  kind: 'cover' | 'screenshot' | 'preview';
  previewNote?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'All Projects'>;
  year: string;
  featured: boolean;
  status: ProjectStatus;
  statusNote: string;
  role: string;
  summary: string;
  challenge: string;
  responsibilities: string[];
  contributions: string[];
  architecture: string[];
  technologies: string[];
  keywords: string[];
  deliverables: string[];
  image: string;
  imageAlt: string;
  aspect: '16:9' | '4:3';
  videoUrl?: string;
  gallery: ProjectMediaItem[];
  metrics: { label: string; value: string }[];
  links: {
    liveLabel: string;
    liveUrl?: string;
    githubLabel: string;
    githubUrl?: string;
  };
}

export interface SkillItem {
  name: string;
  context: string;
  relatedProjectIds: string[];
}

export interface SkillGroup {
  index: string;
  category: string;
  summary: string;
  appliedFocus: string;
  items: SkillItem[];
}

export type CredentialType = 'All' | 'Experience' | 'Awards & Honors' | 'Education & Certificates';

export interface CredentialItem {
  id: string;
  year: string;
  sortOrder: number;
  type: Exclude<CredentialType, 'All'>;
  title: string;
  organization: string;
  location: string;
  outcome: string;
  details: string[];
  certificateLabel?: string;
  certificateUrl?: string;
  placeholderTag: string;
}

export const PROFILE = {
  brandName: 'Karl Balaton',
  fullName: 'Karl Christian Balaton',
  roleTitle: 'Game Developer & Web Programmer',
  focusBadge: 'Unity · C# / C++ · Naga City',
  headline: 'Games in Unity. Websites built to ship.',
  intro:
    'I am a BS Entertainment and Multimedia Computing student from Naga City. I make 2D, 3D, and local multiplayer games in Unity using C# and C++, and I also build clean websites. Most of my projects start with fun gameplay ideas, level blockouts in Maya, and lots of playtesting.',
  location: 'Naga City, Camarines Sur',
  availability: 'Open to internships and junior roles in game or web development',
  email: 'karlbalaton10@gmail.com',
  phone: '+63 938 285 7358',
  resumeUrl: '/assets/aistudio/Karl-Balaton_CV_Resume_6dac0108.pdf',
  heroImage: '/assets/aistudio/image_8db29528.png',
  heroImageAlt: '3D model of Barlin Street plaza monument in Naga City at sunset from D.A.L.D.A.L',
  heroCaption: 'D.A.L.D.A.L: Barlin Street',
  heroCaptionSub: '3D prop hunt street scene',
  heroMetrics: [
    { label: 'Core Craft', value: 'Gameplay & UI/UX Building' },
    { label: 'Engine & Languages', value: 'Unity · C# · C++ · Python · SQL' },
    { label: 'Recognition', value: 'Young Creatives Challenge S3 Semifinalist' },
    { label: 'Current Degree', value: 'BS EMC, Game Development (2023 to 2027)' },
  ],
  about: {
    portrait: '/assets/aistudio/MAGAZINE_Z-91_1_838b02c5.jpg',
    portraitAlt: 'Black and white photo of Karl Christian Balaton',
    portraitCaption: 'Karl Christian Balaton',
    lead:
      'Whether I am coding a game or building a website, I care about the same things: smooth controls, clear menus, and code that just works.',
    paragraphs: [
      'I am studying Entertainment and Multimedia Computing, majoring in Game Development, at Bicol State College of Applied Sciences and Technology. I enjoy turning rough prototypes into playable games that feel good to control, from couch co op games in Unity to a sign language app that tracks hands with MediaPipe.',
      'On solo and team projects, I usually handle gameplay coding, level design, game design docs, 3D modeling in Autodesk Maya, and playtesting. On the web side, I work with JavaScript, TypeScript, and React.',
    ],
    education: {
      degree: 'B.S. in Entertainment & Multimedia Computing',
      major: 'Major in Game Development',
      institution: 'Bicol State College of Applied Sciences and Technology',
      period: '2023 to 2027 (Expected)',
      secondaryDegree: 'General Academic Strand (GAS)',
      secondaryInstitution: 'Pili National High School, Camarines Sur',
      secondaryPeriod: '2021 to 2023',
    },
    specialization: {
      primary: 'Gameplay Coding & Game Design',
      secondary: 'UI/UX & Web Development',
      interests:
        'Local multiplayer games, comfortable controller support, MediaPipe hand tracking, and 3D modeling in Autodesk Maya.',
    },
  },
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'tabi-tabi-po',
    title: 'Tabi Tabi Po!',
    subtitle: 'Couch co op puzzle platformer made in Unity',
    category: 'Game Development',
    year: '2025',
    featured: true,
    status: 'Completed',
    statusNote: 'Semifinalist, Young Creatives Challenge S3 · Playable on Itch.io',
    role: 'Lead Game Programmer & Game Designer',
    summary:
      'A local couch co op platformer where two players work together to solve puzzles and find their way out. It uses pixel art and a spooky Filipino feel.',
    challenge:
      'Getting two controllers, shared puzzle switches, and one camera to work together smoothly so both players always have a fair view.',
    responsibilities: [
      'Wrote the main gameplay code and player movement in Unity and C#.',
      'Made the Game Design Document and planned how each puzzle grows harder.',
      'Set up two controller support and clear local multiplayer feedback.',
    ],
    contributions: [
      'Helped the game become a Semifinalist in Young Creatives Challenge Season 3.',
      'Put a playable browser version up on Itch.io under Max Max Studio.',
      'Polished puzzles and camera framing after watching real people play.',
    ],
    architecture: [
      'Reusable co op switch, door, and puzzle trigger scripts in Unity C#.',
      'Local multiplayer bindings that handle more than one gamepad easily.',
      'Pixel art setup tuned to run nicely inside a web browser.',
    ],
    technologies: ['Unity', 'C#', 'Local Multiplayer', '2D Pixel Art', 'WebGL'],
    keywords: ['co-op', 'puzzle', 'platformer', 'multiplayer', 'YCC', 'semifinalist', 'itch.io'],
    deliverables: ['Co Op Gameplay Systems', 'Game Design Document', 'WebGL Build'],
    image: '/assets/itch/tabi-tabi-po-cover.png',
    imageAlt: 'Tabi Tabi Po official game poster',
    aspect: '4:3',
    gallery: [
      {
        id: 'tabi-cover',
        src: '/assets/itch/tabi-tabi-po-cover.png',
        alt: 'Tabi Tabi Po official cover poster',
        caption: 'Official Itch.io Poster',
        kind: 'cover',
      },
      {
        id: 'tabi-shot-1',
        src: '/assets/itch/tabi-tabi-po-shot-1.png',
        alt: 'Tabi Tabi Po gameplay screenshot 1',
        caption: 'Co Op Puzzle Gameplay',
        kind: 'screenshot',
      },
      {
        id: 'tabi-shot-2',
        src: '/assets/itch/tabi-tabi-po-shot-2.png',
        alt: 'Tabi Tabi Po gameplay screenshot 2',
        caption: 'Level Design & Atmosphere',
        kind: 'screenshot',
      },
      {
        id: 'tabi-shot-3',
        src: '/assets/itch/tabi-tabi-po-shot-3.png',
        alt: 'Tabi Tabi Po gameplay screenshot 3',
        caption: 'Shared Screen Teamwork',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Recognition', value: 'YCC S3 Semifinalist' },
      { label: 'Mode', value: 'Local Couch Co Op' },
      { label: 'Platform', value: 'Play in Browser' },
    ],
    links: {
      liveLabel: 'Play on Itch.io',
      liveUrl: 'https://maxmaxstudio.itch.io/tabi-tabi-po',
      githubLabel: 'View GitHub',
      githubUrl: 'https://github.com/huck10',
    },
  },
  {
    id: 'tagapagbantay-shadow-swap',
    title: 'Tagapagbantay Shadow Swap',
    subtitle: 'Filipino themed 2D pixel art platformer with multiple stages',
    category: 'Game Development',
    year: '2025',
    featured: true,
    status: 'Completed',
    statusNote: 'Play in Browser · Official Itch.io Release',
    role: 'Lead Game Programmer & Game Designer',
    summary:
      'A Filipino themed 2D platformer where you fight monsters, dodge traps, swap shadows across different levels, and face final bosses.',
    challenge:
      'Making jumps, attacks, and boss fights feel snappy and fair when played inside a web browser.',
    responsibilities: [
      'Coded the main gameplay, custom 2D movement, and combat rules.',
      'Planned the stages from easy warm up levels to final boss fights.',
      'Built the menus, health display, and player feedback UI.',
    ],
    contributions: [
      'Released a playable fullscreen browser version on Itch.io.',
      'Tweaked jump timing, hitboxes, and traps based on playtest notes.',
      'Wrote the design doc to keep the art, enemies, and levels aligned.',
    ],
    architecture: [
      'Custom 2D character controller for smooth combat and hazard collisions.',
      'Level manager handling stage order and boss fight states.',
      'Pixel art UI and HUD made for fullscreen browser play.',
    ],
    technologies: ['Unity', 'C#', '2D Platforming', 'Pixel Art', 'Level Design'],
    keywords: ['2D', 'platformer', 'Filipino', 'monsters', 'boss', 'WebGL', 'itch.io'],
    deliverables: ['Multi Level Campaign', 'Boss Fights', 'WebGL Build'],
    image: '/assets/itch/tagapagbantay-shadow-swap-cover.png',
    imageAlt: 'Tagapagbantay Shadow Swap official game poster',
    aspect: '4:3',
    gallery: [
      {
        id: 'shadow-cover',
        src: '/assets/itch/tagapagbantay-shadow-swap-cover.png',
        alt: 'Tagapagbantay Shadow Swap official cover poster',
        caption: 'Official Itch.io Poster',
        kind: 'cover',
      },
      {
        id: 'shadow-shot-1',
        src: '/assets/itch/tagapagbantay-shadow-swap-shot-1.png',
        alt: 'Tagapagbantay Shadow Swap screenshot 1',
        caption: '2D Platforming & Combat',
        kind: 'screenshot',
      },
      {
        id: 'shadow-shot-2',
        src: '/assets/itch/tagapagbantay-shadow-swap-shot-2.png',
        alt: 'Tagapagbantay Shadow Swap screenshot 2',
        caption: 'Stage Traps & Progress',
        kind: 'screenshot',
      },
      {
        id: 'shadow-shot-3',
        src: '/assets/itch/tagapagbantay-shadow-swap-shot-3.png',
        alt: 'Tagapagbantay Shadow Swap screenshot 3',
        caption: 'Boss Fight Arena',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Platform', value: 'Play in Browser' },
      { label: 'Genre', value: '2D Platformer' },
      { label: 'Status', value: 'Completed' },
    ],
    links: {
      liveLabel: 'Play on Itch.io',
      liveUrl: 'https://huckkk.itch.io/tagapagbantay-shadow-swap',
      githubLabel: 'View GitHub',
      githubUrl: 'https://github.com/huck10',
    },
  },
  {
    id: 'whos-the-tagger',
    title: "Who's the tagger?",
    subtitle: 'Local 3D multiplayer tag game for 2 to 4 players',
    category: 'Game Development',
    year: '2025',
    featured: false,
    status: 'Completed',
    statusNote: 'Web & Windows Build · Controller Recommended',
    role: 'Gameplay & Multiplayer Programmer',
    summary:
      'A fast 3D party tag game for 2 to 4 friends on the same screen. Play with keyboard and mouse or plug in controllers.',
    challenge:
      'Keeping the arena fair, adding short tag cooldowns so players do not spam tag, and supporting up to four controllers at once without dropped inputs.',
    responsibilities: [
      'Built spawning and controller setup for 2 to 4 local players.',
      'Coded tag handoffs, chase speed tuning, and round timers.',
      'Exported both browser and Windows builds for Itch.io.',
    ],
    contributions: [
      'Made keyboard, mouse, and controller setups work smoothly together for up to 4 players.',
      'Helped shape a bright, cartoon style 3D arena built for quick party rounds.',
    ],
    architecture: [
      'Unity Input System setup pairing 2 to 4 local players on separate devices.',
      'Simple local match manager tracking round timers and who is it.',
      'Builds targeting both WebGL browsers and Windows PCs.',
    ],
    technologies: ['Unity', 'C#', '3D Multiplayer', 'Gamepad Input', 'WebGL & Windows'],
    keywords: ['multiplayer', '3D', 'tag', 'party game', 'controller', '4 players', 'itch.io'],
    deliverables: ['2 to 4 Player Input System', 'WebGL + Windows Builds'],
    image: '/assets/aistudio/image_59e2a8bb.png',
    imageAlt: "Who's the tagger? title cover set on a night street backdrop",
    aspect: '16:9',
    videoUrl: 'https://youtu.be/p7USHi2uUF8',
    gallery: [
      {
        id: 'tagger-cover',
        src: '/assets/aistudio/image_59e2a8bb.png',
        alt: "Who's the tagger? title cover set on a night street backdrop",
        caption: "Title Cover: Who's the tagger?",
        kind: 'cover',
      },
      {
        id: 'tagger-shot-1',
        src: '/assets/itch/whos-the-tagger-shot-1.png',
        alt: "Who's the tagger? gameplay screenshot 1",
        caption: '3D Multiplayer Arena',
        kind: 'screenshot',
      },
      {
        id: 'tagger-shot-2',
        src: '/assets/itch/whos-the-tagger-shot-2.png',
        alt: "Who's the tagger? gameplay screenshot 2",
        caption: '4 Player Chase Action',
        kind: 'screenshot',
      },
      {
        id: 'tagger-shot-3',
        src: '/assets/itch/whos-the-tagger-shot-3.png',
        alt: "Who's the tagger? split screen 3D multiplayer gameplay",
        caption: 'Split Screen Multiplayer',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Players', value: '2 to 4 Local' },
      { label: 'Platforms', value: 'Browser + Windows' },
      { label: 'Status', value: 'Completed' },
    ],
    links: {
      liveLabel: 'Play on Itch.io',
      liveUrl: 'https://huckkk.itch.io/whos-the-tagger',
      githubLabel: 'View GitHub',
      githubUrl: 'https://github.com/huck10',
    },
  },
  {
    id: 'daldal',
    title: 'D.A.L.D.A.L',
    subtitle: 'Online 3D prop hunt game set in Barlin Street, Naga City',
    category: 'Online Multiplayer Games',
    year: '2026',
    featured: true,
    status: 'Completed',
    statusNote: 'Online Multiplayer Prop Hunt · Barlin Street, Naga City',
    role: 'Game Designer, Game Developer, Networking & 3D Modeler',
    summary:
      'An online 3D prop hunt game set on a rebuilt Barlin Street in Naga City. Hiders disguise themselves as everyday street objects while hunters try to spot and catch them.',
    challenge:
      'Modeling familiar Naga City landmarks and street props in 3D while keeping player positions, disguises, decoys, taunts, and scores synced online.',
    responsibilities: [
      'Designed the prop hunt rules, hider and hunter balance, abilities, and Barlin Street layout.',
      'Coded core mechanics like prop switching (Q), decoy clones (E), taunts (T), timers, health, and the leaderboard.',
      'Set up online multiplayer networking so lobbies, disguises, and matches stay in sync.',
      'Modeled 3D landmarks and street props based on real Barlin Street in Naga City.',
    ],
    contributions: [
      'Recreated a recognizable Naga City street with its plaza monument, heritage arch, shops, stalls, wires, and kalesa.',
      'Built fun disguise options like a Vintage Chair, Table, Trash Bag, and One Way Sign with matching HUD cards.',
      'Added synced clones, taunts, round countdowns, and a live hiders leaderboard.',
    ],
    architecture: [
      'Online networking layer keeping hiders, hunters, prop disguises, decoys, and match flow synced.',
      '3D street asset pipeline combining Barlin Street landmarks with swap in street props.',
      'Match UI handling role cards, cooldowns, timers, help toggles, and scores.',
    ],
    technologies: ['3D Prop Hunt', 'Online Multiplayer', 'Game Networking', '3D Modeling', 'Game Design'],
    keywords: [
      'daldal',
      'prop hunt',
      'multiplayer',
      'online',
      'networking',
      'barlin street',
      'naga city',
      '3D modeling',
      'disguise',
      'Filipino',
    ],
    deliverables: ['Online Multiplayer Networking', 'Barlin Street 3D Map & Props', 'Prop Hunt Systems'],
    image: '/assets/aistudio/Screenshot_2026-12-20_032812_0e4f7360.png',
    imageAlt: 'D.A.L.D.A.L logo key art over the Barlin Street plaza in Naga City at sunset',
    aspect: '16:9',
    gallery: [
      {
        id: 'daldal-cover',
        src: '/assets/aistudio/Screenshot_2026-12-20_032812_0e4f7360.png',
        alt: 'D.A.L.D.A.L title logo key art in front of the Barlin Street plaza monument at sunset',
        caption: 'Key Art: D.A.L.D.A.L',
        kind: 'cover',
      },
      {
        id: 'daldal-menu',
        src: '/assets/aistudio/Screenshot_2026-12-20_032819_d0754052.png',
        alt: 'D.A.L.D.A.L main menu showing Play, Help, Info, Settings, and Quit buttons',
        caption: 'Main Menu: Barlin Street Plaza',
        kind: 'screenshot',
      },
      {
        id: 'daldal-vintage-chair',
        src: '/assets/aistudio/Screenshot_2026-12-20_034028_b1a7448d.png',
        alt: 'Hider disguised as a Vintage Chair facing the Barlin Street plaza monument',
        caption: 'Vintage Chair Disguise: Plaza View',
        kind: 'screenshot',
      },
      {
        id: 'daldal-table',
        src: '/assets/aistudio/Screenshot_2026-12-20_033930_2ef227f5.png',
        alt: 'Hider disguised as a Table looking toward the Barlin Street heritage arch and shops',
        caption: 'Table Disguise: Heritage Archway',
        kind: 'screenshot',
      },
      {
        id: 'daldal-trash-bag',
        src: '/assets/aistudio/Screenshot_2026-12-20_033915_3f4ed480.png',
        alt: 'Hider disguised as a Trash Bag on Barlin Street near local shops and a kalesa',
        caption: 'Trash Bag Disguise: Street Hideout',
        kind: 'screenshot',
      },
      {
        id: 'daldal-signage',
        src: '/assets/aistudio/Screenshot_2026-12-20_033900_1ffabc3f.png',
        alt: 'Hider disguised as a One Way Sign prop overlooking the Barlin Street road',
        caption: 'One Way Sign Disguise: Street View',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Genre', value: '3D Prop Hunt' },
      { label: 'Mode', value: 'Online Multiplayer' },
      { label: 'Setting', value: 'Barlin St., Naga City' },
    ],
    links: {
      liveLabel: 'Build Pending Release',
      githubLabel: 'View GitHub',
    },
  },
  {
    id: 'get-iced',
    title: 'Get Iced',
    subtitle: '3D platformer starring an escaped ice cube',
    category: 'Game Development',
    year: '2025',
    featured: true,
    status: 'Completed',
    statusNote: 'Browser & Windows · Max Max Studio First 3D Game',
    role: 'Project Leader, Game Designer, Programmer & 3D Modeler',
    summary:
      'A 3D platformer where you play as an escaped ice cube trying to dodge kitchen hazards and get back to the fridge before you melt.',
    challenge:
      'Making jumps easy to judge in 3D, keeping ice movement slippery yet fun to control, and tuning the melt timer across tall kitchen obstacles.',
    responsibilities: [
      'Led the team, schedules, and milestones for Max Max Studio first 3D game.',
      'Designed the kitchen obstacle course, level flow, and melting mechanic.',
      'Coded third person movement, momentum, checkpoints, and controller support in Unity C#.',
      'Modeled stylized kitchen props and assets in Autodesk Maya for WebGL and Windows.',
    ],
    contributions: [
      'Guided Max Max Studio first 3D release from rough idea to playable WebGL and Windows builds.',
      'Tuned camera angles, 3D props, and sliding friction so platform jumps feel fair.',
    ],
    architecture: [
      'Third person 3D movement controller steered relative to the camera.',
      'Melting timer linked to stage hazards and checkpoint resets.',
      'Lightweight 3D meshes, lighting, and cartoon shaders built for browser and PC.',
    ],
    technologies: ['Unity', 'C#', 'Autodesk Maya', '3D Platforming', 'Gamepad Support'],
    keywords: ['3D', 'platformer', '3D modeling', 'game design', 'project leader', 'ice cube', 'itch.io'],
    deliverables: ['Project Leadership & Design', '3D Gameplay Systems', '3D Models & Props', 'Browser + PC Builds'],
    image: '/assets/itch/get-iced-cover.png',
    imageAlt: 'Get Iced official game poster',
    aspect: '16:9',
    videoUrl: 'https://www.facebook.com/reel/2344645232692568/',
    gallery: [
      {
        id: 'iced-cover',
        src: '/assets/itch/get-iced-cover.png',
        alt: 'Get Iced official cover poster',
        caption: 'Official Itch.io Poster',
        kind: 'cover',
      },
      {
        id: 'iced-shot-1',
        src: '/assets/itch/get-iced-shot-1.png',
        alt: 'Get Iced gameplay screenshot 1',
        caption: '3D Platforming Exploration',
        kind: 'screenshot',
      },
      {
        id: 'iced-shot-2',
        src: '/assets/itch/get-iced-shot-2.png',
        alt: 'Get Iced gameplay screenshot 2',
        caption: 'Obstacle Course Jumps',
        kind: 'screenshot',
      },
      {
        id: 'iced-shot-3',
        src: '/assets/itch/get-iced-shot-3.png',
        alt: 'Get Iced gameplay screenshot 3',
        caption: 'Stylized Kitchen Stage',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Platforms', value: 'Browser + Windows' },
      { label: 'Genre', value: '3D Platformer' },
      { label: 'Status', value: 'Completed' },
    ],
    links: {
      liveLabel: 'Play on Itch.io',
      liveUrl: 'https://maxmaxstudio.itch.io/get-iced',
      githubLabel: 'View GitHub',
      githubUrl: 'https://github.com/huck10',
    },
  },
  {
    id: 'my-signpal',
    title: 'My SignPal',
    subtitle: 'Capstone mobile game for Filipino Sign Language with hand tracking and database',
    category: 'Other Projects',
    year: '2026',
    featured: true,
    status: 'In Development',
    statusNote: 'Team Capstone Project · Android & iOS · Database & MediaPipe',
    role: 'Unity, Hand Tracking & Database Developer',
    summary:
      'A team capstone mobile game for Android and iOS that helps learners practice Filipino Sign Language with a 3D robot buddy, live MediaPipe hand tracking, sign quizzes, and a database for saving sign entries.',
    challenge:
      'Connecting live hand tracking cleanly with fun mobile mini games, a 3D robot companion, and a simple database for recording and organizing signs.',
    responsibilities: [
      'Connected MediaPipe hand tracking straight into Unity C# scripts for live gesture checks.',
      'Built the database system used to record, save, and organize sign language entries.',
      'Worked with my capstone team on core game features, menus, and lesson flow.',
      'Kept mobile builds working cleanly for both Android and iOS.',
    ],
    contributions: [
      'Built the sign recording and management database behind the structured lessons.',
      'Helped support the AM and PM robot hubs, Pag uusap lessons, Word to Sign quizzes, Notebook directory, and Memory Game.',
      'Linked camera hand tracking checks with quick feedback for practicing Filipino Sign Language.',
    ],
    architecture: [
      'MediaPipe hand tracking running inside Unity to check gestures in real time.',
      'Database backend that stores and organizes sign language reference entries.',
      'Modular mobile scenes for robot care, themed lessons, quizzes, notebook guides, and mini games.',
    ],
    technologies: ['Unity', 'C#', 'MediaPipe', 'Database', 'Android & iOS', 'UI/UX'],
    keywords: [
      'sign language',
      'filipino sign language',
      'capstone',
      'team project',
      'database',
      'hand tracking',
      'computer vision',
      'mobile',
      'accessibility',
      'Python',
    ],
    deliverables: ['Sign Language Database', 'Hand Tracking Pipeline', 'Mobile Capstone Build'],
    image: '/assets/aistudio/splashscreen_4_e393090a.jpg',
    imageAlt: 'My SignPal title screen showing the 3D blue robot signing in a workshop',
    aspect: '4:3',
    gallery: [
      {
        id: 'signpal-cover',
        src: '/assets/aistudio/splashscreen_4_e393090a.jpg',
        alt: 'My SignPal title screen with logo and 3D robot companion doing sign language',
        caption: 'Title Screen: My SignPal',
        kind: 'cover',
      },
      {
        id: 'signpal-lab-am',
        src: '/assets/aistudio/Screenshot_2026-12-20_032142_95697093.png',
        alt: 'My SignPal AM robot lab home hub with companion care buttons and Learn button',
        caption: 'Robot Lab Hub (AM): Companion Care',
        kind: 'screenshot',
      },
      {
        id: 'signpal-classroom-pm',
        src: '/assets/aistudio/Screenshot_2026-12-20_032113_b5c13233.png',
        alt: 'My SignPal PM classroom scene showing the sign language alphabet board and posters',
        caption: 'Classroom Hub (PM): Sign Language Charts',
        kind: 'screenshot',
      },
      {
        id: 'signpal-levels',
        src: '/assets/aistudio/Screenshot_2026-12-20_032219_1295acd2.png',
        alt: 'Levels screen for Pag uusap 1 displaying Hi, Ikinagagalak Kitang Makilala, and Magandang Umaga',
        caption: 'Levels: Pag uusap 1 Lessons',
        kind: 'screenshot',
      },
      {
        id: 'signpal-word-to-sign',
        src: '/assets/aistudio/Screenshot_2026-12-20_032233_134fdf15.png',
        alt: 'Word to Sign quiz prompting Magandang Umaga with three robot sign choices',
        caption: 'Word to Sign: Quiz Mode',
        kind: 'screenshot',
      },
      {
        id: 'signpal-notebook',
        src: '/assets/aistudio/Screenshot_2026-12-20_032248_a530a3f8.png',
        alt: 'Notebook screen with buttons for conversations, food, alphabet, numbers, nature, and emotions',
        caption: 'Notebook: Sign Categories',
        kind: 'screenshot',
      },
      {
        id: 'signpal-memory-game',
        src: '/assets/aistudio/Screenshot_2026-12-20_032302_fcb04b31.png',
        alt: 'Memory Game showing a 4x3 grid of sign language matching cards with a timer bar',
        caption: 'Memory Game: Matching Mini Game',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Project Type', value: 'Team Capstone' },
      { label: 'Platforms', value: 'Android & iOS' },
      { label: 'Systems', value: 'MediaPipe + DB' },
    ],
    links: {
      liveLabel: 'View Itch.io Profile',
      liveUrl: 'https://huckkk.itch.io',
      githubLabel: 'View GitHub',
      githubUrl: 'https://github.com/huck10',
    },
  },
  {
    id: 'holen',
    title: 'HOLEN',
    subtitle: '2D physics puzzle game inspired by Filipino street marbles',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Play in Browser · Filipino Street Game Tribute',
    role: 'Game Programmer & Level Designer',
    summary:
      'A nostalgic 2D physics puzzle game inspired by Holen, the classic Filipino marble game. Line up your shots and flick across playful neighborhood stages.',
    challenge:
      'Making marble flicking, bouncing, and aim previews feel natural and satisfying in 2D.',
    responsibilities: [
      'Coded drag to flick physics and aim line previews.',
      'Designed neighborhood themed puzzle stages that get trickier over time.',
      'Built simple menus and level selection made for browser play.',
    ],
    contributions: [
      'Brought a classic Filipino street game into a quick browser puzzle.',
      'Published the playable WebGL build on Itch.io.',
    ],
    architecture: [
      '2D physics tuning for believable marble bounces and rolling friction.',
      'Level progression setup tracking completed stages and shot counts.',
    ],
    technologies: ['Unity', 'C#', '2D Physics', 'Puzzle Design', 'WebGL'],
    keywords: ['Filipino', 'holen', 'marble', 'puzzle', '2D', 'physics', 'itch.io'],
    deliverables: ['Marble Flick Physics', 'Neighborhood Levels', 'WebGL Build'],
    image: '/assets/itch/holen-cover.png',
    imageAlt: 'HOLEN official game poster',
    aspect: '4:3',
    gallery: [
      {
        id: 'holen-cover',
        src: '/assets/itch/holen-cover.png',
        alt: 'HOLEN official cover poster',
        caption: 'Official Itch.io Poster',
        kind: 'cover',
      },
      {
        id: 'holen-shot-1',
        src: '/assets/itch/holen-shot-1.png',
        alt: 'HOLEN title screen and main menu with Play, About, and Quit buttons',
        caption: 'Title Screen & Main Menu',
        kind: 'screenshot',
      },
      {
        id: 'holen-shot-2',
        src: '/assets/itch/holen-shot-2.png',
        alt: 'HOLEN level selection screen showing 5 star rated stages',
        caption: 'Level Selection',
        kind: 'screenshot',
      },
      {
        id: 'holen-level-1',
        src: '/assets/aistudio/Screenshot_2026-12-20_042337_119e3ed1.png',
        alt: 'HOLEN Level 1 tutorial guiding players to drag bamboo platforms and enter the hole',
        caption: 'Level 1: Drag Platforms Tutorial',
        kind: 'screenshot',
      },
      {
        id: 'holen-level-2',
        src: '/assets/aistudio/Screenshot_2026-12-20_042350_e709ffcf.png',
        alt: 'HOLEN Level 2 with bamboo platforms, a spinning saw blade, and paired portals',
        caption: 'Level 2: Saw Blade & Portals',
        kind: 'screenshot',
      },
      {
        id: 'holen-level-3',
        src: '/assets/aistudio/Screenshot_2026-12-20_042420_7ccbd768.png',
        alt: 'HOLEN Level 3 with stacked bamboo ramps, shuriken traps, and wooden obstacles',
        caption: 'Level 3: Shurikens & Obstacles',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Platform', value: 'Play in Browser' },
      { label: 'Genre', value: '2D Physics Puzzle' },
      { label: 'Status', value: 'Completed' },
    ],
    links: {
      liveLabel: 'Play on Itch.io',
      liveUrl: 'https://huckkk.itch.io/holen',
      githubLabel: 'View GitHub',
      githubUrl: 'https://github.com/huck10',
    },
  },
  {
    id: 'the-bogaman',
    title: 'THE BOGAMAN',
    subtitle: '2D top down survival shooter powered by gun recoil',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Windows Release · Physics Movement Shooter',
    role: 'Solo Game Developer',
    summary:
      'A Filipino inspired 2D top down shooter where firing your gun pushes you backward, so every shot is also how you move.',
    challenge:
      'Making recoil movement fun and controllable while you dodge enemies and aim from above.',
    responsibilities: [
      'Coded recoil push movement and mouse aim shooting.',
      'Built enemy wave spawners, hit feedback, and survival scoring.',
      'Packaged the Windows build for Itch.io.',
    ],
    contributions: [
      'Combined shooting and movement into one simple recoil mechanic.',
      'Added screen shake, hit pauses, and muzzle flashes for punchy feel.',
    ],
    architecture: [
      'Impulse movement driven straight by where and when you fire.',
      'Top down enemy spawning and damage system in Unity 2D.',
    ],
    technologies: ['Unity', 'C#', '2D Top Down', 'Shooter', 'Windows'],
    keywords: ['shooter', 'recoil', '2D', 'Filipino', 'survival', 'top-down', 'itch.io'],
    deliverables: ['Recoil Movement', 'Top Down Combat', 'Windows Build'],
    image: '/assets/itch/the-bogaman-shot-2.png',
    imageAlt: 'THE BOGAMAN top down recoil combat screenshot',
    aspect: '16:9',
    gallery: [
      {
        id: 'bogaman-cover',
        src: '/assets/itch/the-bogaman-shot-2.png',
        alt: 'THE BOGAMAN top down recoil combat gameplay',
        caption: 'Top Down Recoil Combat',
        kind: 'cover',
      },
      {
        id: 'bogaman-shot-3',
        src: '/assets/itch/the-bogaman-shot-3.png',
        alt: 'THE BOGAMAN gameplay screenshot 3',
        caption: 'HUD & Firefight Action',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Platform', value: 'Windows (PC)' },
      { label: 'Genre', value: '2D Recoil Shooter' },
      { label: 'Status', value: 'Completed' },
    ],
    links: {
      liveLabel: 'Download on Itch.io',
      liveUrl: 'https://huckkk.itch.io/the-bogaman',
      githubLabel: 'View GitHub',
      githubUrl: 'https://github.com/huck10',
    },
  },
  {
    id: 'rolling-late',
    title: 'Rolling Late',
    subtitle: '2D Filipino commuter platformer with a 1 minute timer',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Windows Release · Filipino Commuter Adventure',
    role: 'Level Designer, Programmer & Tilemapper',
    summary:
      'A single player 2D Filipino platformer set in a dark cartoon terminal. Grab ₱11 for fare and reach the jeepney before the 1 minute clock runs out.',
    challenge:
      'Mixing a tight 60 second timer, coin targets, and limited jumps inside compact tilemap levels so every route feels exciting.',
    responsibilities: [
      'Designed the terminal levels, routes, and limited jump puzzle pacing.',
      'Coded the 1 minute countdown, ₱11 fare goal, and jump limit rules in Unity C#.',
      'Built the 2D Unity Tilemap stages, colliders, and background layers.',
    ],
    contributions: [
      'Built the team game by taking care of level design, coding, and tilemaps.',
      'Balanced coin spots and platform gaps so players can pick more than one route.',
    ],
    architecture: [
      'Grid aligned Unity 2D Tilemap layers with clean composite colliders.',
      'Platformer controller tracking remaining jumps, timer, and fare coins.',
    ],
    technologies: ['Unity', 'C#', '2D Tilemap', 'Level Design', 'Windows'],
    keywords: ['Filipino', 'jeepney', 'adventure', 'platformer', '2D', 'tilemap', 'level design', 'itch.io'],
    deliverables: ['Level Design & Pacing', 'Gameplay Coding', '2D Tilemap Stages'],
    image: '/assets/itch/rolling-late-shot-1.png',
    imageAlt: 'Rolling Late title screen and commuter terminal art',
    aspect: '16:9',
    gallery: [
      {
        id: 'rolling-cover',
        src: '/assets/itch/rolling-late-shot-1.png',
        alt: 'Rolling Late title screen and terminal stage',
        caption: 'Title Screen & Terminal',
        kind: 'cover',
      },
      {
        id: 'rolling-shot-2',
        src: '/assets/itch/rolling-late-shot-2.png',
        alt: 'Rolling Late screenshot 2',
        caption: 'Fare Collection & Jumps',
        kind: 'screenshot',
      },
      {
        id: 'rolling-shot-3',
        src: '/assets/itch/rolling-late-shot-3.png',
        alt: 'Rolling Late screenshot 3',
        caption: 'Jeepney Rush Countdown',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Platform', value: 'Windows (PC)' },
      { label: 'Genre', value: '2D Adventure' },
      { label: 'Status', value: 'Completed' },
    ],
    links: {
      liveLabel: 'Download on Itch.io',
      liveUrl: 'https://huckkk.itch.io/rolling-late',
      githubLabel: 'View GitHub',
      githubUrl: 'https://github.com/huck10',
    },
  },
  {
    id: 'the-last-survivor',
    title: 'The Last Survivor',
    subtitle: 'Top down roguelike wave defense game',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Windows & Mobile Release · Top Down Roguelike',
    role: 'Solo Game Developer',
    summary:
      'A fast 2D top down action game where you protect a power core from waves of enemies until the survival timer hits zero.',
    challenge:
      'Ramping up enemy waves and base defense pressure while keeping the screen easy to read.',
    responsibilities: [
      'Built the wave spawner, power core health, and survival timer.',
      'Coded combat, resource gathering, upgrades, and enemy targeting.',
      'Released a Windows version on Itch.io along with touch controls for mobile.',
    ],
    contributions: [
      'Blended survivor style wave action with guarding a single base.',
      'Made a clear HUD showing core health, backpack space, level, and timer.',
    ],
    architecture: [
      'Time scaled wave spawner sending enemies toward both the player and core.',
      'Reusable enemy prefabs organized cleanly in Unity 2D.',
    ],
    technologies: ['Unity', 'C#', '2D Roguelike', 'Wave Survival', 'Windows & Mobile'],
    keywords: ['roguelike', 'survivor', 'top-down', 'waves', 'defense', 'mobile', 'itch.io'],
    deliverables: ['Wave Spawner System', 'Core Defense Loop', 'Windows & Mobile Builds'],
    image: '/assets/itch/the-last-survivor-cover.png',
    imageAlt: 'The Last Survivor official game poster',
    aspect: '4:3',
    gallery: [
      {
        id: 'survivor-cover',
        src: '/assets/itch/the-last-survivor-cover.png',
        alt: 'The Last Survivor official cover poster',
        caption: 'Official Itch.io Poster',
        kind: 'cover',
      },
      {
        id: 'survivor-mobile-core',
        src: '/assets/aistudio/Screenshot_2026-12-20_034526_522fcb60.png',
        alt: 'The Last Survivor mobile view showing the astronaut guarding the Power Core',
        caption: 'Mobile: Power Core Setup (Level 1)',
        kind: 'screenshot',
      },
      {
        id: 'survivor-mobile-combat',
        src: '/assets/aistudio/Screenshot_2026-12-20_034549_68c7e261.png',
        alt: 'The Last Survivor mobile Level 2 gameplay with touch controls and alien waves',
        caption: 'Mobile: Level 2 Wave Combat',
        kind: 'screenshot',
      },
      {
        id: 'survivor-mobile-scavenge',
        src: '/assets/aistudio/Screenshot_2026-12-20_034602_e97acec9.png',
        alt: 'The Last Survivor mobile gameplay gathering supplies while dodging enemies',
        caption: 'Mobile: Gathering & Combat',
        kind: 'screenshot',
      },
      {
        id: 'survivor-pc-base',
        src: '/assets/aistudio/Screenshot_2026-12-20_040025_9cfee4b8.png',
        alt: 'The Last Survivor PC view showing moon base walls, canisters, and Power Core health',
        caption: 'PC: Base Layout',
        kind: 'screenshot',
      },
      {
        id: 'survivor-pc-harvest',
        src: '/assets/aistudio/Screenshot_2026-12-20_040032_dd3d6eec.png',
        alt: 'The Last Survivor PC gameplay showing the astronaut gathering beside an energy canister',
        caption: 'PC: Energy Canister Gathering',
        kind: 'screenshot',
      },
      {
        id: 'survivor-pc-wave',
        src: '/assets/aistudio/Screenshot_2026-12-20_040036_7946833b.png',
        alt: 'The Last Survivor PC gameplay showing an alien enemy heading toward the moon base',
        caption: 'PC: Enemy Wave & Defense',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Platforms', value: 'Windows & Mobile' },
      { label: 'Genre', value: '2D Roguelike' },
      { label: 'Status', value: 'Completed' },
    ],
    links: {
      liveLabel: 'Download on Itch.io',
      liveUrl: 'https://huckkk.itch.io/the-last-survivor',
      githubLabel: 'View GitHub',
      githubUrl: 'https://github.com/huck10',
    },
  },
  {
    id: 'feedingslither',
    title: 'Feeding Slither',
    subtitle: 'Arcade snake game on a 20 by 20 grid made in Unity',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Windows Release · Arcade Remake',
    role: 'Solo Game Developer',
    summary:
      'A fresh take on classic snake made in Unity. Guide a growing snake across a 20 by 20 grid, dodge obstacles, and chain food pickups for higher scores.',
    challenge:
      'Keeping grid movement steady, tail segments lined up, and collisions fair as the snake gets longer.',
    responsibilities: [
      'Coded 20 by 20 grid movement and smooth tail growth.',
      'Added obstacle layouts, food spawning, and score tracking.',
      'Packaged the Windows version for Itch.io.',
    ],
    contributions: [
      'Rebuilt classic arcade snake as a clean desktop game in Unity.',
      'Polished scoreboards and turn buffering so quick controls feel crisp.',
    ],
    architecture: [
      'Fixed step grid queue keeping every body piece in the right spot.',
      'Turn buffer that stops accidental instant reversals into yourself.',
    ],
    technologies: ['Unity', 'C#', '2D Arcade', 'Grid Logic', 'Windows'],
    keywords: ['snake', 'arcade', '2D', 'grid', 'indie', 'itch.io'],
    deliverables: ['Grid Movement System', 'Score System', 'Windows Build'],
    image: '/assets/itch/feedingslither-cover.png',
    imageAlt: 'Feeding Slither official game poster',
    aspect: '4:3',
    gallery: [
      {
        id: 'slither-cover',
        src: '/assets/itch/feedingslither-cover.png',
        alt: 'Feeding Slither official cover poster',
        caption: 'Official Itch.io Poster',
        kind: 'cover',
      },
      {
        id: 'slither-shot-1',
        src: '/assets/itch/feedingslither-shot-1.png',
        alt: 'Feeding Slither screenshot 1',
        caption: '20x20 Grid Arena',
        kind: 'screenshot',
      },
      {
        id: 'slither-shot-2',
        src: '/assets/itch/feedingslither-shot-2.png',
        alt: 'Feeding Slither screenshot 2',
        caption: 'Dodging Obstacles',
        kind: 'screenshot',
      },
      {
        id: 'slither-shot-3',
        src: '/assets/itch/feedingslither-shot-3.png',
        alt: 'Feeding Slither screenshot 3',
        caption: 'Arcade High Scores',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Platform', value: 'Windows (PC)' },
      { label: 'Genre', value: '2D Arcade' },
      { label: 'Status', value: 'Completed' },
    ],
    links: {
      liveLabel: 'Download on Itch.io',
      liveUrl: 'https://huckkk.itch.io/feedingslither',
      githubLabel: 'View GitHub',
      githubUrl: 'https://github.com/huck10',
    },
  },
  {
    id: 'trapiko',
    title: 'Trapiko',
    subtitle: '2D top down mobile traffic game',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Android Mobile Build (v1.0) · Solo Project',
    role: 'Solo Game Developer',
    summary:
      'A mobile traffic game where you tap stop signals at busy intersections to keep cars moving safely without crashing while beating your best score.',
    challenge:
      'Balancing several crossing lanes, different vehicle types, and quick tap controls on a phone screen.',
    responsibilities: [
      'Built the whole Android game solo, from gameplay logic to menus and score saving.',
      'Created crossing roads with tappable red stop signals to control traffic.',
      'Added vehicle spawns for taxis, vans, pickup trucks, and sports cars.',
      'Made the splash screen, main menu, pause button, and saved Score and Best HUD.',
    ],
    contributions: [
      'Finished and packaged a full Android build (v1.0) on my own.',
      'Made roads and red stop signals clear to read at a glance.',
      'Saved personal best scores to keep players trying for safer runs.',
    ],
    architecture: [
      'Top down crossing lane setup with tappable signal points that stop and release cars.',
      'Traffic loop tracking safe crossings along with saved best scores.',
      'Landscape phone layout covering splash screen, menu, pause, and game HUD.',
    ],
    technologies: ['Mobile Game', 'Android', '2D Traffic Sim', 'Touch Controls', 'Score System'],
    keywords: [
      'trapiko',
      'traffic',
      'simulator',
      'mobile',
      'android',
      'solo developer',
      '2D',
      'top-down',
      'intersection',
      'high score',
      'Filipino',
    ],
    deliverables: ['Traffic Control Gameplay', 'Crossing Lanes', 'Android Mobile Build (v1.0)'],
    image: '/assets/aistudio/Screenshot_2026-12-20-04-31-30-954_com.HuckStudip.Trapiko_0254a8d8.jpg',
    imageAlt: 'Trapiko title screen displaying TRAPIKO: A traffic simulator on a green background',
    aspect: '16:9',
    gallery: [
      {
        id: 'trapiko-title',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-31-30-954_com.HuckStudip.Trapiko_0254a8d8.jpg',
        alt: 'Trapiko title screen displaying TRAPIKO: A traffic simulator on a green background',
        caption: 'Title Screen: Trapiko',
        kind: 'cover',
      },
      {
        id: 'trapiko-flow-start',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-31-52-521_com.HuckStudip.Trapiko_c10e05a9.jpg',
        alt: 'Trapiko gameplay showing a white van and blue pickup nearing three red stop signals',
        caption: 'Crossing Roads & Stop Signals',
        kind: 'screenshot',
      },
      {
        id: 'trapiko-stop-control',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-31-59-433_com.HuckStudip.Trapiko_2427b6b8.jpg',
        alt: 'Trapiko gameplay with a white van stopped while a black sports car crosses',
        caption: 'Timing Safe Stops: Score 3',
        kind: 'screenshot',
      },
      {
        id: 'trapiko-busy-junction',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-32-02-686_com.HuckStudip.Trapiko_a0084487.jpg',
        alt: 'Trapiko gameplay featuring two yellow taxis, a white van, and a sports car at red signals',
        caption: 'Busy Intersection Control',
        kind: 'screenshot',
      },
      {
        id: 'trapiko-active-crossing',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-32-08-656_com.HuckStudip.Trapiko_edab6035.jpg',
        alt: 'Trapiko gameplay with a sports car clearing the center past stopped traffic',
        caption: 'Safe Traffic Flow: Score 5',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Platform', value: 'Android Mobile' },
      { label: 'Genre', value: 'Traffic Simulator' },
      { label: 'Role', value: 'Solo Developer' },
    ],
    links: {
      liveLabel: 'Mobile Build (v1.0)',
      githubLabel: 'View GitHub',
    },
  },
  {
    id: 'qure',
    title: 'QuRE',
    subtitle: 'Quiz and reviewer website for BS EMC students',
    category: 'Web Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Team Web System · Deployed on Netlify',
    role: 'Backend Developer',
    summary:
      'A quiz and study reviewer website built by our team for BS Entertainment and Multimedia Computing students. Teachers can create quizzes, students can answer by subject, and everyone can browse course reviewers.',
    challenge:
      'Keeping quiz creation, subject filtering, and lesson reviewer data organized across Programming, Usability and HCI, and Web Systems.',
    responsibilities: [
      'Worked as Backend Developer for the team built QuRE website.',
      'Handled backend logic for creating quizzes, sorting subjects, and saving questions.',
      'Connected backend data to the forms and reviewer pages built by my teammates.',
      'Helped test, fix bugs, and deploy the live site on Netlify.',
    ],
    contributions: [
      'Made it easy for instructors to set quiz titles, subjects, and question counts in Quiz Maker.',
      'Powered subject quizzes across Computer Programming, Usability and HCI, and Web Systems.',
      'Supplied structured lessons and subtopics for the 3 column Reviewer page.',
    ],
    architecture: [
      'Organized around three main parts: Quiz Maker, Take Quiz, and Reviewer.',
      'Subject based data layout grouping quizzes and lessons for core BSEMC classes.',
      'Hosted live on Netlify at quresystem.netlify.app.',
    ],
    technologies: ['Web System', 'Backend Development', 'Quiz & Reviewer Data', 'Netlify'],
    keywords: [
      'qure',
      'quiz',
      'reviewer',
      'backend',
      'team project',
      'BSEMC',
      'education',
      'web system',
      'netlify',
      'programming',
      'HCI',
      'web development',
    ],
    deliverables: ['Backend Logic & Data', 'Quiz Maker System', 'Live Web Deployment'],
    image: '/assets/aistudio/Q__2__154402b1.png',
    imageAlt: 'QuRE official logo: Quiz and Reviewer for EMC Students',
    aspect: '16:9',
    gallery: [
      {
        id: 'qure-cover',
        src: '/assets/aistudio/Q__2__154402b1.png',
        alt: 'QuRE official logo: Quiz and Reviewer for EMC Students',
        caption: 'Official QuRE Logo',
        kind: 'cover',
      },
      {
        id: 'qure-hero',
        src: '/assets/aistudio/Screenshot_2026-12-20_031245_04176d24.png',
        alt: 'QuRE landing page introducing the quiz and reviewer site for BSEMC students',
        caption: 'Landing Page: QuRE Hero Banner',
        kind: 'screenshot',
      },
      {
        id: 'qure-start-learning',
        src: '/assets/aistudio/Screenshot_2026-12-20_031305_12b99a77.png',
        alt: 'Start Learning cards for Quiz Maker, Take Quiz, and Reviewer',
        caption: 'Start Learning: Main Modules',
        kind: 'screenshot',
      },
      {
        id: 'qure-why',
        src: '/assets/aistudio/Screenshot_2026-12-20_031316_88c2bff7.png',
        alt: 'Why QuRE section showing key platform highlights',
        caption: 'Why QuRE?: Highlights',
        kind: 'screenshot',
      },
      {
        id: 'qure-faqs',
        src: '/assets/aistudio/Screenshot_2026-12-20_031328_968c58b3.png',
        alt: 'QuRE FAQs section answering questions about quiz creation and access',
        caption: 'FAQs & Footer',
        kind: 'screenshot',
      },
      {
        id: 'qure-quiz-maker',
        src: '/assets/aistudio/Screenshot_2026-12-20_031337_2e448736.png',
        alt: 'Create or Edit Your Quiz form with title, subject picker, and question count',
        caption: 'Quiz Maker: Create or Edit Quiz',
        kind: 'screenshot',
      },
      {
        id: 'qure-take-quiz',
        src: '/assets/aistudio/Screenshot_2026-12-20_031359_c0d1df2c.png',
        alt: 'Choose a Subject to Take a Quiz screen with core BSEMC subjects',
        caption: 'Take Quiz: Choose Subject',
        kind: 'screenshot',
      },
      {
        id: 'qure-reviewer',
        src: '/assets/aistudio/Screenshot_2026-12-20_031414_65ef26cb.png',
        alt: 'Three column reviewer listing Programming, Usability HCI, and Web Development lessons',
        caption: 'Reviewer: Subject Directory',
        kind: 'screenshot',
      },
      {
        id: 'qure-reviewer-detail',
        src: '/assets/aistudio/Screenshot_2026-12-20_031424_83d1d67a.png',
        alt: 'Expanded reviewer panel showing Usability, HCI, and Interaction Design topics',
        caption: 'Reviewer: Lesson Details',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Role', value: 'Backend Developer' },
      { label: 'Project Type', value: 'Team Web System' },
      { label: 'Hosting', value: 'Netlify' },
    ],
    links: {
      liveLabel: 'Open Live Web System',
      liveUrl: 'https://quresystem.netlify.app/',
      githubLabel: 'View GitHub',
    },
  },
  {
    id: 'set-the-table',
    title: 'Set the Table',
    subtitle: 'Interactive table setting web game for Grade 12 hospitality students',
    category: 'Self-Commissioned Web Games',
    year: '2026',
    featured: false,
    status: 'Completed',
    statusNote: 'Client Commission · Live Web App & Database',
    role: 'Solo Programmer & Web Designer (Excl. Art)',
    summary:
      'A client web game built to help Grade 12 TVL hospitality students practice American, Russian, and French table setups. It includes user accounts, saved scores, offline practice, light and dark modes, and downloadable builds.',
    challenge:
      'Turning DepEd Food and Beverage Services lessons into an easy drag and drop browser game with accurate checks, saved progress, and smooth offline practice.',
    responsibilities: [
      'Worked as solo programmer, building all game rules, drag and drop controls, timers, scoring, and database features.',
      'Designed the web UI from start to finish, including light and dark themes, login screens, study mode, warm up quiz, and printable reports (custom art made separately).',
      'Added sign in and sign up accounts, saved attempt history, offline practice mode, and download links.',
      'Deployed the live app on Cloudflare Workers at table-setup.gameee.workers.dev.',
    ],
    contributions: [
      'Shipped a complete client web game from planning to live launch as the only developer and web designer.',
      'Built drag and drop and tap to place 2D setups for American, Russian, and French tables.',
      'Made the Explore Tables study mode with animated placement steps and a 7 item warm up quiz.',
      'Added accuracy grading, saved history, and printable student reports showing time, tries, and scores.',
    ],
    architecture: [
      'Client web app hosted on Cloudflare Workers with a downloadable offline practice option.',
      'Database backed user accounts, login flow, and saved attempt history.',
      '2D grid placement system with rotation, undo and clear buttons, and checks across 6 item groups.',
    ],
    technologies: ['Web App', 'Database', 'Cloudflare Workers', 'UI/UX Design', 'Drag & Drop Game'],
    keywords: [
      'set the table',
      'self-commissioned',
      'client',
      'web-based game',
      'educational',
      'hospitality',
      'FBS',
      'database',
      'auth',
      'offline mode',
      'quiz',
      'table setting',
      'Cloudflare',
    ],
    deliverables: ['Full Web Game', 'UI/UX & Themes', 'Database & Login', 'Live Deployment'],
    image: '/assets/aistudio/Screenshot_2026-12-20_030403_cfdbafaa.png',
    imageAlt: 'Set the Table light mode home screen',
    aspect: '16:9',
    gallery: [
      {
        id: 'set-the-table-cover',
        src: '/assets/aistudio/Screenshot_2026-12-20_030403_cfdbafaa.png',
        alt: 'Set the Table light mode home screen',
        caption: 'Light Mode: Learning Studio Home',
        kind: 'cover',
      },
      {
        id: 'set-the-table-dark-home',
        src: '/assets/aistudio/Screenshot_2026-12-20_030645_86b6c5ae.png',
        alt: 'Set the Table dark mode home screen',
        caption: 'Dark Mode: Learning Studio Home',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-gameplay',
        src: '/assets/aistudio/Screenshot_2026-12-20_030511_bed2cebd.png',
        alt: 'American table drag and drop placement with 13 dining items',
        caption: 'American Table: Active Placement',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-empty',
        src: '/assets/aistudio/Screenshot_2026-12-20_030441_205cb473.png',
        alt: 'Empty dining table ready for placing plates and cutlery',
        caption: 'Empty Table & Dining Items',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-explore',
        src: '/assets/aistudio/Screenshot_2026-12-20_030411_414eef5a.png',
        alt: 'Explore Each Table Setup study mode highlighting the show plate',
        caption: 'Explore Table Setup Mode',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-quiz',
        src: '/assets/aistudio/Screenshot_2026-12-20_030424_501742da.png',
        alt: 'Quick Table Check warm up quiz asking about Russian dinner plate size',
        caption: 'Quick Table Check Warm Up Quiz',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-results',
        src: '/assets/aistudio/Screenshot_2026-12-20_030540_fd361cb9.png',
        alt: 'Final results report showing 92 percent accuracy across all three table setups',
        caption: 'Final Results & Printable Report',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-auth',
        src: '/assets/aistudio/Screenshot_2026-12-20_030350_e7049a4e.png',
        alt: 'Sign in and offline practice screen for Set the Table',
        caption: 'Login & Offline Practice Mode',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Commission', value: 'Client Work' },
      { label: 'Role', value: 'Solo Dev & Designer' },
      { label: 'Backend', value: 'Auth + Database' },
    ],
    links: {
      liveLabel: 'Open Live Web Game',
      liveUrl: 'https://table-setup.gameee.workers.dev/',
      githubLabel: 'View GitHub',
    },
  },
  {
    id: 'dont-pawl-down',
    title: "Don't Pawl Down",
    subtitle: '4 player online bamboo climbing race in 2D pixel art by 00:00 Studio',
    category: 'Online Multiplayer Games',
    year: '2026',
    featured: false,
    status: 'Completed',
    statusNote: 'Web & PC · Made by 00:00 Studio · Up to 4 Players Online',
    role: 'Project Lead, Programmer & Networking',
    summary:
      'A lively 2D online multiplayer bamboo climbing race for up to 4 players. Climb swaying bamboo poles, dodge descending spiders, throw rocks or bamboo at rivals to slow them down, and race to reach the finish flags first. Matches run for 3, 5, or 7 rounds with Sudden Death tiebreakers.',
    challenge:
      'Keeping swaying bamboo physics, climbing and jumping controls, throwable sabotage, hazards, power ups, and round voting synced smoothly for up to 4 online players.',
    responsibilities: [
      'Project Lead: Guided the team, planned the game scope, and helped bring 00:00 Studio through development and release.',
      'Programmer: Built core gameplay systems alongside Franciz Despi, Orvik Samuel Flores, and Eric John Lara.',
      'Networking: Set up online multiplayer lobbies, room codes, matchmaking, and live race sync alongside Orvik Samuel Flores.',
    ],
    contributions: [
      'Online lobbies for up to 4 players with public rooms, private room codes, and matchmaking with friends.',
      'Bending bamboo physics where each pole sways as bears climb, switch sides, jump across poles, and dash upward.',
      'Throw and sabotage mechanics with rocks and bamboo, 3 life tumble resets, descending spiders, and slippery sap traps.',
      'Floating bubble power ups for Speed Boost (plus dash reset), Shield, and Ammo Refill.',
      'Round voting (3, 5, or 7 rounds), live climb progress bar, Sudden Death tiebreakers, and keyboard plus mouse controls (W/S or arrows to climb, A/D to switch or jump, Shift + W/S or Space to dash, Mouse click to aim and throw, Esc for settings).',
      'Made with 00:00 Studio: Orvik Samuel Flores (Assistant Leader, Programmer, Networking), Franciz Despi and Eric John Lara (Programmers), John Rich Adante and Steve Nash Alcantara (UI), Michaella Abias and Leian Faith Naval (Sound Artists), Adrian Rabosa (Pixel Artist and Animator), Steve Nash Alcantara and Axel Jay Nacor (Pixel Artists).',
    ],
    architecture: [
      'Online multiplayer networking supporting public or private lobbies, room code joining, matchmaking, and live race progress.',
      '2D bending bamboo physics, bear movement, vertical dash, throwable projectiles, descending spiders, and sap slip traps.',
      'Round voting state machine handling 3, 5, or 7 round matches, score tracking, and Sudden Death tiebreakers.',
    ],
    technologies: ['Online Multiplayer', 'Networking', '2D Pixel Art', 'Web & PC', 'Gameplay Programming'],
    keywords: [
      'dont pawl down',
      'pawl',
      'bear',
      'bamboo',
      'climbing',
      'race',
      'pixel art',
      'online multiplayer',
      'multiplayer',
      'networking',
      'project lead',
      'programmer',
      '00:00 studio',
      'midnightstudiooo',
      'itch',
      'web',
      'pc',
      'browser',
      '2d',
      '4 players',
    ],
    deliverables: ['Online Multiplayer Build', 'Networking & Lobbies', 'Web & PC Builds'],
    image: '/assets/itch/dont-pawl-down-cover.png',
    imageAlt: "Don't Pawl Down title artwork framed by bamboo leaves over warm sunset mountains",
    aspect: '16:9',
    videoUrl: 'https://youtu.be/xXMKW9fvI2I',
    gallery: [
      {
        id: 'dont-pawl-down-cover',
        src: '/assets/itch/dont-pawl-down-cover.png',
        alt: "Don't Pawl Down title cover artwork",
        caption: "Don't Pawl Down · Official Cover",
        kind: 'cover',
      },
      {
        id: 'dont-pawl-down-shot-1',
        src: '/assets/aistudio/image_cde978a7.png',
        alt: "Don't Pawl Down Round 1 start screen showing four swaying bamboo stalks, sap traps, progress bar, and controls",
        caption: 'Round 1 Start: Bamboo Poles & Sap Traps',
        kind: 'screenshot',
      },
      {
        id: 'dont-pawl-down-shot-2',
        src: '/assets/aistudio/image_5a6d9522.png',
        alt: "Don't Pawl Down Round 2 finish showing a player bear reaching the checkered flags and winning the round",
        caption: 'Round 2 Finish: Race to the Flags',
        kind: 'screenshot',
      },
      {
        id: 'dont-pawl-down-shot-3',
        src: '/assets/aistudio/image_f4293453.png',
        alt: "Don't Pawl Down Round 3 winner screen displaying Winner: Stg with Play again and Main Menu buttons",
        caption: 'Round 3 Results: Match Winner Screen',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Platforms', value: 'Web & PC' },
      { label: 'Players', value: 'Up to 4 Online' },
      { label: 'Studio', value: '00:00 Studio' },
    ],
    links: {
      liveLabel: 'Play on Itch.io',
      liveUrl: 'https://midnightstudiooo.itch.io/dont-pawl-down',
      githubLabel: 'View GitHub',
    },
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    category: 'Game Development',
    summary: 'Gameplay coding, local multiplayer, mobile builds, and tuning.',
    appliedFocus:
      'Building smooth controls, couch co op support, and Unity builds for PC, browser, Android, and iOS.',
    items: [
      {
        name: 'Unity Engine (2D & 3D)',
        context: 'Gameplay loops, physics tuning, scene setup, and game builds',
        relatedProjectIds: [
          'tabi-tabi-po',
          'tagapagbantay-shadow-swap',
          'whos-the-tagger',
          'get-iced',
          'holen',
          'the-bogaman',
        ],
      },
      {
        name: 'Local Multiplayer & Gamepad',
        context: 'Shared screen co op controls and 2 to 4 player gamepad sync',
        relatedProjectIds: ['tabi-tabi-po', 'whos-the-tagger', 'get-iced'],
      },
      {
        name: 'Mobile Game Development',
        context: 'Android and iOS builds, camera input, and touch friendly menus',
        relatedProjectIds: ['my-signpal', 'trapiko'],
      },
      {
        name: 'Debugging & Optimization',
        context: 'Fixing frame drops, physics bugs, input issues, and UI glitches',
        relatedProjectIds: ['tabi-tabi-po', 'daldal', 'get-iced', 'my-signpal', 'the-last-survivor'],
      },
    ],
  },
  {
    index: '02',
    category: 'Programming',
    summary: 'Clean game code plus scripting and web languages.',
    appliedFocus:
      'Writing readable C# game scripts backed by hands on work with C++, JavaScript, TypeScript, and Python.',
    items: [
      {
        name: 'C#',
        context: 'Main language I use in Unity for movement, UI, and game rules',
        relatedProjectIds: [
          'tabi-tabi-po',
          'tagapagbantay-shadow-swap',
          'whos-the-tagger',
          'my-signpal',
          'get-iced',
        ],
      },
      {
        name: 'C++',
        context: 'Core programming basics, data structures, and game logic',
        relatedProjectIds: ['get-iced', 'whos-the-tagger'],
      },
      {
        name: 'JavaScript & TypeScript',
        context: 'Building interactive React apps, filters, and frontend logic',
        relatedProjectIds: ['set-the-table', 'qure'],
      },
      {
        name: 'Python',
        context: 'Quick scripts, MediaPipe hand tracking tests, and small tools',
        relatedProjectIds: ['my-signpal'],
      },
    ],
  },
  {
    index: '03',
    category: 'Web Development',
    summary: 'Responsive websites, clear UI, and easy to use layouts.',
    appliedFocus:
      'Bringing the crisp feel of good game menus into fast, clean websites and dashboards.',
    items: [
      {
        name: 'React & Tailwind CSS',
        context: 'Reusable UI components, clean responsive grids, and styling',
        relatedProjectIds: ['set-the-table'],
      },
      {
        name: 'UI/UX Design & Building',
        context: 'Clear game menus, readable HUDs, and accessible web layouts',
        relatedProjectIds: [
          'set-the-table',
          'tagapagbantay-shadow-swap',
          'my-signpal',
          'rolling-late',
        ],
      },
      {
        name: 'Motion & Small Animations',
        context: 'Smooth transitions that respect reduced motion settings',
        relatedProjectIds: ['set-the-table'],
      },
      {
        name: 'MediaPipe Integration',
        context: 'Connecting live hand landmark tracking to interactive UI',
        relatedProjectIds: ['my-signpal'],
      },
    ],
  },
  {
    index: '04',
    category: '3D Modeling & Design',
    summary: '3D props, level design, prototypes, and game design docs.',
    appliedFocus:
      'Taking games from written ideas and Maya models through hands on playtesting.',
    items: [
      {
        name: 'Autodesk Maya',
        context: '3D prop modeling, clean shapes, and game ready assets',
        relatedProjectIds: ['get-iced', 'whos-the-tagger'],
      },
      {
        name: 'Game & Level Design',
        context: '2D and 3D level flow, obstacle timing, and teaching mechanics',
        relatedProjectIds: [
          'tabi-tabi-po',
          'tagapagbantay-shadow-swap',
          'daldal',
          'get-iced',
          'holen',
          'rolling-late',
        ],
      },
      {
        name: 'Prototyping & GDDs',
        context: 'Quick playable tests and clear game design documents',
        relatedProjectIds: ['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'the-bogaman'],
      },
      {
        name: 'Playtesting & Tuning',
        context: 'Watching real players and improving game feel from feedback',
        relatedProjectIds: ['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'whos-the-tagger'],
      },
    ],
  },
  {
    index: '05',
    category: 'Development Tools',
    summary: 'Version control, code editors, and publishing games online.',
    appliedFocus:
      'Working smoothly with teammates on GitHub and sharing playable builds for feedback.',
    items: [
      {
        name: 'Git & GitHub',
        context: 'Branches, teamwork, and keeping project repos tidy',
        relatedProjectIds: ['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'my-signpal', 'get-iced'],
      },
      {
        name: 'Visual Studio & VS Code',
        context: 'Debugging and writing C# and TypeScript side by side',
        relatedProjectIds: ['tabi-tabi-po', 'set-the-table', 'qure'],
      },
      {
        name: 'Itch.io Publishing',
        context: 'Packing and sharing browser and Windows builds for 9 titles',
        relatedProjectIds: [
          'tabi-tabi-po',
          'tagapagbantay-shadow-swap',
          'whos-the-tagger',
          'get-iced',
          'holen',
          'rolling-late',
        ],
      },
      {
        name: 'Teamwork',
        context: 'Lining up code, art, and design goals to hit deadlines',
        relatedProjectIds: ['tabi-tabi-po', 'daldal', 'get-iced', 'my-signpal', 'qure'],
      },
    ],
  },
];

export const CREDENTIALS: CredentialItem[] = [
  {
    id: 'award-ycc',
    year: '2025',
    sortOrder: 2025,
    type: 'Awards & Honors',
    title: 'Semifinalist, Young Creatives Challenge Season 3',
    organization: 'Tabi Tabi Po (Couch Co Op Multiplayer Game)',
    location: 'National Competition',
    outcome:
      'Picked among the top creative entries while I served as Lead Game Programmer and Game Designer with full local gamepad support.',
    details: [
      'Led gameplay coding, shared screen co op sync, and multi gamepad controls in Unity.',
      'Wrote the Game Design Document and improved puzzle pacing through live playtests.',
      'Shipped a polished competition build inspired by Filipino folklore.',
    ],
    certificateLabel: 'View Resume Verification (PDF)',
    certificateUrl: '/assets/aistudio/Karl-Balaton_CV_Resume_6dac0108.pdf',
    placeholderTag: 'Verified Resume Honor',
  },
  {
    id: 'exp-lead',
    year: '2024 to 2025',
    sortOrder: 2024.5,
    type: 'Experience',
    title: 'Lead Game Programmer & Game Designer',
    organization: 'Tabi Tabi Po & Tagapagbantay Shadow Swap',
    location: 'Team & Solo Builds',
    outcome:
      'Led gameplay coding, level design, controller setup, and playtesting across PC and multiplayer Unity games.',
    details: [
      'Built custom 2D platformer movement, shadow swap rules, and multi stage progression.',
      'Managed Git and GitHub workflows across coding, design, and playtest rounds.',
      'Published 9 playable browser and Windows games on Itch.io to gather player feedback.',
    ],
    certificateLabel: 'Inspect Playable Builds on Itch.io',
    certificateUrl: 'https://huckkk.itch.io',
    placeholderTag: 'Resume Project Leadership',
  },
  {
    id: 'exp-signpal',
    year: '2025 to 2026',
    sortOrder: 2025.4,
    type: 'Experience',
    title: 'Mobile & Hand Tracking Game Developer',
    organization: 'My SignPal (Unity · C# · MediaPipe)',
    location: 'Android & iOS',
    outcome:
      'Built live sign language gesture detection using MediaPipe inside Unity for a mobile learning game.',
    details: [
      'Connected MediaPipe hand tracking right into Unity C# gameplay checks.',
      'Designed clear gesture guide screens sized for Android and iOS phones.',
      'Improved mobile camera speed so learners get quick feedback while signing.',
    ],
    certificateLabel: 'View GitHub Repositories',
    certificateUrl: 'https://github.com/huck10',
    placeholderTag: 'Resume Technical Build',
  },
  {
    id: 'edu-bsc',
    year: '2023 to 2027',
    sortOrder: 2023,
    type: 'Education & Certificates',
    title: 'B.S. in Entertainment & Multimedia Computing (Major in Game Development)',
    organization: 'Bicol State College of Applied Sciences and Technology',
    location: 'Naga City, Camarines Sur',
    outcome:
      'Expected to graduate in 2027. Classes and team projects cover gameplay coding, UI/UX design, and 3D modeling.',
    details: [
      'Main focus on Unity gameplay coding, C# and C++, UI/UX design, and 3D modeling in Autodesk Maya.',
      'Hands on building team co op games, 2D and 3D platformers, and sign language learning tools.',
    ],
    certificateLabel: 'View Academic Resume (PDF)',
    certificateUrl: '/assets/aistudio/Karl-Balaton_CV_Resume_6dac0108.pdf',
    placeholderTag: 'Tertiary Education',
  },
  {
    id: 'edu-shs',
    year: '2021 to 2023',
    sortOrder: 2021,
    type: 'Education & Certificates',
    title: 'Senior High School, General Academic Strand (GAS)',
    organization: 'Pili National High School',
    location: 'Pili, Camarines Sur',
    outcome: 'Finished senior high school before focusing on Game Development in college.',
    details: [
      'Built study habits, teamwork, and problem solving skills before starting BS EMC.',
    ],
    placeholderTag: 'Secondary Education',
  },
];

export const SOCIAL_LINKS = [
  { label: 'Itch.io', handle: 'huckkk.itch.io', url: 'https://huckkk.itch.io', isPlaceholder: false },
  { label: 'GitHub', handle: 'github.com/huck10', url: 'https://github.com/huck10', isPlaceholder: false },
  { label: 'Email', handle: 'karlbalaton10@gmail.com', url: 'mailto:karlbalaton10@gmail.com', isPlaceholder: false },
  { label: 'LinkedIn', handle: 'linkedin.com/in/karlbalaton', url: 'https://www.linkedin.com/in/karlbalaton', isPlaceholder: false },
];
