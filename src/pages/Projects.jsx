import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Glass, SegmentedControl } from "glisse";
import Markdown from "../components/Markdown";

const CATEGORIES = [
  { value: "all", label: "All projects" },
  { value: "websites", label: "Websites" },
  { value: "applications", label: "Applications" },
  { value: "discord-bots", label: "Discord bots" },
  { value: "minecraft", label: "Minecraft" },
  { value: "experiments", label: "Experiments" },
];

const COPY = {
  all: "Everything I've made, in one place.",
  websites: "Sites, landing pages, and little corners of the web.",
  applications: "Things with buttons, interfaces and an actual job to do.",
  "discord-bots": "Bots I built for servers (and a few inside jokes).",
  minecraft: "Server plugins, client mods, and the sites that go with them.",
  experiments: "Quick ideas, sketches, and things I was just curious about.",
};

// Remember: hero = 2x2, wide = 2x1, tall = 1x2, small = 1x1.
// This hero/wide/tall/small mix fills a 4x5 desktop grid, with two
// heroes leading the shelf and the smaller tiles filling the rest.
const RAW_PROJECTS = [
  {
    "title": "W4Cuts",
    "slug": "w4cuts",
    "category": "Website + Desktop app",
    "categories": [
      "websites",
      "applications",
      "experiments"
    ],
    "badge": "Website + Desktop app",
    "description": "The website for W4Cuts, a desktop video editor built around frame-level control. It has a multi-track timeline, free keyframes, effects, audio tools, real-time collaboration, and AI editing if you want it.",
    "userShort": "A video editor that lets you control every frame.",
    "quote": "Start free. Add AI when it's actually useful. Upgrade to Studio when your work needs more.",
    "features": [
      "Multi-track timeline with separate layers you can stack and composite",
      "Keyframes with precise easing, and they're always free",
      "Effects, transitions, titles, and Theme Studio",
      "Audio trimming, levelling and syncing down to the waveform",
      "Frame-by-frame scrubbing, cuts and color adjustments",
      "Edit the same timeline with your team in real time",
      "Optional AI editing and text-to-speech, or bring your own API key",
      "ThumbPeek integration for pulling in reference thumbnails"
    ],
    "details": [
      {
        "heading": "Editor",
        "body": "W4Cuts starts with a proper editing workspace: a fast multi-track timeline, separate layers for video, text and graphics, keyframes with easing, a library of effects and transitions, titles, Theme Studio, audio tools, and frame-level color control."
      },
      {
        "heading": "Editions",
        "body": "The free edition has everything you need to edit: unlimited projects, keyframes, effects, transitions, basic color and audio, and exporting. W4Cuts AI adds optional AI editing, text-to-speech, bring-your-own-key support, and credits. W4Cuts Studio adds tools for professional workflows and serious creators."
      },
      {
        "heading": "Collaboration",
        "body": "Invite your team into one project and edit the same timeline together in real time. You can see who's there, and trims, transitions and image keyframe animations are shared live."
      },
      {
        "heading": "Status",
        "body": "W4Cuts is still in development. Paid editions will open up as early access rolls out, and the previews on the site aren't final."
      }
    ],
    "longDescription": "## W4Cuts\n\nW4Cuts is a desktop video editor built with Tauri, designed around frame-level control for creators. This site introduces the editor, the editions, the optional AI tools, real-time collaboration and the ThumbPeek integration while early access opens up.\n\n### The editor\n\n- A multi-track timeline that stays fast even with tons of clips\n- Separate layers and compositing for video, text and graphics\n- Keyframes with precise easing, always free\n- Effects, transitions, titles and Theme Studio\n- Audio editing right down to the waveform\n- Frame-by-frame scrubbing, cutting and color adjustment\n\n### Quick to start\n\nNo maze of setup screens. Name your project, pick a format, and start editing. The site walks you through the five-step New Project flow, including FPS, aspect ratio, resolution and an optional description.\n\n### Editions\n\n- W4Cuts Free: the full editing foundation, with unlimited projects, keyframes, effects, transitions, basic color and audio, frame-by-frame editing and exporting\n- W4Cuts AI (₹500 / 30 days): everything in Free, plus AI video editing, AI text-to-speech, bring your own key, and a credit system\n- W4Cuts Studio (₹1000 / 30 days): everything in AI, plus pro workflow tools and premium creator features\n\n### AI as an extra\n\nAI sits on top of the same workspace. It's there when it helps and out of your way when it doesn't. You get assisted edits, generated voiceovers on your timeline, your own provider keys, and clear credit usage.\n\n### Collaboration and ThumbPeek\n\nTeams can edit one project together in real time, with live presence and shared changes on the timeline. ThumbPeek pulls thumbnails from creators on different platforms into the editor, so you can use them as reference or as a starting point.\n\n### Status\n\nW4Cuts is currently in development. Paid editions will open as early access rolls out, and previews aren't final.",
    "notes": "The site is live and collecting early access signups while I finish the desktop editor.",
    "stack": [
      "Tauri",
      "React",
      "Vite"
    ],
    "status": "in development",
    "year": "2026",
    "image": "/projects/w4cuts.png",
    "alt": "W4Cuts website home page",
    "size": "hero",
    "accent": "#4db8ff",
    "href": "https://w4cuts.vercel.app",
    "links": [
      {
        "label": "Visit W4Cuts",
        "href": "https://w4cuts.vercel.app"
      },
      {
        "label": "Get early access",
        "href": "https://w4cuts.vercel.app/#waitlist"
      },
      {
        "label": "Join Discord",
        "href": "https://discord.gg/dRtTMWwbd"
      }
    ]
  },
  {
    "title": "BloodlineSMP",
    "slug": "bloodlinesmp",
    "category": "Website + Minecraft mod/plugin",
    "categories": [
      "websites",
      "minecraft"
    ],
    "badge": "Website + Minecraft mod/plugin",
    "description": "A Minecraft plugin that gives every player a bloodline with its own abilities, plus a Fabric companion mod that shows the HUD, cooldowns, keybinds and live feedback.",
    "userShort": "A plugin that gives you traits with abilities, like a fireball on command, and more.",
    "quote": "The plugin runs the gameplay: bloodline rolls, abilities, passives, items, crafting and progression.",
    "features": [
      "Ability HUD with icons, cooldown overlays, active-ability timers and popup messages",
      "Rebindable keybinds for all five ability slots",
      "HUD editor (default key I): drag and resize the status bar and each ability box",
      "Auto-connect server list (default key O): saved servers hook into the bloodline system automatically",
      "Mod Menu support, with its own settings screen",
      "Colored popups for ability feedback, level changes and server messages"
    ],
    "details": [
      {
        "heading": "Client mod",
        "body": "The Fabric companion mod adds the custom HUD, ability icons, cooldown overlays, rebindable keybinds, the HUD editor, the auto-connect server list, Mod Menu settings, and colored feedback popups."
      },
      {
        "heading": "Server plugin",
        "body": "The plugin handles bloodline assignment, abilities, passives, items, crafting and progression. You can configure the roll chances, upgrade and trait potions, death penalties, grace periods, game modes and disabled areas."
      },
      {
        "heading": "Supported versions",
        "body": "The client mod supports Minecraft 26.2, 1.21.11 and 1.16.x. The server plugin supports Paper 1.20.x to 26.2. You'll need Fabric Loader and Fabric API."
      }
    ],
    "longDescription": "## Bloodline SMP Client Mod\n\nBloodline SMP Client Mod is the companion mod for the Bloodline SMP server. It adds the custom HUD, ability icons, cooldown overlays, rebindable keybinds and live syncing that the bloodline system needs on the client side.\n\nI made this mod specifically for Bloodline SMP, so it isn't meant to be a standalone content mod. It shows your active bloodline and level, which abilities are locked or unlocked, and the extra client-side feedback the server plugin can't draw by itself. Servers can choose to require it. Players without it can still use the normal plugin controls.\n\n### Features\n\n- Ability HUD with icons, cooldown overlays, active-ability timers and popup messages\n- Rebindable keybinds for all five ability slots\n- HUD editor (default I): drag and resize the status bar and each ability box\n- Auto-connect server list (default O): saved servers hook into the bloodline system automatically\n- Mod Menu support with a settings screen\n- Colored popups for ability feedback, level changes and server messages\n\n### Supported versions\n\nMinecraft 26.2, 1.21.11 and 1.16.x. Requires Fabric Loader and Fabric API.\n\n## Bloodline SMP Server Plugin\n\nThe Bloodline SMP plugin runs the gameplay: bloodline assignment, abilities, passives, items, crafting and progression. It works on Paper 1.20.x to 26.2. Drop the jar into your plugins folder and restart.\n\n### How it works\n\n- First join: every player rolls a random bloodline, using weighted chances you can change in the config. By default, Raiju, Otzi and Hera are rarer than the others.\n- Upgrade Potions: raise your bloodline's level, up to level 5. They drop when a player dies.\n- Trait Potions: switch you to a different bloodline and store a level. You can craft them, or they drop on death.\n- Death penalty: each death costs levels (1 by default, set with `death.level-loss`). You never lose your last level. If you die on your last level, you only drop a Trait Potion.\n- Grace period: admins can start a timed no-PvP window with `/gracestart`.\n- Two gameplay modes, public and scripted. The mode changes the fifth ability of Spartan and Voider.\n- Disabled worlds and areas: turn bloodline gameplay off in specific worlds, or mark areas where abilities don't work.\n\n## Bloodlines\n\nAbilities unlock as you level up, up to five slots.\n\n### Aqua\n\n**Theme:** water control, pressure, mobility\n\n**Passive:** Water Breathing, Strength and Dolphin's Grace while you're in water. Strength grows with your level.\n\n**Abilities:** Water Dash, Suffocation Curse, Tidal Surge\n\nAqua is all about movement, pressure and fighting with water. It's the weakest bloodline in a straight PvP fight, but it can still be dangerous if you use control and positioning well.\n\n### Earthian\n\n**Theme:** tanking, destruction, terrain control\n\n**Passive:** Permanent Resistance, less knockback and fall damage, and Regeneration after standing still for 20 seconds. Resistance gets stronger at level 5.\n\n**Abilities:** Ground Slam, Root Trap, Worldbreaker, Obsidian Cage, Consume\n\nEarthian is built for area pressure, durability and controlling the battlefield. It can trap, push around and overwhelm enemies with terrain-based abilities.\n\n### Spartan\n\n**Theme:** fire, rage, aggression\n\n**Passive:** Permanent Fire Resistance, plus Strength at level 5.\n\n**Abilities:** Fireball, Flaming Hands, Hell Domain, Flame Barrier, and either Inferno Rush or Crimson Domain depending on the server mode\n\nSpartan is a hard-hitting offensive bloodline built on fire, pressure and head-on fighting. It rewards aggressive play and big engages.\n\n### Voider\n\n**Theme:** control, fear, movement, disruption\n\n**Passive:** Invisibility while in the End, and Night Vision from level 4.\n\n**Abilities:** Void Blink, Void Control, Darkened, Enderman Guard, and either Void Collapse or Void Domain depending on the server mode\n\nVoider is all about control and high-impact utility. It has great movement, great disruption, and some of the most dangerous abilities in the whole Bloodline SMP system.\n\n### Raiju\n\n**Theme:** lightning, speed, area denial\n\n**Passive:** Permanent Speed I.\n\n**Abilities:** Lightning Strike, Dash, Electric Shock, Electric Charges, Electro Dash\n\nRaiju is a fast lightning bloodline built on chain damage and non-stop pressure. You're always at Speed I, and your kit mixes burst area damage with a brutal dash that leaves a damaging lightning trail behind you.\n\n### Otzi\n\n**Theme:** ice, crowd control, terrain manipulation\n\n**Passive:** none\n\n**Abilities:** Freeze, Freezing Aura, Slippery Field\n\nOtzi is a pure control bloodline. It has no passive, and all its power goes into locking enemies down. It can freeze one target in place, cover an area in slowing effects, or turn the ground into a sliding ice field that wrecks everyone's positioning.\n\n### Hera\n\n**Theme:** air, mobility, crowd manipulation\n\n**Passive:** Double jump, and no fall damage from up to 10 blocks.\n\n**Abilities:** Updraft, Flight, Dash, Wind Control, Gravity Pull\n\nHera is an air bloodline that's all about mobility and moving enemies around. You get a double jump and temporary Creative flight, and later abilities let you launch, pull or take control of enemies to decide how a fight plays out.\n\n### Universal/Omni\n\n**Theme:** hybrid, versatility\n\n**Passive:** Weaker versions of the Aqua, Spartan, Earthian and Voider passives, plus a random level 1 potion effect that changes every day.\n\n**Abilities:** Rift Dash, Blood Fusion, Ascension\n\nUniversal/Omni is a mix of Aqua, Earthian, Spartan and Voider.\n\n## Reference\n\n<details>\n<summary>Crafting Trait Potions</summary>\n\nEach Trait Potion recipe needs two Upgrade Potions plus two of a bloodline-specific item. All of these can be changed in `crafting` in the config.\n\n| Bloodline | Item |\n|---|---|\n| Aqua | Water Bucket |\n| Earthian | Dirt |\n| Hera | Breeze Rod (a Feather on servers older than 1.21) |\n| Otzi | Blue Ice |\n| Raiju | Rabbit Foot |\n| Spartan | Blaze Powder |\n| Voider | Ender Pearl |\n\n</details>\n\n<details>\n<summary>Commands</summary>\n\n| Command | What it does | Permission |\n|---|---|---|\n| `/bloodline` | Opens the Bloodline menu | everyone |\n| `/ability1` to `/ability5` | Trigger your abilities (for players without the client mod) | everyone |\n| `/removearea` | Removes a no-abilities area you're standing in | everyone |\n| `/bloodlineadmin` | Opens the admin panel | admin panel list |\n| `/bloodlinereload` | Reloads the config | `bloodline.reload` |\n| `/gracestart`, `/gracestop`, `/gracetimeset` | Control the grace period | `bloodline.grace` |\n| `/blooddomainwand` | Gives or saves the Blood Domain Wand | op |\n| `/bloodlinetest` | Testing commands | op |\n\n</details>\n\n<details>\n<summary>PlaceholderAPI placeholders</summary>\n\nIf PlaceholderAPI is installed, the plugin adds `%bloodline_...%` placeholders. In the table, `<bloodline>` is one of `aqua`, `earthian`, `spartan`, `voider`, `raiju`, `otzi`, `hera` or `universal`. Times are in milliseconds.\n\n**Bloodline info**\n\n| Placeholder | Returns |\n|---|---|\n| `%bloodline_uuid%` | The player's UUID |\n| `%bloodline_active%` | Active bloodline key, for example `AQUA` (empty if none) |\n| `%bloodline_active_name%` | Active bloodline name, for example `Aqua` (`None` if none) |\n| `%bloodline_active_level%` | Active bloodline level (`0` if none) |\n| `%bloodline_level_<bloodline>%` | The player's level in that bloodline |\n| `%bloodline_owns_<bloodline>%` | `true` or `false`: the player owns that bloodline |\n| `%bloodline_is_<bloodline>%` | `true` or `false`: that bloodline is the active one |\n| `%bloodline_list%` | All bloodline names, separated by commas |\n| `%bloodline_count%` | Number of bloodlines |\n| `%bloodline_exists_<bloodline>%` | `true` or `false`: that bloodline exists |\n| `%bloodline_all_base_maxed%` | `true` or `false`: every base bloodline is at max level |\n| `%bloodline_fresh_assignment%` | `true` or `false`: a new bloodline roll is pending |\n| `%bloodline_omni_blade_locked%` | `true` or `false`: Omni Blade spectator lock |\n\n**Cooldowns**\n\n| Placeholder | Returns |\n|---|---|\n| `%bloodline_cooldown_<key>%` | Time when that cooldown ends (`0` if none) |\n| `%bloodline_cooldown_remaining_<key>%` | Time left on that cooldown (`0` if ready) |\n\nThe cooldown key is the ability's internal key, for example `voider.void_collapse`.\n\n**Ability states**\n\n| Placeholder | Returns |\n|---|---|\n| `%bloodline_spartan_flaming_hands%` | `true` or `false`: Flaming Hands is active |\n| `%bloodline_spartan_flaming_hands_remaining%` | Time left on Flaming Hands |\n| `%bloodline_spartan_flaming_hands_until%` | Time when Flaming Hands ends |\n| `%bloodline_spartan_cursed%` | `true` or `false`: the player is cursed |\n| `%bloodline_spartan_cursed_remaining%` | Time left on the curse |\n| `%bloodline_spartan_cursed_until%` | Time when the curse ends |\n| `%bloodline_spartan_cursed_by%` | UUID of the player who cursed them |\n| `%bloodline_void_send_charges%` | Void charges |\n| `%bloodline_void_send_last_recharge%` | Time of the last charge refill |\n| `%bloodline_void_daily_effect%` | Today's random potion effect (empty if none) |\n| `%bloodline_void_daily_effect_assigned%` | Time the daily effect was rolled |\n\n</details>\n\n<details>\n<summary>Full config.yml</summary>\n\n```yaml\nmode: public\n\nadmin-mode: false\n\nrecipe-book:\n  force-discover-all:\n    enabled: false\n    join-delay-ticks: 40\n    reload-delay-ticks: 20\n\nworlds:\n  enabled: false\n  disabled:\n    - hub\n\ngrace:\n  default-seconds: 300\n\nauto-update:\n  enabled: false\n  github-release-api: \"https://api.github.com/repos/w4whiskerss/bloodline-smp/releases/latest\"\n  asset-prefix: \"bloodline-smp-\"\n\ntesting:\n  enable-test-commands: true\n\nadmin-panel:\n  enabled: true\n  allowed-usernames:\n    - your_name_here\n\nfirst-join-selection:\n  chances:\n    aqua: 25.0\n    earthian: 25.0\n    spartan: 25.0\n    raiju: 12.5\n    otzi: 12.5\n    hera: 12.5\n    voider: 25.0\n\ndiscord-webhook:\n  enabled: false\n  mode: webhook\n  url: \"\"\n  bot-token: \"\"\n  channel-id: \"\"\n\nclient-mod:\n  enabled: true\n  required: true\n  timeout-seconds: 15\n  debug: false\n\ndeath:\n  # levels lost on each death (minimum level 1 is kept); 0 = no level loss\n  level-loss: 1\n\ndrops:\n  trait-potion-chance: 0.25\n  # on a player's last level (level 1) a death only drops a trait potion, with this chance (1.0 = always)\n  last-level-trait-potion-chance: 1.0\n  blood-drop-chance: 0.08\n  mob-blood-drop-chance: 0.025\n\nbloodlines:\n  aqua:\n    water-strength-amplifier-per-level: 0\n    dolphins-grace-amplifier-at-level-5: 0\n    water-dash:\n      cooldown-seconds: 60\n      cooldown-reduction-per-level: 3\n      water-strength: 1.7\n      land-strength: 1.05\n      strength-per-level: 0.08\n      hit-radius: 1.3\n      hit-radius-per-level: 0.06\n      damage: 3.0\n      damage-per-level: 0.45\n      knockback: 0.9\n      knockback-per-level: 0.05\n    suffocation-curse:\n      duration-seconds: 7\n      duration-seconds-per-level: 0\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 8\n      range: 18.0\n      range-per-level: 1.0\n      damage-per-second: 0.65\n      damage-per-second-per-level: 0.2\n      air-loss-per-second: 25\n      slowness-amplifier-at-level-5: 1\n    tidal-surge:\n      duration-seconds: 8\n      duration-seconds-per-level: 1\n      cooldown-seconds: 300\n      cooldown-reduction-per-level: 10\n      radius: 4.0\n      radius-per-level: 0.25\n      damage: 2.5\n      damage-per-level: 0.45\n      knockback: 0.95\n      knockback-per-level: 0.05\n      strength-amplifier-at-level-5: 1\n      speed-amplifier-at-level-5: 0\n      dolphins-grace-amplifier-at-level-5: 0\n      teleport-water-world:\n        enabled: false\n        world-name: \"bloodline_aqua_realm\"\n        spawn-y: 65\n\n  spartan:\n    passive:\n      strength-amplifier-at-level-5: 0\n    fireball:\n      cooldown-seconds: 120\n      cooldown-reduction-per-level: 6\n      hold-seconds: 12\n      speed: 1.35\n      explosion-power: 1.35\n      speed-per-level: 0.06\n      explosion-power-per-level: 0.18\n    flaming-hands:\n      duration-seconds: 25\n      duration-seconds-per-level: 3\n      burn-seconds: 8\n      burn-seconds-per-level: 2\n      damage-per-second: 0.65\n      damage-per-second-per-level: 0.18\n      cooldown-seconds: 600\n      cooldown-reduction-per-level: 20\n    hell-dominion:\n      duration-seconds: 8\n      duration-seconds-per-level: 1\n      cooldown-seconds: 300\n      cooldown-reduction-per-level: 10\n      strength-amplifier-at-level-5: 1\n      speed-amplifier-at-level-5: 0\n      aura-radius: 3.5\n      aura-radius-per-level: 0.15\n      aura-damage-per-second: 0.65\n      aura-damage-per-second-per-level: 0.15\n      hit-burn-seconds: 4\n      hit-burn-seconds-per-level: 0\n      nether-send-radius: 4.0\n      nether-send-max-targets: 1\n      nether-send-preferred-y: 80\n      teleport-fire-world:\n        enabled: false\n        world-name: \"bloodline_spartan_realm\"\n        spawn-y: 80\n\n  earthian:\n    passive:\n      regen-after-seconds: 20\n      regen-after-seconds-reduction-per-level: 2\n      knockback-multiplier: 0.6\n      knockback-multiplier-improvement-per-level: 0.05\n      fall-damage-multiplier: 0.5\n      fall-damage-multiplier-improvement-per-level: 0.05\n      resistance-amplifier-at-level-5: 1\n    ground-slam:\n      launch-power: 1.9\n      launch-power-per-level: 0.12\n      slam-gravity: 1.6\n      radius: 4.5\n      radius-per-level: 0.35\n      damage: 5.0\n      damage-per-level: 1.0\n      damage-per-fall-block: 0.6\n      cooldown-seconds: 90\n      cooldown-reduction-per-level: 8\n    root-trap:\n      radius: 5.0\n      radius-per-level: 0.35\n      duration-ticks: 100\n      duration-ticks-per-level: 10\n      slowness-amplifier-at-level-5: 4\n      mining-fatigue-amplifier-at-level-5: 2\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 15\n    worldbreaker:\n      duration-seconds: 8\n      duration-seconds-per-level: 1\n      cooldown-seconds: 300\n      cooldown-reduction-per-level: 12\n      radius: 12.0\n      radius-per-level: 0.9\n      damage: 12.0\n      damage-per-level: 1.2\n      knockback: 2.0\n      knockback-per-level: 0.12\n      resistance-amplifier-at-level-5: 1\n      slow-amplifier-at-level-5: 2\n      tnt-count: 8\n      tnt-count-per-level: 1\n      tnt-spawn-radius: 4.0\n      tnt-spawn-radius-per-level: 0.35\n      tnt-fuse-ticks: 32\n      explosion-power: 4.0\n      explosion-power-per-level: 0.45\n\n  raiju:\n    lightning-strike:\n      radius: 10.0\n      damage: 5.0\n      damage-per-level: 0.75\n      cooldown-seconds: 60\n      cooldown-reduction-per-level: 4\n    dash:\n      strength: 1.8\n      strength-per-level: 0.08\n      cooldown-seconds: 25\n      cooldown-reduction-per-level: 2\n    electric-shock:\n      range: 18.0\n      duration-ticks: 80\n      damage: 4.0\n      damage-per-level: 0.5\n      cooldown-seconds: 90\n      cooldown-reduction-per-level: 5\n    electric-charges:\n      radius: 10.0\n      damage: 3.0\n      cooldown-seconds: 300\n      cooldown-reduction-per-level: 0\n    electro-dash:\n      duration-seconds: 12\n      strength: 2.1\n      trail-damage: 2.0\n      cooldown-seconds: 120\n      cooldown-reduction-per-level: 0\n\n  otzi:\n    freeze:\n      range: 18.0\n      duration-seconds: 5\n      cooldown-seconds: 90\n      cooldown-reduction-per-level: 5\n    freezing-aura:\n      radius: 10.0\n      duration-seconds: 15\n      cooldown-seconds: 120\n      cooldown-reduction-per-level: 5\n    slippery-field:\n      radius: 10.0\n      duration-seconds: 10\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 8\n\n  hera:\n    double-jump:\n      max-per-minute: 3\n      window-seconds: 60\n    updraft:\n      radius: 10.0\n      power: 1.5\n      cooldown-seconds: 90\n      cooldown-reduction-per-level: 5\n    flight:\n      duration-seconds: 30\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 8\n    dash:\n      strength: 2.2\n      cooldown-seconds: 45\n      cooldown-reduction-per-level: 3\n    control:\n      range: 18.0\n      duration-seconds: 5\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 8\n    attract:\n      radius: 10.0\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 8\n\n  voider:\n    # Only enforced in scripted mode. In public mode Voider can be rolled/used by everyone.\n    owner-username: \"W4Whiskers\"\n    passive:\n      amplifier-at-level-5: 1\n    void-blink:\n      cooldown-seconds: 45\n      cooldown-reduction-per-level: 3\n      distance: 12.0\n      distance-per-level: 1.0\n      follow-up-window-seconds: 3\n      bonus-damage: 6.0\n      bonus-damage-per-level: 1.25\n      knockback: 1.2\n      knockback-per-level: 0.12\n      invisibility-seconds: 6\n      invisibility-seconds-per-level: 1\n    darkened:\n      radius: 50.0\n      duration-seconds: 5\n      cooldown-seconds: 240\n      cooldown-reduction-per-level: 10\n    void-control:\n      range: 30.0\n      range-per-level: 2.0\n      duration-seconds: 5\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 10\n\n  universal:\n    rift-dash:\n      cooldown-seconds: 45\n      cooldown-reduction-per-level: 3\n    blood-fusion:\n      cooldown-seconds: 240\n      cooldown-reduction-per-level: 10\n      duration-seconds: 8\n    ascension:\n      cooldown-seconds: 360\n      cooldown-reduction-per-level: 15\n      duration-seconds: 10\n\n# Craftable potions (ported from the Craftorithm recipes bloodline_*_trait_potion / bloodline_upgrade_potion).\n# Apply with /bloodlinereload.\n#\n# Trait potion (3x3 crafting table):     Upgrade potion (3x3 crafting table):\n#   D  B  D                                X  L  X\n#   P  E  P                                L  E  L\n#   S  D  S                                X  L  X\n# D diamond, B blaze rod, E ender eye, P base ingredient, S the bloodline specific item below,\n# X experience bottle, L lapis lazuli.\ncrafting:\n  enabled: true\n  trait-potion:\n    enabled: true\n    # Level stored on a crafted trait potion (1-5).\n    result-level: 1\n    # What the two 'P' slots need. 'upgrade_potion' = this plugin's Upgrade Potion,\n    # or any vanilla material name (e.g. DIAMOND, NETHER_STAR).\n    base-ingredient: upgrade_potion\n    # The two 'S' slots, per bloodline. Every bloodline needs a different item.\n    ingredients:\n      aqua: WATER_BUCKET\n      earthian: DIRT\n      hera: BREEZE_ROD\n      otzi: BLUE_ICE\n      raiju: RABBIT_FOOT\n      spartan: BLAZE_POWDER\n      voider: ENDER_PEARL\n  upgrade-potion:\n    enabled: true\n```\n\n</details>",
    "notes": "",
    "stack": [
      "Java",
      "Fabric",
      "Paper"
    ],
    "status": "ongoing",
    "year": "2026 (April 4, 2026)",
    "image": "/projects/bloodlinesmp.png",
    "alt": "BloodlineSMP cover art",
    "size": "hero",
    "accent": "#f97316",
    "href": "https://bloodlinesmp.vercel.app",
    "links": [
      {
        "label": "Visit website",
        "href": "https://bloodlinesmp.vercel.app"
      },
      {
        "label": "View on Modrinth",
        "href": "https://modrinth.com/plugin/bloodlinesmp"
      },
      {
        "label": "Join Discord",
        "href": "https://discord.gg/mYSNEaDY7d"
      }
    ]
  },
  {
    "title": "VAULT LAUNCHER",
    "slug": "vault-launcher",
    "category": "Website",
    "categories": [
      "websites"
    ],
    "badge": "Website",
    "description": "A Minecraft-styled website for a launcher made by Itzblobbo, using assets from CCVault (credit included). I made it for free.",
    "userShort": "A website for a Minecraft launcher that I made for a client.",
    "quote": "An early project, made for free in three days, as a Minecraft-styled home for the launcher.",
    "features": [
      "Download the launcher",
      "Join the Discord server",
      "Music player",
      "Smooth animations"
    ],
    "details": [
      {
        "heading": "Site",
        "body": "A Minecraft-styled website for a launcher made by Itzblobbo, using assets from CCVault with credit added."
      },
      {
        "heading": "What it includes",
        "body": "A launcher download, a link to the Discord server, a music player, and some nice animations."
      }
    ],
    "longDescription": "A Minecraft-styled website for a Minecraft launcher made by Itzblobbo. It uses assets from CCVault, and I made it for free with credit added.",
    "notes": "This was an early project, so it's a bit rough. I made it for free and built it in 3 days.",
    "stack": [
      "HTML",
      "CSS",
      "JavaScript"
    ],
    "status": "live | finished",
    "year": "2026",
    "image": "/projects/vault-launcher.png",
    "alt": "VAULT LAUNCHER cover art",
    "size": "wide",
    "accent": "#ff9a3d",
    "href": "https://vaultlauncher.vercel.app",
    "links": [
      {
        "label": "Visit website",
        "href": "https://vaultlauncher.vercel.app"
      }
    ]
  },
  {
    "title": "MivqoChats",
    "slug": "mivqochats",
    "category": "Website + Experiment",
    "categories": [
      "websites",
      "experiments"
    ],
    "badge": "Website + Experiment",
    "description": "MivqoChats is a chat platform I'm building as a Discord alternative. It has the features people keep asking for that never get made, and customization isn't stuck behind a paywall.",
    "userShort": "A free Discord alternative with more of the features people ask for, and more customization.",
    "features": [
      "Free avatars, profiles, decorations and themes",
      "Free animated profile pictures",
      "Built around what the community asks for"
    ],
    "details": [],
    "longDescription": "MivqoChats is where you and your friends can make servers and group chats, hop on calls, visit other communities, and share your screen, gameplay, screenshots, images and videos. It's all free, and supporting me is totally optional.",
    "notes": "This is a work in progress, and I'm working on it constantly.",
    "stack": [
      "React",
      "Next.js",
      "Supabase"
    ],
    "status": "live | ongoing",
    "year": "2026",
    "image": "/projects/mivqochats.png",
    "alt": "MivqoChats cover art",
    "size": "tall",
    "accent": "#06b6d4",
    "href": "https://mivqochats.vercel.app",
    "links": [
      {
        "label": "Visit MivqoChats",
        "href": "https://mivqochats.vercel.app"
      }
    ]
  },
  {
    "title": "Playerbatch",
    "slug": "playerbatch",
    "category": "Minecraft mod",
    "categories": [
      "minecraft"
    ],
    "badge": "Minecraft mod",
    "description": "A lightweight Fabric + Carpet mod for spawning, managing and controlling big groups of fake players, with batch spawning, formations, kits, presets and testing tools.",
    "userShort": "A mod that lets you spawn fake players and make them fight, move and do things for you.",
    "quote": "My first ever Minecraft mod, made for my comeback video on YouTube.",
    "features": [
      "Spawn lots of bots at once",
      "Fight them",
      "Make them do stuff for you"
    ],
    "details": [
      {
        "heading": "Mod",
        "body": "Built on Carpet Mod's fake player system, with batch spawning, bulk selection, formations, reusable kits and combat presets, queue-based spawning, and built-in testing commands."
      },
      {
        "heading": "Use cases",
        "body": "Server stress testing, PvP practice, automation experiments, technical Minecraft setups, big fake-player scenes, setting up arenas and events, and testing AI or movement."
      },
      {
        "heading": "Requirements",
        "body": "Fabric Loader, Fabric API, Carpet Mod and Java 21. Sodium is recommended if you're running a lot of bots."
      }
    ],
    "longDescription": "## PlayerBatch\n\nPlayerBatch is a lightweight Minecraft mod for Fabric + Carpet that lets you spawn, manage and control big groups of fake players with a much cleaner set of commands.\n\nInstead of typing the same fake-player command over and over, PlayerBatch gives you batch spawning, selection tools, kits, presets, formations and testing utilities. It's useful for PvP practice, server testing, automation, technical builds and large scenes.\n\n### Features\n\n- Spawn lots of fake players at once\n- Built on Carpet Mod's fake player system\n- Built-in formations like `circle`, `filled_circle`, `dense`, `square` and more\n- Select bots in bulk and control them together\n- Save and reuse kits\n- Save and reuse combat presets\n- Built-in testing commands for movement, healing and full system checks\n- Extendable through PlayerBatch-ExtAPI\n- Queue-based spawning to cut down on lag spikes\n\n### Requirements\n\nFabric Loader, Fabric API, Carpet Mod and Java 21\n\n### Example usage\n\n`/pb spawn 100`\n\n### Command structure\n\n`/pb spawn <amount>`\n\n`/pb spawn <amount> {name1,name2,...} <formation> <arguments>`\n\n### Examples\n\n`/pb spawn 50`\n\n`/pb spawn 128 dense`\n\n`/pb spawn 20 {Alpha,Beta,Gamma} circle -diamondarmor -diamondtools`\n\n`/pb spawn 12 random kit{ranked} -blocks{cobblestone*64}`\n\nThis spawns the number of fake players you ask for using Carpet's system, then applies PlayerBatch's formations, gear and controls.\n\n### Use cases\n\nServer stress testing, PvP bot practice, automation experiments, technical Minecraft setups, large fake-player scenes, arena and event setup, and AI and movement testing.\n\n### Performance tip\n\nLots of bots can be heavy on your game. I recommend installing Sodium to help.\n\n### Community and support\n\nJoin the Discord server for updates, help and chatting.\n\n### Author\n\nMade by W4Whiskers\n\n## Command reference\n\n### Spawning\n```text\n/pb spawn <count>\n/pb spawn <count> <setup>\n```\n\n### Selection\n```text\n/pb wand\n/pb selection all\n/pb selection range <distance>\n/pb selection count <number>\n/pb selection list\n/pb selection clear\n```\n\n### Actions / Control\n```text\n/pb run <action>\n/pb target look <player>\n/pb teleport selected <direction> <block>\n/pb repair tags\n```\n\n### Kits / Presets\n```text\n/pb kits save <name>\n/pb kits load <name>\n/pb kits self <name>\n/pb kits list\n\n/pb presets combat <count> [options]\n/pb presets save <name> combat <count> <options>\n/pb presets use <name> [count]\n/pb presets list\n```\n\n### Testing / Utility\n```text\n/pb test all\n/pb test goto coords <x> <y> <z>\n/pb test goto entity <target>\n/pb test heal\n/pb cancel\n```",
    "notes": "This is my first ever Minecraft mod. I made it for my comeback video on YouTube.",
    "stack": [
      "Java",
      "Fabric",
      "Carpet"
    ],
    "status": "live | finished | archived",
    "year": "first build March 16, 2026",
    "image": "/projects/playerbatch.png",
    "alt": "Playerbatch cover art",
    "size": "small",
    "accent": "#c2410c",
    "href": "https://modrinth.com/mod/playerbatch",
    "links": [
      {
        "label": "View on Modrinth",
        "href": "https://modrinth.com/mod/playerbatch"
      },
      {
        "label": "Bot website",
        "href": "https://playercommander.vercel.app/"
      },
      {
        "label": "Wiki",
        "href": "https://playerbatch-wiki.vercel.app/"
      },
      {
        "label": "Join Discord",
        "href": "https://discord.gg/NjZg46TRmf"
      }
    ]
  },
  {
    "title": "AverynSMP",
    "slug": "averynsmp",
    "category": "Website + Minecraft server",
    "categories": [
      "websites",
      "minecraft"
    ],
    "badge": "Website + Minecraft server",
    "description": "A Minecraft-themed website for the server I use to film scenes for my YouTube series, in the same style as UnstableSMP.",
    "userShort": "A website for a Minecraft server show, like UnstableSMP.",
    "features": [
      "Features the creators and their YouTube channels",
      "Shows you how to join",
      "Answers frequently asked questions",
      "Available in multiple languages",
      "Join the Discord server"
    ],
    "details": [],
    "longDescription": "A Minecraft-themed website for the Minecraft server I made to film scenes for my YouTube series, similar to UnstableSMP.",
    "notes": "",
    "stack": [
      "React",
      "Next.js"
    ],
    "status": "live | ongoing",
    "year": "2026",
    "image": "/projects/averynsmp.png",
    "alt": "AverynSMP cover art",
    "size": "wide",
    "accent": "#a855f7",
    "href": "https://averynsmp.vercel.app",
    "links": [
      {
        "label": "Visit AverynSMP",
        "href": "https://averynsmp.vercel.app"
      }
    ]
  },
  {
    "title": "Thumbpeek",
    "slug": "thumbpeek",
    "category": "Website",
    "categories": [
      "websites"
    ],
    "badge": "Website",
    "description": "A website where you can download YouTube thumbnails in any ratio and any quality, with no sketchy ad-filled sites involved.",
    "userShort": "Paste in a YouTube link and grab its thumbnail.",
    "features": [
      "Download YouTube thumbnails",
      "In any quality",
      "In any ratio"
    ],
    "details": [],
    "longDescription": "A website where you can download thumbnails in any ratio and any quality, without the sketchy ad-filled sites.",
    "notes": "This website is not affiliated with, endorsed by, or associated with YouTube or Google LLC. YouTube is a trademark of Google LLC. All thumbnails come from publicly available YouTube URLs.",
    "stack": [
      "HTML",
      "CSS",
      "JS"
    ],
    "status": "live | finished",
    "year": "2026",
    "image": "/projects/thumbpeek.png",
    "alt": "Thumbpeek cover art",
    "size": "small",
    "accent": "#ef4444",
    "href": "https://thumbpeek.vercel.app",
    "links": [
      {
        "label": "Visit Thumbpeek",
        "href": "https://thumbpeek.vercel.app"
      }
    ]
  },
  {
    "title": "Lite Pix",
    "slug": "lite-pix",
    "category": "Website",
    "categories": [
      "websites"
    ],
    "badge": "Website",
    "description": "Make your images smaller without losing quality. Most of the work happens right in your browser. If a feature does need our server, your image is only processed and then deleted, never saved.",
    "userShort": "Compress your images in seconds without losing quality.",
    "features": [
      "Compress images",
      "Convert formats",
      "Resize",
      "Remove metadata"
    ],
    "details": [],
    "longDescription": "Make your images smaller without losing quality. Most of the work happens in your browser, and we never store your images. If a feature needs our server, it processes the image and deletes it right away.",
    "notes": "### Do you store my images?\n\nNo. Most compression happens right in your browser using the HTML5 Canvas API and WebAssembly, so your images stay on your device. A few advanced features need our server, and in that case your image is only processed and then deleted straight away. We never save it. When you close the tab, everything is gone, with no traces left behind.\n\n### Which formats work?\n\nLitePix accepts PNG, JPG/JPEG, WebP, AVIF and GIF (first frame only) as input. You can export to PNG, JPG, WebP or AVIF. I recommend WebP for the best balance of quality and file size.\n\n### How does it work?\n\nWe use your browser's built-in Canvas API to redraw the image at the quality and format you pick. For some advanced features, like progressive JPEG encoding, we use a server-side API powered by Sharp on our secure infrastructure. It processes your image and deletes it right after, and nothing is kept.\n\n### Are there any limits?\n\nEach image can be up to 50MB. There's no hard limit on how many files you can do at once, but I'd stick to around 20 at a time so your browser doesn't struggle.\n\n### Can I use the results however I want?\n\nYes! LitePix never adds watermarks, and your processed images are still yours. Use them for personal or commercial projects, and no credit is needed.\n\n### Will I lose quality?\n\nLossy compression (the default) makes files smaller by removing detail your eyes are least likely to notice. At higher quality settings (80-95%), you'll barely see a difference. There's also a lossless mode for PNG that keeps every pixel exactly as it was.",
    "stack": [
      "React",
      "Vite"
    ],
    "status": "live | finished",
    "year": "2026",
    "image": "/projects/lite-pix.png",
    "alt": "Lite Pix cover art",
    "size": "small",
    "accent": "#38bdf8",
    "href": "https://litepix.vercel.app",
    "links": [
      {
        "label": "Visit Lite Pix",
        "href": "https://litepix.vercel.app"
      }
    ]
  },
  {
    "title": "WhiskyBot",
    "slug": "whiskybot",
    "category": "Website + Discord bot",
    "categories": [
      "websites",
      "discord-bots"
    ],
    "badge": "Website + Discord bot",
    "description": "A public utility Discord bot.",
    "userShort": "A public utility Discord bot.",
    "features": [
      "Tickets and modmail",
      "Welcome messages",
      "AI assistant",
      "Question of the Day",
      "Partnership system",
      "Logs",
      "Giveaways"
    ],
    "details": [],
    "longDescription": "A public utility Discord bot for tickets, modmail, welcomes, logs, giveaways and more.",
    "notes": "",
    "stack": [
      "React",
      "Next.js"
    ],
    "status": "live | ongoing",
    "year": "2026",
    "image": "/projects/whiskybot.png",
    "alt": "WhiskyBot cover art",
    "size": "wide",
    "accent": "#5865f2",
    "href": "https://whiskybots.vercel.app",
    "links": [
      {
        "label": "Visit WhiskyBot",
        "href": "https://whiskybots.vercel.app"
      }
    ]
  },
  {
    "title": "MivqoGames",
    "slug": "mivqogames",
    "category": "Website",
    "categories": [
      "websites"
    ],
    "badge": "Website",
    "description": "A game hub with quick browser games.",
    "userShort": "A game hub website.",
    "features": [
      "Lots of games in one place",
      "Free to play, no downloads",
      "Pick a game and play instantly",
      "Bots",
      "Play locally with friends"
    ],
    "details": [],
    "longDescription": "A game website showing off hundreds of games made by W4Whiskers.",
    "notes": "",
    "stack": [
      "HTML",
      "CSS",
      "JS"
    ],
    "status": "live | ongoing",
    "year": "2026",
    "image": "/projects/mivqogames.png",
    "alt": "MivqoGames cover art",
    "size": "small",
    "accent": "#f97316",
    "href": "https://mivqogames.vercel.app",
    "links": [
      {
        "label": "Visit MivqoGames",
        "href": "https://mivqogames.vercel.app"
      }
    ]
  }
];

