// Every position, pose, light and timing value for the home scroll story lives
// here. Values are intentionally plain numbers so GSAP can scrub them directly.
const POSE_KEYS = [
  "headX",
  "headY",
  "headZ",
  "waistX",
  "waistY",
  "waistZ",
  "armRX",
  "armRY",
  "armRZ",
  "armLX",
  "armLY",
  "armLZ",
  "legRX",
  "legRY",
  "legRZ",
  "legLX",
  "legLY",
  "legLZ",
];

const zeroPose = () =>
  POSE_KEYS.reduce((pose, key) => {
    pose[key] = 0;
    return pose;
  }, {});

const pose = (overrides = {}) => ({ ...zeroPose(), ...overrides });

export const HOME_SCROLL = {
  initial: {
    // Figure transform, in viewport fractions, then scale.
    modelX: 0,
    modelY: 0,
    modelScale: 1,
    // Whole-body yaw/lean, in degrees / radians.
    turn: 0,
    tilt: 0,
    lift: 0,
    // Camera and lights. Changes are deliberately small.
    camX: 0,
    camY: 0.04,
    camZ: 4.6,
    fov: 30,
    keyLight: 1.9,
    fillLight: 0.7,
    hemiLight: 2.1,
    warm: 0.4,
    // 1 = head follows the pointer (hero), 0 = pose only (story card).
    pointer: 1,
    ...pose(),
  },

  // One pinned stage with two scenes: the about card, then a project book.
  // The stage stays locked while both scenes scrub.
  pin: {
    vh: 230,
    scrub: 0.8,
    anticipatePin: 1,
  },

  timing: {
    wordmarkAt: 0.04,
    wordmarkDuration: 0.34,
    modelAt: 0.06,
    modelDuration: 0.9,
    cardAt: 0.3,
    cardDuration: 0.18,
    revealAt: 0.34,
    revealDuration: 0.32,
    revealStagger: 0.05,
    // Scene two: swap the card for the project book.
    aboutOutAt: 1.3,
    aboutOutDuration: 0.22,
    modelLeftAt: 1.26,
    modelLeftDuration: 0.46,
    projectsInAt: 1.42,
    projectsInDuration: 0.26,
    pageTurnAt: 1.76,
    pageTurnDuration: 1.6,
    backgroundAt: 0.2,
    backgroundDuration: 3.16,
  },

  story: {
    id: "about",
    kicker: "developer & digital artist",
    title: "Hi, I'm W4Whiskers.",
    copy: "I'm a self-taught developer and digital artist. I make websites with React and Vite, write Minecraft mods and plugins in Java, and draw the art and design the interfaces myself, so I can take a project from first idea to finished thing on my own. I'm a little obsessed with clean layouts, smooth animations, and the small details that make something feel done.",
    facts: [
      { value: "Frontend", label: "React & Vite" },
      { value: "Java", label: "mods & plugins" },
      { value: "Design", label: "art & UI" },
      { value: "Self-taught", label: "how I learned" },
    ],
    stack: [
      { name: "React", icon: "/icons/react.svg" },
      { name: "Vite", icon: "/icons/vite.svg" },
      { name: "JavaScript", icon: "/icons/javascript.svg" },
      { name: "Python", icon: "/icons/python.svg" },
      { name: "Java", icon: "/icons/java.svg" },
      { name: "Adobe Fresco", icon: "/icons/adobe-fresco.svg" },
      { name: "Ibis Paint", icon: "/icons/ibis-paint.svg" },
      { name: "Nomad Sculpt", icon: "/icons/nomad-sculpt.png" },
      { name: "CapCut", icon: "/icons/capcut.svg" },
      { name: "YouTube", icon: "/icons/youtube.svg" },
    ],
    desktop: {
      model: { x: 0.27, y: -0.02, scale: 0.96, turn: -14, tilt: 0.015, lift: 0 },
      camera: { x: 0.02, y: 0.05, z: 4.5, fov: 30 },
      light: { key: 2.05, fill: 0.72, hemi: 2.15, warm: 0.52 },
      pose: pose({
        headY: -0.1,
        headZ: 0.075,
        waistY: 0.035,
        armRZ: 2.35,
        armRX: -0.18,
        armRY: -0.12,
        armLZ: -0.08,
        legRZ: -0.03,
        legLZ: 0.02,
      }),
    },
    mobile: {
      model: { x: 0, y: -0.38, scale: 0.8, turn: -12, tilt: 0.01, lift: 0 },
      camera: { x: 0.02, y: 0.02, z: 4.72, fov: 30 },
      light: { key: 2.05, fill: 0.72, hemi: 2.15, warm: 0.52 },
      pose: pose({
        headY: -0.1,
        headZ: 0.075,
        waistY: 0.035,
        armRZ: 2.35,
        armRX: -0.18,
        armRY: -0.12,
        armLZ: -0.08,
        legRZ: -0.03,
        legLZ: 0.02,
      }),
    },
  },

  // Scene two: the character crosses to the left while the project book
  // turns its pages on the right. Leaf rotation is driven by the timeline.
  projects: {
    id: "projects",
    kicker: "selected work",
    title: "Projects",
    copy: "Some of the stuff I've made, from Minecraft plugins and mods to full websites.",
    hint: "scroll to turn the page",
    backgroundShiftVh: 2.6,
    items: [
      {
        title: "W4Cuts",
        slug: "w4cuts",
        category: "Website + Desktop app",
        description:
          "A video editor that gives you control over every single frame. It has a multi-track timeline, free keyframes, and AI you can use if you want it.",
        year: "2026",
        stack: ["Tauri", "React", "Vite"],
        accent: "#4db8ff",
        href: "https://w4cuts.vercel.app",
      },
      {
        title: "BloodlineSMP",
        slug: "bloodlinesmp",
        category: "Website + Minecraft mod/plugin",
        description:
          "A Minecraft plugin where every player gets a bloodline with its own abilities, plus a Fabric mod that shows your HUD, cooldowns and keybinds.",
        year: "2026",
        stack: ["Java", "Fabric", "Paper"],
        accent: "#f97316",
        href: "https://bloodlinesmp.vercel.app",
      },
      {
        title: "Playerbatch",
        slug: "playerbatch",
        category: "Minecraft mod",
        description:
          "A Fabric + Carpet mod for spawning and controlling large groups of fake players, with formations, kits and presets.",
        year: "2026",
        stack: ["Java", "Fabric", "Carpet"],
        accent: "#c2410c",
        href: "https://modrinth.com/mod/playerbatch",
      },
      {
        title: "MivqoChats",
        slug: "mivqochats",
        category: "Website",
        description:
          "A chat platform you can customize however you want, built as a Discord alternative with the features people keep asking for.",
        year: "2026",
        stack: ["React", "Next.js", "Supabase"],
        accent: "#06b6d4",
        href: "https://mivqochats.vercel.app",
      },
      {
        title: "AverynSMP",
        slug: "averynsmp",
        category: "Website + Minecraft server",
        description:
          "The website for my Minecraft survival series, with the world, the characters and the episodes.",
        year: "2026",
        stack: ["React", "Next.js"],
        accent: "#a855f7",
        href: "https://averynsmp.vercel.app",
      },
      {
        title: "WhiskyBot",
        slug: "whiskybot",
        category: "Website + Discord bot",
        description:
          "A public utility Discord bot, with a website for setup, commands and invite links.",
        year: "2026",
        stack: ["React", "Next.js"],
        accent: "#5865f2",
        href: "https://whiskybots.vercel.app",
      },
      {
        title: "Lite Pix",
        slug: "lite-pix",
        category: "Website",
        description:
          "Compress images right in your browser. We never store your files.",
        year: "2026",
        stack: ["React", "Vite"],
        accent: "#38bdf8",
        href: "https://litepix.vercel.app",
      },
      {
        title: "Thumbpeek",
        slug: "thumbpeek",
        category: "Website",
        description:
          "Download YouTube thumbnails at any size, without digging through sketchy, ad-packed sites.",
        year: "2026",
        stack: ["HTML", "CSS", "JS"],
        accent: "#ef4444",
        href: "https://thumbpeek.vercel.app",
      },
      {
        title: "MivqoGames",
        slug: "mivqogames",
        category: "Website",
        description: "A game hub full of quick browser games and little experiments.",
        year: "2026",
        stack: ["HTML", "CSS", "JS"],
        accent: "#f97316",
        href: "https://mivqogames.vercel.app",
      },
    ],
    desktop: {
      model: { x: -0.28, y: -0.02, scale: 0.92, turn: 16, tilt: -0.012, lift: 0 },
      camera: { x: -0.01, y: 0.05, z: 4.5, fov: 30 },
      light: { key: 2.05, fill: 0.72, hemi: 2.15, warm: 0.52 },
      pose: pose({
        headY: 0.14,
        headZ: -0.05,
        waistY: 0.05,
        armLZ: -1.05,
        armLX: 0.18,
        armLY: 0.04,
        armRZ: 0.14,
        armRX: -0.06,
        legRZ: -0.03,
        legLZ: 0.02,
      }),
    },
    mobile: {
      model: { x: -0.12, y: -0.4, scale: 0.68, turn: 12, tilt: -0.01, lift: 0 },
      camera: { x: 0.02, y: 0.02, z: 4.72, fov: 30 },
      light: { key: 2.05, fill: 0.72, hemi: 2.15, warm: 0.52 },
      pose: pose({
        headY: 0.14,
        headZ: -0.05,
        waistY: 0.05,
        armLZ: -1.05,
        armLX: 0.18,
        armLY: 0.04,
        armRZ: 0.14,
        armRX: -0.06,
        legRZ: -0.03,
        legLZ: 0.02,
      }),
    },
  },
};

export const HOME_JOINTS = [
  ["Head", "head"],
  ["Waist", "waist"],
  ["Right Arm", "armR"],
  ["Left Arm", "armL"],
  ["Right Leg", "legR"],
  ["Left Leg", "legL"],
];
