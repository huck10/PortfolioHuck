-- ============================================================================
-- 003_seed_data.sql
-- Migrates existing resume & placeholder portfolio data into Supabase
-- Safe to re-run (idempotent upserts).
-- ============================================================================

-- 1. Profile
INSERT INTO public.profile (
  singleton_key,
  name,
  brand_name,
  professional_title,
  headline,
  introduction,
  about,
  about_lead,
  email,
  phone,
  location,
  availability,
  resume_url,
  profile_image,
  profile_image_alt,
  profile_image_caption,
  hero_image,
  hero_image_alt,
  hero_caption,
  hero_caption_sub,
  hero_metrics,
  education_summary,
  specialization
)
VALUES (
  true,
  'Karl Christian Balaton',
  'Karl Balaton',
  'Game Developer & Web Architect',
  'Building tactile multiplayer worlds and responsive web systems.',
  'A game and web development student with hands-on experience building 2D, 3D, and multiplayer games in Unity (C#, C++) as well as responsive websites. Skilled in gameplay programming, web development and design, database integration, UI/UX design, and 3D modelling.',
  E'Currently pursuing a Bachelor of Science in Entertainment and Multimedia Computing (Major in Game Development) at Bicol State College of Applied Sciences and Technology, I specialize in turning early prototypes into playable multi-input games—ranging from local couch co-op in Unity to computer-vision sign language recognition with MediaPipe.\n\nAcross individual and team projects, I take ownership of gameplay programming, level design, game design documents (GDDs), 3D modelling in Autodesk Maya, and playtesting loops—paired with modern frontend skills in JavaScript, TypeScript, and React.',
  'I approach game programming and web architecture with the same core discipline: responsive player feel, clear interface hierarchy, and dependable systems under the hood.',
  'karlbalaton10@gmail.com',
  '+63 938 285 7358',
  'Naga City, Camarines Sur',
  'Seeking internship or entry-level opportunities in game & web development',
  '/assets/aistudio/Karl-Balaton_CV_Resume_6dac0108.pdf',
  '/assets/aistudio/MAGAZINE_Z-91_5747e133.jpg',
  'Portrait of Karl Christian Balaton',
  'Karl Christian Balaton',
  '/assets/aistudio/image_8db29528.png',
  '3D recreation of Barlin Street plaza monument in Naga City at sunset from D.A.L.D.A.L',
  'D.A.L.D.A.L — Barlin Street',
  '3D prop-hunt environment recreation',
  '[
    {"label": "Core Craft", "value": "Gameplay & UI/UX Engineering"},
    {"label": "Engine & Languages", "value": "Unity · C# · C++ · Python · SQL"},
    {"label": "Recognition", "value": "Young Creatives Challenge S3 Semifinalist"},
    {"label": "Current Degree", "value": "BS EMC — Game Development (2023–2027)"}
  ]'::jsonb,
  '{
    "degree": "B.S. in Entertainment & Multimedia Computing",
    "major": "Major in Game Development",
    "institution": "Bicol State College of Applied Sciences and Technology",
    "period": "2023 — 2027 (Expected)",
    "secondaryDegree": "General Academic Strand (GAS)",
    "secondaryInstitution": "Pili National High School, Camarines Sur",
    "secondaryPeriod": "2021 — 2023"
  }'::jsonb,
  '{
    "primary": "Gameplay Programming & Game Design",
    "secondary": "UI/UX Implementation & Web Systems",
    "interests": "Local multiplayer mechanics, gamepad ergonomics, MediaPipe hand tracking, and 3D modelling in Autodesk Maya."
  }'::jsonb
)
ON CONFLICT (singleton_key) DO UPDATE SET
  name = EXCLUDED.name,
  brand_name = EXCLUDED.brand_name,
  professional_title = EXCLUDED.professional_title,
  headline = EXCLUDED.headline,
  introduction = EXCLUDED.introduction,
  about = EXCLUDED.about,
  about_lead = EXCLUDED.about_lead,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  location = EXCLUDED.location,
  availability = EXCLUDED.availability,
  resume_url = EXCLUDED.resume_url,
  profile_image = EXCLUDED.profile_image,
  profile_image_alt = EXCLUDED.profile_image_alt,
  profile_image_caption = EXCLUDED.profile_image_caption,
  hero_image = EXCLUDED.hero_image,
  hero_image_alt = EXCLUDED.hero_image_alt,
  hero_caption = EXCLUDED.hero_caption,
  hero_caption_sub = EXCLUDED.hero_caption_sub,
  hero_metrics = EXCLUDED.hero_metrics,
  education_summary = EXCLUDED.education_summary,
  specialization = EXCLUDED.specialization;

-- 2. Projects
ALTER TABLE public.projects
  DROP CONSTRAINT IF EXISTS projects_category_check;
ALTER TABLE public.projects
  ADD CONSTRAINT projects_category_check
  CHECK (category IN ('Game Development', 'Self-Commissioned Web Games', 'Web Development', 'Other Projects'));

DELETE FROM public.projects WHERE slug IN ('tag-em', 'interactive-web-showcase');

