-- ============================================================================
-- 003_seed_data.sql
-- Migrates Karl's portfolio data into Supabase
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
  'Game Developer & Web Programmer',
  'Games in Unity. Websites built to ship.',
  'I am a BS Entertainment and Multimedia Computing student from Naga City. I make 2D, 3D, and local multiplayer games in Unity using C# and C++, and I also build clean websites. Most of my projects start with fun gameplay ideas, level blockouts in Maya, and lots of playtesting.',
  E'I am studying Entertainment and Multimedia Computing, majoring in Game Development, at Bicol State College of Applied Sciences and Technology. I enjoy turning rough prototypes into playable games that feel good to control, from couch co op games in Unity to a sign language app that tracks hands with MediaPipe.\n\nOn solo and team projects, I usually handle gameplay coding, level design, game design docs, 3D modeling in Autodesk Maya, and playtesting. On the web side, I work with JavaScript, TypeScript, and React.',
  'Whether I am coding a game or building a website, I care about the same things: smooth controls, clear menus, and code that just works.',
  'karlbalaton10@gmail.com',
  '+63 938 285 7358',
  'Naga City, Camarines Sur',
  'Open to internships and junior roles in game or web development',
  '/assets/aistudio/Karl-Balaton_CV_Resume_6dac0108.pdf',
  '/assets/aistudio/MAGAZINE_Z-91_1_838b02c5.jpg',
  'Black and white photo of Karl Christian Balaton',
  'Karl Christian Balaton',
  '/assets/aistudio/image_8db29528.png',
  '3D model of Barlin Street plaza monument in Naga City at sunset from D.A.L.D.A.L',
  'D.A.L.D.A.L: Barlin Street',
  '3D prop hunt street scene',
  '[
    {"label": "Core Craft", "value": "Gameplay & UI/UX Building"},
    {"label": "Engine & Languages", "value": "Unity · C# · C++ · Python · SQL"},
    {"label": "Recognition", "value": "Young Creatives Challenge S3 Semifinalist"},
    {"label": "Current Degree", "value": "BS EMC, Game Development (2023 to 2027)"}
  ]'::jsonb,
  '{
    "degree": "B.S. in Entertainment & Multimedia Computing",
    "major": "Major in Game Development",
    "institution": "Bicol State College of Applied Sciences and Technology",
    "period": "2023 to 2027 (Expected)",
    "secondaryDegree": "General Academic Strand (GAS)",
    "secondaryInstitution": "Pili National High School, Camarines Sur",
    "secondaryPeriod": "2021 to 2023"
  }'::jsonb,
  '{
    "primary": "Gameplay Coding & Game Design",
    "secondary": "UI/UX & Web Development",
    "interests": "Local multiplayer games, comfortable controller support, MediaPipe hand tracking, and 3D modeling in Autodesk Maya."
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
  CHECK (category IN ('Game Development', 'Online Multiplayer Games', 'Self-Commissioned Web Games', 'Web Development', 'Other Projects'));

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
  'Couch co op puzzle platformer made in Unity',
  'A local couch co op platformer where two players work together to solve puzzles and find their way out. It uses pixel art and a spooky Filipino feel.',
  'Game Development',
  '/assets/itch/tabi-tabi-po-cover.png',
  '[
    {"id":"tabi-cover","src":"/assets/itch/tabi-tabi-po-cover.png","alt":"Tabi Tabi Po official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"tabi-shot-1","src":"/assets/itch/tabi-tabi-po-shot-1.png","alt":"Tabi Tabi Po gameplay screenshot 1","caption":"Co Op Puzzle Gameplay","kind":"screenshot"},
    {"id":"tabi-shot-2","src":"/assets/itch/tabi-tabi-po-shot-2.png","alt":"Tabi Tabi Po gameplay screenshot 2","caption":"Level Design & Atmosphere","kind":"screenshot"},
    {"id":"tabi-shot-3","src":"/assets/itch/tabi-tabi-po-shot-3.png","alt":"Tabi Tabi Po gameplay screenshot 3","caption":"Shared Screen Teamwork","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', 'Local Multiplayer', '2D Pixel Art', 'WebGL'],
  ARRAY['co-op', 'puzzle', 'platformer', 'multiplayer', 'YCC', 'semifinalist', 'itch.io'],
  'Lead Game Programmer & Game Designer',
  ARRAY[
    'Wrote the main gameplay code and player movement in Unity and C#.',
    'Made the Game Design Document and planned how each puzzle grows harder.',
    'Set up two controller support and clear local multiplayer feedback.'
  ],
  ARRAY[
    'Helped the game become a Semifinalist in Young Creatives Challenge Season 3.',
    'Put a playable browser version up on Itch.io under Max Max Studio.',
    'Polished puzzles and camera framing after watching real people play.'
  ],
  'Getting two controllers, shared puzzle switches, and one camera to work together smoothly so both players always have a fair view.',
  ARRAY[
    'Reusable co op switch, door, and puzzle trigger scripts in Unity C#.',
    'Local multiplayer bindings that handle more than one gamepad easily.',
    'Pixel art setup tuned to run nicely inside a web browser.'
  ],
  ARRAY['Co Op Gameplay Systems', 'Game Design Document', 'WebGL Build'],
  '[{"label":"Recognition","value":"YCC S3 Semifinalist"},{"label":"Mode","value":"Local Couch Co Op"},{"label":"Platform","value":"Play in Browser"}]'::jsonb,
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
  'Filipino themed 2D pixel art platformer with multiple stages',
  'A Filipino themed 2D platformer where you fight monsters, dodge traps, swap shadows across different levels, and face final bosses.',
  'Game Development',
  '/assets/itch/tagapagbantay-shadow-swap-cover.png',
  '[
    {"id":"shadow-cover","src":"/assets/itch/tagapagbantay-shadow-swap-cover.png","alt":"Tagapagbantay Shadow Swap official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"shadow-shot-1","src":"/assets/itch/tagapagbantay-shadow-swap-shot-1.png","alt":"Tagapagbantay Shadow Swap screenshot 1","caption":"2D Platforming & Combat","kind":"screenshot"},
    {"id":"shadow-shot-2","src":"/assets/itch/tagapagbantay-shadow-swap-shot-2.png","alt":"Tagapagbantay Shadow Swap screenshot 2","caption":"Stage Traps & Progress","kind":"screenshot"},
    {"id":"shadow-shot-3","src":"/assets/itch/tagapagbantay-shadow-swap-shot-3.png","alt":"Tagapagbantay Shadow Swap screenshot 3","caption":"Boss Fight Arena","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Platforming', 'Pixel Art', 'Level Design'],
  ARRAY['2D', 'platformer', 'Filipino', 'monsters', 'boss', 'WebGL', 'itch.io'],
  'Lead Game Programmer & Game Designer',
  ARRAY[
    'Coded the main gameplay, custom 2D movement, and combat rules.',
    'Planned the stages from easy warm up levels to final boss fights.',
    'Built the menus, health display, and player feedback UI.'
  ],
  ARRAY[
    'Released a playable fullscreen browser version on Itch.io.',
    'Tweaked jump timing, hitboxes, and traps based on playtest notes.',
    'Wrote the design doc to keep the art, enemies, and levels aligned.'
  ],
  'Making jumps, attacks, and boss fights feel snappy and fair when played inside a web browser.',
  ARRAY[
    'Custom 2D character controller for smooth combat and hazard collisions.',
    'Level manager handling stage order and boss fight states.',
    'Pixel art UI and HUD made for fullscreen browser play.'
  ],
  ARRAY['Multi Level Campaign', 'Boss Fights', 'WebGL Build'],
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
  'Local 3D multiplayer tag game for 2 to 4 players',
  'A fast 3D party tag game for 2 to 4 friends on the same screen. Play with keyboard and mouse or plug in controllers.',
  'Game Development',
  '/assets/aistudio/image_59e2a8bb.png',
  '[
    {"id":"tagger-cover","src":"/assets/aistudio/image_59e2a8bb.png","alt":"Who''s the tagger? title cover set on a night street backdrop","caption":"Title Cover: Who''s the tagger?","kind":"cover"},
    {"id":"tagger-shot-1","src":"/assets/itch/whos-the-tagger-shot-1.png","alt":"Who''s the tagger? gameplay screenshot 1","caption":"3D Multiplayer Arena","kind":"screenshot"},
    {"id":"tagger-shot-2","src":"/assets/itch/whos-the-tagger-shot-2.png","alt":"Who''s the tagger? gameplay screenshot 2","caption":"4 Player Chase Action","kind":"screenshot"},
    {"id":"tagger-shot-3","src":"/assets/itch/whos-the-tagger-shot-3.png","alt":"Who''s the tagger? split screen 3D multiplayer gameplay","caption":"Split Screen Multiplayer","kind":"screenshot"}
  ]'::jsonb,
  'https://youtu.be/p7USHi2uUF8',
  ARRAY['Unity', 'C#', '3D Multiplayer', 'Gamepad Input', 'WebGL & Windows'],
  ARRAY['multiplayer', '3D', 'tag', 'party game', 'controller', '4 players', 'itch.io'],
  'Gameplay & Multiplayer Programmer',
  ARRAY[
    'Built spawning and controller setup for 2 to 4 local players.',
    'Coded tag handoffs, chase speed tuning, and round timers.',
    'Exported both browser and Windows builds for Itch.io.'
  ],
  ARRAY[
    'Made keyboard, mouse, and controller setups work smoothly together for up to 4 players.',
    'Helped shape a bright, cartoon style 3D arena built for quick party rounds.'
  ],
  'Keeping the arena fair, adding short tag cooldowns so players do not spam tag, and supporting up to four controllers at once without dropped inputs.',
  ARRAY[
    'Unity Input System setup pairing 2 to 4 local players on separate devices.',
    'Simple local match manager tracking round timers and who is it.',
    'Builds targeting both WebGL browsers and Windows PCs.'
  ],
  ARRAY['2 to 4 Player Input System', 'WebGL + Windows Builds'],
  '[{"label":"Players","value":"2 to 4 Local"},{"label":"Platforms","value":"Browser + Windows"},{"label":"Status","value":"Completed"}]'::jsonb,
  '16:9',
  '2025',
  'Web & Windows Build · Controller Recommended',
  'https://github.com/huck10',
  'View GitHub',
  'https://huckkk.itch.io/whos-the-tagger',
  'Play on Itch.io',
  'Completed',
  false,
  true,
  3
),
(
  'D.A.L.D.A.L',
  'daldal',
  'Online 3D prop hunt game set in Barlin Street, Naga City',
  'An online 3D prop hunt game set on a rebuilt Barlin Street in Naga City. Hiders disguise themselves as everyday street objects while hunters try to spot and catch them.',
  'Online Multiplayer Games',
  '/assets/aistudio/Screenshot_2026-12-20_032812_0e4f7360.png',
  '[
    {"id":"daldal-cover","src":"/assets/aistudio/Screenshot_2026-12-20_032812_0e4f7360.png","alt":"D.A.L.D.A.L title logo key art in front of the Barlin Street plaza monument at sunset","caption":"Key Art: D.A.L.D.A.L","kind":"cover"},
    {"id":"daldal-menu","src":"/assets/aistudio/Screenshot_2026-12-20_032819_d0754052.png","alt":"D.A.L.D.A.L main menu showing Play, Help, Info, Settings, and Quit buttons","caption":"Main Menu: Barlin Street Plaza","kind":"screenshot"},
    {"id":"daldal-vintage-chair","src":"/assets/aistudio/Screenshot_2026-12-20_034028_b1a7448d.png","alt":"Hider disguised as a Vintage Chair facing the Barlin Street plaza monument","caption":"Vintage Chair Disguise: Plaza View","kind":"screenshot"},
    {"id":"daldal-table","src":"/assets/aistudio/Screenshot_2026-12-20_033930_2ef227f5.png","alt":"Hider disguised as a Table looking toward the Barlin Street heritage arch and shops","caption":"Table Disguise: Heritage Archway","kind":"screenshot"},
    {"id":"daldal-trash-bag","src":"/assets/aistudio/Screenshot_2026-12-20_033915_3f4ed480.png","alt":"Hider disguised as a Trash Bag on Barlin Street near local shops and a kalesa","caption":"Trash Bag Disguise: Street Hideout","kind":"screenshot"},
    {"id":"daldal-signage","src":"/assets/aistudio/Screenshot_2026-12-20_033900_1ffabc3f.png","alt":"Hider disguised as a One Way Sign prop overlooking the Barlin Street road","caption":"One Way Sign Disguise: Street View","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['3D Prop Hunt', 'Online Multiplayer', 'Game Networking', '3D Modeling', 'Game Design'],
  ARRAY['daldal', 'prop hunt', 'multiplayer', 'online', 'networking', 'barlin street', 'naga city', '3D modeling', 'disguise', 'Filipino'],
  'Game Designer, Game Developer, Networking & 3D Modeler',
  ARRAY[
    'Designed the prop hunt rules, hider and hunter balance, abilities, and Barlin Street layout.',
    'Coded core mechanics like prop switching (Q), decoy clones (E), taunts (T), timers, health, and the leaderboard.',
    'Set up online multiplayer networking so lobbies, disguises, and matches stay in sync.',
    'Modeled 3D landmarks and street props based on real Barlin Street in Naga City.'
  ],
  ARRAY[
    'Recreated a recognizable Naga City street with its plaza monument, heritage arch, shops, stalls, wires, and kalesa.',
    'Built fun disguise options like a Vintage Chair, Table, Trash Bag, and One Way Sign with matching HUD cards.',
    'Added synced clones, taunts, round countdowns, and a live hiders leaderboard.'
  ],
  'Modeling familiar Naga City landmarks and street props in 3D while keeping player positions, disguises, decoys, taunts, and scores synced online.',
  ARRAY[
    'Online networking layer keeping hiders, hunters, prop disguises, decoys, and match flow synced.',
    '3D street asset pipeline combining Barlin Street landmarks with swap in street props.',
    'Match UI handling role cards, cooldowns, timers, help toggles, and scores.'
  ],
  ARRAY['Online Multiplayer Networking', 'Barlin Street 3D Map & Props', 'Prop Hunt Systems'],
  '[{"label":"Genre","value":"3D Prop Hunt"},{"label":"Mode","value":"Online Multiplayer"},{"label":"Setting","value":"Barlin St., Naga City"}]'::jsonb,
  '16:9',
  '2026',
  'Online Multiplayer Prop Hunt · Barlin Street, Naga City',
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
  '3D platformer starring an escaped ice cube',
  'A 3D platformer where you play as an escaped ice cube trying to dodge kitchen hazards and get back to the fridge before you melt.',
  'Game Development',
  '/assets/itch/get-iced-cover.png',
  '[
    {"id":"iced-cover","src":"/assets/itch/get-iced-cover.png","alt":"Get Iced official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"iced-shot-1","src":"/assets/itch/get-iced-shot-1.png","alt":"Get Iced gameplay screenshot 1","caption":"3D Platforming Exploration","kind":"screenshot"},
    {"id":"iced-shot-2","src":"/assets/itch/get-iced-shot-2.png","alt":"Get Iced gameplay screenshot 2","caption":"Obstacle Course Jumps","kind":"screenshot"},
    {"id":"iced-shot-3","src":"/assets/itch/get-iced-shot-3.png","alt":"Get Iced gameplay screenshot 3","caption":"Stylized Kitchen Stage","kind":"screenshot"}
  ]'::jsonb,
  'https://www.facebook.com/reel/2344645232692568/',
  ARRAY['Unity', 'C#', 'Autodesk Maya', '3D Platforming', 'Gamepad Support'],
  ARRAY['3D', 'platformer', '3D modeling', 'game design', 'project leader', 'ice cube', 'itch.io'],
  'Project Leader, Game Designer, Programmer & 3D Modeler',
  ARRAY[
    'Led the team, schedules, and milestones for Max Max Studio first 3D game.',
    'Designed the kitchen obstacle course, level flow, and melting mechanic.',
    'Coded third person movement, momentum, checkpoints, and controller support in Unity C#.',
    'Modeled stylized kitchen props and assets in Autodesk Maya for WebGL and Windows.'
  ],
  ARRAY[
    'Guided Max Max Studio first 3D release from rough idea to playable WebGL and Windows builds.',
    'Tuned camera angles, 3D props, and sliding friction so platform jumps feel fair.'
  ],
  'Making jumps easy to judge in 3D, keeping ice movement slippery yet fun to control, and tuning the melt timer across tall kitchen obstacles.',
  ARRAY[
    'Third person 3D movement controller steered relative to the camera.',
    'Melting timer linked to stage hazards and checkpoint resets.',
    'Lightweight 3D meshes, lighting, and cartoon shaders built for browser and PC.'
  ],
  ARRAY['Project Leadership & Design', '3D Gameplay Systems', '3D Models & Props', 'Browser + PC Builds'],
  '[{"label":"Platforms","value":"Browser + Windows"},{"label":"Genre","value":"3D Platformer"},{"label":"Status","value":"Completed"}]'::jsonb,
  '16:9',
  '2025',
  'Browser & Windows · Max Max Studio First 3D Game',
  'https://github.com/huck10',
  'View GitHub',
  'https://maxmaxstudio.itch.io/get-iced',
  'Play on Itch.io',
  'Completed',
  true,
  true,
  5
),
(
  'My SignPal',
  'my-signpal',
  'Capstone mobile game for Filipino Sign Language with hand tracking and database',
  'A team capstone mobile game for Android and iOS that helps learners practice Filipino Sign Language with a 3D robot buddy, live MediaPipe hand tracking, sign quizzes, and a database for saving sign entries.',
  'Other Projects',
  '/assets/aistudio/splashscreen_4_e393090a.jpg',
  '[
    {"id":"signpal-cover","src":"/assets/aistudio/splashscreen_4_e393090a.jpg","alt":"My SignPal title screen with logo and 3D robot companion doing sign language","caption":"Title Screen: My SignPal","kind":"cover"},
    {"id":"signpal-lab-am","src":"/assets/aistudio/Screenshot_2026-12-20_032142_95697093.png","alt":"My SignPal AM robot lab home hub with companion care buttons and Learn button","caption":"Robot Lab Hub (AM): Companion Care","kind":"screenshot"},
    {"id":"signpal-classroom-pm","src":"/assets/aistudio/Screenshot_2026-12-20_032113_b5c13233.png","alt":"My SignPal PM classroom scene showing the sign language alphabet board and posters","caption":"Classroom Hub (PM): Sign Language Charts","kind":"screenshot"},
    {"id":"signpal-levels","src":"/assets/aistudio/Screenshot_2026-12-20_032219_1295acd2.png","alt":"Levels screen for Pag uusap 1 displaying Hi, Ikinagagalak Kitang Makilala, and Magandang Umaga","caption":"Levels: Pag uusap 1 Lessons","kind":"screenshot"},
    {"id":"signpal-word-to-sign","src":"/assets/aistudio/Screenshot_2026-12-20_032233_134fdf15.png","alt":"Word to Sign quiz prompting Magandang Umaga with three robot sign choices","caption":"Word to Sign: Quiz Mode","kind":"screenshot"},
    {"id":"signpal-notebook","src":"/assets/aistudio/Screenshot_2026-12-20_032248_a530a3f8.png","alt":"Notebook screen with buttons for conversations, food, alphabet, numbers, nature, and emotions","caption":"Notebook: Sign Categories","kind":"screenshot"},
    {"id":"signpal-memory-game","src":"/assets/aistudio/Screenshot_2026-12-20_032302_fcb04b31.png","alt":"Memory Game showing a 4x3 grid of sign language matching cards with a timer bar","caption":"Memory Game: Matching Mini Game","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', 'MediaPipe', 'Database', 'Android & iOS', 'UI/UX'],
  ARRAY['sign language', 'filipino sign language', 'capstone', 'team project', 'database', 'hand tracking', 'computer vision', 'mobile', 'accessibility', 'Python'],
  'Unity, Hand Tracking & Database Developer',
  ARRAY[
    'Connected MediaPipe hand tracking straight into Unity C# scripts for live gesture checks.',
    'Built the database system used to record, save, and organize sign language entries.',
    'Worked with my capstone team on core game features, menus, and lesson flow.',
    'Kept mobile builds working cleanly for both Android and iOS.'
  ],
  ARRAY[
    'Built the sign recording and management database behind the structured lessons.',
    'Helped support the AM and PM robot hubs, Pag uusap lessons, Word to Sign quizzes, Notebook directory, and Memory Game.',
    'Linked camera hand tracking checks with quick feedback for practicing Filipino Sign Language.'
  ],
  'Connecting live hand tracking cleanly with fun mobile mini games, a 3D robot companion, and a simple database for recording and organizing signs.',
  ARRAY[
    'MediaPipe hand tracking running inside Unity to check gestures in real time.',
    'Database backend that stores and organizes sign language reference entries.',
    'Modular mobile scenes for robot care, themed lessons, quizzes, notebook guides, and mini games.'
  ],
  ARRAY['Sign Language Database', 'Hand Tracking Pipeline', 'Mobile Capstone Build'],
  '[{"label":"Project Type","value":"Team Capstone"},{"label":"Platforms","value":"Android & iOS"},{"label":"Systems","value":"MediaPipe + DB"}]'::jsonb,
  '4:3',
  '2026',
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
  '2D physics puzzle game inspired by Filipino street marbles',
  'A nostalgic 2D physics puzzle game inspired by Holen, the classic Filipino marble game. Line up your shots and flick across playful neighborhood stages.',
  'Game Development',
  '/assets/itch/holen-cover.png',
  '[
    {"id":"holen-cover","src":"/assets/itch/holen-cover.png","alt":"HOLEN official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"holen-shot-1","src":"/assets/itch/holen-shot-1.png","alt":"HOLEN title screen and main menu with Play, About, and Quit buttons","caption":"Title Screen & Main Menu","kind":"screenshot"},
    {"id":"holen-shot-2","src":"/assets/itch/holen-shot-2.png","alt":"HOLEN level selection screen showing 5 star rated stages","caption":"Level Selection","kind":"screenshot"},
    {"id":"holen-level-1","src":"/assets/aistudio/Screenshot_2026-12-20_042337_119e3ed1.png","alt":"HOLEN Level 1 tutorial guiding players to drag bamboo platforms and enter the hole","caption":"Level 1: Drag Platforms Tutorial","kind":"screenshot"},
    {"id":"holen-level-2","src":"/assets/aistudio/Screenshot_2026-12-20_042350_e709ffcf.png","alt":"HOLEN Level 2 with bamboo platforms, a spinning saw blade, and paired portals","caption":"Level 2: Saw Blade & Portals","kind":"screenshot"},
    {"id":"holen-level-3","src":"/assets/aistudio/Screenshot_2026-12-20_042420_7ccbd768.png","alt":"HOLEN Level 3 with stacked bamboo ramps, shuriken traps, and wooden obstacles","caption":"Level 3: Shurikens & Obstacles","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Physics', 'Puzzle Design', 'WebGL'],
  ARRAY['Filipino', 'holen', 'marble', 'puzzle', '2D', 'physics', 'itch.io'],
  'Game Programmer & Level Designer',
  ARRAY[
    'Coded drag to flick physics and aim line previews.',
    'Designed neighborhood themed puzzle stages that get trickier over time.',
    'Built simple menus and level selection made for browser play.'
  ],
  ARRAY[
    'Brought a classic Filipino street game into a quick browser puzzle.',
    'Published the playable WebGL build on Itch.io.'
  ],
  'Making marble flicking, bouncing, and aim previews feel natural and satisfying in 2D.',
  ARRAY[
    '2D physics tuning for believable marble bounces and rolling friction.',
    'Level progression setup tracking completed stages and shot counts.'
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
  '2D top down survival shooter powered by gun recoil',
  'A Filipino inspired 2D top down shooter where firing your gun pushes you backward, so every shot is also how you move.',
  'Game Development',
  '/assets/itch/the-bogaman-shot-2.png',
  '[
    {"id":"bogaman-cover","src":"/assets/itch/the-bogaman-shot-2.png","alt":"THE BOGAMAN top down recoil combat gameplay","caption":"Top Down Recoil Combat","kind":"cover"},
    {"id":"bogaman-shot-3","src":"/assets/itch/the-bogaman-shot-3.png","alt":"THE BOGAMAN gameplay screenshot 3","caption":"HUD & Firefight Action","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Top Down', 'Shooter', 'Windows'],
  ARRAY['shooter', 'recoil', '2D', 'Filipino', 'survival', 'top-down', 'itch.io'],
  'Solo Game Developer',
  ARRAY[
    'Coded recoil push movement and mouse aim shooting.',
    'Built enemy wave spawners, hit feedback, and survival scoring.',
    'Packaged the Windows build for Itch.io.'
  ],
  ARRAY[
    'Combined shooting and movement into one simple recoil mechanic.',
    'Added screen shake, hit pauses, and muzzle flashes for punchy feel.'
  ],
  'Making recoil movement fun and controllable while you dodge enemies and aim from above.',
  ARRAY[
    'Impulse movement driven straight by where and when you fire.',
    'Top down enemy spawning and damage system in Unity 2D.'
  ],
  ARRAY['Recoil Movement', 'Top Down Combat', 'Windows Build'],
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
  '2D Filipino commuter platformer with a 1 minute timer',
  'A single player 2D Filipino platformer set in a dark cartoon terminal. Grab ₱11 for fare and reach the jeepney before the 1 minute clock runs out.',
  'Game Development',
  '/assets/itch/rolling-late-shot-1.png',
  '[
    {"id":"rolling-cover","src":"/assets/itch/rolling-late-shot-1.png","alt":"Rolling Late title screen and terminal stage","caption":"Title Screen & Terminal","kind":"cover"},
    {"id":"rolling-shot-2","src":"/assets/itch/rolling-late-shot-2.png","alt":"Rolling Late screenshot 2","caption":"Fare Collection & Jumps","kind":"screenshot"},
    {"id":"rolling-shot-3","src":"/assets/itch/rolling-late-shot-3.png","alt":"Rolling Late screenshot 3","caption":"Jeepney Rush Countdown","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Tilemap', 'Level Design', 'Windows'],
  ARRAY['Filipino', 'jeepney', 'adventure', 'platformer', '2D', 'tilemap', 'level design', 'itch.io'],
  'Level Designer, Programmer & Tilemapper',
  ARRAY[
    'Designed the terminal levels, routes, and limited jump puzzle pacing.',
    'Coded the 1 minute countdown, ₱11 fare goal, and jump limit rules in Unity C#.',
    'Built the 2D Unity Tilemap stages, colliders, and background layers.'
  ],
  ARRAY[
    'Built the team game by taking care of level design, coding, and tilemaps.',
    'Balanced coin spots and platform gaps so players can pick more than one route.'
  ],
  'Mixing a tight 60 second timer, coin targets, and limited jumps inside compact tilemap levels so every route feels exciting.',
  ARRAY[
    'Grid aligned Unity 2D Tilemap layers with clean composite colliders.',
    'Platformer controller tracking remaining jumps, timer, and fare coins.'
  ],
  ARRAY['Level Design & Pacing', 'Gameplay Coding', '2D Tilemap Stages'],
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
  'Top down roguelike wave defense game',
  'A fast 2D top down action game where you protect a power core from waves of enemies until the survival timer hits zero.',
  'Game Development',
  '/assets/itch/the-last-survivor-cover.png',
  '[
    {"id":"survivor-cover","src":"/assets/itch/the-last-survivor-cover.png","alt":"The Last Survivor official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"survivor-mobile-core","src":"/assets/aistudio/Screenshot_2026-12-20_034526_522fcb60.png","alt":"The Last Survivor mobile view showing the astronaut guarding the Power Core","caption":"Mobile: Power Core Setup (Level 1)","kind":"screenshot"},
    {"id":"survivor-mobile-combat","src":"/assets/aistudio/Screenshot_2026-12-20_034549_68c7e261.png","alt":"The Last Survivor mobile Level 2 gameplay with touch controls and alien waves","caption":"Mobile: Level 2 Wave Combat","kind":"screenshot"},
    {"id":"survivor-mobile-scavenge","src":"/assets/aistudio/Screenshot_2026-12-20_034602_e97acec9.png","alt":"The Last Survivor mobile gameplay gathering supplies while dodging enemies","caption":"Mobile: Gathering & Combat","kind":"screenshot"},
    {"id":"survivor-pc-base","src":"/assets/aistudio/Screenshot_2026-12-20_040025_9cfee4b8.png","alt":"The Last Survivor PC view showing moon base walls, canisters, and Power Core health","caption":"PC: Base Layout","kind":"screenshot"},
    {"id":"survivor-pc-harvest","src":"/assets/aistudio/Screenshot_2026-12-20_040032_dd3d6eec.png","alt":"The Last Survivor PC gameplay showing the astronaut gathering beside an energy canister","caption":"PC: Energy Canister Gathering","kind":"screenshot"},
    {"id":"survivor-pc-wave","src":"/assets/aistudio/Screenshot_2026-12-20_040036_7946833b.png","alt":"The Last Survivor PC gameplay showing an alien enemy heading toward the moon base","caption":"PC: Enemy Wave & Defense","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Roguelike', 'Wave Survival', 'Windows & Mobile'],
  ARRAY['roguelike', 'survivor', 'top-down', 'waves', 'defense', 'mobile', 'itch.io'],
  'Solo Game Developer',
  ARRAY[
    'Built the wave spawner, power core health, and survival timer.',
    'Coded combat, resource gathering, upgrades, and enemy targeting.',
    'Released a Windows version on Itch.io along with touch controls for mobile.'
  ],
  ARRAY[
    'Blended survivor style wave action with guarding a single base.',
    'Made a clear HUD showing core health, backpack space, level, and timer.'
  ],
  'Ramping up enemy waves and base defense pressure while keeping the screen easy to read.',
  ARRAY[
    'Time scaled wave spawner sending enemies toward both the player and core.',
    'Reusable enemy prefabs organized cleanly in Unity 2D.'
  ],
  ARRAY['Wave Spawner System', 'Core Defense Loop', 'Windows & Mobile Builds'],
  '[{"label":"Platforms","value":"Windows & Mobile"},{"label":"Genre","value":"2D Roguelike"},{"label":"Status","value":"Completed"}]'::jsonb,
  '4:3',
  '2024',
  'Windows & Mobile Release · Top Down Roguelike',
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
  'Arcade snake game on a 20 by 20 grid made in Unity',
  'A fresh take on classic snake made in Unity. Guide a growing snake across a 20 by 20 grid, dodge obstacles, and chain food pickups for higher scores.',
  'Game Development',
  '/assets/itch/feedingslither-cover.png',
  '[
    {"id":"slither-cover","src":"/assets/itch/feedingslither-cover.png","alt":"Feeding Slither official cover poster","caption":"Official Itch.io Poster","kind":"cover"},
    {"id":"slither-shot-1","src":"/assets/itch/feedingslither-shot-1.png","alt":"Feeding Slither screenshot 1","caption":"20x20 Grid Arena","kind":"screenshot"},
    {"id":"slither-shot-2","src":"/assets/itch/feedingslither-shot-2.png","alt":"Feeding Slither screenshot 2","caption":"Dodging Obstacles","kind":"screenshot"},
    {"id":"slither-shot-3","src":"/assets/itch/feedingslither-shot-3.png","alt":"Feeding Slither screenshot 3","caption":"Arcade High Scores","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Unity', 'C#', '2D Arcade', 'Grid Logic', 'Windows'],
  ARRAY['snake', 'arcade', '2D', 'grid', 'indie', 'itch.io'],
  'Solo Game Developer',
  ARRAY[
    'Coded 20 by 20 grid movement and smooth tail growth.',
    'Added obstacle layouts, food spawning, and score tracking.',
    'Packaged the Windows version for Itch.io.'
  ],
  ARRAY[
    'Rebuilt classic arcade snake as a clean desktop game in Unity.',
    'Polished scoreboards and turn buffering so quick controls feel crisp.'
  ],
  'Keeping grid movement steady, tail segments lined up, and collisions fair as the snake gets longer.',
  ARRAY[
    'Fixed step grid queue keeping every body piece in the right spot.',
    'Turn buffer that stops accidental instant reversals into yourself.'
  ],
  ARRAY['Grid Movement System', 'Score System', 'Windows Build'],
  '[{"label":"Platform","value":"Windows (PC)"},{"label":"Genre","value":"2D Arcade"},{"label":"Status","value":"Completed"}]'::jsonb,
  '4:3',
  '2024',
  'Windows Release · Arcade Remake',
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
  '2D top down mobile traffic game',
  'A mobile traffic game where you tap stop signals at busy intersections to keep cars moving safely without crashing while beating your best score.',
  'Game Development',
  '/assets/aistudio/Screenshot_2026-12-20-04-31-30-954_com.HuckStudip.Trapiko_0254a8d8.jpg',
  '[
    {"id":"trapiko-title","src":"/assets/aistudio/Screenshot_2026-12-20-04-31-30-954_com.HuckStudip.Trapiko_0254a8d8.jpg","alt":"Trapiko title screen displaying TRAPIKO: A traffic simulator on a green background","caption":"Title Screen: Trapiko","kind":"cover"},
    {"id":"trapiko-flow-start","src":"/assets/aistudio/Screenshot_2026-12-20-04-31-52-521_com.HuckStudip.Trapiko_c10e05a9.jpg","alt":"Trapiko gameplay showing a white van and blue pickup nearing three red stop signals","caption":"Crossing Roads & Stop Signals","kind":"screenshot"},
    {"id":"trapiko-stop-control","src":"/assets/aistudio/Screenshot_2026-12-20-04-31-59-433_com.HuckStudip.Trapiko_2427b6b8.jpg","alt":"Trapiko gameplay with a white van stopped while a black sports car crosses","caption":"Timing Safe Stops: Score 3","kind":"screenshot"},
    {"id":"trapiko-busy-junction","src":"/assets/aistudio/Screenshot_2026-12-20-04-32-02-686_com.HuckStudip.Trapiko_a0084487.jpg","alt":"Trapiko gameplay featuring two yellow taxis, a white van, and a sports car at red signals","caption":"Busy Intersection Control","kind":"screenshot"},
    {"id":"trapiko-active-crossing","src":"/assets/aistudio/Screenshot_2026-12-20-04-32-08-656_com.HuckStudip.Trapiko_edab6035.jpg","alt":"Trapiko gameplay with a sports car clearing the center past stopped traffic","caption":"Safe Traffic Flow: Score 5","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Mobile Game', 'Android', '2D Traffic Sim', 'Touch Controls', 'Score System'],
  ARRAY['trapiko', 'traffic', 'simulator', 'mobile', 'android', 'solo developer', '2D', 'top-down', 'intersection', 'high score', 'Filipino'],
  'Solo Game Developer',
  ARRAY[
    'Built the whole Android game solo, from gameplay logic to menus and score saving.',
    'Created crossing roads with tappable red stop signals to control traffic.',
    'Added vehicle spawns for taxis, vans, pickup trucks, and sports cars.',
    'Made the splash screen, main menu, pause button, and saved Score and Best HUD.'
  ],
  ARRAY[
    'Finished and packaged a full Android build (v1.0) on my own.',
    'Made roads and red stop signals clear to read at a glance.',
    'Saved personal best scores to keep players trying for safer runs.'
  ],
  'Balancing several crossing lanes, different vehicle types, and quick tap controls on a phone screen.',
  ARRAY[
    'Top down crossing lane setup with tappable signal points that stop and release cars.',
    'Traffic loop tracking safe crossings along with saved best scores.',
    'Landscape phone layout covering splash screen, menu, pause, and game HUD.'
  ],
  ARRAY['Traffic Control Gameplay', 'Crossing Lanes', 'Android Mobile Build (v1.0)'],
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
  'Quiz and reviewer website for BS EMC students',
  'A quiz and study reviewer website built by our team for BS Entertainment and Multimedia Computing students. Teachers can create quizzes, students can answer by subject, and everyone can browse course reviewers.',
  'Web Development',
  '/assets/aistudio/Q__2__154402b1.png',
  '[
    {"id":"qure-cover","src":"/assets/aistudio/Q__2__154402b1.png","alt":"QuRE official logo: Quiz and Reviewer for EMC Students","caption":"Official QuRE Logo","kind":"cover"},
    {"id":"qure-hero","src":"/assets/aistudio/Screenshot_2026-12-20_031245_04176d24.png","alt":"QuRE landing page introducing the quiz and reviewer site for BSEMC students","caption":"Landing Page: QuRE Hero Banner","kind":"screenshot"},
    {"id":"qure-start-learning","src":"/assets/aistudio/Screenshot_2026-12-20_031305_12b99a77.png","alt":"Start Learning cards for Quiz Maker, Take Quiz, and Reviewer","caption":"Start Learning: Main Modules","kind":"screenshot"},
    {"id":"qure-why","src":"/assets/aistudio/Screenshot_2026-12-20_031316_88c2bff7.png","alt":"Why QuRE section showing key platform highlights","caption":"Why QuRE?: Highlights","kind":"screenshot"},
    {"id":"qure-faqs","src":"/assets/aistudio/Screenshot_2026-12-20_031328_968c58b3.png","alt":"QuRE FAQs section answering questions about quiz creation and access","caption":"FAQs & Footer","kind":"screenshot"},
    {"id":"qure-quiz-maker","src":"/assets/aistudio/Screenshot_2026-12-20_031337_2e448736.png","alt":"Create or Edit Your Quiz form with title, subject picker, and question count","caption":"Quiz Maker: Create or Edit Quiz","kind":"screenshot"},
    {"id":"qure-take-quiz","src":"/assets/aistudio/Screenshot_2026-12-20_031359_c0d1df2c.png","alt":"Choose a Subject to Take a Quiz screen with core BSEMC subjects","caption":"Take Quiz: Choose Subject","kind":"screenshot"},
    {"id":"qure-reviewer","src":"/assets/aistudio/Screenshot_2026-12-20_031414_65ef26cb.png","alt":"Three column reviewer listing Programming, Usability HCI, and Web Development lessons","caption":"Reviewer: Subject Directory","kind":"screenshot"},
    {"id":"qure-reviewer-detail","src":"/assets/aistudio/Screenshot_2026-12-20_031424_83d1d67a.png","alt":"Expanded reviewer panel showing Usability, HCI, and Interaction Design topics","caption":"Reviewer: Lesson Details","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Web System', 'Backend Development', 'Quiz & Reviewer Data', 'Netlify'],
  ARRAY['qure', 'quiz', 'reviewer', 'backend', 'team project', 'BSEMC', 'education', 'web system', 'netlify', 'programming', 'HCI', 'web development'],
  'Backend Developer',
  ARRAY[
    'Worked as Backend Developer for the team built QuRE website.',
    'Handled backend logic for creating quizzes, sorting subjects, and saving questions.',
    'Connected backend data to the forms and reviewer pages built by my teammates.',
    'Helped test, fix bugs, and deploy the live site on Netlify.'
  ],
  ARRAY[
    'Made it easy for instructors to set quiz titles, subjects, and question counts in Quiz Maker.',
    'Powered subject quizzes across Computer Programming, Usability and HCI, and Web Systems.',
    'Supplied structured lessons and subtopics for the 3 column Reviewer page.'
  ],
  'Keeping quiz creation, subject filtering, and lesson reviewer data organized across Programming, Usability and HCI, and Web Systems.',
  ARRAY[
    'Organized around three main parts: Quiz Maker, Take Quiz, and Reviewer.',
    'Subject based data layout grouping quizzes and lessons for core BSEMC classes.',
    'Hosted live on Netlify at quresystem.netlify.app.'
  ],
  ARRAY['Backend Logic & Data', 'Quiz Maker System', 'Live Web Deployment'],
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
  'Interactive table setting web game for Grade 12 hospitality students',
  'A client web game built to help Grade 12 TVL hospitality students practice American, Russian, and French table setups. It includes user accounts, saved scores, offline practice, light and dark modes, and downloadable builds.',
  'Self-Commissioned Web Games',
  '/assets/aistudio/Screenshot_2026-12-20_030403_cfdbafaa.png',
  '[
    {"id":"set-the-table-cover","src":"/assets/aistudio/Screenshot_2026-12-20_030403_cfdbafaa.png","alt":"Set the Table light mode home screen","caption":"Light Mode: Learning Studio Home","kind":"cover"},
    {"id":"set-the-table-dark-home","src":"/assets/aistudio/Screenshot_2026-12-20_030645_86b6c5ae.png","alt":"Set the Table dark mode home screen","caption":"Dark Mode: Learning Studio Home","kind":"screenshot"},
    {"id":"set-the-table-gameplay","src":"/assets/aistudio/Screenshot_2026-12-20_030511_bed2cebd.png","alt":"American table drag and drop placement with 13 dining items","caption":"American Table: Active Placement","kind":"screenshot"},
    {"id":"set-the-table-empty","src":"/assets/aistudio/Screenshot_2026-12-20_030441_205cb473.png","alt":"Empty dining table ready for placing plates and cutlery","caption":"Empty Table & Dining Items","kind":"screenshot"},
    {"id":"set-the-table-explore","src":"/assets/aistudio/Screenshot_2026-12-20_030411_414eef5a.png","alt":"Explore Each Table Setup study mode highlighting the show plate","caption":"Explore Table Setup Mode","kind":"screenshot"},
    {"id":"set-the-table-quiz","src":"/assets/aistudio/Screenshot_2026-12-20_030424_501742da.png","alt":"Quick Table Check warm up quiz asking about Russian dinner plate size","caption":"Quick Table Check Warm Up Quiz","kind":"screenshot"},
    {"id":"set-the-table-results","src":"/assets/aistudio/Screenshot_2026-12-20_030540_fd361cb9.png","alt":"Final results report showing 92 percent accuracy across all three table setups","caption":"Final Results & Printable Report","kind":"screenshot"},
    {"id":"set-the-table-auth","src":"/assets/aistudio/Screenshot_2026-12-20_030350_e7049a4e.png","alt":"Sign in and offline practice screen for Set the Table","caption":"Login & Offline Practice Mode","kind":"screenshot"}
  ]'::jsonb,
  NULL,
  ARRAY['Web App', 'Database', 'Cloudflare Workers', 'UI/UX Design', 'Drag & Drop Game'],
  ARRAY['set the table', 'self-commissioned', 'client', 'web-based game', 'educational', 'hospitality', 'FBS', 'database', 'auth', 'offline mode', 'quiz', 'table setting', 'Cloudflare'],
  'Solo Programmer & Web Designer (Excl. Art)',
  ARRAY[
    'Worked as solo programmer, building all game rules, drag and drop controls, timers, scoring, and database features.',
    'Designed the web UI from start to finish, including light and dark themes, login screens, study mode, warm up quiz, and printable reports (custom art made separately).',
    'Added sign in and sign up accounts, saved attempt history, offline practice mode, and download links.',
    'Deployed the live app on Cloudflare Workers at table-setup.gameee.workers.dev.'
  ],
  ARRAY[
    'Shipped a complete client web game from planning to live launch as the only developer and web designer.',
    'Built drag and drop and tap to place 2D setups for American, Russian, and French tables.',
    'Made the Explore Tables study mode with animated placement steps and a 7 item warm up quiz.',
    'Added accuracy grading, saved history, and printable student reports showing time, tries, and scores.'
  ],
  'Turning DepEd Food and Beverage Services lessons into an easy drag and drop browser game with accurate checks, saved progress, and smooth offline practice.',
  ARRAY[
    'Client web app hosted on Cloudflare Workers with a downloadable offline practice option.',
    'Database backed user accounts, login flow, and saved attempt history.',
    '2D grid placement system with rotation, undo and clear buttons, and checks across 6 item groups.'
  ],
  ARRAY['Full Web Game', 'UI/UX & Themes', 'Database & Login', 'Live Deployment'],
  '[{"label":"Commission","value":"Client Work"},{"label":"Role","value":"Solo Dev & Designer"},{"label":"Backend","value":"Auth + Database"}]'::jsonb,
  '16:9',
  '2026',
  'Client Commission · Live Web App & Database',
  NULL,
  'View GitHub',
  'https://table-setup.gameee.workers.dev/',
  'Open Live Web Game',
  'Completed',
  false,
  true,
  14
),
(
  'Don''t Pawl Down',
  'dont-pawl-down',
  '4 player online bamboo climbing race in 2D pixel art by 00:00 Studio',
  'A lively 2D online multiplayer bamboo climbing race for up to 4 players. Climb swaying bamboo poles, dodge descending spiders, throw rocks or bamboo at rivals to slow them down, and race to reach the finish flags first. Matches run for 3, 5, or 7 rounds with Sudden Death tiebreakers.',
  'Online Multiplayer Games',
  '/assets/itch/dont-pawl-down-cover.png',
  '[
    {"id":"dont-pawl-down-cover","src":"/assets/itch/dont-pawl-down-cover.png","alt":"Don''t Pawl Down title cover artwork","caption":"Don''t Pawl Down · Official Cover","kind":"cover"},
    {"id":"dont-pawl-down-shot-1","src":"/assets/aistudio/image_cde978a7.png","alt":"Don''t Pawl Down Round 1 start screen showing four swaying bamboo stalks, sap traps, progress bar, and controls","caption":"Round 1 Start: Bamboo Poles & Sap Traps","kind":"screenshot"},
    {"id":"dont-pawl-down-shot-2","src":"/assets/aistudio/image_5a6d9522.png","alt":"Don''t Pawl Down Round 2 finish showing a player bear reaching the checkered flags and winning the round","caption":"Round 2 Finish: Race to the Flags","kind":"screenshot"},
    {"id":"dont-pawl-down-shot-3","src":"/assets/aistudio/image_f4293453.png","alt":"Don''t Pawl Down Round 3 winner screen displaying Winner: Stg with Play again and Main Menu buttons","caption":"Round 3 Results: Match Winner Screen","kind":"screenshot"}
  ]'::jsonb,
  'https://youtu.be/xXMKW9fvI2I',
  ARRAY['Online Multiplayer', 'Networking', '2D Pixel Art', 'Web & PC', 'Gameplay Programming'],
  ARRAY['dont pawl down', 'pawl', 'bear', 'bamboo', 'climbing', 'race', 'pixel art', 'online multiplayer', 'multiplayer', 'networking', 'project lead', 'programmer', '00:00 studio', 'midnightstudiooo', 'itch', 'web', 'pc', 'browser', '2d', '4 players'],
  'Project Lead, Programmer & Networking',
  ARRAY[
    'Project Lead: Guided the team, planned the game scope, and helped bring 00:00 Studio through development and release.',
    'Programmer: Built core gameplay systems alongside Franciz Despi, Orvik Samuel Flores, and Eric John Lara.',
    'Networking: Set up online multiplayer lobbies, room codes, matchmaking, and live race sync alongside Orvik Samuel Flores.'
  ],
  ARRAY[
    'Online lobbies for up to 4 players with public rooms, private room codes, and matchmaking with friends.',
    'Bending bamboo physics where each pole sways as bears climb, switch sides, jump across poles, and dash upward.',
    'Throw and sabotage mechanics with rocks and bamboo, 3 life tumble resets, descending spiders, and slippery sap traps.',
    'Floating bubble power ups for Speed Boost (plus dash reset), Shield, and Ammo Refill.',
    'Round voting (3, 5, or 7 rounds), live climb progress bar, Sudden Death tiebreakers, and keyboard plus mouse controls (W/S or arrows to climb, A/D to switch or jump, Shift + W/S or Space to dash, Mouse click to aim and throw, Esc for settings).',
    'Made with 00:00 Studio: Orvik Samuel Flores (Assistant Leader, Programmer, Networking), Franciz Despi and Eric John Lara (Programmers), John Rich Adante and Steve Nash Alcantara (UI), Michaella Abias and Leian Faith Naval (Sound Artists), Adrian Rabosa (Pixel Artist and Animator), Steve Nash Alcantara and Axel Jay Nacor (Pixel Artists).'
  ],
  'Keeping swaying bamboo physics, climbing and jumping controls, throwable sabotage, hazards, power ups, and round voting synced smoothly for up to 4 online players.',
  ARRAY[
    'Online multiplayer networking supporting public or private lobbies, room code joining, matchmaking, and live race progress.',
    '2D bending bamboo physics, bear movement, vertical dash, throwable projectiles, descending spiders, and sap slip traps.',
    'Round voting state machine handling 3, 5, or 7 round matches, score tracking, and Sudden Death tiebreakers.'
  ],
  ARRAY['Online Multiplayer Build', 'Networking & Lobbies', 'Web & PC Builds'],
  '[{"label":"Platforms","value":"Web & PC"},{"label":"Players","value":"Up to 4 Online"},{"label":"Studio","value":"00:00 Studio"}]'::jsonb,
  '16:9',
  '2026',
  'Web & PC · Made by 00:00 Studio · Up to 4 Players Online',
  NULL,
  'View GitHub',
  'https://midnightstudiooo.itch.io/dont-pawl-down',
  'Play on Itch.io',
  'Completed',
  false,
  true,
  15
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  thumbnail_url = EXCLUDED.thumbnail_url,
  gallery_images = EXCLUDED.gallery_images,
  video_url = EXCLUDED.video_url,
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
('Unity Engine (2D & 3D)', 'Game Development', '01', 'Gameplay coding, local multiplayer, mobile builds, and tuning.', 'Building smooth controls, couch co op support, and Unity builds for PC, browser, Android, and iOS.', 'Gameplay loops, physics tuning, scene setup, and game builds', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'whos-the-tagger', 'get-iced', 'holen', 'the-bogaman'], 'gamepad-2', 1, true),
('Local Multiplayer & Gamepad', 'Game Development', '01', 'Gameplay coding, local multiplayer, mobile builds, and tuning.', 'Building smooth controls, couch co op support, and Unity builds for PC, browser, Android, and iOS.', 'Shared screen co op controls and 2 to 4 player gamepad sync', ARRAY['tabi-tabi-po', 'whos-the-tagger', 'get-iced'], 'users', 2, true),
('Mobile Game Development', 'Game Development', '01', 'Gameplay coding, local multiplayer, mobile builds, and tuning.', 'Building smooth controls, couch co op support, and Unity builds for PC, browser, Android, and iOS.', 'Android and iOS builds, camera input, and touch friendly menus', ARRAY['my-signpal', 'trapiko'], 'smartphone', 3, true),
('Debugging & Optimization', 'Game Development', '01', 'Gameplay coding, local multiplayer, mobile builds, and tuning.', 'Building smooth controls, couch co op support, and Unity builds for PC, browser, Android, and iOS.', 'Fixing frame drops, physics bugs, input issues, and UI glitches', ARRAY['tabi-tabi-po', 'daldal', 'get-iced', 'my-signpal', 'the-last-survivor'], 'gauge', 4, true),

('C#', 'Programming', '02', 'Clean game code plus scripting and web languages.', 'Writing readable C# game scripts backed by hands on work with C++, JavaScript, TypeScript, and Python.', 'Main language I use in Unity for movement, UI, and game rules', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'whos-the-tagger', 'my-signpal', 'get-iced'], 'code-2', 1, true),
('C++', 'Programming', '02', 'Clean game code plus scripting and web languages.', 'Writing readable C# game scripts backed by hands on work with C++, JavaScript, TypeScript, and Python.', 'Core programming basics, data structures, and game logic', ARRAY['get-iced', 'whos-the-tagger'], 'cpu', 2, true),
('JavaScript & TypeScript', 'Programming', '02', 'Clean game code plus scripting and web languages.', 'Writing readable C# game scripts backed by hands on work with C++, JavaScript, TypeScript, and Python.', 'Building interactive React apps, filters, and frontend logic', ARRAY['set-the-table', 'qure'], 'braces', 3, true),
('Python', 'Programming', '02', 'Clean game code plus scripting and web languages.', 'Writing readable C# game scripts backed by hands on work with C++, JavaScript, TypeScript, and Python.', 'Quick scripts, MediaPipe hand tracking tests, and small tools', ARRAY['my-signpal'], 'terminal', 4, true),

('React & Tailwind CSS', 'Web Development', '03', 'Responsive websites, clear UI, and easy to use layouts.', 'Bringing the crisp feel of good game menus into fast, clean websites and dashboards.', 'Reusable UI components, clean responsive grids, and styling', ARRAY['set-the-table'], 'layout', 1, true),
('UI/UX Design & Building', 'Web Development', '03', 'Responsive websites, clear UI, and easy to use layouts.', 'Bringing the crisp feel of good game menus into fast, clean websites and dashboards.', 'Clear game menus, readable HUDs, and accessible web layouts', ARRAY['set-the-table', 'tagapagbantay-shadow-swap', 'my-signpal', 'rolling-late'], 'sparkles', 2, true),
('Motion & Small Animations', 'Web Development', '03', 'Responsive websites, clear UI, and easy to use layouts.', 'Bringing the crisp feel of good game menus into fast, clean websites and dashboards.', 'Smooth transitions that respect reduced motion settings', ARRAY['set-the-table'], 'activity', 3, true),
('MediaPipe Integration', 'Web Development', '03', 'Responsive websites, clear UI, and easy to use layouts.', 'Bringing the crisp feel of good game menus into fast, clean websites and dashboards.', 'Connecting live hand landmark tracking to interactive UI', ARRAY['my-signpal'], 'hand', 4, true),

('Autodesk Maya', '3D Modeling & Design', '04', '3D props, level design, prototypes, and game design docs.', 'Taking games from written ideas and Maya models through hands on playtesting.', '3D prop modeling, clean shapes, and game ready assets', ARRAY['get-iced', 'whos-the-tagger'], 'box', 1, true),
('Game & Level Design', '3D Modeling & Design', '04', '3D props, level design, prototypes, and game design docs.', 'Taking games from written ideas and Maya models through hands on playtesting.', '2D and 3D level flow, obstacle timing, and teaching mechanics', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'daldal', 'get-iced', 'holen', 'rolling-late'], 'map', 2, true),
('Prototyping & GDDs', '3D Modeling & Design', '04', '3D props, level design, prototypes, and game design docs.', 'Taking games from written ideas and Maya models through hands on playtesting.', 'Quick playable tests and clear game design documents', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'the-bogaman'], 'file-text', 3, true),
('Playtesting & Tuning', '3D Modeling & Design', '04', '3D props, level design, prototypes, and game design docs.', 'Taking games from written ideas and Maya models through hands on playtesting.', 'Watching real players and improving game feel from feedback', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'whos-the-tagger'], 'sliders', 4, true),

('Git & GitHub', 'Development Tools', '05', 'Version control, code editors, and publishing games online.', 'Working smoothly with teammates on GitHub and sharing playable builds for feedback.', 'Branches, teamwork, and keeping project repos tidy', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'my-signpal', 'get-iced'], 'git-branch', 1, true),
('Visual Studio & VS Code', 'Development Tools', '05', 'Version control, code editors, and publishing games online.', 'Working smoothly with teammates on GitHub and sharing playable builds for feedback.', 'Debugging and writing C# and TypeScript side by side', ARRAY['tabi-tabi-po', 'set-the-table', 'qure'], 'code', 2, true),
('Itch.io Publishing', 'Development Tools', '05', 'Version control, code editors, and publishing games online.', 'Working smoothly with teammates on GitHub and sharing playable builds for feedback.', 'Packing and sharing browser and Windows builds for 9 titles', ARRAY['tabi-tabi-po', 'tagapagbantay-shadow-swap', 'whos-the-tagger', 'get-iced', 'holen', 'rolling-late'], 'upload', 3, true),
('Teamwork', 'Development Tools', '05', 'Version control, code editors, and publishing games online.', 'Working smoothly with teammates on GitHub and sharing playable builds for feedback.', 'Lining up code, art, and design goals to hit deadlines', ARRAY['tabi-tabi-po', 'daldal', 'get-iced', 'my-signpal', 'qure'], 'users', 4, true)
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
    'Semifinalist, Young Creatives Challenge Season 3',
    'Picked among the top creative entries while I served as Lead Game Programmer and Game Designer with full local gamepad support.',
    'Tabi Tabi Po (Couch Co Op Multiplayer Game)',
    'National Competition',
    '2025',
    2025,
    ARRAY[
      'Led gameplay coding, shared screen co op sync, and multi gamepad controls in Unity.',
      'Wrote the Game Design Document and improved puzzle pacing through live playtests.',
      'Shipped a polished competition build inspired by Filipino folklore.'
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
    'Led gameplay coding, level design, controller setup, and playtesting across PC and multiplayer Unity games.',
    'Team & Solo Builds',
    ARRAY[
      'Built custom 2D platformer movement, shadow swap rules, and multi stage progression.',
      'Managed Git and GitHub workflows across coding, design, and playtest rounds.',
      'Published 9 playable browser and Windows games on Itch.io to gather player feedback.'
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
    'Mobile & Hand Tracking Game Developer',
    'My SignPal (Unity · C# · MediaPipe)',
    'Built live sign language gesture detection using MediaPipe inside Unity for a mobile learning game.',
    'Android & iOS',
    ARRAY[
      'Connected MediaPipe hand tracking right into Unity C# gameplay checks.',
      'Designed clear gesture guide screens sized for Android and iOS phones.',
      'Improved mobile camera speed so learners get quick feedback while signing.'
    ],
    'https://github.com/huck10',
    'View GitHub Repositories',
    '2025',
    '2026',
    2025.4,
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
    'Expected to graduate in 2027. Classes and team projects cover gameplay coding, UI/UX design, and 3D modeling.',
    'Naga City, Camarines Sur',
    ARRAY[
      'Main focus on Unity gameplay coding, C# and C++, UI/UX design, and 3D modeling in Autodesk Maya.',
      'Hands on building team co op games, 2D and 3D platformers, and sign language learning tools.'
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
    'Senior High School, General Academic Strand (GAS)',
    NULL,
    'Finished senior high school before focusing on Game Development in college.',
    'Pili, Camarines Sur',
    ARRAY[
      'Built study habits, teamwork, and problem solving skills before starting BS EMC.'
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