// The only place size tokens are named. CSS classes own the actual spans.
const SIZE_TOKENS = new Set(["hero", "wide", "tall", "small"]);

function resolveSize(project) {
  if (SIZE_TOKENS.has(project.size)) return project.size;
  if (import.meta.env.DEV) {
    console.warn(
      `[bento] Invalid or missing size "${project.size}" for "${project.title}"; using "small".`,
    );
  }
  return "small";
}

// Validated once, so development warnings do not repeat on every render.
const PROJECTS = RAW_PROJECTS.map((project) => ({
  ...project,
  size: resolveSize(project),
}));

function ProjectTile({ project, glass, onOpen }) {
  const Surface = glass ? Glass : "div";
  const showsDescription = project.size === "hero" || project.size === "wide";

  return (
    <button
      type="button"
      className={`bento-tile bento-tile--${project.size} project-name--themed project-name--${project.slug}`}
      onClick={(event) => onOpen(project, event)}
      data-project-slug={project.slug}
      style={{ "--tile-accent": project.accent }}
      aria-haspopup="dialog"
      aria-label={`Open ${project.title} details`}
    >
      <Surface className="bento-tile-surface">
        {project.image ? (
          <img
            className="bento-tile-image"
            src={project.image}
            alt={project.alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="bento-tile-placeholder" aria-hidden="true" />
        )}
        <span className="bento-tile-scrim" aria-hidden="true" />

        <div className="bento-tile-copy">
          <span className="bento-tile-tag">{project.category}</span>
          <h3 className="bento-tile-title">{project.title}</h3>
          {showsDescription && (
            <p className="bento-tile-description">{project.description}</p>
          )}
        </div>
      </Surface>
    </button>
  );
}

function ProjectModal({ project, onClose }) {
  const dialogRef = useRef(null);

  const meta = [
    { label: "Type", value: project.category },
    { label: "Status", value: project.status },
    { label: "Year", value: project.year },
    { label: "Stack", value: project.stack?.join(", ") },
  ].filter((item) => item.value);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = [
        ...dialogRef.current.querySelectorAll(
          'button:not([disabled]), a[href], summary, [tabindex]:not([tabindex="-1"])',
        ),
      ];
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const frame = requestAnimationFrame(() => {
      dialogRef.current?.querySelector(".project-modal-close")?.focus();
    });

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return createPortal(
    <div
      className="project-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <Glass
        ref={dialogRef}
        className={`project-modal project-name--themed project-name--${project.slug}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        aria-describedby="project-modal-description"
        style={{ "--tile-accent": project.accent }}
      >
        <div className="project-modal-inner">
          <div className="project-modal-top">
            <span className="project-modal-tag">{project.category}</span>
            <button
              type="button"
              className="project-modal-close"
              onClick={onClose}
              aria-label="Close project details"
            >
              ×
            </button>
          </div>

          <div className="project-modal-hero">
            {project.image ? (
              <img src={project.image} alt={project.alt} />
            ) : (
              <span className="project-modal-placeholder" aria-hidden="true" />
            )}
          </div>

          <div className="project-modal-heading">
            {project.badge && (
              <span className="project-modal-badge">{project.badge}</span>
            )}
            <h2 id="project-modal-title" className="project-modal-title">
              {project.title}
            </h2>
            <p
              id="project-modal-description"
              className="project-modal-description"
            >
              {project.description}
            </p>
            {project.userShort && (
              <p className="project-modal-pitch">
                <span className="project-modal-label">Original pitch</span>
                {project.userShort}
              </p>
            )}
          </div>

          {project.quote && (
            <blockquote className="project-modal-quote">
              “{project.quote}”
            </blockquote>
          )}

          {meta.length > 0 && (
            <div className="project-modal-meta">
              {meta.map((item) => (
                <div key={item.label}>
                  <span className="project-modal-label">{item.label}</span>
                  <span className="project-modal-value">{item.value}</span>
                </div>
              ))}
            </div>
          )}

          {project.features?.length ? (
            <div className="project-modal-section">
              <span className="project-modal-label">Highlights</span>
              <ul className="project-modal-features">
                {project.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {project.details?.length ? (
            <div className="project-modal-section">
              <span className="project-modal-label">Details</span>
              <div className="project-modal-details">
                {project.details.map((detail) => (
                  <div key={detail.heading}>
                    <h3>{detail.heading}</h3>
                    <p>{detail.body}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {project.notes && (
            <div className="project-modal-section">
              <span className="project-modal-label">Notes</span>
              <div className="project-modal-notes">
                <Markdown source={project.notes} />
              </div>
            </div>
          )}

          {project.longDescription && (
            <details className="project-modal-writeup">
              <summary>Full write-up</summary>
              <Markdown source={project.longDescription} />
            </details>
          )}

          <div className="project-modal-section">
            <span className="project-modal-label">Links</span>
            <div className="project-modal-links">
              {project.links?.map((link) => (
                <a
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-modal-link"
                >
                  {link.label} ↗
                </a>
              ))}
              {!project.links?.length && project.href && (
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-modal-link"
                >
                  Open project ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </Glass>
    </div>,
    document.body,
  );
}

export default function Projects() {
  const [category, setCategory] = useState("all");
  const [lensedTiles, setLensedTiles] = useState(() => new Set());
  const [activeProject, setActiveProject] = useState(null);
  const triggerRef = useRef(null);
  const current =
    CATEGORIES.find((item) => item.value === category) ?? CATEGORIES[0];

  const closeProject = useCallback(() => {
    setActiveProject(null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  const openProject = useCallback((project, event) => {
    triggerRef.current = event.currentTarget;
    setActiveProject(project);
  }, []);

  const handleCategoryChange = (value) => {
    setCategory(value);
    setLensedTiles(new Set());
    setActiveProject(null);
  };

  // Glisse only latches onto a marked backdrop that overlaps a tile when that
  // tile mounts. Keep off-screen tiles plain until they enter the viewport so
  // they bend the real page background instead of a generic fallback filter.
  useEffect(() => {
    const tiles = document.querySelectorAll(".bento-tile[data-project-slug]");
    if (!tiles.length || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const slugs = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target.dataset.projectSlug)
          .filter(Boolean);
        if (!slugs.length) return;

        setLensedTiles((previous) => {
          if (slugs.every((slug) => previous.has(slug))) return previous;
          const next = new Set(previous);
          slugs.forEach((slug) => next.add(slug));
          return next;
        });
      },
      { root: null, threshold: 0 },
    );

    tiles.forEach((tile) => observer.observe(tile));
    return () => observer.disconnect();
  }, [category]);

  const visibleProjects =
    category === "all"
      ? PROJECTS
      : PROJECTS.filter((project) => project.categories.includes(category));

  return (
    <>
      <main className="about-page projects-page">
        <div className="about-content">
          <header className="about-header">
            <span className="about-kicker">stuff I build</span>
            <h1 className="about-title">Projects</h1>
            <p className="about-lead">
              I like making things. Pick a shelf below and I&apos;ll show you
              what&apos;s on it.
            </p>
          </header>

          <section className="about-section projects-current">
            <h2 className="about-section-title">{current.label}</h2>
            <p className="about-lead projects-current-copy">{COPY[current.value]}</p>

            {visibleProjects.length ? (
              <div className="bento-grid" data-count={visibleProjects.length}>
                {visibleProjects.map((project) => (
                  <ProjectTile
                    key={project.slug}
                    project={project}
                    glass={lensedTiles.has(project.slug)}
                    onOpen={openProject}
                  />
                ))}
              </div>
            ) : (
              <p className="projects-empty">Nothing on this shelf yet.</p>
            )}
          </section>
        </div>

        <div className="projects-dock">
          <SegmentedControl
            className="projects-filter"
            aria-label="Project categories"
            items={CATEGORIES}
            value={category}
            onValueChange={handleCategoryChange}
            style={{ "--lg-lens-grow-y": "20px" }}
          />
        </div>
      </main>

      {activeProject && (
        <ProjectModal project={activeProject} onClose={closeProject} />
      )}
    </>
  );
}