INSERT INTO public.projects (
  title, slug, subtitle, description, category, thumbnail_url, gallery_images, video_url,
  technologies, keywords, role, responsibilities, contributions, challenges, architecture,
  deliverables, metrics, aspect, year, status_note, github_url, github_label, demo_url,
  demo_label, status, featured, published, display_order
)
VALUES
(
  'Tabi Tabi Po!',
  'tabi-tabi-po',
  'Couch co-op platformer puzzle game built in Unity',
  'A local couch co-op platformer where players coordinate together to solve puzzles on their way out, crafted with pixel art and Filipino-inspired atmosphere.',
  'Game Development',
  '/assets/itch/tabi-tabi-po-cover.png',
  '[
    {"id":"tabi-cover","src":"/assets/itch/tabi-tabi-po-cover.png","alt":"Tabi Tabi Po official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"tabi-shot-1","src":"/assets/itch/tabi-tabi-po-shot-1.png","alt":"Tabi Tabi Po gameplay screenshot 1","caption":"Co-Op Puzzle Gameplay","kind":"screenshot"},
    {"id":"tabi-shot-2","src":"/assets/itch/tabi-tabi-po-shot-2.png","alt":"Tabi Tabi Po gameplay screenshot 2","caption":"Environment & Level Flow","kind":"screenshot"},
    {"id":"tabi-shot-3","src":"/assets/itch/tabi-tabi-po-shot-3.png","alt":"Tabi Tabi Po gameplay screenshot 3","caption":"Shared-Screen Coordination","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', 'Local Multiplayer', '2D Pixel Art', 'WebGL'],
  ARRAY['co-op', 'puzzle', 'platformer', 'multiplayer', 'YCC', 'semifinalist', 'itch.io'],
  'Lead Game Programmer & Game Designer',
  ARRAY[
    'Owned core gameplay programming and player state architecture in Unity and C#.',
    'Authored the Game Design Document (GDD) and cooperative puzzle pacing.',
    'Engineered multi-gamepad input routing and local multiplayer feedback.'
  ],
  ARRAY[
    'Guided the project to Semifinalist recognition in the Young Creatives Challenge Season 3.',
    'Published playable browser build on Itch.io via Max Max Studio.',
    'Refined puzzle flow and shared-screen ergonomics through live playtesting.'
  ],
  'Synchronize multi-player gamepad input handling, cooperative puzzle triggers, and shared-screen camera framing so two players share one cohesive experience cleanly.',
  ARRAY[
    'Modular co-op puzzle trigger and door/switch state system in Unity C#.',
    'Multi-controller input bindings supporting local couch co-op sessions.',
    'WebGL-ready 2D pixel-art pipeline tuned for browser playback.'
  ],
  ARRAY['Co-Op Gameplay Systems', 'Game Design Document', 'WebGL Build'],
  '[{"label":"Recognition","value":"YCC S3 Semifinalist"},{"label":"Mode","value":"Local Couch Co-Op"},{"label":"Platform","value":"Play in Browser"}]'::jsonb,
  '4:3',
  '2025',
  'Semifinalist, Young Creatives Challenge S3 · Playable on Itch.io',
  'https://github.com/huck10',
  'View GitHub',
  'https://maxmaxstudio.itch.io/tabi-tabi-po',
  'Play on Itch.io',
  'Completed',
  true,
  true,
  1
),
(
  'Tagapagbantay Shadow Swap',
  'tagapagbantay-shadow-swap',
  'Filipino-themed 2D pixel-art platformer with multi-level design',
  'A Filipino-themed 2D platformer where players defeat monsters, navigate hazards, swap shadows across multi-stage levels, and battle final bosses.',
  'Game Development',
  '/assets/itch/tagapagbantay-shadow-swap-cover.png',
  '[
    {"id":"shadow-cover","src":"/assets/itch/tagapagbantay-shadow-swap-cover.png","alt":"Tagapagbantay Shadow Swap official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"shadow-shot-1","src":"/assets/itch/tagapagbantay-shadow-swap-shot-1.png","alt":"Tagapagbantay Shadow Swap screenshot 1","caption":"2D Platforming & Combat","kind":"screenshot"},
    {"id":"shadow-shot-2","src":"/assets/itch/tagapagbantay-shadow-swap-shot-2.png","alt":"Tagapagbantay Shadow Swap screenshot 2","caption":"Stage Hazards & Progression","kind":"screenshot"},
    {"id":"shadow-shot-3","src":"/assets/itch/tagapagbantay-shadow-swap-shot-3.png","alt":"Tagapagbantay Shadow Swap screenshot 3","caption":"Boss Encounter Arena","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Platforming', 'Pixel Art', 'Level Design'],
  ARRAY['2D', 'platformer', 'Filipino', 'monsters', 'boss', 'WebGL', 'itch.io'],
  'Lead Game Programmer & Game Designer',
  ARRAY[
    'Directed gameplay programming, custom 2D movement physics, and combat logic.',
    'Designed multi-stage level progression leading up to boss encounters.',
    'Built in-game HUD, menus, and interactive UI/UX feedback loops.'
  ],
  ARRAY[
    'Shipped playable fullscreen WebGL release on Itch.io.',
    'Tuned jump responsiveness, combat hitboxes, and hazard pacing via playtesting.',
    'Authored design documentation coordinating art, enemies, and level progression.'
  ],
  'Design crisp 2D platforming physics, enemy combat encounters, and boss fights that remain responsive and rewarding across browser play.',
  ARRAY[
    '2D character controller with responsive combat and hazard collision states.',
    'Multi-level scene progression and boss encounter state machine.',
    'Custom 2D pixel-art UI/HUD built for fullscreen browser play.'
  ],
  ARRAY['Multi-Level Campaign', 'Boss Encounters', 'WebGL Build'],
  '[{"label":"Platform","value":"Play in Browser"},{"label":"Genre","value":"2D Platformer"},{"label":"Status","value":"Completed"}]'::jsonb,
  '4:3',
  '2025',
  'Play in Browser · Official Itch.io Release',
  'https://github.com/huck10',
  'View GitHub',
  'https://huckkk.itch.io/tagapagbantay-shadow-swap',
  'Play on Itch.io',
  'Completed',
  true,
  true,
  2
),
(
  'Who''s the tagger?',
  'whos-the-tagger',
  '2–4 player 3D local multiplayer tagging game',
  'A fast-paced 3D multiplayer tagging game supporting 2 to 4 players locally, playable with mouse and keyboard or controllers.',
  'Game Development',
  '/assets/itch/whos-the-tagger-shot-3.png',
  '[
    {"id":"tagger-cover","src":"/assets/itch/whos-the-tagger-shot-3.png","alt":"Who''s the tagger? split-screen 3D multiplayer gameplay","caption":"Split-Screen Multiplayer Showcase","kind":"cover"},
    {"id":"tagger-shot-1","src":"/assets/itch/whos-the-tagger-shot-1.png","alt":"Who''s the tagger? gameplay screenshot 1","caption":"3D Multiplayer Arena","kind":"screenshot"},
    {"id":"tagger-shot-2","src":"/assets/itch/whos-the-tagger-shot-2.png","alt":"Who''s the tagger? gameplay screenshot 2","caption":"4-Player Chase Action","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '3D Multiplayer', 'Gamepad Input', 'WebGL & Windows'],
  ARRAY['multiplayer', '3D', 'tag', 'party game', 'controller', '4 players', 'itch.io'],
  'Gameplay & Multiplayer Programmer',
  ARRAY[
    'Engineered 2–4 player local multiplayer spawning and controller input mapping.',
    'Implemented tagger state handoff, chase movement tuning, and match timers.',
    'Packaged dual WebGL browser and Windows desktop builds for Itch.io.'
  ],
  ARRAY[
    'Built seamless controller + keyboard/mouse support for up to 4 players.',
    'Created cartoon-styled 3D arena pacing designed for party play.'
  ],
  'Balance arena sightlines, tag-transfer cooldowns, and simultaneous 2-to-4 player controller bindings without input drops.',
  ARRAY[
    'Unity Input System multi-device pairing for 2–4 local players.',
    'Serverless local match state manager handling round timers and tag swaps.',
    'Cross-targeted WebGL and Windows standalone builds.'
  ],
  ARRAY['2–4 Player Input System', 'WebGL + Windows Builds'],
  '[{"label":"Players","value":"2–4 Local Players"},{"label":"Platforms","value":"Browser + Windows"},{"label":"Status","value":"Completed"}]'::jsonb,
  '16:9',
  '2025',
  'Web & Windows Build · Controller Recommended',
  'https://github.com/huck10',
  'View GitHub',
  'https://huckkk.itch.io/whos-the-tagger',
  'Play on Itch.io',
  'Completed',
  true,
  true,
  3
),
(
  'D.A.L.D.A.L',
  'daldal',
  'Online multiplayer 3D prop-hunt game set in Barlin Street, Naga City',
  'An online multiplayer 3D prop-hunt game that recreates Barlin Street in Naga City—turning a familiar local landmark into a playful hide-and-seek arena where hiders disguise as everyday street props while hunters track and eliminate them.',
  'Game Development',
  '/assets/aistudio/Screenshot_2026-12-20_032812_0e4f7360.png',
  '[
    {"id":"daldal-cover","src":"/assets/aistudio/Screenshot_2026-12-20_032812_0e4f7360.png","alt":"D.A.L.D.A.L title logo key art in front of the Barlin Street plaza monument at sunset","caption":"Key Art — D.A.L.D.A.L","kind":"cover"},
    {"id":"daldal-menu","src":"/assets/aistudio/Screenshot_2026-12-20_032819_d0754052.png","alt":"D.A.L.D.A.L main menu showing Play, Help, Info, Settings, and Quit buttons","caption":"Main Menu — Barlin Street Plaza","kind":"screenshot"},
    {"id":"daldal-vintage-chair","src":"/assets/aistudio/Screenshot_2026-12-20_034028_b1a7448d.png","alt":"Hider disguised as a Vintage Chair facing the Barlin Street plaza monument","caption":"Disguised as Vintage Chair — Plaza View","kind":"screenshot"},
    {"id":"daldal-table","src":"/assets/aistudio/Screenshot_2026-12-20_033930_2ef227f5.png","alt":"Hider disguised as a Table looking toward the Barlin Street heritage archway and storefronts","caption":"Disguised as Table — Heritage Archway","kind":"screenshot"},
    {"id":"daldal-trash-bag","src":"/assets/aistudio/Screenshot_2026-12-20_033915_3f4ed480.png","alt":"Hider disguised as a Trash Bag on Barlin Street near local shops and a kalesa","caption":"Disguised as Trash Bag — Street Hideout","kind":"screenshot"},
    {"id":"daldal-signage","src":"/assets/aistudio/Screenshot_2026-12-20_033900_1ffabc3f.png","alt":"Hider disguised as a One-Way Signage prop overlooking the full Barlin Street corridor","caption":"Disguised as One-Way Signage — Street Overview","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['3D Prop Hunt', 'Online Multiplayer', 'Game Networking', '3D Modeling', 'Game Design'],
  ARRAY['daldal', 'prop hunt', 'multiplayer', 'online', 'networking', 'barlin street', 'naga city', '3D modeling', 'disguise', 'Filipino'],
  'Game Designer, Game Developer, Networking & 3D Modeler',
  ARRAY[
    'Designed the core prop-hunt ruleset, hider/hunter pacing, abilities, and Barlin Street play space as Game Designer.',
    'Developed core gameplay mechanics including prop switching (Q), clone decoy placement (E), taunts (T), timers, health, and hiders leaderboard scoring.',
    'Implemented online multiplayer game networking to synchronize players, disguises, matches, and real-time lobby states.',
    'Modeled 3D environment landmarks and disguiseable street props recreating Barlin Street, Naga City.'
  ],
  ARRAY[
    'Brought a recognizable Naga City street to life with its plaza monument, heritage archway, local shops, street stalls, utility lines, and kalesa carriage.',
    'Built playful disguise mechanics allowing hiders to blend in as props like the Vintage Chair, Table, Trash Bag, and One-Way Signage with descriptive HUD cards.',
    'Integrated synchronized multiplayer gameplay supporting hider clones, taunts, match countdowns, and live leaderboard tracking.'
  ],
  'Recreate recognizable Barlin Street landmarks and everyday street props in 3D while synchronizing player transforms, prop disguises, clone decoys, taunts, and leaderboard scores reliably over online multiplayer networking.',
  ARRAY[
    'Online multiplayer networking layer synchronizing hiders, hunters, prop disguises, clone decoys, and match state.',
    '3D environment pipeline recreating Barlin Street landmarks alongside modular disguiseable street props.',
    'HUD and match-flow systems driving role cards, ability cooldown meters, countdown timers, instructions toggle, and live leaderboards.'
  ],
  ARRAY['Online Multiplayer Networking', 'Barlin Street 3D Map & Props', 'Prop-Hunt Gameplay Systems'],
  '[{"label":"Genre","value":"3D Prop-Hunt"},{"label":"Mode","value":"Online Multiplayer"},{"label":"Setting","value":"Barlin St., Naga City"}]'::jsonb,
  '16:9',
  '2025',
  'Online Multiplayer Prop-Hunt · Barlin Street, Naga City',
  NULL,
  'View GitHub',
  NULL,
  'Build Pending Release',
  'Completed',
  true,
  true,
  4
),
(
  'Get Iced',
  'get-iced',
  '3D third-person platformer starring an escaped ice cube',
  'A 3D exploration platformer where you play as an escaped ice cube navigating kitchen and household hazards to reach the fridge before melting.',
  'Game Development',
  '/assets/itch/get-iced-cover.png',
  '[
    {"id":"iced-cover","src":"/assets/itch/get-iced-cover.png","alt":"Get Iced official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"iced-shot-1","src":"/assets/itch/get-iced-shot-1.png","alt":"Get Iced gameplay screenshot 1","caption":"3D Platforming Exploration","kind":"screenshot"},
    {"id":"iced-shot-2","src":"/assets/itch/get-iced-shot-2.png","alt":"Get Iced gameplay screenshot 2","caption":"Obstacle Traversal","kind":"screenshot"},
    {"id":"iced-shot-3","src":"/assets/itch/get-iced-shot-3.png","alt":"Get Iced gameplay screenshot 3","caption":"Stylized Kitchen Course","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', 'Autodesk Maya', '3D Platforming', 'Gamepad Support'],
  ARRAY['3D', 'platformer', '3D modeling', 'game design', 'project leader', 'ice cube', 'itch.io'],
  'Project Leader, Game Designer, Programmer & 3D Modeler',
  ARRAY[
    'Led overall production, milestone coordination, and team alignment as Project Leader for the studio''s debut 3D release.',
    'Designed 3D platforming progression, kitchen obstacle pacing, and melt-timer mechanics as Game Designer.',
    'Programmed 3D third-person movement, momentum curves, checkpoints, and gamepad support in Unity and C#.',
    'Modeled and prepared stylized 3D props and kitchen environment assets in Autodesk Maya for WebGL and Windows.'
  ],
  ARRAY[
    'Directed Max Max Studio''s first 3D platformer from concept to playable WebGL and Windows launch.',
    'Unified 3D modeling, camera framing, and surface friction tuning for readable spatial platform jumps.'
  ],
  'Deliver predictable 3D spatial depth perception, slippery-yet-controllable momentum physics, and melt-timer urgency across multi-elevation obstacles.',
  ARRAY[
    'Third-person 3D rigidbody/character controller with camera-relative steering.',
    'Melt-rate progression system tied to stage hazards and checkpoints.',
    'Optimized 3D meshes, lighting, and stylized cartoon shaders for WebGL + PC.'
  ],
  ARRAY['Project Direction & Design', '3D Gameplay Systems', '3D Models & Props', 'Browser + PC Builds'],
  '[{"label":"Platforms","value":"Browser + Windows"},{"label":"Genre","value":"3D Platformer"},{"label":"Status","value":"Completed"}]'::jsonb,
  '16:9',
  '2025',
  'Browser & Windows · Max Max Studio First 3D Title',
  'https://github.com/huck10',
  'View GitHub',
  'https://maxmaxstudio.itch.io/get-iced',
  'Play on Itch.io',
  'Completed',
  false,
  true,
  5
),
(
  'My SignPal',
  'my-signpal',
  'Capstone mobile game for Filipino Sign Language with hand tracking & database',
  'A team-built capstone educational mobile game for Android and iOS that combines a 3D robot companion, MediaPipe real-time hand tracking, interactive sign quizzes, and a database system for recording and managing sign language data.',
  'Other Projects',
  '/assets/aistudio/splashscreen_4_e393090a.jpg',
  '[
    {"id":"signpal-cover","src":"/assets/aistudio/splashscreen_4_e393090a.jpg","alt":"My SignPal title screen with logo and 3D robot companion performing sign language","caption":"Title Screen — My SignPal","kind":"cover"},
    {"id":"signpal-lab-am","src":"/assets/aistudio/Screenshot_2026-12-20_032142_95697093.png","alt":"My SignPal AM robot workshop home hub with virtual companion care controls and Learn button","caption":"Robot Lab Hub (AM) — Companion Care","kind":"screenshot"},
    {"id":"signpal-classroom-pm","src":"/assets/aistudio/Screenshot_2026-12-20_032113_b5c13233.png","alt":"My SignPal PM classroom scene showing sign language alphabet chalkboard and Filipino sign posters","caption":"Classroom Hub (PM) — Sign Language Charts","kind":"screenshot"},
    {"id":"signpal-levels","src":"/assets/aistudio/Screenshot_2026-12-20_032219_1295acd2.png","alt":"Levels screen for Pag-uusap 1 displaying Hi, Ikinagagalak Kitang Makilala, and Magandang Umaga","caption":"Levels — Pag-uusap 1 Lessons","kind":"screenshot"},
    {"id":"signpal-word-to-sign","src":"/assets/aistudio/Screenshot_2026-12-20_032233_134fdf15.png","alt":"Word to Sign quiz prompting Magandang Umaga with three robot sign choices","caption":"Word to Sign — Interactive Quiz","kind":"screenshot"},
    {"id":"signpal-notebook","src":"/assets/aistudio/Screenshot_2026-12-20_032248_a530a3f8.png","alt":"Notebook screen with hexagonal category buttons for conversations, food, alphabet, numbers, nature, and emotions","caption":"Notebook — Sign Categories Directory","kind":"screenshot"},
    {"id":"signpal-memory-game","src":"/assets/aistudio/Screenshot_2026-12-20_032302_fcb04b31.png","alt":"Memory Game mini-game showing a 4x3 grid of sign language matching cards with a timer bar","caption":"Memory Game — Matching Mini-Game","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', 'MediaPipe', 'Database', 'Android & iOS', 'UI/UX'],
  ARRAY['sign language', 'filipino sign language', 'capstone', 'team project', 'database', 'hand tracking', 'computer vision', 'mobile', 'accessibility', 'Python'],
  'Unity, Hand-Tracking & Database Developer',
  ARRAY[
    'Integrated MediaPipe hand-landmark tracking directly into Unity C# gameplay scripts for real-time gesture recognition.',
    'Built and integrated the database system used to record, store, and manage sign language entries for the game.',
    'Collaborated with the capstone team on core mobile game features, UI/UX flows, and lesson progression.',
    'Maintained cross-platform mobile build compatibility targeting Android and iOS devices.'
  ],
  ARRAY[
    'Developed the sign language recording and management database pipeline supporting structured lessons and categories.',
    'Supported team features visible across the app: AM/PM robot companion hubs, Pag-uusap lessons, Word to Sign quizzes, Notebook sign directory, and the Memory Game mini-game.',
    'Connected camera hand-tracking checkpoints with responsive feedback for practicing Filipino Sign Language greetings and vocabulary.'
  ],
  'Unite real-time MediaPipe hand-landmark tracking with engaging mobile mini-games, a 3D virtual robot companion, and a structured database for recording, organizing, and managing sign language entries.',
  ARRAY[
    'Integrated MediaPipe hand-tracking pipeline inside Unity for real-time sign gesture classification.',
    'Database backend for recording, organizing, and managing sign language reference data and entries.',
    'Modular mobile game scenes covering virtual companion care, themed lessons, interactive quizzes, notebook reference, and mini-games.'
  ],
  ARRAY['Sign Language Recording Database', 'Hand-Tracking Pipeline', 'Mobile Capstone Build'],
  '[{"label":"Project Type","value":"Team Capstone"},{"label":"Platforms","value":"Android & iOS"},{"label":"Systems","value":"MediaPipe + DB"}]'::jsonb,
  '4:3',
  '2025',
  'Team Capstone Project · Android & iOS · Database & MediaPipe',
  'https://github.com/huck10',
  'View GitHub',
  'https://huckkk.itch.io',
  'View Itch.io Profile',
  'In Development',
  true,
  true,
  6
),
(
  'HOLEN',
  'holen',
  'Physics-based 2D puzzle adventure inspired by Filipino street marbles',
  'A nostalgic physics-based 2D puzzle adventure inspired by Holen, the traditional Filipino marble game, challenging players with precision flicks across neighborhood stages.',
  'Game Development',
  '/assets/itch/holen-cover.png',
  '[
    {"id":"holen-cover","src":"/assets/itch/holen-cover.png","alt":"HOLEN official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"holen-shot-1","src":"/assets/itch/holen-shot-1.png","alt":"HOLEN title screen and main menu with Play, About, and Quit controls","caption":"Title Screen & Main Menu","kind":"screenshot"},
    {"id":"holen-shot-2","src":"/assets/itch/holen-shot-2.png","alt":"HOLEN level selection screen showing 5 star-rated stages","caption":"Level Selection","kind":"screenshot"},
    {"id":"holen-level-1","src":"/assets/aistudio/Screenshot_2026-12-20_042337_119e3ed1.png","alt":"HOLEN Level 1 tutorial guiding players to drag bamboo platforms and enter the hole","caption":"Level 1 — Drag Platforms Tutorial","kind":"screenshot"},
    {"id":"holen-level-2","src":"/assets/aistudio/Screenshot_2026-12-20_042350_e709ffcf.png","alt":"HOLEN Level 2 featuring bamboo platforms, a spinning saw blade, and paired portals","caption":"Level 2 — Saw Blade & Portals","kind":"screenshot"},
    {"id":"holen-level-3","src":"/assets/aistudio/Screenshot_2026-12-20_042420_7ccbd768.png","alt":"HOLEN Level 3 featuring stacked bamboo ramps, shuriken hazards, and wooden obstacles","caption":"Level 3 — Shurikens & Obstacles","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Physics', 'Puzzle Design', 'WebGL'],
  ARRAY['Filipino', 'holen', 'marble', 'puzzle', '2D', 'physics', 'itch.io'],
  'Game Programmer & Level Designer',
  ARRAY[
    'Engineered drag-to-flick impulse physics and trajectory preview feedback.',
    'Designed escalating neighborhood-inspired obstacle puzzles.',
    'Built accessible browser-first UI and stage progression.'
  ],
  ARRAY[
    'Celebrated Filipino street culture through accessible WebGL puzzle design.',
    'Published playable browser build on Itch.io.'
  ],
  'Translate tactile marble flicking, bounce restitution, and trajectory aiming into crisp 2D physics puzzles.',
  ARRAY[
    '2D rigidbody impulse and friction tuning for realistic marble rebounds.',
    'Data-driven level progression with par/shot tracking.'
  ],
  ARRAY['Marble Flick Physics', 'Neighborhood Levels', 'WebGL Build'],
  '[{"label":"Platform","value":"Play in Browser"},{"label":"Genre","value":"2D Physics Puzzle"},{"label":"Status","value":"Completed"}]'::jsonb,
  '4:3',
  '2024',
  'Play in Browser · Filipino Street Game Tribute',
  'https://github.com/huck10',
  'View GitHub',
  'https://huckkk.itch.io/holen',
  'Play on Itch.io',
  'Completed',
  false,
  true,
  7
),
(
  'THE BOGAMAN',
  'the-bogaman',
  '2D top-down recoil gunner survival shooter',
  'A Filipino-inspired 2D top-down recoil gunner game where firing your weapon generates the kickback force that propels character movement.',
  'Game Development',
  '/assets/itch/the-bogaman-shot-2.png',
  '[
    {"id":"bogaman-cover","src":"/assets/itch/the-bogaman-shot-2.png","alt":"THE BOGAMAN top-down recoil combat gameplay","caption":"Top-Down Recoil Combat Showcase","kind":"cover"},
    {"id":"bogaman-shot-3","src":"/assets/itch/the-bogaman-shot-3.png","alt":"THE BOGAMAN gameplay screenshot 3","caption":"HUD & Firefight Action","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Top-Down', 'Shooter', 'Windows'],
  ARRAY['shooter', 'recoil', '2D', 'Filipino', 'survival', 'top-down', 'itch.io'],
  'Solo Game Developer',
  ARRAY[
    'Implemented recoil-driven velocity physics and aim-vector shooting.',
    'Built enemy wave spawners, combat feedback, and survival scoring.',
    'Packaged Windows standalone build for Itch.io.'
  ],
  ARRAY[
    'Combined locomotion and combat into a single unified recoil mechanic.',
    'Tuned camera shake, hitstop, and muzzle feedback for crisp game feel.'
  ],
  'Make gun-recoil locomotion feel expressive and controllable while juggling enemy threats in top-down combat.',
  ARRAY[
    'Force-impulse movement controller driven directly by weapon discharge vectors.',
    'Top-down wave spawning and collision damage pipeline in Unity 2D.'
  ],
  ARRAY['Recoil Locomotion', 'Top-Down Combat', 'Windows Build'],
  '[{"label":"Platform","value":"Windows (PC)"},{"label":"Genre","value":"2D Recoil Shooter"},{"label":"Status","value":"Completed"}]'::jsonb,
  '16:9',
  '2024',
  'Windows Release · Physics Movement Shooter',
  'https://github.com/huck10',
  'View GitHub',
  'https://huckkk.itch.io/the-bogaman',
  'Download on Itch.io',
  'Completed',
  false,
  true,
  8
),
(
  'Rolling Late',
  'rolling-late',
  '2D Filipino commuter adventure platformer against a 1-minute clock',
  'A 2D single-player Filipino adventure platformer set in a dark cartoon-style terminal where a student must collect ₱11 fare and reach the jeepney before a 1-minute countdown expires.',
  'Game Development',
  '/assets/itch/rolling-late-shot-1.png',
  '[
    {"id":"rolling-cover","src":"/assets/itch/rolling-late-shot-1.png","alt":"Rolling Late title screen and terminal stage","caption":"Title Screen & Terminal Showcase","kind":"cover"},
    {"id":"rolling-shot-2","src":"/assets/itch/rolling-late-shot-2.png","alt":"Rolling Late screenshot 2","caption":"Fare Collection & Platforming","kind":"screenshot"},
    {"id":"rolling-shot-3","src":"/assets/itch/rolling-late-shot-3.png","alt":"Rolling Late screenshot 3","caption":"Jeepney Rush Countdown","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Tilemap', 'Level Design', 'Windows'],
  ARRAY['Filipino', 'jeepney', 'adventure', 'platformer', '2D', 'tilemap', 'level design', 'itch.io'],
  'Level Designer, Programmer & Tilemapper',
  ARRAY[
    'Designed dark cartoon terminal levels, route layouts, and jump-budget obstacle pacing.',
    'Programmed gameplay systems in Unity and C#, including the 1-minute countdown, ₱11 fare collection, and limited-jump rules.',
    'Built and assembled 2D Unity Tilemap environments, platform colliders, and stage layering.'
  ],
  ARRAY[
    'Co-developed the team build by owning level design, gameplay programming, and tilemapping.',
    'Balanced coin placement and tilemap platform spacing so multiple commuter routes remain viable.'
  ],
  'Create high-stakes route optimization by combining a strict 60-second timer, coin collection targets, and a limited jump budget across tight tilemap layouts.',
  ARRAY[
    'Grid-aligned Unity 2D Tilemap layer and composite collider setup for reliable platforming.',
    'Resource-constrained 2D platformer controller tracking remaining jumps, countdown timer, and fare objective.'
  ],
  ARRAY['Level Design & Pacing', 'Gameplay Programming', '2D Tilemap Stages'],
  '[{"label":"Platform","value":"Windows (PC)"},{"label":"Genre","value":"2D Adventure"},{"label":"Status","value":"Completed"}]'::jsonb,
  '16:9',
  '2024',
  'Windows Release · Filipino Commuter Adventure',
  'https://github.com/huck10',
  'View GitHub',
  'https://huckkk.itch.io/rolling-late',
  'Download on Itch.io',
  'Completed',
  false,
  true,
  9
),
(
  'The Last Survivor',
  'the-last-survivor',
  'Top-down roguelike wave survival defense game',
  'An intense 2D top-down survivor-action game where you defend a critical power core against relentless enemy waves until the survival timer runs out.',
  'Game Development',
  '/assets/itch/the-last-survivor-cover.png',
  '[
    {"id":"survivor-cover","src":"/assets/itch/the-last-survivor-cover.png","alt":"The Last Survivor official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"survivor-mobile-core","src":"/assets/aistudio/Screenshot_2026-12-20_034526_522fcb60.png","alt":"The Last Survivor mobile view showing the astronaut defending the Power Core with touch attack button","caption":"Mobile — Power Core Setup (Level 1)","kind":"screenshot"},
    {"id":"survivor-mobile-combat","src":"/assets/aistudio/Screenshot_2026-12-20_034549_68c7e261.png","alt":"The Last Survivor mobile Level 2 gameplay with virtual joystick, attack button, and alien wave combat","caption":"Mobile — Level 2 Wave Combat","kind":"screenshot"},
    {"id":"survivor-mobile-scavenge","src":"/assets/aistudio/Screenshot_2026-12-20_034602_e97acec9.png","alt":"The Last Survivor mobile gameplay showing 46/50 backpack collection while evading an enemy","caption":"Mobile — Resource Scavenging & Combat","kind":"screenshot"},
    {"id":"survivor-pc-base","src":"/assets/aistudio/Screenshot_2026-12-20_040025_9cfee4b8.png","alt":"The Last Survivor PC view showing moon base walls, energy canisters, and Power Core health bar","caption":"PC — Base Layout & Navigation","kind":"screenshot"},
    {"id":"survivor-pc-harvest","src":"/assets/aistudio/Screenshot_2026-12-20_040032_dd3d6eec.png","alt":"The Last Survivor PC gameplay showing the astronaut harvesting beside an energy canister","caption":"PC — Canister Harvesting","kind":"screenshot"},
    {"id":"survivor-pc-wave","src":"/assets/aistudio/Screenshot_2026-12-20_040036_7946833b.png","alt":"The Last Survivor PC gameplay showing an alien enemy advancing across the lunar outpost","caption":"PC — Enemy Encounter & Core Defense","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Roguelike', 'Wave Survival', 'Windows & Mobile'],
  ARRAY['roguelike', 'survivor', 'top-down', 'waves', 'defense', 'mobile', 'itch.io'],
  'Solo Game Developer',
  ARRAY[
    'Built wave-spawning director, power-core health system, and survival timer.',
    'Implemented top-down player combat, resource harvesting, upgrades, and enemy targeting logic.',
    'Published playable Windows build on Itch.io alongside touch-control mobile gameplay.'
  ],
  ARRAY[
    'Combined classic survivor-like wave pacing with objective defense.',
    'Created clean top-down HUD feedback for core integrity, backpack capacity, level progression, and countdown.'
  ],
  'Escalate enemy wave pressure and core-defense positioning without overwhelming screen clarity.',
  ARRAY[
    'Time-scaled wave spawner targeting both player and power core.',
    'Modular enemy prefab architecture in Unity 2D.'
  ],
  ARRAY['Wave Spawner System', 'Core Defense Loop', 'Windows & Mobile Builds'],
  '[{"label":"Platforms","value":"Windows & Mobile"},{"label":"Genre","value":"2D Roguelike"},{"label":"Status","value":"Completed"}]'::jsonb,
  '4:3',
  '2024',
  'Windows & Mobile Release · Top-Down Roguelike',
  'https://github.com/huck10',
  'View GitHub',
  'https://huckkk.itch.io/the-last-survivor',
  'Download on Itch.io',
  'Completed',
  false,
  true,
  10
),
(
  'Feeding Slither',
  'feedingslither',
  '20×20 grid-based arcade snake game built in Unity',
  'A modern arcade recreation built in Unity where you steer a growing snake across a 20×20 grid battlefield while dodging obstacles and chaining meals.',
  'Game Development',
  '/assets/itch/feedingslither-cover.png',
  '[
    {"id":"slither-cover","src":"/assets/itch/feedingslither-cover.png","alt":"Feeding Slither official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"slither-shot-1","src":"/assets/itch/feedingslither-shot-1.png","alt":"Feeding Slither screenshot 1","caption":"20x20 Grid Battlefield","kind":"screenshot"},
    {"id":"slither-shot-2","src":"/assets/itch/feedingslither-shot-2.png","alt":"Feeding Slither screenshot 2","caption":"Obstacle Navigation","kind":"screenshot"},
    {"id":"slither-shot-3","src":"/assets/itch/feedingslither-shot-3.png","alt":"Feeding Slither screenshot 3","caption":"Arcade Score Progression","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Arcade', 'Grid Logic', 'Windows'],
  ARRAY['snake', 'arcade', '2D', 'grid', 'indie', 'itch.io'],
  'Solo Game Developer',
  ARRAY[
    'Engineered 20×20 discrete grid movement and dynamic tail segment growth.',
    'Built obstacle placement, food spawning, and score tracking.',
    'Packaged Windows build on Itch.io.'
  ],
  ARRAY[
    'Turned classic arcade mechanics into a responsive Unity desktop release.',
    'Polished UI scoreboards and crisp input buffering on turns.'
  ],
  'Implement deterministic grid-tick movement, tail-segment following, and fair collision checks as snake length scales.',
  ARRAY[
    'Fixed-step grid coordinate queue managing body segment positions.',
    'Input direction buffer preventing accidental 180-degree self-collisions.'
  ],
  ARRAY['Grid Movement Engine', 'Score System', 'Windows Build'],
  '[{"label":"Platform","value":"Windows (PC)"},{"label":"Genre","value":"2D Arcade"},{"label":"Status","value":"Completed"}]'::jsonb,
  '4:3',
  '2024',
  'Windows Release · Arcade Recreation',
  'https://github.com/huck10',
  'View GitHub',
  'https://huckkk.itch.io/feedingslither',
  'Download on Itch.io',
  'Completed',
  false,
  true,
  11
),
(
  'Trapiko',
  'trapiko',
  '2D top-down mobile traffic simulator game',
  'A mobile traffic simulator game where you direct intersecting road lanes with stop signals to keep vehicles moving safely and avoid collisions while chasing high scores.',
  'Game Development',
  '/assets/aistudio/Screenshot_2026-12-20-04-31-30-954_com.HuckStudip.Trapiko_0254a8d8.jpg',
  '[
    {"id":"trapiko-cover","src":"/assets/aistudio/Screenshot_2026-12-20-04-31-30-954_com.HuckStudip.Trapiko_0254a8d8.jpg","alt":"Trapiko title splash screen reading A traffic simulator with Click anywhere to continue","caption":"Title Splash Screen — Trapiko","kind":"cover"},
    {"id":"trapiko-menu","src":"/assets/aistudio/Screenshot_2026-12-20-04-31-40-286_com.HuckStudip.Trapiko_dfe8b24d.jpg","alt":"Trapiko main menu framed by two vertical road lanes showing Play, Credits, Quit, and v1.0","caption":"Main Menu — Trapiko (v1.0)","kind":"screenshot"},
    {"id":"trapiko-flow-start","src":"/assets/aistudio/Screenshot_2026-12-20-04-31-52-521_com.HuckStudip.Trapiko_c10e05a9.jpg","alt":"Trapiko gameplay showing a white van and blue pickup approaching three red stop signals at intersecting roads","caption":"Intersecting Roads & Stop Signals","kind":"screenshot"},
    {"id":"trapiko-stop-control","src":"/assets/aistudio/Screenshot_2026-12-20-04-31-59-433_com.HuckStudip.Trapiko_2427b6b8.jpg","alt":"Trapiko gameplay with a white van held at a red signal while a black sports car crosses the diagonal road","caption":"Timing Safe Stops — Score 3","kind":"screenshot"},
    {"id":"trapiko-busy-junction","src":"/assets/aistudio/Screenshot_2026-12-20-04-32-02-686_com.HuckStudip.Trapiko_a0084487.jpg","alt":"Trapiko gameplay featuring two yellow taxis, a white van, and a striped sports car held across three red signals","caption":"Multi-Vehicle Intersection Control","kind":"screenshot"},
    {"id":"trapiko-active-crossing","src":"/assets/aistudio/Screenshot_2026-12-20-04-32-08-656_com.HuckStudip.Trapiko_edab6035.jpg","alt":"Trapiko gameplay with a sports car clearing the central intersection past a stopped taxi and incoming traffic","caption":"Collision-Free Traffic Flow — Score 5","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Mobile Game', 'Android', '2D Traffic Simulation', 'Touch Controls', 'Score System'],
  ARRAY['trapiko', 'traffic', 'simulator', 'mobile', 'android', 'solo developer', '2D', 'top-down', 'intersection', 'high score', 'Filipino'],
  'Solo Game Developer',
  ARRAY[
    'Developed the entire mobile traffic simulator solo from gameplay logic to UI and score tracking.',
    'Built intersecting road layouts with interactive red stop-signal nodes controlling vehicle flow.',
    'Implemented vehicle spawning and movement across multiple car types including taxis, vans, pickup trucks, and sports cars.',
    'Created the splash screen, main menu (Play, Credits, Quit), pause control, and persistent Score / Best score HUD.'
  ],
  ARRAY[
    'Shipped a complete Android mobile build (v1.0) as the sole developer.',
    'Designed clear top-down road readability with high-contrast red stop signals and instant score feedback.',
    'Added personal best tracking encouraging safer, longer collision-free runs.'
  ],
  'Balance simultaneous multi-road intersections, varied vehicle traffic, and responsive stop-and-go tap controls on mobile screens so players can maintain safe flow without accidental crashes.',
  ARRAY[
    'Top-down intersecting lane system with interactive signal nodes halting and releasing approaching vehicles.',
    'Multi-vehicle traffic loop tracking safe passage scoring alongside persistent best-score records.',
    'Touch-friendly mobile landscape layout covering splash, main menu, pause, and gameplay HUD states.'
  ],
  ARRAY['Traffic Control Gameplay', 'Multi-Lane Intersections', 'Android Mobile Build (v1.0)'],
  '[{"label":"Platform","value":"Android Mobile"},{"label":"Genre","value":"Traffic Simulator"},{"label":"Role","value":"Solo Developer"}]'::jsonb,
  '16:9',
  '2024',
  'Android Mobile Build (v1.0) · Solo Project',
  NULL,
  'View GitHub',
  NULL,
  'Mobile Build (v1.0)',
  'Completed',
  false,
  true,
  12
),
(
  'QuRE',
  'qure',
  'Quiz and reviewer web platform for BS EMC students',
  'A team-developed quiz and reviewer web system for BS Entertainment and Multimedia Computing (BSEMC) students—enabling teachers to create quizzes, students to take subject-based assessments, and learners to browse interactive course reviewers.',
  'Web Development',
  '/assets/aistudio/Q__2__154402b1.png',
  '[
    {"id":"qure-cover","src":"/assets/aistudio/Q__2__154402b1.png","alt":"QuRE official logo — Quiz and Reviewer for EMC Students","caption":"Official QuRE Logo","kind":"cover"},
    {"id":"qure-hero","src":"/assets/aistudio/Screenshot_2026-12-20_031245_04176d24.png","alt":"QuRE landing page hero banner introducing the quiz and reviewer site for BSEMC students","caption":"Landing Page — QuRE Hero Banner","kind":"screenshot"},
    {"id":"qure-start-learning","src":"/assets/aistudio/Screenshot_2026-12-20_031305_12b99a77.png","alt":"Start Learning cards for Quiz Maker, Take Quiz, and Reviewer","caption":"Start Learning — Core Platform Modules","kind":"screenshot"},
    {"id":"qure-why","src":"/assets/aistudio/Screenshot_2026-12-20_031316_88c2bff7.png","alt":"Why QuRE section highlighting Accessibility, Engagement, Comprehensive, Customization, and Analytics","caption":"Why QuRE? — Platform Highlights","kind":"screenshot"},
    {"id":"qure-faqs","src":"/assets/aistudio/Screenshot_2026-12-20_031328_968c58b3.png","alt":"QuRE FAQs section answering questions about quiz creation and student access","caption":"FAQs & Platform Footer","kind":"screenshot"},
    {"id":"qure-quiz-maker","src":"/assets/aistudio/Screenshot_2026-12-20_031337_2e448736.png","alt":"Create or Edit Your Quiz form with quiz title, subject selector, and number of questions","caption":"Quiz Maker — Create or Edit Your Quiz","kind":"screenshot"},
    {"id":"qure-take-quiz","src":"/assets/aistudio/Screenshot_2026-12-20_031359_c0d1df2c.png","alt":"Choose a Subject to Take a Quiz screen with Computer Programming, Usability HCI, and Web Systems","caption":"Take Quiz — Subject Selection","kind":"screenshot"},
    {"id":"qure-reviewer","src":"/assets/aistudio/Screenshot_2026-12-20_031414_65ef26cb.png","alt":"Three-column interactive reviewer listing Programming, Usability HCI, and Web Development lessons","caption":"Reviewer — Subject & Lesson Directory","kind":"screenshot"},
    {"id":"qure-reviewer-detail","src":"/assets/aistudio/Screenshot_2026-12-20_031424_83d1d67a.png","alt":"Expanded reviewer panel showing Usability, HCI and User Interaction Design subtopics","caption":"Reviewer — Expanded Lesson Details","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Web System', 'Backend Development', 'Quiz & Reviewer Data', 'Netlify'],
  ARRAY['qure', 'quiz', 'reviewer', 'backend', 'team project', 'BSEMC', 'education', 'web system', 'netlify', 'programming', 'HCI', 'web development'],
  'Backend Developer',
  ARRAY[
    'Served as Backend Developer for the team-built QuRE quiz and reviewer web system.',
    'Handled backend logic and data workflows powering quiz creation, subject filtering, and question storage.',
    'Integrated backend data handling with frontend forms and reviewer views built by the team.',
    'Collaborated on testing, debugging, and deploying the live web application to Netlify.'
  ],
  ARRAY[
    'Enabled instructors and quiz creators to configure quiz titles, target subjects, and question counts via the Quiz Maker.',
    'Powered subject-based quiz selection across Computer Programming, Usability/HCI, and Web Systems & Technologies.',
    'Backed the 3-column interactive Reviewer with structured lessons, summaries, and subtopic breakdowns.'
  ],
  'Support reliable quiz creation, subject-based quiz delivery, and structured course reviewer data across Computer Programming, Usability/HCI, and Web Systems in a shared team web application.',
  ARRAY[
    'Web application organized around three core modules: Quiz Maker, Take Quiz, and Interactive Reviewer.',
    'Subject-based data structure grouping quizzes and study lessons across core BSEMC courses.',
    'Hosted live on Netlify at quresystem.netlify.app.'
  ],
  ARRAY['Backend Logic & Data Flow', 'Quiz Maker & Assessment System', 'Live Web Deployment'],
  '[{"label":"Role","value":"Backend Developer"},{"label":"Project Type","value":"Team Web System"},{"label":"Hosting","value":"Netlify"}]'::jsonb,
  '16:9',
  '2024',
  'Team Web System · Deployed on Netlify',
  NULL,
  'View GitHub',
  'https://quresystem.netlify.app/',
  'Open Live Web System',
  'Completed',
  false,
  true,
  13
),
(
  'Set the Table',
  'set-the-table',
  'Interactive culinary & FBS table-setting web game for Grade 12 TVL students',
  'A client-commissioned interactive web-based learning game that helps Grade 12 TVL hospitality students practice American, Russian, and French table settings—complete with user accounts, database persistence, offline practice mode, light/dark themes, and downloadable builds.',
  'Self-Commissioned Web Games',
  '/assets/aistudio/Screenshot_2026-12-20_030403_cfdbafaa.png',
  '[
    {"id":"set-the-table-cover","src":"/assets/aistudio/Screenshot_2026-12-20_030403_cfdbafaa.png","alt":"Set the Table light mode learning studio home screen","caption":"Light Mode — Learning Studio Home","kind":"cover"},
    {"id":"set-the-table-dark-home","src":"/assets/aistudio/Screenshot_2026-12-20_030645_86b6c5ae.png","alt":"Set the Table dark mode learning studio home screen","caption":"Dark Mode — Learning Studio Home","kind":"screenshot"},
    {"id":"set-the-table-gameplay","src":"/assets/aistudio/Screenshot_2026-12-20_030511_bed2cebd.png","alt":"American table active drag-and-drop placement with 13 dining items","caption":"American Table — Active Placement Gameplay","kind":"screenshot"},
    {"id":"set-the-table-empty","src":"/assets/aistudio/Screenshot_2026-12-20_030441_205cb473.png","alt":"Empty service table ready for dragging and placing dining materials","caption":"Empty Service Table & Dining Materials","kind":"screenshot"},
    {"id":"set-the-table-explore","src":"/assets/aistudio/Screenshot_2026-12-20_030411_414eef5a.png","alt":"Explore Each Table Setup interactive study sandbox highlighting the show plate","caption":"Explore Each Table Setup Sandbox","kind":"screenshot"},
    {"id":"set-the-table-quiz","src":"/assets/aistudio/Screenshot_2026-12-20_030424_501742da.png","alt":"Quick Table Check warm-up quiz asking about Russian dinner plate size","caption":"Quick Table Check Warm-Up Quiz","kind":"screenshot"},
    {"id":"set-the-table-results","src":"/assets/aistudio/Screenshot_2026-12-20_030540_fd361cb9.png","alt":"Final results report showing 92 percent accuracy across American, Russian, and French tables","caption":"Final Results & Printable Report","kind":"screenshot"},
    {"id":"set-the-table-auth","src":"/assets/aistudio/Screenshot_2026-12-20_030350_e7049a4e.png","alt":"Sign in and offline practice entry screen for Set the Table","caption":"Account Login & Offline Practice Mode","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Web App', 'Database', 'Cloudflare Workers', 'UI/UX Design', 'Drag-and-Drop Game'],
  ARRAY['set the table', 'self-commissioned', 'client', 'web-based game', 'educational', 'hospitality', 'FBS', 'database', 'auth', 'offline mode', 'quiz', 'table setting', 'Cloudflare'],
  'Solo Programmer & Web Designer (Excl. Art)',
  ARRAY[
    'Served as solo programmer, implementing all game logic, drag-and-drop interactions, countdown timers, accuracy scoring, and database integration.',
    'Designed the web UI/UX end to end—including light and dark studio themes, authentication screens, study sandbox, warm-up quiz, and printable results reports (excluding custom illustrations/art).',
    'Built account sign-in/sign-up, database-backed attempt history, offline practice fallback, and downloadable distribution access.',
    'Deployed and shipped the live web application on Cloudflare Workers at table-setup.gameee.workers.dev.'
  ],
  ARRAY[
    'Delivered a complete self-commissioned client web game from architecture to live deployment as the solo developer and web designer.',
    'Implemented drag-and-drop and tap-to-place 2D table setups across American, Russian, and French formal service styles.',
    'Created the Explore Tables study sandbox with animated course-order playback, quick-jump highlights, and a 7-item Quick Table Check warm-up quiz.',
    'Engineered final accuracy evaluation, attempt saving, and printable/exportable student reports tracking time, tries, and per-table scores.'
  ],
  'Turn formal DepEd Food & Beverage Services (FBS) table-setting competencies into an intuitive drag-and-drop browser game with persistent student progress, accurate placement validation, and seamless offline-to-online practice.',
  ARRAY[
    'Client-commissioned web application deployed via Cloudflare Workers with downloadable offline practice mode.',
    'Database-backed user accounts, authentication flows, and persistent attempt records.',
    '2D grid-based drag-and-drop placement engine supporting rotation, undo/clear controls, and scoring across 6 dining material categories.'
  ],
  ARRAY['Full-Stack Web Game', 'UI/UX & Theme Design', 'Database & Auth', 'Live Deployment'],
  '[{"label":"Commission","value":"Client Work"},{"label":"Role","value":"Solo Dev & Designer"},{"label":"Backend","value":"Auth + Database"}]'::jsonb,
  '16:9',
  '2026',
  'Self-Commissioned Client Work · Live Web App & Database',
  NULL,
  'View GitHub',
  'https://table-setup.gameee.workers.dev/',
  'Open Live Web Game',
  'Completed',
  false,
  true,
  14
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  thumbnail_url = EXCLUDED.thumbnail_url,
  gallery_images = EXCLUDED.gallery_images,
  technologies = EXCLUDED.technologies,
  keywords = EXCLUDED.keywords,
  role = EXCLUDED.role,
  responsibilities = EXCLUDED.responsibilities,
  contributions = EXCLUDED.contributions,
  challenges = EXCLUDED.challenges,
  architecture = EXCLUDED.architecture,
  deliverables = EXCLUDED.deliverables,
  metrics = EXCLUDED.metrics,
  aspect = EXCLUDED.aspect,
  year = EXCLUDED.year,
  status_note = EXCLUDED.status_note,
  github_url = EXCLUDED.github_url,
  github_label = EXCLUDED.github_label,
  demo_url = EXCLUDED.demo_url,
  demo_label = EXCLUDED.demo_label,
  status = EXCLUDED.status,
  featured = EXCLUDED.featured,
  published = EXCLUDED.published,
  display_order = EXCLUDED.display_order;

-- 3. Skills
INSERT INTO public.skills (
  name, category, category_index, category_summary, applied_focus, context,
  related_project_slugs, icon, display_order, published
)
VALUES
('Unity Engine (2D & 3D)', 'Game Development', '01', 'Gameplay programming, local multiplayer, mobile builds, and optimization.', 'Building responsive controllers, multi-gamepad couch co-op systems, and cross-platform Unity builds for PC, WebGL, Android, and iOS.', 'Gameplay loops, physics tuning, scene architecture, and build pipelines', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'whos-the-tagger', 'get-iced', 'holen', 'the-bogaman'], 'gamepad-2', 1, true),
('Local Multiplayer & Gamepad', 'Game Development', '01', 'Gameplay programming, local multiplayer, mobile builds, and optimization.', 'Building responsive controllers, multi-gamepad couch co-op systems, and cross-platform Unity builds for PC, WebGL, Android, and iOS.', 'Shared-screen co-op input mapping and 2–4 player controller sync', ARRAY['tabi-tabi-po', 'whos-the-tagger', 'get-iced'], 'users', 2, true),
('Mobile Game Development', 'Game Development', '01', 'Gameplay programming, local multiplayer, mobile builds, and optimization.', 'Building responsive controllers, multi-gamepad couch co-op systems, and cross-platform Unity builds for PC, WebGL, Android, and iOS.', 'Android & iOS deployment, camera input handling, and touch UX', ARRAY['my-signpal', 'trapiko'], 'smartphone', 3, true),
('Debugging & Optimization', 'Game Development', '01', 'Gameplay programming, local multiplayer, mobile builds, and optimization.', 'Building responsive controllers, multi-gamepad couch co-op systems, and cross-platform Unity builds for PC, WebGL, Android, and iOS.', 'Profiling frame times and resolving physics, input, and UI edge cases', ARRAY['tabi-tabi-po', 'daldal', 'get-iced', 'my-signpal', 'the-last-survivor'], 'gauge', 4, true),

('C#', 'Programming', '02', 'Object-oriented game systems alongside scripting and web engineering.', 'Writing clean, maintainable C# gameplay code backed by foundational fluency in C++, JavaScript, TypeScript, and Python.', 'Primary Unity language for character controllers, UI managers, and game state', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'whos-the-tagger', 'my-signpal', 'get-iced'], 'code-2', 1, true),
('C++', 'Programming', '02', 'Object-oriented game systems alongside scripting and web engineering.', 'Writing clean, maintainable C# gameplay code backed by foundational fluency in C++, JavaScript, TypeScript, and Python.', 'Core systems programming fundamentals, data structures, and game logic', ARRAY['get-iced', 'whos-the-tagger'], 'cpu', 2, true),
('JavaScript & TypeScript', 'Programming', '02', 'Object-oriented game systems alongside scripting and web engineering.', 'Writing clean, maintainable C# gameplay code backed by foundational fluency in C++, JavaScript, TypeScript, and Python.', 'Type-safe React applications, interactive filtering, and frontend state flow', ARRAY['set-the-table', 'qure'], 'braces', 3, true),
('Python', 'Programming', '02', 'Object-oriented game systems alongside scripting and web engineering.', 'Writing clean, maintainable C# gameplay code backed by foundational fluency in C++, JavaScript, TypeScript, and Python.', 'Scripting, MediaPipe vision prototyping, and utility automation', ARRAY['my-signpal'], 'terminal', 4, true),

('React & Tailwind CSS', 'Web Development', '03', 'Responsive frontend architecture, UI/UX systems, and accessible interfaces.', 'Translating game-inspired tactile feedback into clean, responsive web experiences and intuitive HUD/menu architecture.', 'Modular component architecture, responsive CSS grids, and design tokens', ARRAY['set-the-table'], 'layout', 1, true),
('UI/UX Design & Implementation', 'Web Development', '03', 'Responsive frontend architecture, UI/UX systems, and accessible interfaces.', 'Translating game-inspired tactile feedback into clean, responsive web experiences and intuitive HUD/menu architecture.', 'In-game menus, HUD clarity, and accessible web layouts (WCAG AA)', ARRAY['set-the-table', 'tagapagbantay-shadow-swap', 'my-signpal', 'rolling-late'], 'sparkles', 2, true),
('Motion & Micro-Interactions', 'Web Development', '03', 'Responsive frontend architecture, UI/UX systems, and accessible interfaces.', 'Translating game-inspired tactile feedback into clean, responsive web experiences and intuitive HUD/menu architecture.', 'Hardware-accelerated transitions and reduced-motion compliance', ARRAY['set-the-table'], 'activity', 3, true),
('MediaPipe Integration', 'Web Development', '03', 'Responsive frontend architecture, UI/UX systems, and accessible interfaces.', 'Translating game-inspired tactile feedback into clean, responsive web experiences and intuitive HUD/menu architecture.', 'Bridging real-time computer-vision hand landmarks with interactive UI', ARRAY['my-signpal'], 'hand', 4, true),

('Autodesk Maya', '3D Modeling & Design', '04', '3D asset modelling, level design, prototyping, and GDD authoring.', 'Shaping cohesive player journeys from written Game Design Documents and Autodesk Maya assets to structured playtesting.', '3D prop modelling, clean topology, and game-ready asset preparation', ARRAY['get-iced', 'whos-the-tagger'], 'box', 1, true),
('Game & Level Design', '3D Modeling & Design', '04', '3D asset modelling, level design, prototyping, and GDD authoring.', 'Shaping cohesive player journeys from written Game Design Documents and Autodesk Maya assets to structured playtesting.', '2D & 3D stage pacing, obstacle cadence, and mechanic onboarding', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'daldal', 'get-iced', 'holen', 'rolling-late'], 'map', 2, true),
('Prototyping & GDDs', '3D Modeling & Design', '04', '3D asset modelling, level design, prototyping, and GDD authoring.', 'Shaping cohesive player journeys from written Game Design Documents and Autodesk Maya assets to structured playtesting.', 'Rapid vertical slices and clear game design documentation', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'the-bogaman'], 'file-text', 3, true),
('Playtesting & Iteration', '3D Modeling & Design', '04', '3D asset modelling, level design, prototyping, and GDD authoring.', 'Shaping cohesive player journeys from written Game Design Documents and Autodesk Maya assets to structured playtesting.', 'Observing live player sessions and tuning feel from feedback', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'whos-the-tagger'], 'sliders', 4, true),

('Git & GitHub', 'Development Tools', '05', 'Version control, IDEs, and playable distribution pipelines.', 'Collaborating smoothly in team repositories and publishing playable builds for community feedback.', 'Branching workflows, team collaboration, and repository hygiene', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'my-signpal', 'get-iced'], 'git-branch', 1, true),
('Visual Studio & VS Code', 'Development Tools', '05', 'Version control, IDEs, and playable distribution pipelines.', 'Collaborating smoothly in team repositories and publishing playable builds for community feedback.', 'Debugging, refactoring, and multi-language C# / TypeScript development', ARRAY['tabi-tabi-po', 'set-the-table', 'qure'], 'code', 2, true),
('Itch.io Publishing', 'Development Tools', '05', 'Version control, IDEs, and playable distribution pipelines.', 'Collaborating smoothly in team repositories and publishing playable builds for community feedback.', 'Packaging and releasing playable WebGL & Windows builds across 9 titles', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'whos-the-tagger', 'get-iced', 'holen', 'rolling-late'], 'upload', 3, true),
('Team Collaboration', 'Development Tools', '05', 'Version control, IDEs, and playable distribution pipelines.', 'Collaborating smoothly in team repositories and publishing playable builds for community feedback.', 'Coordinating code, art, and design milestones under competition deadlines', ARRAY['tabi-tabi-po', 'daldal', 'get-iced', 'my-signpal', 'qure'], 'users', 4, true)
ON CONFLICT (category, name) DO UPDATE SET
  category_index = EXCLUDED.category_index,
  category_summary = EXCLUDED.category_summary,
  applied_focus = EXCLUDED.applied_focus,
  context = EXCLUDED.context,
  related_project_slugs = EXCLUDED.related_project_slugs,
  display_order = EXCLUDED.display_order;

-- 4. Achievements (Idempotent clear/seed only if empty)
INSERT INTO public.achievements (
  title, description, organization, location, date, sort_order, details,
  certificate_url, certificate_label, placeholder_tag, display_order, published
)
SELECT * FROM (
  VALUES (
    'Semifinalist — Young Creatives Challenge Season 3',
    'Recognized among top creative entries while serving as Lead Game Programmer and Game Designer with full local gamepad co-op support.',
    'Tabi Tabi Po (Couch Co-Op Multiplayer Game)',
    'National Competition',
    '2025',
    2025,
    ARRAY[
      'Directed gameplay engineering, shared-screen co-op synchronization, and multi-gamepad routing in Unity.',
      'Authored core Game Design Document (GDD) and tuned encounter pacing through live playtest sessions.',
      'Delivered a polished competition showcase build representing Filipino folklore-inspired game design.'
    ],
    '/assets/aistudio/Karl-Balaton_CV_Resume_6dac0108.pdf',
    'View Resume Verification (PDF)',
    'Verified Resume Honor',
    1,
    true
  )
) AS v(title, description, organization, location, date, sort_order, details, certificate_url, certificate_label, placeholder_tag, display_order, published)
WHERE NOT EXISTS (SELECT 1 FROM public.achievements);

-- 5. Experience (Idempotent seed when empty)
INSERT INTO public.experience (
  position, organization, description, location, details, reference_url, reference_label,
  start_date, end_date, sort_order, placeholder_tag, display_order, published
)
SELECT * FROM (
  VALUES
  (
    'Lead Game Programmer & Game Designer',
    'Tabi Tabi Po & Tagapagbantay Shadow Swap',
    'Led gameplay programming, multi-level design, gamepad integration, and iterative playtesting across PC and multiplayer Unity projects.',
    'Team & Independent Builds',
    ARRAY[
      'Built custom 2D platforming controllers, shadow-swap mechanics, and multi-level stage progressions.',
      'Managed Git/GitHub collaboration workflows across engineering, design, and playtesting sprints.',
      'Packaged and published 9 playable browser and Windows titles on Itch.io for external player feedback.'
    ],
    'https://huckkk.itch.io',
    'Inspect Playable Builds on Itch.io',
    '2024',
    '2025',
    2024.5,
    'Resume Project Leadership',
    1,
    true
  ),
  (
    'Mobile & Hand-Tracking Game Developer',
    'My SignPal (Unity · C# · MediaPipe)',
    'Built a real-time sign language gesture recognition system with MediaPipe inside Unity for educational mobile gameplay.',
    'Android & iOS',
    ARRAY[
      'Connected MediaPipe hand-landmark inference directly with Unity C# gameplay verification states.',
      'Designed clear gesture guidance UI/UX tailored for handheld Android and iOS screen proportions.',
      'Optimized mobile camera polling and frame responsiveness for real-time educational feedback.'
    ],
    'https://github.com/huck10',
    'View GitHub Repositories',
    '2024',
    '2025',
    2024.4,
    'Resume Technical Build',
    2,
    true
  )
) AS v(position, organization, description, location, details, reference_url, reference_label, start_date, end_date, sort_order, placeholder_tag, display_order, published)
WHERE NOT EXISTS (SELECT 1 FROM public.experience);

-- 6. Education (Idempotent seed when empty)
INSERT INTO public.education (
  institution, degree, major, description, location, details, certificate_url, certificate_label,
  start_date, end_date, sort_order, placeholder_tag, display_order, published
)
SELECT * FROM (
  VALUES
  (
    'Bicol State College of Applied Sciences and Technology',
    'B.S. in Entertainment & Multimedia Computing',
    'Major in Game Development',
    'Expected graduation 2027. Coursework and studio projects spanning gameplay programming, UI/UX design, and 3D modelling.',
    'Naga City, Camarines Sur',
    ARRAY[
      'Core focus in Unity gameplay engineering, C# / C++ systems, interactive UI/UX, and Autodesk Maya 3D modelling.',
      'Active builder of team co-op games, 2D/3D platformers, and assistive computer-vision prototypes.'
    ],
    '/assets/aistudio/Karl-Balaton_CV_Resume_6dac0108.pdf',
    'View Academic Resume (PDF)',
    '2023',
    '2027',
    2023,
    'Tertiary Education',
    1,
    true
  ),
  (
    'Pili National High School',
    'Senior High School — General Academic Strand (GAS)',
    NULL,
    'Completed secondary academic foundation prior to specializing in Game Development.',
    'Pili, Camarines Sur',
    ARRAY[
      'Developed foundational analytical, communication, and technical problem-solving skills before entering BS EMC.'
    ],
    NULL,
    NULL,
    '2021',
    '2023',
    2021,
    'Secondary Education',
    2,
    true
  )
) AS v(institution, degree, major, description, location, details, certificate_url, certificate_label, start_date, end_date, sort_order, placeholder_tag, display_order, published)
WHERE NOT EXISTS (SELECT 1 FROM public.education);

-- 7. Social Links
INSERT INTO public.social_links (platform, handle, url, is_placeholder, display_order, published)
VALUES
('Itch.io', 'huckkk.itch.io', 'https://huckkk.itch.io', false, 1, true),
('GitHub', 'github.com/huck10', 'https://github.com/huck10', false, 2, true),
('Email', 'karlbalaton10@gmail.com', 'mailto:karlbalaton10@gmail.com', false, 3, true),
('LinkedIn', 'linkedin.com/in/karlbalaton', 'https://www.linkedin.com/in/karlbalaton', false, 4, true)
ON CONFLICT (platform) DO UPDATE SET
  handle = EXCLUDED.handle,
  url = EXCLUDED.url,
  is_placeholder = EXCLUDED.is_placeholder,
  display_order = EXCLUDED.display_order;
