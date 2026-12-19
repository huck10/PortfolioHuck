export type ProjectCategory =
  | 'All Projects'
  | 'Game Development'
  | 'Self-Commissioned Web Games'
  | 'Web Development'
  | 'Other Projects';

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
  roleTitle: 'Game Developer & Web Architect',
  focusBadge: 'Unity · C# / C++ · Naga City',
  headline: 'Building tactile multiplayer worlds and responsive web systems.',
  intro:
    'A game and web development student with hands-on experience building 2D, 3D, and multiplayer games in Unity (C#, C++) as well as responsive websites. Skilled in gameplay programming, web development and design, database integration, UI/UX design, and 3D modelling.',
  location: 'Naga City, Camarines Sur',
  availability: 'Seeking internship or entry-level opportunities in game & web development',
  email: 'karlbalaton10@gmail.com',
  phone: '+63 938 285 7358',
  resumeUrl: '/assets/aistudio/Karl-Balaton_CV_Resume_6dac0108.pdf',
  heroImage: '/assets/aistudio/image_8db29528.png',
  heroImageAlt: '3D recreation of Barlin Street plaza monument in Naga City at sunset from D.A.L.D.A.L',
  heroCaption: 'D.A.L.D.A.L — Barlin Street',
  heroCaptionSub: '3D prop-hunt environment recreation',
  heroMetrics: [
    { label: 'Core Craft', value: 'Gameplay & UI/UX Engineering' },
    { label: 'Engine & Languages', value: 'Unity · C# · C++ · Python · SQL' },
    { label: 'Recognition', value: 'Young Creatives Challenge S3 Semifinalist' },
    { label: 'Current Degree', value: 'BS EMC — Game Development (2023–2027)' },
  ],
  about: {
    portrait: '/assets/aistudio/MAGAZINE_Z-91_5747e133.jpg',
    portraitAlt: 'Portrait of Karl Christian Balaton',
    portraitCaption: 'Karl Christian Balaton',
    lead:
      'I approach game programming and web architecture with the same core discipline: responsive player feel, clear interface hierarchy, and dependable systems under the hood.',
    paragraphs: [
      'Currently pursuing a Bachelor of Science in Entertainment and Multimedia Computing (Major in Game Development) at Bicol State College of Applied Sciences and Technology, I specialize in turning early prototypes into playable multi-input games—ranging from local couch co-op in Unity to computer-vision sign language recognition with MediaPipe.',
      'Across individual and team projects, I take ownership of gameplay programming, level design, game design documents (GDDs), 3D modelling in Autodesk Maya, and playtesting loops—paired with modern frontend skills in JavaScript, TypeScript, and React.',
    ],
    education: {
      degree: 'B.S. in Entertainment & Multimedia Computing',
      major: 'Major in Game Development',
      institution: 'Bicol State College of Applied Sciences and Technology',
      period: '2023 — 2027 (Expected)',
      secondaryDegree: 'General Academic Strand (GAS)',
      secondaryInstitution: 'Pili National High School, Camarines Sur',
      secondaryPeriod: '2021 — 2023',
    },
    specialization: {
      primary: 'Gameplay Programming & Game Design',
      secondary: 'UI/UX Implementation & Web Systems',
      interests:
        'Local multiplayer mechanics, gamepad ergonomics, MediaPipe hand tracking, and 3D modelling in Autodesk Maya.',
    },
  },
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'tabi-tabi-po',
    title: 'Tabi Tabi Po!',
    subtitle: 'Couch co-op platformer puzzle game built in Unity',
    category: 'Game Development',
    year: '2025',
    featured: true,
    status: 'Completed',
    statusNote: 'Semifinalist, Young Creatives Challenge S3 · Playable on Itch.io',
    role: 'Lead Game Programmer & Game Designer',
    summary:
      'A local couch co-op platformer where players coordinate together to solve puzzles on their way out, crafted with pixel art and Filipino-inspired atmosphere.',
    challenge:
      'Synchronize multi-player gamepad input handling, cooperative puzzle triggers, and shared-screen camera framing so two players share one cohesive experience cleanly.',
    responsibilities: [
      'Owned core gameplay programming and player state architecture in Unity and C#.',
      'Authored the Game Design Document (GDD) and cooperative puzzle pacing.',
      'Engineered multi-gamepad input routing and local multiplayer feedback.',
    ],
    contributions: [
      'Guided the project to Semifinalist recognition in the Young Creatives Challenge Season 3.',
      'Published playable browser build on Itch.io via Max Max Studio.',
      'Refined puzzle flow and shared-screen ergonomics through live playtesting.',
    ],
    architecture: [
      'Modular co-op puzzle trigger and door/switch state system in Unity C#.',
      'Multi-controller input bindings supporting local couch co-op sessions.',
      'WebGL-ready 2D pixel-art pipeline tuned for browser playback.',
    ],
    technologies: ['Unity', 'C#', 'Local Multiplayer', '2D Pixel Art', 'WebGL'],
    keywords: ['co-op', 'puzzle', 'platformer', 'multiplayer', 'YCC', 'semifinalist', 'itch.io'],
    deliverables: ['Co-Op Gameplay Systems', 'Game Design Document', 'WebGL Build'],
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
        caption: 'Co-Op Puzzle Gameplay',
        kind: 'screenshot',
      },
      {
        id: 'tabi-shot-2',
        src: '/assets/itch/tabi-tabi-po-shot-2.png',
        alt: 'Tabi Tabi Po gameplay screenshot 2',
        caption: 'Environment & Level Flow',
        kind: 'screenshot',
      },
      {
        id: 'tabi-shot-3',
        src: '/assets/itch/tabi-tabi-po-shot-3.png',
        alt: 'Tabi Tabi Po gameplay screenshot 3',
        caption: 'Shared-Screen Coordination',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Recognition', value: 'YCC S3 Semifinalist' },
      { label: 'Mode', value: 'Local Couch Co-Op' },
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
    subtitle: 'Filipino-themed 2D pixel-art platformer with multi-level design',
    category: 'Game Development',
    year: '2025',
    featured: true,
    status: 'Completed',
    statusNote: 'Play in Browser · Official Itch.io Release',
    role: 'Lead Game Programmer & Game Designer',
    summary:
      'A Filipino-themed 2D platformer where players defeat monsters, navigate hazards, swap shadows across multi-stage levels, and battle final bosses.',
    challenge:
      'Design crisp 2D platforming physics, enemy combat encounters, and boss fights that remain responsive and rewarding across browser play.',
    responsibilities: [
      'Directed gameplay programming, custom 2D movement physics, and combat logic.',
      'Designed multi-stage level progression leading up to boss encounters.',
      'Built in-game HUD, menus, and interactive UI/UX feedback loops.',
    ],
    contributions: [
      'Shipped playable fullscreen WebGL release on Itch.io.',
      'Tuned jump responsiveness, combat hitboxes, and hazard pacing via playtesting.',
      'Authored design documentation coordinating art, enemies, and level progression.',
    ],
    architecture: [
      '2D character controller with responsive combat and hazard collision states.',
      'Multi-level scene progression and boss encounter state machine.',
      'Custom 2D pixel-art UI/HUD built for fullscreen browser play.',
    ],
    technologies: ['Unity', 'C#', '2D Platforming', 'Pixel Art', 'Level Design'],
    keywords: ['2D', 'platformer', 'Filipino', 'monsters', 'boss', 'WebGL', 'itch.io'],
    deliverables: ['Multi-Level Campaign', 'Boss Encounters', 'WebGL Build'],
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
        caption: 'Stage Hazards & Progression',
        kind: 'screenshot',
      },
      {
        id: 'shadow-shot-3',
        src: '/assets/itch/tagapagbantay-shadow-swap-shot-3.png',
        alt: 'Tagapagbantay Shadow Swap screenshot 3',
        caption: 'Boss Encounter Arena',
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
    subtitle: '2–4 player 3D local multiplayer tagging game',
    category: 'Game Development',
    year: '2025',
    featured: true,
    status: 'Completed',
    statusNote: 'Web & Windows Build · Controller Recommended',
    role: 'Gameplay & Multiplayer Programmer',
    summary:
      'A fast-paced 3D multiplayer tagging game supporting 2 to 4 players locally, playable with mouse and keyboard or controllers.',
    challenge:
      'Balance arena sightlines, tag-transfer cooldowns, and simultaneous 2-to-4 player controller bindings without input drops.',
    responsibilities: [
      'Engineered 2–4 player local multiplayer spawning and controller input mapping.',
      'Implemented tagger state handoff, chase movement tuning, and match timers.',
      'Packaged dual WebGL browser and Windows desktop builds for Itch.io.',
    ],
    contributions: [
      'Built seamless controller + keyboard/mouse support for up to 4 players.',
      'Created cartoon-styled 3D arena pacing designed for party play.',
    ],
    architecture: [
      'Unity Input System multi-device pairing for 2–4 local players.',
      'Serverless local match state manager handling round timers and tag swaps.',
      'Cross-targeted WebGL and Windows standalone builds.',
    ],
    technologies: ['Unity', 'C#', '3D Multiplayer', 'Gamepad Input', 'WebGL & Windows'],
    keywords: ['multiplayer', '3D', 'tag', 'party game', 'controller', '4 players', 'itch.io'],
    deliverables: ['2–4 Player Input System', 'WebGL + Windows Builds'],
    image: '/assets/itch/whos-the-tagger-shot-3.png',
    imageAlt: "Who's the tagger? split-screen 3D multiplayer gameplay screenshot",
    aspect: '16:9',
    gallery: [
      {
        id: 'tagger-cover',
        src: '/assets/itch/whos-the-tagger-shot-3.png',
        alt: "Who's the tagger? split-screen 3D multiplayer gameplay",
        caption: 'Split-Screen Multiplayer Showcase',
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
        caption: '4-Player Chase Action',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Players', value: '2–4 Local Players' },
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
    subtitle: 'Online multiplayer 3D prop-hunt game set in Barlin Street, Naga City',
    category: 'Game Development',
    year: '2025',
    featured: true,
    status: 'Completed',
    statusNote: 'Online Multiplayer Prop-Hunt · Barlin Street, Naga City',
    role: 'Game Designer, Game Developer, Networking & 3D Modeler',
    summary:
      'An online multiplayer 3D prop-hunt game that recreates Barlin Street in Naga City—turning a familiar local landmark into a playful hide-and-seek arena where hiders disguise as everyday street props while hunters track and eliminate them.',
    challenge:
      'Recreate recognizable Barlin Street landmarks and everyday street props in 3D while synchronizing player transforms, prop disguises, clone decoys, taunts, and leaderboard scores reliably over online multiplayer networking.',
    responsibilities: [
      'Designed the core prop-hunt ruleset, hider/hunter pacing, abilities, and Barlin Street play space as Game Designer.',
      'Developed core gameplay mechanics including prop switching (Q), clone decoy placement (E), taunts (T), timers, health, and hiders leaderboard scoring.',
      'Implemented online multiplayer game networking to synchronize players, disguises, matches, and real-time lobby states.',
      'Modeled 3D environment landmarks and disguiseable street props recreating Barlin Street, Naga City.',
    ],
    contributions: [
      'Brought a recognizable Naga City street to life with its plaza monument, heritage archway, local shops, street stalls, utility lines, and kalesa carriage.',
      'Built playful disguise mechanics allowing hiders to blend in as props like the Vintage Chair, Table, Trash Bag, and One-Way Signage with descriptive HUD cards.',
      'Integrated synchronized multiplayer gameplay supporting hider clones, taunts, match countdowns, and live leaderboard tracking.',
    ],
    architecture: [
      'Online multiplayer networking layer synchronizing hiders, hunters, prop disguises, clone decoys, and match state.',
      '3D environment pipeline recreating Barlin Street landmarks alongside modular disguiseable street props.',
      'HUD and match-flow systems driving role cards, ability cooldown meters, countdown timers, instructions toggle, and live leaderboards.',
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
    deliverables: ['Online Multiplayer Networking', 'Barlin Street 3D Map & Props', 'Prop-Hunt Gameplay Systems'],
    image: '/assets/aistudio/Screenshot_2026-12-20_032812_0e4f7360.png',
    imageAlt: 'D.A.L.D.A.L logo key art over the recreated Barlin Street plaza in Naga City at sunset',
    aspect: '16:9',
    gallery: [
      {
        id: 'daldal-cover',
        src: '/assets/aistudio/Screenshot_2026-12-20_032812_0e4f7360.png',
        alt: 'D.A.L.D.A.L title logo key art in front of the Barlin Street plaza monument at sunset',
        caption: 'Key Art — D.A.L.D.A.L',
        kind: 'cover',
      },
      {
        id: 'daldal-menu',
        src: '/assets/aistudio/Screenshot_2026-12-20_032819_d0754052.png',
        alt: 'D.A.L.D.A.L main menu showing Play, Help, Info, Settings, and Quit buttons',
        caption: 'Main Menu — Barlin Street Plaza',
        kind: 'screenshot',
      },
      {
        id: 'daldal-vintage-chair',
        src: '/assets/aistudio/Screenshot_2026-12-20_034028_b1a7448d.png',
        alt: 'Hider disguised as a Vintage Chair facing the Barlin Street plaza monument',
        caption: 'Disguised as Vintage Chair — Plaza View',
        kind: 'screenshot',
      },
      {
        id: 'daldal-table',
        src: '/assets/aistudio/Screenshot_2026-12-20_033930_2ef227f5.png',
        alt: 'Hider disguised as a Table looking toward the Barlin Street heritage archway and storefronts',
        caption: 'Disguised as Table — Heritage Archway',
        kind: 'screenshot',
      },
      {
        id: 'daldal-trash-bag',
        src: '/assets/aistudio/Screenshot_2026-12-20_033915_3f4ed480.png',
        alt: 'Hider disguised as a Trash Bag on Barlin Street near local shops and a kalesa',
        caption: 'Disguised as Trash Bag — Street Hideout',
        kind: 'screenshot',
      },
      {
        id: 'daldal-signage',
        src: '/assets/aistudio/Screenshot_2026-12-20_033900_1ffabc3f.png',
        alt: 'Hider disguised as a One-Way Signage prop overlooking the full Barlin Street corridor',
        caption: 'Disguised as One-Way Signage — Street Overview',
        kind: 'screenshot',
      },
    ],
    metrics: [
      { label: 'Genre', value: '3D Prop-Hunt' },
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
    subtitle: '3D third-person platformer starring an escaped ice cube',
    category: 'Game Development',
    year: '2025',
    featured: false,
    status: 'Completed',
    statusNote: 'Browser & Windows · Max Max Studio First 3D Title',
    role: 'Project Leader, Game Designer, Programmer & 3D Modeler',
    summary:
      'A 3D exploration platformer where you play as an escaped ice cube navigating kitchen and household hazards to reach the fridge before melting.',
    challenge:
      'Deliver predictable 3D spatial depth perception, slippery-yet-controllable momentum physics, and melt-timer urgency across multi-elevation obstacles.',
    responsibilities: [
      'Led overall production, milestone coordination, and team alignment as Project Leader for the studio’s debut 3D release.',
      'Designed 3D platforming progression, kitchen obstacle pacing, and melt-timer mechanics as Game Designer.',
      'Programmed 3D third-person movement, momentum curves, checkpoints, and gamepad support in Unity and C#.',
      'Modeled and prepared stylized 3D props and kitchen environment assets in Autodesk Maya for WebGL and Windows.',
    ],
    contributions: [
      'Directed Max Max Studio’s first 3D platformer from concept to playable WebGL and Windows launch.',
      'Unified 3D modeling, camera framing, and surface friction tuning for readable spatial platform jumps.',
    ],
    architecture: [
      'Third-person 3D rigidbody/character controller with camera-relative steering.',
      'Melt-rate progression system tied to stage hazards and checkpoints.',
      'Optimized 3D meshes, lighting, and stylized cartoon shaders for WebGL + PC.',
    ],
    technologies: ['Unity', 'C#', 'Autodesk Maya', '3D Platforming', 'Gamepad Support'],
    keywords: ['3D', 'platformer', '3D modeling', 'game design', 'project leader', 'ice cube', 'itch.io'],
    deliverables: ['Project Direction & Design', '3D Gameplay Systems', '3D Models & Props', 'Browser + PC Builds'],
    image: '/assets/itch/get-iced-cover.png',
    imageAlt: 'Get Iced official game poster',
    aspect: '16:9',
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
        caption: 'Obstacle Traversal',
        kind: 'screenshot',
      },
      {
        id: 'iced-shot-3',
        src: '/assets/itch/get-iced-shot-3.png',
        alt: 'Get Iced gameplay screenshot 3',
        caption: 'Stylized Kitchen Course',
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
    subtitle: 'Capstone mobile game for Filipino Sign Language with hand tracking & database',
    category: 'Other Projects',
    year: '2025',
    featured: true,
    status: 'In Development',
    statusNote: 'Team Capstone Project · Android & iOS · Database & MediaPipe',
    role: 'Unity, Hand-Tracking & Database Developer',
    summary:
      'A team-built capstone educational mobile game for Android and iOS that combines a 3D robot companion, MediaPipe real-time hand tracking, interactive sign quizzes, and a database system for recording and managing sign language data.',
    challenge:
      'Unite real-time MediaPipe hand-landmark tracking with engaging mobile mini-games, a 3D virtual robot companion, and a structured database for recording, organizing, and managing sign language entries.',
    responsibilities: [
      'Integrated MediaPipe hand-landmark tracking directly into Unity C# gameplay scripts for real-time gesture recognition.',
      'Built and integrated the database system used to record, store, and manage sign language entries for the game.',
      'Collaborated with the capstone team on core mobile game features, UI/UX flows, and lesson progression.',
      'Maintained cross-platform mobile build compatibility targeting Android and iOS devices.',
    ],
    contributions: [
      'Developed the sign language recording and management database pipeline supporting structured lessons and categories.',
      'Supported team features visible across the app: AM/PM robot companion hubs, Pag-uusap lessons, Word to Sign quizzes, Notebook sign directory, and the Memory Game mini-game.',
      'Connected camera hand-tracking checkpoints with responsive feedback for practicing Filipino Sign Language greetings and vocabulary.',
    ],
    architecture: [
      'Integrated MediaPipe hand-tracking pipeline inside Unity for real-time sign gesture classification.',
      'Database backend for recording, organizing, and managing sign language reference data and entries.',
      'Modular mobile game scenes covering virtual companion care, themed lessons, interactive quizzes, notebook reference, and mini-games.',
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
    deliverables: ['Sign Language Recording Database', 'Hand-Tracking Pipeline', 'Mobile Capstone Build'],
    image: '/assets/aistudio/splashscreen_4_e393090a.jpg',
    imageAlt: 'My SignPal title screen featuring the 3D blue robot companion signing in a workshop',
    aspect: '4:3',
    gallery: [
      {
        id: 'signpal-cover',
        src: '/assets/aistudio/splashscreen_4_e393090a.jpg',
        alt: 'My SignPal title screen with logo and 3D robot companion performing sign language',
        caption: 'Title Screen — My SignPal',
        kind: 'cover',
      },
      {
        id: 'signpal-lab-am',
        src: '/assets/aistudio/Screenshot_2026-12-20_032142_95697093.png',
        alt: 'My SignPal AM robot workshop home hub with virtual companion care controls and Learn button',
        caption: 'Robot Lab Hub (AM) — Companion Care',
        kind: 'screenshot',
      },
      {
        id: 'signpal-classroom-pm',
        src: '/assets/aistudio/Screenshot_2026-12-20_032113_b5c13233.png',
        alt: 'My SignPal PM classroom scene showing sign language alphabet chalkboard and Filipino sign posters',
        caption: 'Classroom Hub (PM) — Sign Language Charts',
        kind: 'screenshot',
      },
      {
        id: 'signpal-levels',
        src: '/assets/aistudio/Screenshot_2026-12-20_032219_1295acd2.png',
        alt: 'Levels screen for Pag-uusap 1 displaying Hi, Ikinagagalak Kitang Makilala, and Magandang Umaga',
        caption: 'Levels — Pag-uusap 1 Lessons',
        kind: 'screenshot',
      },
      {
        id: 'signpal-word-to-sign',
        src: '/assets/aistudio/Screenshot_2026-12-20_032233_134fdf15.png',
        alt: 'Word to Sign quiz prompting Magandang Umaga with three robot sign choices',
        caption: 'Word to Sign — Interactive Quiz',
        kind: 'screenshot',
      },
      {
        id: 'signpal-notebook',
        src: '/assets/aistudio/Screenshot_2026-12-20_032248_a530a3f8.png',
        alt: 'Notebook screen with hexagonal category buttons for conversations, food, alphabet, numbers, nature, and emotions',
        caption: 'Notebook — Sign Categories Directory',
        kind: 'screenshot',
      },
      {
        id: 'signpal-memory-game',
        src: '/assets/aistudio/Screenshot_2026-12-20_032302_fcb04b31.png',
        alt: 'Memory Game mini-game showing a 4x3 grid of sign language matching cards with a timer bar',
        caption: 'Memory Game — Matching Mini-Game',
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
    subtitle: 'Physics-based 2D puzzle adventure inspired by Filipino street marbles',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Play in Browser · Filipino Street Game Tribute',
    role: 'Game Programmer & Level Designer',
    summary:
      'A nostalgic physics-based 2D puzzle adventure inspired by Holen, the traditional Filipino marble game, challenging players with precision flicks across neighborhood stages.',
    challenge:
      'Translate tactile marble flicking, bounce restitution, and trajectory aiming into crisp 2D physics puzzles.',
    responsibilities: [
      'Engineered drag-to-flick impulse physics and trajectory preview feedback.',
      'Designed escalating neighborhood-inspired obstacle puzzles.',
      'Built accessible browser-first UI and stage progression.',
    ],
    contributions: [
      'Celebrated Filipino street culture through accessible WebGL puzzle design.',
      'Published playable browser build on Itch.io.',
    ],
    architecture: [
      '2D rigidbody impulse and friction tuning for realistic marble rebounds.',
      'Data-driven level progression with par/shot tracking.',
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
        alt: 'HOLEN title screen and main menu with Play, About, and Quit controls',
        caption: 'Title Screen & Main Menu',
        kind: 'screenshot',
      },
      {
        id: 'holen-shot-2',
        src: '/assets/itch/holen-shot-2.png',
        alt: 'HOLEN level selection screen showing 5 star-rated stages',
        caption: 'Level Selection',
        kind: 'screenshot',
      },
      {
        id: 'holen-level-1',
        src: '/assets/aistudio/Screenshot_2026-12-20_042337_119e3ed1.png',
        alt: 'HOLEN Level 1 tutorial guiding players to drag bamboo platforms and enter the hole',
        caption: 'Level 1 — Drag Platforms Tutorial',
        kind: 'screenshot',
      },
      {
        id: 'holen-level-2',
        src: '/assets/aistudio/Screenshot_2026-12-20_042350_e709ffcf.png',
        alt: 'HOLEN Level 2 featuring bamboo platforms, a spinning saw blade, and paired portals',
        caption: 'Level 2 — Saw Blade & Portals',
        kind: 'screenshot',
      },
      {
        id: 'holen-level-3',
        src: '/assets/aistudio/Screenshot_2026-12-20_042420_7ccbd768.png',
        alt: 'HOLEN Level 3 featuring stacked bamboo ramps, shuriken hazards, and wooden obstacles',
        caption: 'Level 3 — Shurikens & Obstacles',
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
    subtitle: '2D top-down recoil gunner survival shooter',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Windows Release · Physics Movement Shooter',
    role: 'Solo Game Developer',
    summary:
      'A Filipino-inspired 2D top-down recoil gunner game where firing your weapon generates the kickback force that propels character movement.',
    challenge:
      'Make gun-recoil locomotion feel expressive and controllable while juggling enemy threats in top-down combat.',
    responsibilities: [
      'Implemented recoil-driven velocity physics and aim-vector shooting.',
      'Built enemy wave spawners, combat feedback, and survival scoring.',
      'Packaged Windows standalone build for Itch.io.',
    ],
    contributions: [
      'Combined locomotion and combat into a single unified recoil mechanic.',
      'Tuned camera shake, hitstop, and muzzle feedback for crisp game feel.',
    ],
    architecture: [
      'Force-impulse movement controller driven directly by weapon discharge vectors.',
      'Top-down wave spawning and collision damage pipeline in Unity 2D.',
    ],
    technologies: ['Unity', 'C#', '2D Top-Down', 'Shooter', 'Windows'],
    keywords: ['shooter', 'recoil', '2D', 'Filipino', 'survival', 'top-down', 'itch.io'],
    deliverables: ['Recoil Locomotion', 'Top-Down Combat', 'Windows Build'],
    image: '/assets/itch/the-bogaman-shot-2.png',
    imageAlt: 'THE BOGAMAN top-down recoil combat gameplay screenshot',
    aspect: '16:9',
    gallery: [
      {
        id: 'bogaman-cover',
        src: '/assets/itch/the-bogaman-shot-2.png',
        alt: 'THE BOGAMAN top-down recoil combat gameplay',
        caption: 'Top-Down Recoil Combat Showcase',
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
    subtitle: '2D Filipino commuter adventure platformer against a 1-minute clock',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Windows Release · Filipino Commuter Adventure',
    role: 'Level Designer, Programmer & Tilemapper',
    summary:
      'A 2D single-player Filipino adventure platformer set in a dark cartoon-style terminal where a student must collect ₱11 fare and reach the jeepney before a 1-minute countdown expires.',
    challenge:
      'Create high-stakes route optimization by combining a strict 60-second timer, coin collection targets, and a limited jump budget across tight tilemap layouts.',
    responsibilities: [
      'Designed dark cartoon terminal levels, route layouts, and jump-budget obstacle pacing.',
      'Programmed gameplay systems in Unity and C#, including the 1-minute countdown, ₱11 fare collection, and limited-jump rules.',
      'Built and assembled 2D Unity Tilemap environments, platform colliders, and stage layering.',
    ],
    contributions: [
      'Co-developed the team build by owning level design, gameplay programming, and tilemapping.',
      'Balanced coin placement and tilemap platform spacing so multiple commuter routes remain viable.',
    ],
    architecture: [
      'Grid-aligned Unity 2D Tilemap layer and composite collider setup for reliable platforming.',
      'Resource-constrained 2D platformer controller tracking remaining jumps, countdown timer, and fare objective.',
    ],
    technologies: ['Unity', 'C#', '2D Tilemap', 'Level Design', 'Windows'],
    keywords: ['Filipino', 'jeepney', 'adventure', 'platformer', '2D', 'tilemap', 'level design', 'itch.io'],
    deliverables: ['Level Design & Pacing', 'Gameplay Programming', '2D Tilemap Stages'],
    image: '/assets/itch/rolling-late-shot-1.png',
    imageAlt: 'Rolling Late title screen and commuter terminal art',
    aspect: '16:9',
    gallery: [
      {
        id: 'rolling-cover',
        src: '/assets/itch/rolling-late-shot-1.png',
        alt: 'Rolling Late title screen and terminal stage',
        caption: 'Title Screen & Terminal Showcase',
        kind: 'cover',
      },
      {
        id: 'rolling-shot-2',
        src: '/assets/itch/rolling-late-shot-2.png',
        alt: 'Rolling Late screenshot 2',
        caption: 'Fare Collection & Platforming',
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
    subtitle: 'Top-down roguelike wave survival defense game',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Windows & Mobile Release · Top-Down Roguelike',
    role: 'Solo Game Developer',
    summary:
      'An intense 2D top-down survivor-action game where you defend a critical power core against relentless enemy waves until the survival timer runs out.',
    challenge:
      'Escalate enemy wave pressure and core-defense positioning without overwhelming screen clarity.',
    responsibilities: [
      'Built wave-spawning director, power-core health system, and survival timer.',
      'Implemented top-down player combat, resource harvesting, upgrades, and enemy targeting logic.',
      'Published playable Windows build on Itch.io alongside touch-control mobile gameplay.',
    ],
    contributions: [
      'Combined classic survivor-like wave pacing with objective defense.',
      'Created clean top-down HUD feedback for core integrity, backpack capacity, level progression, and countdown.',
    ],
    architecture: [
      'Time-scaled wave spawner targeting both player and power core.',
      'Modular enemy prefab architecture in Unity 2D.',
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
        alt: 'The Last Survivor mobile view showing the astronaut defending the Power Core with touch attack button',
        caption: 'Mobile — Power Core Setup (Level 1)',
        kind: 'screenshot',
      },
      {
        id: 'survivor-mobile-combat',
        src: '/assets/aistudio/Screenshot_2026-12-20_034549_68c7e261.png',
        alt: 'The Last Survivor mobile Level 2 gameplay with virtual joystick, attack button, and alien wave combat',
        caption: 'Mobile — Level 2 Wave Combat',
        kind: 'screenshot',
      },
      {
        id: 'survivor-mobile-scavenge',
        src: '/assets/aistudio/Screenshot_2026-12-20_034602_e97acec9.png',
        alt: 'The Last Survivor mobile gameplay showing 46/50 backpack collection while evading an enemy',
        caption: 'Mobile — Resource Scavenging & Combat',
        kind: 'screenshot',
      },
      {
        id: 'survivor-pc-base',
        src: '/assets/aistudio/Screenshot_2026-12-20_040025_9cfee4b8.png',
        alt: 'The Last Survivor PC view showing moon base walls, energy canisters, and Power Core health bar',
        caption: 'PC — Base Layout & Navigation',
        kind: 'screenshot',
      },
      {
        id: 'survivor-pc-harvest',
        src: '/assets/aistudio/Screenshot_2026-12-20_040032_dd3d6eec.png',
        alt: 'The Last Survivor PC gameplay showing the astronaut harvesting beside an energy canister',
        caption: 'PC — Canister Harvesting',
        kind: 'screenshot',
      },
      {
        id: 'survivor-pc-wave',
        src: '/assets/aistudio/Screenshot_2026-12-20_040036_7946833b.png',
        alt: 'The Last Survivor PC gameplay showing an alien enemy advancing across the lunar outpost',
        caption: 'PC — Enemy Encounter & Core Defense',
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
    subtitle: '20×20 grid-based arcade snake game built in Unity',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Windows Release · Arcade Recreation',
    role: 'Solo Game Developer',
    summary:
      'A modern arcade recreation built in Unity where you steer a growing snake across a 20×20 grid battlefield while dodging obstacles and chaining meals.',
    challenge:
      'Implement deterministic grid-tick movement, tail-segment following, and fair collision checks as snake length scales.',
    responsibilities: [
      'Engineered 20×20 discrete grid movement and dynamic tail segment growth.',
      'Built obstacle placement, food spawning, and score tracking.',
      'Packaged Windows build on Itch.io.',
    ],
    contributions: [
      'Turned classic arcade mechanics into a responsive Unity desktop release.',
      'Polished UI scoreboards and crisp input buffering on turns.',
    ],
    architecture: [
      'Fixed-step grid coordinate queue managing body segment positions.',
      'Input direction buffer preventing accidental 180-degree self-collisions.',
    ],
    technologies: ['Unity', 'C#', '2D Arcade', 'Grid Logic', 'Windows'],
    keywords: ['snake', 'arcade', '2D', 'grid', 'indie', 'itch.io'],
    deliverables: ['Grid Movement Engine', 'Score System', 'Windows Build'],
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
        caption: '20x20 Grid Battlefield',
        kind: 'screenshot',
      },
      {
        id: 'slither-shot-2',
        src: '/assets/itch/feedingslither-shot-2.png',
        alt: 'Feeding Slither screenshot 2',
        caption: 'Obstacle Navigation',
        kind: 'screenshot',
      },
      {
        id: 'slither-shot-3',
        src: '/assets/itch/feedingslither-shot-3.png',
        alt: 'Feeding Slither screenshot 3',
        caption: 'Arcade Score Progression',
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
    subtitle: '2D top-down mobile traffic simulator game',
    category: 'Game Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Android Mobile Build (v1.0) · Solo Project',
    role: 'Solo Game Developer',
    summary:
      'A mobile traffic simulator game where you direct intersecting road lanes with stop signals to keep vehicles moving safely and avoid collisions while chasing high scores.',
    challenge:
      'Balance simultaneous multi-road intersections, varied vehicle traffic, and responsive stop-and-go tap controls on mobile screens so players can maintain safe flow without accidental crashes.',
    responsibilities: [
      'Developed the entire mobile traffic simulator solo from gameplay logic to UI and score tracking.',
      'Built intersecting road layouts with interactive red stop-signal nodes controlling vehicle flow.',
      'Implemented vehicle spawning and movement across multiple car types including taxis, vans, pickup trucks, and sports cars.',
      'Created the splash screen, main menu (Play, Credits, Quit), pause control, and persistent Score / Best score HUD.',
    ],
    contributions: [
      'Shipped a complete Android mobile build (v1.0) as the sole developer.',
      'Designed clear top-down road readability with high-contrast red stop signals and instant score feedback.',
      'Added personal best tracking encouraging safer, longer collision-free runs.',
    ],
    architecture: [
      'Top-down intersecting lane system with interactive signal nodes halting and releasing approaching vehicles.',
      'Multi-vehicle traffic loop tracking safe passage scoring alongside persistent best-score records.',
      'Touch-friendly mobile landscape layout covering splash, main menu, pause, and gameplay HUD states.',
    ],
    technologies: ['Mobile Game', 'Android', '2D Traffic Simulation', 'Touch Controls', 'Score System'],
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
    deliverables: ['Traffic Control Gameplay', 'Multi-Lane Intersections', 'Android Mobile Build (v1.0)'],
    image: '/assets/aistudio/Screenshot_2026-12-20-04-31-30-954_com.HuckStudip.Trapiko_0254a8d8.jpg',
    imageAlt: 'Trapiko title splash screen reading A traffic simulator with Click anywhere to continue',
    aspect: '16:9',
    gallery: [
      {
        id: 'trapiko-cover',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-31-30-954_com.HuckStudip.Trapiko_0254a8d8.jpg',
        alt: 'Trapiko title splash screen reading A traffic simulator with Click anywhere to continue',
        caption: 'Title Splash Screen — Trapiko',
        kind: 'cover',
      },
      {
        id: 'trapiko-menu',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-31-40-286_com.HuckStudip.Trapiko_dfe8b24d.jpg',
        alt: 'Trapiko main menu framed by two vertical road lanes showing Play, Credits, Quit, and v1.0',
        caption: 'Main Menu — Trapiko (v1.0)',
        kind: 'screenshot',
      },
      {
        id: 'trapiko-flow-start',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-31-52-521_com.HuckStudip.Trapiko_c10e05a9.jpg',
        alt: 'Trapiko gameplay showing a white van and blue pickup approaching three red stop signals at intersecting roads',
        caption: 'Intersecting Roads & Stop Signals',
        kind: 'screenshot',
      },
      {
        id: 'trapiko-stop-control',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-31-59-433_com.HuckStudip.Trapiko_2427b6b8.jpg',
        alt: 'Trapiko gameplay with a white van held at a red signal while a black sports car crosses the diagonal road',
        caption: 'Timing Safe Stops — Score 3',
        kind: 'screenshot',
      },
      {
        id: 'trapiko-busy-junction',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-32-02-686_com.HuckStudip.Trapiko_a0084487.jpg',
        alt: 'Trapiko gameplay featuring two yellow taxis, a white van, and a striped sports car held across three red signals',
        caption: 'Multi-Vehicle Intersection Control',
        kind: 'screenshot',
      },
      {
        id: 'trapiko-active-crossing',
        src: '/assets/aistudio/Screenshot_2026-12-20-04-32-08-656_com.HuckStudip.Trapiko_edab6035.jpg',
        alt: 'Trapiko gameplay with a sports car clearing the central intersection past a stopped taxi and incoming traffic',
        caption: 'Collision-Free Traffic Flow — Score 5',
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
    subtitle: 'Quiz and reviewer web platform for BS EMC students',
    category: 'Web Development',
    year: '2024',
    featured: false,
    status: 'Completed',
    statusNote: 'Team Web System · Deployed on Netlify',
    role: 'Backend Developer',
    summary:
      'A team-developed quiz and reviewer web system for BS Entertainment and Multimedia Computing (BSEMC) students—enabling teachers to create quizzes, students to take subject-based assessments, and learners to browse interactive course reviewers.',
    challenge:
      'Support reliable quiz creation, subject-based quiz delivery, and structured course reviewer data across Computer Programming, Usability/HCI, and Web Systems in a shared team web application.',
    responsibilities: [
      'Served as Backend Developer for the team-built QuRE quiz and reviewer web system.',
      'Handled backend logic and data workflows powering quiz creation, subject filtering, and question storage.',
      'Integrated backend data handling with frontend forms and reviewer views built by the team.',
      'Collaborated on testing, debugging, and deploying the live web application to Netlify.',
    ],
    contributions: [
      'Enabled instructors and quiz creators to configure quiz titles, target subjects, and question counts via the Quiz Maker.',
      'Powered subject-based quiz selection across Computer Programming, Usability/HCI, and Web Systems & Technologies.',
      'Backed the 3-column interactive Reviewer with structured lessons, summaries, and subtopic breakdowns.',
    ],
    architecture: [
      'Web application organized around three core modules: Quiz Maker, Take Quiz, and Interactive Reviewer.',
      'Subject-based data structure grouping quizzes and study lessons across core BSEMC courses.',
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
    deliverables: ['Backend Logic & Data Flow', 'Quiz Maker & Assessment System', 'Live Web Deployment'],
    image: '/assets/aistudio/Q__2__154402b1.png',
    imageAlt: 'QuRE official logo — Quiz and Reviewer for EMC Students',
    aspect: '16:9',
    gallery: [
      {
        id: 'qure-cover',
        src: '/assets/aistudio/Q__2__154402b1.png',
        alt: 'QuRE official logo — Quiz and Reviewer for EMC Students',
        caption: 'Official QuRE Logo',
        kind: 'cover',
      },
      {
        id: 'qure-hero',
        src: '/assets/aistudio/Screenshot_2026-12-20_031245_04176d24.png',
        alt: 'QuRE landing page hero banner introducing the quiz and reviewer site for BSEMC students',
        caption: 'Landing Page — QuRE Hero Banner',
        kind: 'screenshot',
      },
      {
        id: 'qure-start-learning',
        src: '/assets/aistudio/Screenshot_2026-12-20_031305_12b99a77.png',
        alt: 'Start Learning cards for Quiz Maker, Take Quiz, and Reviewer',
        caption: 'Start Learning — Core Platform Modules',
        kind: 'screenshot',
      },
      {
        id: 'qure-why',
        src: '/assets/aistudio/Screenshot_2026-12-20_031316_88c2bff7.png',
        alt: 'Why QuRE section highlighting Accessibility, Engagement, Comprehensive, Customization, and Analytics',
        caption: 'Why QuRE? — Platform Highlights',
        kind: 'screenshot',
      },
      {
        id: 'qure-faqs',
        src: '/assets/aistudio/Screenshot_2026-12-20_031328_968c58b3.png',
        alt: 'QuRE FAQs section answering questions about quiz creation and student access',
        caption: 'FAQs & Platform Footer',
        kind: 'screenshot',
      },
      {
        id: 'qure-quiz-maker',
        src: '/assets/aistudio/Screenshot_2026-12-20_031337_2e448736.png',
        alt: 'Create or Edit Your Quiz form with quiz title, subject selector, and number of questions',
        caption: 'Quiz Maker — Create or Edit Your Quiz',
        kind: 'screenshot',
      },
      {
        id: 'qure-take-quiz',
        src: '/assets/aistudio/Screenshot_2026-12-20_031359_c0d1df2c.png',
        alt: 'Choose a Subject to Take a Quiz screen with Computer Programming, Usability HCI, and Web Systems',
        caption: 'Take Quiz — Subject Selection',
        kind: 'screenshot',
      },
      {
        id: 'qure-reviewer',
        src: '/assets/aistudio/Screenshot_2026-12-20_031414_65ef26cb.png',
        alt: 'Three-column interactive reviewer listing Programming, Usability HCI, and Web Development lessons',
        caption: 'Reviewer — Subject & Lesson Directory',
        kind: 'screenshot',
      },
      {
        id: 'qure-reviewer-detail',
        src: '/assets/aistudio/Screenshot_2026-12-20_031424_83d1d67a.png',
        alt: 'Expanded reviewer panel showing Usability, HCI and User Interaction Design subtopics',
        caption: 'Reviewer — Expanded Lesson Details',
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
    subtitle: 'Interactive culinary & FBS table-setting web game for Grade 12 TVL students',
    category: 'Self-Commissioned Web Games',
    year: '2026',
    featured: false,
    status: 'Completed',
    statusNote: 'Self-Commissioned Client Work · Live Web App & Database',
    role: 'Solo Programmer & Web Designer (Excl. Art)',
    summary:
      'A client-commissioned interactive web-based learning game that helps Grade 12 TVL hospitality students practice American, Russian, and French table settings—complete with user accounts, database persistence, offline practice mode, light/dark themes, and downloadable builds.',
    challenge:
      'Turn formal DepEd Food & Beverage Services (FBS) table-setting competencies into an intuitive drag-and-drop browser game with persistent student progress, accurate placement validation, and seamless offline-to-online practice.',
    responsibilities: [
      'Served as solo programmer, implementing all game logic, drag-and-drop interactions, countdown timers, accuracy scoring, and database integration.',
      'Designed the web UI/UX end to end—including light and dark studio themes, authentication screens, study sandbox, warm-up quiz, and printable results reports (excluding custom illustrations/art).',
      'Built account sign-in/sign-up, database-backed attempt history, offline practice fallback, and downloadable distribution access.',
      'Deployed and shipped the live web application on Cloudflare Workers at table-setup.gameee.workers.dev.',
    ],
    contributions: [
      'Delivered a complete self-commissioned client web game from architecture to live deployment as the solo developer and web designer.',
      'Implemented drag-and-drop and tap-to-place 2D table setups across American, Russian, and French formal service styles.',
      'Created the Explore Tables study sandbox with animated course-order playback, quick-jump highlights, and a 7-item Quick Table Check warm-up quiz.',
      'Engineered final accuracy evaluation, attempt saving, and printable/exportable student reports tracking time, tries, and per-table scores.',
    ],
    architecture: [
      'Client-commissioned web application deployed via Cloudflare Workers with downloadable offline practice mode.',
      'Database-backed user accounts, authentication flows, and persistent attempt records.',
      '2D grid-based drag-and-drop placement engine supporting rotation, undo/clear controls, and scoring across 6 dining material categories.',
    ],
    technologies: ['Web App', 'Database', 'Cloudflare Workers', 'UI/UX Design', 'Drag-and-Drop Game'],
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
    deliverables: ['Full-Stack Web Game', 'UI/UX & Theme Design', 'Database & Auth', 'Live Deployment'],
    image: '/assets/aistudio/Screenshot_2026-12-20_030403_cfdbafaa.png',
    imageAlt: 'Set the Table light mode learning studio home screen',
    aspect: '16:9',
    gallery: [
      {
        id: 'set-the-table-cover',
        src: '/assets/aistudio/Screenshot_2026-12-20_030403_cfdbafaa.png',
        alt: 'Set the Table light mode learning studio home screen',
        caption: 'Light Mode — Learning Studio Home',
        kind: 'cover',
      },
      {
        id: 'set-the-table-dark-home',
        src: '/assets/aistudio/Screenshot_2026-12-20_030645_86b6c5ae.png',
        alt: 'Set the Table dark mode learning studio home screen',
        caption: 'Dark Mode — Learning Studio Home',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-gameplay',
        src: '/assets/aistudio/Screenshot_2026-12-20_030511_bed2cebd.png',
        alt: 'American table active drag-and-drop placement with 13 dining items',
        caption: 'American Table — Active Placement Gameplay',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-empty',
        src: '/assets/aistudio/Screenshot_2026-12-20_030441_205cb473.png',
        alt: 'Empty service table ready for dragging and placing dining materials',
        caption: 'Empty Service Table & Dining Materials',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-explore',
        src: '/assets/aistudio/Screenshot_2026-12-20_030411_414eef5a.png',
        alt: 'Explore Each Table Setup interactive study sandbox highlighting the show plate',
        caption: 'Explore Each Table Setup Sandbox',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-quiz',
        src: '/assets/aistudio/Screenshot_2026-12-20_030424_501742da.png',
        alt: 'Quick Table Check warm-up quiz asking about Russian dinner plate size',
        caption: 'Quick Table Check Warm-Up Quiz',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-results',
        src: '/assets/aistudio/Screenshot_2026-12-20_030540_fd361cb9.png',
        alt: 'Final results report showing 92 percent accuracy across American, Russian, and French tables',
        caption: 'Final Results & Printable Report',
        kind: 'screenshot',
      },
      {
        id: 'set-the-table-auth',
        src: '/assets/aistudio/Screenshot_2026-12-20_030350_e7049a4e.png',
        alt: 'Sign in and offline practice entry screen for Set the Table',
        caption: 'Account Login & Offline Practice Mode',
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
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    category: 'Game Development',
    summary: 'Gameplay programming, local multiplayer, mobile builds, and optimization.',
    appliedFocus:
      'Building responsive controllers, multi-gamepad couch co-op systems, and cross-platform Unity builds for PC, WebGL, Android, and iOS.',
    items: [
      {
        name: 'Unity Engine (2D & 3D)',
        context: 'Gameplay loops, physics tuning, scene architecture, and build pipelines',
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
        context: 'Shared-screen co-op input mapping and 2–4 player controller sync',
        relatedProjectIds: ['tabi-tabi-po', 'whos-the-tagger', 'get-iced'],
      },
      {
        name: 'Mobile Game Development',
        context: 'Android & iOS deployment, camera input handling, and touch UX',
        relatedProjectIds: ['my-signpal', 'trapiko'],
      },
      {
        name: 'Debugging & Optimization',
        context: 'Profiling frame times and resolving physics, input, and UI edge cases',
        relatedProjectIds: ['tabi-tabi-po', 'daldal', 'get-iced', 'my-signpal', 'the-last-survivor'],
      },
    ],
  },
  {
    index: '02',
    category: 'Programming',
    summary: 'Object-oriented game systems alongside scripting and web engineering.',
    appliedFocus:
      'Writing clean, maintainable C# gameplay code backed by foundational fluency in C++, JavaScript, TypeScript, and Python.',
    items: [
      {
        name: 'C#',
        context: 'Primary Unity language for character controllers, UI managers, and game state',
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
        context: 'Core systems programming fundamentals, data structures, and game logic',
        relatedProjectIds: ['get-iced', 'whos-the-tagger'],
      },
      {
        name: 'JavaScript & TypeScript',
        context: 'Type-safe React applications, interactive filtering, and frontend state flow',
        relatedProjectIds: ['set-the-table', 'qure'],
      },
      {
        name: 'Python',
        context: 'Scripting, MediaPipe vision prototyping, and utility automation',
        relatedProjectIds: ['my-signpal'],
      },
    ],
  },
  {
    index: '03',
    category: 'Web Development',
    summary: 'Responsive frontend architecture, UI/UX systems, and accessible interfaces.',
    appliedFocus:
      'Translating game-inspired tactile feedback into clean, responsive web experiences and intuitive HUD/menu architecture.',
    items: [
      {
        name: 'React & Tailwind CSS',
        context: 'Modular component architecture, responsive CSS grids, and design tokens',
        relatedProjectIds: ['set-the-table'],
      },
      {
        name: 'UI/UX Design & Implementation',
        context: 'In-game menus, HUD clarity, and accessible web layouts (WCAG AA)',
        relatedProjectIds: [
          'set-the-table',
          'tagapagbantay-shadow-swap',
          'my-signpal',
          'rolling-late',
        ],
      },
      {
        name: 'Motion & Micro-Interactions',
        context: 'Hardware-accelerated transitions and reduced-motion compliance',
        relatedProjectIds: ['set-the-table'],
      },
      {
        name: 'MediaPipe Integration',
        context: 'Bridging real-time computer-vision hand landmarks with interactive UI',
        relatedProjectIds: ['my-signpal'],
      },
    ],
  },
  {
    index: '04',
    category: '3D Modeling & Design',
    summary: '3D asset modelling, level design, prototyping, and GDD authoring.',
    appliedFocus:
      'Shaping cohesive player journeys from written Game Design Documents and Autodesk Maya assets to structured playtesting.',
    items: [
      {
        name: 'Autodesk Maya',
        context: '3D prop modelling, clean topology, and game-ready asset preparation',
        relatedProjectIds: ['get-iced', 'whos-the-tagger'],
      },
      {
        name: 'Game & Level Design',
        context: '2D & 3D stage pacing, obstacle cadence, and mechanic onboarding',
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
        context: 'Rapid vertical slices and clear game design documentation',
        relatedProjectIds: ['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'the-bogaman'],
      },
      {
        name: 'Playtesting & Iteration',
        context: 'Observing live player sessions and tuning feel from feedback',
        relatedProjectIds: ['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'whos-the-tagger'],
      },
    ],
  },
  {
    index: '05',
    category: 'Development Tools',
    summary: 'Version control, IDEs, and playable distribution pipelines.',
    appliedFocus:
      'Collaborating smoothly in team repositories and publishing playable builds for community feedback.',
    items: [
      {
        name: 'Git & GitHub',
        context: 'Branching workflows, team collaboration, and repository hygiene',
        relatedProjectIds: ['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'my-signpal', 'get-iced'],
      },
      {
        name: 'Visual Studio & VS Code',
        context: 'Debugging, refactoring, and multi-language C# / TypeScript development',
        relatedProjectIds: ['tabi-tabi-po', 'set-the-table', 'qure'],
      },
      {
        name: 'Itch.io Publishing',
        context: 'Packaging and releasing playable WebGL & Windows builds across 9 titles',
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
        name: 'Team Collaboration',
        context: 'Coordinating code, art, and design milestones under competition deadlines',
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
    title: 'Semifinalist — Young Creatives Challenge Season 3',
    organization: 'Tabi Tabi Po (Couch Co-Op Multiplayer Game)',
    location: 'National Competition',
    outcome:
      'Recognized among top creative entries while serving as Lead Game Programmer and Game Designer with full local gamepad co-op support.',
    details: [
      'Directed gameplay engineering, shared-screen co-op synchronization, and multi-gamepad routing in Unity.',
      'Authored core Game Design Document (GDD) and tuned encounter pacing through live playtest sessions.',
      'Delivered a polished competition showcase build representing Filipino folklore-inspired game design.',
    ],
    certificateLabel: 'View Resume Verification (PDF)',
    certificateUrl: '/assets/aistudio/Karl-Balaton_CV_Resume_6dac0108.pdf',
    placeholderTag: 'Verified Resume Honor',
  },
  {
    id: 'exp-lead',
    year: '2024 — 2025',
    sortOrder: 2024.5,
    type: 'Experience',
    title: 'Lead Game Programmer & Game Designer',
    organization: 'Tabi Tabi Po & Tagapagbantay Shadow Swap',
    location: 'Team & Independent Builds',
    outcome:
      'Led gameplay programming, multi-level design, gamepad integration, and iterative playtesting across PC and multiplayer Unity projects.',
    details: [
      'Built custom 2D platforming controllers, shadow-swap mechanics, and multi-level stage progressions.',
      'Managed Git/GitHub collaboration workflows across engineering, design, and playtesting sprints.',
      'Packaged and published 9 playable browser and Windows titles on Itch.io for external feedback.',
    ],
    certificateLabel: 'Inspect Playable Builds on Itch.io',
    certificateUrl: 'https://huckkk.itch.io',
    placeholderTag: 'Resume Project Leadership',
  },
  {
    id: 'exp-signpal',
    year: '2024 — 2025',
    sortOrder: 2024.4,
    type: 'Experience',
    title: 'Mobile & Hand-Tracking Game Developer',
    organization: 'My SignPal (Unity · C# · MediaPipe)',
    location: 'Android & iOS',
    outcome:
      'Built a real-time sign language gesture recognition system with MediaPipe inside Unity for educational mobile gameplay.',
    details: [
      'Connected MediaPipe hand-landmark inference directly with Unity C# gameplay verification states.',
      'Designed clear gesture guidance UI/UX tailored for handheld Android and iOS screen proportions.',
      'Optimized mobile camera polling and frame responsiveness for real-time educational feedback.',
    ],
    certificateLabel: 'View GitHub Repositories',
    certificateUrl: 'https://github.com/huck10',
    placeholderTag: 'Resume Technical Build',
  },
  {
    id: 'edu-bsc',
    year: '2023 — 2027',
    sortOrder: 2023,
    type: 'Education & Certificates',
    title: 'B.S. in Entertainment & Multimedia Computing (Major in Game Development)',
    organization: 'Bicol State College of Applied Sciences and Technology',
    location: 'Naga City, Camarines Sur',
    outcome:
      'Expected graduation 2027. Coursework and studio projects spanning gameplay programming, UI/UX design, and 3D modelling.',
    details: [
      'Core focus in Unity gameplay engineering, C# / C++ systems, interactive UI/UX, and Autodesk Maya 3D modelling.',
      'Active builder of team co-op games, 2D/3D platformers, and assistive computer-vision prototypes.',
    ],
    certificateLabel: 'View Academic Resume (PDF)',
    certificateUrl: '/assets/aistudio/Karl-Balaton_CV_Resume_6dac0108.pdf',
    placeholderTag: 'Tertiary Education',
  },
  {
    id: 'edu-shs',
    year: '2021 — 2023',
    sortOrder: 2021,
    type: 'Education & Certificates',
    title: 'Senior High School — General Academic Strand (GAS)',
    organization: 'Pili National High School',
    location: 'Pili, Camarines Sur',
    outcome: 'Completed secondary academic foundation prior to specializing in Game Development.',
    details: [
      'Developed foundational analytical, communication, and technical problem-solving skills before entering BS EMC.',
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
