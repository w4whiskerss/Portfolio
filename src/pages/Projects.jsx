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
  all: "Everything I've made, all in one place.",
  websites: "Sites, landing pages, and little corners of the web.",
  applications: "Things with interfaces, buttons, and actual jobs.",
  "discord-bots": "Bots I built for servers and inside jokes.",
  minecraft: "Server plugins, client mods, and the sites that explain them.",
  experiments: "Quick ideas, sketches, and stuff I was curious about.",
};

// Remember: hero = 2x2, wide = 2x1, tall = 1x2, small = 1x1.
// This hero/wide/tall/small mix fills a 4x5 desktop grid, with two
// heroes leading the shelf and the smaller tiles filling the rest.
const RAW_PROJECTS = [
  {
    "title": "W4Cuts",
    "slug": "w4cuts",
    "category": "Website + Desktop application",
    "categories": [
      "websites",
      "applications",
      "experiments"
    ],
    "badge": "Website + Desktop application",
    "description": "A website for W4Cuts, an AI video editor for desktop built around frame-level control, with a multi-track timeline, free keyframes, effects, audio tools, real-time collaboration, and optional AI editing.",
    "userShort": "The AI video editor built around frame-level control.",
    "quote": "Start free. Add AI when it earns its place. Move to Studio when the work demands it.",
    "features": [
      "Multi-track timeline with independent layers and compositing",
      "Free keyframes with precise easing, never behind a paywall",
      "Effects, transitions, titles, and Theme Studio",
      "Waveform-accurate audio trimming, levelling, and sync",
      "Frame-level scrubbing, cuts, and color adjustments",
      "Real-time collaboration on a shared timeline",
      "Optional AI video editing, text-to-speech, and bring-your-own-key support",
      "ThumbPeek integration for pulling reference thumbnails"
    ],
    "details": [
      {
        "heading": "Editor",
        "body": "W4Cuts leads with a real editing workspace: a fast multi-track timeline, independent video, text and graphic layers, keyframes with easing, an effects and transitions library, titles, Theme Studio, audio tools, and frame-level color control."
      },
      {
        "heading": "Editions",
        "body": "The free edition keeps the full editing foundation with unlimited projects, keyframes, effects, transitions, basic color and audio, and exporting. W4Cuts AI adds optional AI editing, text-to-speech, bring-your-own-key support, and a credit system. W4Cuts Studio adds professional workflow and premium creator tools."
      },
      {
        "heading": "Collaboration",
        "body": "Invite a team into one project and edit the same timeline in real time, with live presence, shared trims, transitions, and image keyframe animations."
      },
      {
        "heading": "Status",
        "body": "W4Cuts is in development. Paid editions open as early access rolls out, and previews on the site are not final."
      }
    ],
    "longDescription": "# W4Cuts\n\n**W4Cuts** is a modern desktop video editor built with **Tauri**, designed around frame-level control for creators. The site introduces the editor, its editions, optional AI tools, real-time collaboration, and the ThumbPeek integration while early access opens up.\n\n## The editor\n\n- Multi-track timeline that stays fast with heavy clip stacks\n- Independent layers and compositing for video, text, and graphics\n- Keyframes with precise easing, always free\n- Effects, transitions, titles, and Theme Studio\n- Waveform-accurate audio editing\n- Frame-by-frame scrubbing, cutting, and color adjustment\n\n## Fast to start\n\nNo project wizard maze: name the project, pick the format, and start editing. The site walks through the five-step New Project flow, including FPS, ratio, resolution, and an optional description.\n\n## Editions\n\n- **W4Cuts Free**: the full editing foundation, unlimited projects, keyframes, effects, transitions, basic color and audio, frame-by-frame editing, and exporting\n- **W4Cuts AI** (₹500 / 30d): everything in Free plus AI video editing, AI text-to-speech, bring your own key, and a credit usage system\n- **W4Cuts Studio** (₹1000 / 30d): everything in AI plus professional workflow tools and premium creator features\n\n## AI as an addition\n\nAI is an optional layer on top of the same workspace, there when it helps and invisible when it does not. Features include assistive video edits, generated voiceovers on the timeline, provider keys you control, and transparent credits.\n\n## Collaboration and ThumbPeek\n\nTeams can edit one project together in real time, with live presence and shared timeline changes. ThumbPeek pulls thumbnails from creators across platforms into the editor as reference or a starting point.\n\n## Status\n\nW4Cuts is currently in development. Paid editions open as early access rolls out, and previews are not final.",
    "notes": "The site is live and collecting early access signups while the desktop editor is still in development.",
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
    "description": "A Minecraft plugin that adds bloodlines and abilities, plus a Fabric companion mod that renders the HUD, cooldowns, keybinds, and live feedback.",
    "userShort": "its a plugin that adds traits that give u abilites like fireball at command and more",
    "quote": "The plugin runs the gameplay: bloodline rolls, abilities, passives, items, crafting and progression.",
    "features": [
      "Ability HUD with icons, cooldown overlays, active-ability timers, and popup messages",
      "Rebindable keybinds for all five ability slots",
      "HUD editor (default I): drag and resize the status bar and each ability box",
      "Auto-handshake server list (default O): saved servers connect to the bloodline system automatically",
      "Mod Menu support with a settings screen",
      "Colored popups for ability feedback, level changes and server messages"
    ],
    "details": [
      {
        "heading": "Client mod",
        "body": "The Fabric companion mod adds the custom HUD, ability icons, cooldown overlays, rebindable keybinds, HUD editor, auto-handshake server list, Mod Menu settings, and colored feedback popups."
      },
      {
        "heading": "Server plugin",
        "body": "The plugin handles bloodline assignment, abilities, passives, items, crafting, and progression, with configurable chances, upgrade and trait potions, death penalties, grace periods, game modes, and disabled areas."
      },
      {
        "heading": "Supported versions",
        "body": "Minecraft 26.2, 1.21.11, and 1.16.x for the client mod; Paper 1.20.x to 26.2 for the server plugin. Requires Fabric Loader and Fabric API."
      }
    ],
    "longDescription": "# Bloodline SMP Client Mod\n\nBloodline SMP Client Mod is the companion mod for the **Bloodline SMP** server. It adds the custom HUD, ability icons, cooldown overlays, rebindable keybinds, and live syncing that make the bloodline system work properly on the client.\n\nThis mod is made specifically for **Bloodline SMP** and is not intended to be a standalone content mod. It exists to display your active bloodline and level, show locked and unlocked abilities,  and provide the extra client-side feedback the server plugin cannot fully render by itself. Servers can choose to require it; players without it use the normal plugin controls.\n\n[![Discord](https://cdn.modrinth.com/data/cached_images/de7f2f606702569cd98fc1f6a0b29dbf817dd870.png)](https://discord.gg/mYSNEaDY7d)\n[![Fabric](https://cdn.modrinth.com/data/cached_images/513035d1231a86dff137c74e04a5e64633593f10.png)](https://fabricmc.net/)\n\n## Features\n\n- **Ability HUD** with icons, cooldown overlays, active-ability timers, and popup messages\n- **Rebindable keybinds** for all five ability slots\n- **HUD editor** (default `I`): drag and resize the status bar and each ability box\n- **Auto-handshake server list** (default `O`): saved servers connect to the bloodline system automatically\n- **Mod Menu support** with a settings screen\n- **Colored popups** for ability feedback, level changes and server messages\n\n## Supported versions\n\n- **Minecraft 26.2**\n- **Minecraft 1.21.11**\n- **Minecraft 1.16.x**\n\nRequires Fabric Loader and Fabric API.\n\n# Bloodline SMP Server Plugin\n\nThe Bloodline SMP plugin runs the gameplay: bloodline assignment, abilities, passives, items, crafting and progression. It's for **Paper 1.20.x to 26.2**. Place the jar in your `plugins` folder and restart.\n\n### How it works\n\n- **First join:** each player is rolled a bloodline using weighted chances you can change in the config. Raiju, Otzi and Hera are rarer than the rest by default.\n- **Upgrade Potions:** raise your bloodline's level, up to level 5. They drop when a player dies.\n- **Trait Potions:** switch you to another bloodline and store a level. They can be crafted, or dropped on death.\n- **Death penalty:** each death costs levels (1 by default, set with `death.level-loss`). Your last level is never lost. On your last level a death only drops a Trait Potion.\n- **Grace period:** admins can start a timed no-PvP window with `/gracestart`.\n- **Two gameplay modes:** `public` and `scripted`. This changes the fifth ability of Spartan and Voider.\n- **Disabled worlds and areas:** turn bloodline gameplay off in chosen worlds, or mark no-abilities areas.\n\n<details>\n<summary>Crafting Trait Potions</summary>\n\nEach Trait Potion recipe needs two Upgrade Potions plus two of a bloodline-specific item. All of these can be changed in `crafting` in the config.\n\n| Bloodline | Item |\n|---|---|\n| Aqua | Water Bucket |\n| Earthian | Dirt |\n| Hera | Breeze Rod (a Feather on servers older than 1.21) |\n| Otzi | Blue Ice |\n| Raiju | Rabbit Foot |\n| Spartan | Blaze Powder |\n| Voider | Ender Pearl |\n\n</details>\n\n<details>\n<summary>Commands</summary>\n\n| Command | What it does | Permission |\n|---|---|---|\n| `/bloodline` | Opens the Bloodline menu | everyone |\n| `/ability1` to `/ability5` | Trigger your abilities (for players without the client mod) | everyone |\n| `/removearea` | Removes a no-abilities area you're standing in | everyone |\n| `/bloodlineadmin` | Opens the admin panel | admin panel list |\n| `/bloodlinereload` | Reloads the config | `bloodline.reload` |\n| `/gracestart`, `/gracestop`, `/gracetimeset` | Control the grace period | `bloodline.grace` |\n| `/blooddomainwand` | Gives or saves the Blood Domain Wand | op |\n| `/bloodlinetest` | Testing commands | op |\n\n</details>\n\n<details>\n<summary>PlaceholderAPI placeholders</summary>\n\nIf PlaceholderAPI is installed, the plugin adds `%bloodline_...%` placeholders. In the table, `<bloodline>` is one of `aqua`, `earthian`, `spartan`, `voider`, `raiju`, `otzi`, `hera` or `universal`. Times are in milliseconds.\n\n**Bloodline info**\n\n| Placeholder | Returns |\n|---|---|\n| `%bloodline_uuid%` | The player's UUID |\n| `%bloodline_active%` | Active bloodline key, for example `AQUA` (empty if none) |\n| `%bloodline_active_name%` | Active bloodline name, for example `Aqua` (`None` if none) |\n| `%bloodline_active_level%` | Active bloodline level (`0` if none) |\n| `%bloodline_level_<bloodline>%` | The player's level in that bloodline |\n| `%bloodline_owns_<bloodline>%` | `true` or `false`: the player owns that bloodline |\n| `%bloodline_is_<bloodline>%` | `true` or `false`: that bloodline is the active one |\n| `%bloodline_list%` | All bloodline names, separated by commas |\n| `%bloodline_count%` | Number of bloodlines |\n| `%bloodline_exists_<bloodline>%` | `true` or `false`: that bloodline exists |\n| `%bloodline_all_base_maxed%` | `true` or `false`: every base bloodline is at max level |\n| `%bloodline_fresh_assignment%` | `true` or `false`: a new bloodline roll is pending |\n| `%bloodline_omni_blade_locked%` | `true` or `false`: Omni Blade spectator lock |\n\n**Cooldowns**\n\n| Placeholder | Returns |\n|---|---|\n| `%bloodline_cooldown_<key>%` | Time when that cooldown ends (`0` if none) |\n| `%bloodline_cooldown_remaining_<key>%` | Time left on that cooldown (`0` if ready) |\n\nThe cooldown key is the ability's internal key, for example `voider.void_collapse`.\n\n**Ability states**\n\n| Placeholder | Returns |\n|---|---|\n| `%bloodline_spartan_flaming_hands%` | `true` or `false`: Flaming Hands is active |\n| `%bloodline_spartan_flaming_hands_remaining%` | Time left on Flaming Hands |\n| `%bloodline_spartan_flaming_hands_until%` | Time when Flaming Hands ends |\n| `%bloodline_spartan_cursed%` | `true` or `false`: the player is cursed |\n| `%bloodline_spartan_cursed_remaining%` | Time left on the curse |\n| `%bloodline_spartan_cursed_until%` | Time when the curse ends |\n| `%bloodline_spartan_cursed_by%` | UUID of the player who cursed them |\n| `%bloodline_void_send_charges%` | Void charges |\n| `%bloodline_void_send_last_recharge%` | Time of the last charge refill |\n| `%bloodline_void_daily_effect%` | Today's random potion effect (empty if none) |\n| `%bloodline_void_daily_effect_assigned%` | Time the daily effect was rolled |\n\n</details>\n\n<details>\n<summary>Full config.yml</summary>\n\n```yaml\nmode: public\n\nadmin-mode: false\n\nrecipe-book:\n  force-discover-all:\n    enabled: false\n    join-delay-ticks: 40\n    reload-delay-ticks: 20\n\nworlds:\n  enabled: false\n  disabled:\n    - hub\n\ngrace:\n  default-seconds: 300\n\nauto-update:\n  enabled: false\n  github-release-api: \"https://api.github.com/repos/w4whiskerss/bloodline-smp/releases/latest\"\n  asset-prefix: \"bloodline-smp-\"\n\ntesting:\n  enable-test-commands: true\n\nadmin-panel:\n  enabled: true\n  allowed-usernames:\n    - your_name_here\n\nfirst-join-selection:\n  chances:\n    aqua: 25.0\n    earthian: 25.0\n    spartan: 25.0\n    raiju: 12.5\n    otzi: 12.5\n    hera: 12.5\n    voider: 25.0\n\ndiscord-webhook:\n  enabled: false\n  mode: webhook\n  url: \"\"\n  bot-token: \"\"\n  channel-id: \"\"\n\nclient-mod:\n  enabled: true\n  required: true\n  timeout-seconds: 15\n  debug: false\n\ndeath:\n  # levels lost on each death (minimum level 1 is kept); 0 = no level loss\n  level-loss: 1\n\ndrops:\n  trait-potion-chance: 0.25\n  # on a player's last level (level 1) a death only drops a trait potion, with this chance (1.0 = always)\n  last-level-trait-potion-chance: 1.0\n  blood-drop-chance: 0.08\n  mob-blood-drop-chance: 0.025\n\nbloodlines:\n  aqua:\n    water-strength-amplifier-per-level: 0\n    dolphins-grace-amplifier-at-level-5: 0\n    water-dash:\n      cooldown-seconds: 60\n      cooldown-reduction-per-level: 3\n      water-strength: 1.7\n      land-strength: 1.05\n      strength-per-level: 0.08\n      hit-radius: 1.3\n      hit-radius-per-level: 0.06\n      damage: 3.0\n      damage-per-level: 0.45\n      knockback: 0.9\n      knockback-per-level: 0.05\n    suffocation-curse:\n      duration-seconds: 7\n      duration-seconds-per-level: 0\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 8\n      range: 18.0\n      range-per-level: 1.0\n      damage-per-second: 0.65\n      damage-per-second-per-level: 0.2\n      air-loss-per-second: 25\n      slowness-amplifier-at-level-5: 1\n    tidal-surge:\n      duration-seconds: 8\n      duration-seconds-per-level: 1\n      cooldown-seconds: 300\n      cooldown-reduction-per-level: 10\n      radius: 4.0\n      radius-per-level: 0.25\n      damage: 2.5\n      damage-per-level: 0.45\n      knockback: 0.95\n      knockback-per-level: 0.05\n      strength-amplifier-at-level-5: 1\n      speed-amplifier-at-level-5: 0\n      dolphins-grace-amplifier-at-level-5: 0\n      teleport-water-world:\n        enabled: false\n        world-name: \"bloodline_aqua_realm\"\n        spawn-y: 65\n\n  spartan:\n    passive:\n      strength-amplifier-at-level-5: 0\n    fireball:\n      cooldown-seconds: 120\n      cooldown-reduction-per-level: 6\n      hold-seconds: 12\n      speed: 1.35\n      explosion-power: 1.35\n      speed-per-level: 0.06\n      explosion-power-per-level: 0.18\n    flaming-hands:\n      duration-seconds: 25\n      duration-seconds-per-level: 3\n      burn-seconds: 8\n      burn-seconds-per-level: 2\n      damage-per-second: 0.65\n      damage-per-second-per-level: 0.18\n      cooldown-seconds: 600\n      cooldown-reduction-per-level: 20\n    hell-dominion:\n      duration-seconds: 8\n      duration-seconds-per-level: 1\n      cooldown-seconds: 300\n      cooldown-reduction-per-level: 10\n      strength-amplifier-at-level-5: 1\n      speed-amplifier-at-level-5: 0\n      aura-radius: 3.5\n      aura-radius-per-level: 0.15\n      aura-damage-per-second: 0.65\n      aura-damage-per-second-per-level: 0.15\n      hit-burn-seconds: 4\n      hit-burn-seconds-per-level: 0\n      nether-send-radius: 4.0\n      nether-send-max-targets: 1\n      nether-send-preferred-y: 80\n      teleport-fire-world:\n        enabled: false\n        world-name: \"bloodline_spartan_realm\"\n        spawn-y: 80\n\n  earthian:\n    passive:\n      regen-after-seconds: 20\n      regen-after-seconds-reduction-per-level: 2\n      knockback-multiplier: 0.6\n      knockback-multiplier-improvement-per-level: 0.05\n      fall-damage-multiplier: 0.5\n      fall-damage-multiplier-improvement-per-level: 0.05\n      resistance-amplifier-at-level-5: 1\n    ground-slam:\n      launch-power: 1.9\n      launch-power-per-level: 0.12\n      slam-gravity: 1.6\n      radius: 4.5\n      radius-per-level: 0.35\n      damage: 5.0\n      damage-per-level: 1.0\n      damage-per-fall-block: 0.6\n      cooldown-seconds: 90\n      cooldown-reduction-per-level: 8\n    root-trap:\n      radius: 5.0\n      radius-per-level: 0.35\n      duration-ticks: 100\n      duration-ticks-per-level: 10\n      slowness-amplifier-at-level-5: 4\n      mining-fatigue-amplifier-at-level-5: 2\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 15\n    worldbreaker:\n      duration-seconds: 8\n      duration-seconds-per-level: 1\n      cooldown-seconds: 300\n      cooldown-reduction-per-level: 12\n      radius: 12.0\n      radius-per-level: 0.9\n      damage: 12.0\n      damage-per-level: 1.2\n      knockback: 2.0\n      knockback-per-level: 0.12\n      resistance-amplifier-at-level-5: 1\n      slow-amplifier-at-level-5: 2\n      tnt-count: 8\n      tnt-count-per-level: 1\n      tnt-spawn-radius: 4.0\n      tnt-spawn-radius-per-level: 0.35\n      tnt-fuse-ticks: 32\n      explosion-power: 4.0\n      explosion-power-per-level: 0.45\n\n  raiju:\n    lightning-strike:\n      radius: 10.0\n      damage: 5.0\n      damage-per-level: 0.75\n      cooldown-seconds: 60\n      cooldown-reduction-per-level: 4\n    dash:\n      strength: 1.8\n      strength-per-level: 0.08\n      cooldown-seconds: 25\n      cooldown-reduction-per-level: 2\n    electric-shock:\n      range: 18.0\n      duration-ticks: 80\n      damage: 4.0\n      damage-per-level: 0.5\n      cooldown-seconds: 90\n      cooldown-reduction-per-level: 5\n    electric-charges:\n      radius: 10.0\n      damage: 3.0\n      cooldown-seconds: 300\n      cooldown-reduction-per-level: 0\n    electro-dash:\n      duration-seconds: 12\n      strength: 2.1\n      trail-damage: 2.0\n      cooldown-seconds: 120\n      cooldown-reduction-per-level: 0\n\n  otzi:\n    freeze:\n      range: 18.0\n      duration-seconds: 5\n      cooldown-seconds: 90\n      cooldown-reduction-per-level: 5\n    freezing-aura:\n      radius: 10.0\n      duration-seconds: 15\n      cooldown-seconds: 120\n      cooldown-reduction-per-level: 5\n    slippery-field:\n      radius: 10.0\n      duration-seconds: 10\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 8\n\n  hera:\n    double-jump:\n      max-per-minute: 3\n      window-seconds: 60\n    updraft:\n      radius: 10.0\n      power: 1.5\n      cooldown-seconds: 90\n      cooldown-reduction-per-level: 5\n    flight:\n      duration-seconds: 30\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 8\n    dash:\n      strength: 2.2\n      cooldown-seconds: 45\n      cooldown-reduction-per-level: 3\n    control:\n      range: 18.0\n      duration-seconds: 5\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 8\n    attract:\n      radius: 10.0\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 8\n\n  voider:\n    # Only enforced in scripted mode. In public mode Voider can be rolled/used by everyone.\n    owner-username: \"W4Whiskers\"\n    passive:\n      amplifier-at-level-5: 1\n    void-blink:\n      cooldown-seconds: 45\n      cooldown-reduction-per-level: 3\n      distance: 12.0\n      distance-per-level: 1.0\n      follow-up-window-seconds: 3\n      bonus-damage: 6.0\n      bonus-damage-per-level: 1.25\n      knockback: 1.2\n      knockback-per-level: 0.12\n      invisibility-seconds: 6\n      invisibility-seconds-per-level: 1\n    darkened:\n      radius: 50.0\n      duration-seconds: 5\n      cooldown-seconds: 240\n      cooldown-reduction-per-level: 10\n    void-control:\n      range: 30.0\n      range-per-level: 2.0\n      duration-seconds: 5\n      cooldown-seconds: 180\n      cooldown-reduction-per-level: 10\n\n  universal:\n    rift-dash:\n      cooldown-seconds: 45\n      cooldown-reduction-per-level: 3\n    blood-fusion:\n      cooldown-seconds: 240\n      cooldown-reduction-per-level: 10\n      duration-seconds: 8\n    ascension:\n      cooldown-seconds: 360\n      cooldown-reduction-per-level: 15\n      duration-seconds: 10\n\n# Craftable potions (ported from the Craftorithm recipes bloodline_*_trait_potion / bloodline_upgrade_potion).\n# Apply with /bloodlinereload.\n#\n# Trait potion (3x3 crafting table):     Upgrade potion (3x3 crafting table):\n#   D  B  D                                X  L  X\n#   P  E  P                                L  E  L\n#   S  D  S                                X  L  X\n# D diamond, B blaze rod, E ender eye, P base ingredient, S the bloodline specific item below,\n# X experience bottle, L lapis lazuli.\ncrafting:\n  enabled: true\n  trait-potion:\n    enabled: true\n    # Level stored on a crafted trait potion (1-5).\n    result-level: 1\n    # What the two 'P' slots need. 'upgrade_potion' = this plugin's Upgrade Potion,\n    # or any vanilla material name (e.g. DIAMOND, NETHER_STAR).\n    base-ingredient: upgrade_potion\n    # The two 'S' slots, per bloodline. Every bloodline needs a different item.\n    ingredients:\n      aqua: WATER_BUCKET\n      earthian: DIRT\n      hera: BREEZE_ROD\n      otzi: BLUE_ICE\n      raiju: RABBIT_FOOT\n      spartan: BLAZE_POWDER\n      voider: ENDER_PEARL\n  upgrade-potion:\n    enabled: true\n```\n\n</details>\n\n## Bloodlines\n\nAbilities unlock as you level up, up to five slots.\n\n<details>\n<summary>Aqua</summary>\n\n**Theme:** Water control, pressure, mobility\n\n**Passive:** Water Breathing, Strength, and Dolphin's Grace while in water. Strength grows with your level.\n\n**Abilities**\n\n- `Water Dash`\n- `Suffocation Curse`\n- `Tidal Surge`\n\nAqua focuses on movement, pressure, and water-based combat. It is the weakest bloodline in direct raw PvP, but it can still be dangerous through control and positioning.\n\n</details>\n\n<details>\n<summary>Earthian</summary>\n\n**Theme:** Tanking, destruction, terrain control\n\n**Passive:** Permanent Resistance, reduced knockback and fall damage, and Regeneration after standing still for 20 seconds. Resistance is stronger at level 5.\n\n**Abilities**\n\n- `Ground Slam`\n- `Root Trap`\n- `Worldbreaker`\n- `Obsidian Cage`\n- `Consume`\n\nEarthian is built around area pressure, durability, and battlefield control. It can trap, displace, and overwhelm enemies through terrain-based abilities.\n\n</details>\n\n<details>\n<summary>Spartan</summary>\n\n**Theme:** Fire, rage, aggression\n\n**Passive:** Permanent Fire Resistance, plus Strength at level 5.\n\n**Abilities**\n\n- `Fireball`\n- `Flaming Hands`\n- `Hell Domain`\n- `Flame Barrier`\n- `Inferno Rush` or `Crimson Domain` depending on server mode\n\nSpartan is a strong offensive bloodline focused on fire, pressure, and direct combat. It rewards aggressive play and high-impact engages.\n\n</details>\n\n<details>\n<summary>Voider</summary>\n\n**Theme:** Control, fear, movement, disruption\n\n**Passive:** Invisibility while in the End, and Night Vision from level 4.\n\n**Abilities**\n\n- `Void Blink`\n- `Void Control`\n- `Darkened`\n- `Enderman Guard`\n- `Void Collapse` or `Void Domain` depending on server mode\n\nVoider is built around control and high-impact utility. It has strong movement, strong disruption, and some of the most dangerous abilities in the Bloodline SMP system.\n\n</details>\n\n<details>\n<summary>Raiju</summary>\n\n**Theme:** Lightning, speed, area denial\n\n**Passive:** Permanent Speed I.\n\n**Abilities**\n\n- `Lightning Strike`\n- `Dash`\n- `Electric Shock`\n- `Electric Charges`\n- `Electro Dash`\n\nRaiju is a high-speed lightning bloodline built around chain damage and relentless pressure. Its passive grants permanent Speed I, and its kit combines burst area damage with a devastating dash that leaves a damaging lightning trail behind it.\n\n</details>\n\n<details>\n<summary>Otzi</summary>\n\n**Theme:** Ice, crowd control, terrain manipulation\n\n**Passive:** None.\n\n**Abilities**\n\n- `Freeze`\n- `Freezing Aura`\n- `Slippery Field`\n\nOtzi is a pure control bloodline with no passive, instead pouring all its power into locking enemies down. It can fully immobilize a single target, blanket an area in slowing effects, or turn the battlefield into a sliding ice field to disrupt positioning.\n\n</details>\n\n<details>\n<summary>Hera</summary>\n\n**Theme:** Air, mobility, crowd manipulation\n\n**Passive:** Double jump, and no fall damage from up to 10 blocks.\n\n**Abilities**\n\n- `Updraft`\n- `Flight`\n- `Dash`\n- `Wind Control`\n- `Gravity Pull`\n\nHera is an air-based bloodline centered on mobility and repositioning enemies. It offers double jump and temporary Creative Flight for freedom of movement, while its later abilities can launch, pull, or seize control of enemies to dictate fights.\n\n</details>\n\n<details>\n<summary>Universal/Omni</summary>\n\n**Theme:** Hybrid, versatility\n\n**Passive:** Weaker versions of the Aqua, Spartan, Earthian, and Voider passives, plus a random level 1 potion effect that changes daily.\n\n**Abilities**\n\n- `Rift Dash`\n- `Blood Fusion`\n- `Ascension`\n\nUniversal/Omni is a mix of Aqua, Earthian, Spartan, & Voider\n\n</details>",
    "notes": "",
    "stack": [
      "Java",
      "Fabric",
      "Paper"
    ],
    "status": "ongoing",
    "year": "2026 | April 4 2026",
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
    "description": "A Minecraft-styled website for a Minecraft launcher made by Itzblobbo, using assets from CCVault. Made for free with credits added.",
    "userShort": "a website for a minecraft launcher i made for a client",
    "quote": "An early project, made for free in three days, with a Minecraft-styled home for the launcher.",
    "features": [
      "Download the Launcher",
      "Join the discord server",
      "Music Player",
      "Nice animations"
    ],
    "details": [
      {
        "heading": "Site",
        "body": "A Minecraft-styled website for a launcher made by Itzblobbo, using assets from CCVault with credit added."
      },
      {
        "heading": "What it includes",
        "body": "Download the launcher, join the Discord server, a music player, and nice animations."
      }
    ],
    "longDescription": "its a minecraft styled website for a minecraft launcher made by \"itzblobbo\" it uses assets from ccvault, it was made for free with credit's added",
    "notes": "This was an early on project so its a bit bad and was made for free so i made it in 3 days",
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
    "description": "Mivqochats is a website made to replace Discord or be an alternative with more features that are requested but never made, and because Discord has a Paywall to customization",
    "userShort": "A free Discord alternative with more requested features and customization.",
    "features": [
      "Free Avatar, Profile, Decorations and Themes",
      "Free Animated PFP's",
      "Listening to the Community"
    ],
    "details": [],
    "longDescription": "Mivqo Chats is where you and your friends can make servers, groupchats, call, and visit other communities, share screens, gameplay, screenshots, images, videos, and its all free, plus is optional to support the creator",
    "notes": "This is a WIP project that is currently constantly being worked on",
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
    "description": "A lightweight Fabric + Carpet mod that lets you spawn, manage, and control large groups of fake players with batch spawning, formations, kits, presets, and testing utilities.",
    "userShort": "a NPC mod allows user to spawn fake players and make them do actions like fighting and acting",
    "quote": "My first ever Minecraft mod, made for my returning-on-YouTube video.",
    "features": [
      "Spawn multiple bots",
      "Fight them",
      "Make them do stuff for u"
    ],
    "details": [
      {
        "heading": "Mod",
        "body": "Built on the Carpet Mod fake player system, with batch spawning, bulk selection, formations, reusable kits and combat presets, queue-based spawning, and built-in testing commands."
      },
      {
        "heading": "Use cases",
        "body": "Server stress testing, PvP bot practice, automation experiments, technical Minecraft setups, large fake-player scenes, arena and event setup, and AI or movement testing."
      },
      {
        "heading": "Requirements",
        "body": "Fabric Loader, Fabric API, Carpet Mod, and Java 21. Sodium is recommended when running lots of bots."
      }
    ],
    "longDescription": "# PlayerBatch 🤖\n\n**PlayerBatch** is a lightweight Minecraft mod for **Fabric + Carpet** that lets you spawn, manage, and control large groups of fake players with a much cleaner command workflow.\n\nInstead of dealing with messy repeated fake-player commands, PlayerBatch gives you batch spawning, selection tools, kits, presets, formations, and testing utilities for **PvP practice, server testing, automation, technical setups, and large-scale scenes**.\n\n---\n![Preview](https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExZ3Zvc3Q4Mms0bnJrbWNqcTVpcW03bGRteDF3cG1oeTAxYmhwMHp1dSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/hBl5uy8Zb8K7SFWl4T/giphy.gif)\n---\n\n## ✨ Features\n- ⚡ Spawn many fake players at once\n- 🤖 Built on top of the **Carpet Mod** fake player system\n- 📐 Built-in formations like `circle`, `filled_circle`, `dense`, `square`, and more\n- 🎯 Select bots in bulk and control them together\n- 🛡️ Save and reuse kits\n- ⚔️ Save and reuse combat presets\n- 🧪 Built-in testing commands for movement, healing, and full system checks\n- 🔌 Extension-ready through **PlayerBatch-ExtAPI**\n- ⚙️ Queue-based spawning to reduce lag spikes\n\n## 📦 Requirements\n- **Fabric Loader**\n- **Fabric API**\n- **Carpet Mod**\n- **Java 21**\n\n## 🧾 Example Usage\n\n```text\n/pb spawn 100\n```\n\nExample command structure:\n\n```text\n/pb spawn <amount>\n/pb spawn <amount> {name1,name2,...} <formation> <arguments>\n```\n\nExamples:\n\n```text\n/pb spawn 50\n/pb spawn 128 dense\n/pb spawn 20 {Alpha,Beta,Gamma} circle -diamondarmor -diamondtools\n/pb spawn 12 random kit{ranked} -blocks{cobblestone*64}\n```\n\nThis summons the specified number of **fake players** using Carpet’s system and applies PlayerBatch’s formation, gear, and control features.\n\n## 🧩 Main Commands\n\n### Spawning\n```text\n/pb spawn <count>\n/pb spawn <count> <setup>\n```\n\n### Selection\n```text\n/pb wand\n/pb selection all\n/pb selection range <distance>\n/pb selection count <number>\n/pb selection list\n/pb selection clear\n```\n\n### Actions / Control\n```text\n/pb run <action>\n/pb target look <player>\n/pb teleport selected <direction> <block>\n/pb repair tags\n```\n\n### Kits / Presets\n```text\n/pb kits save <name>\n/pb kits load <name>\n/pb kits self <name>\n/pb kits list\n\n/pb presets combat <count> [options]\n/pb presets save <name> combat <count> <options>\n/pb presets use <name> [count]\n/pb presets list\n```\n\n### Testing / Utility\n```text\n/pb test all\n/pb test goto coords <x> <y> <z>\n/pb test goto entity <target>\n/pb test heal\n/pb cancel\n```\n\n## 🧩 Use Cases\n- 🧪 **Server stress testing**\n- ⚔️ **PvP bot practice**\n- ⚙️ **Automation experiments**\n- 🧠 **Technical Minecraft setups**\n- 👥 **Large fake-player scenes**\n- 🏟️ **Arena and event setup**\n- 🧪 **AI and movement testing**\n\n## 🚀 Performance Tip\n\n[![Recommended Performance Mod](https://cdn.modrinth.com/data/cached_images/513035d1231a86dff137c74e04a5e64633593f10.png)](https://modrinth.com/mod/sodium/versions?l=fabric)\n\nRunning lots of bots can be demanding. Installing **Sodium** is recommended for better performance.\n\n## 💬 Community & Support\n\n[![Join our Discord](https://cdn.modrinth.com/data/cached_images/de7f2f606702569cd98fc1f6a0b29dbf817dd870.png)](https://discord.gg/NjZg46TRmf)\n\nJoin the **Discord server** for updates, help, and discussion.\n\n## 👨‍💻 Author\n\nDeveloped by **W4Whiskers**",
    "notes": "This is my first ever minecraft mod made this for my returning on youtube video",
    "stack": [
      "Java",
      "Fabric",
      "Carpet"
    ],
    "status": "live | finished | archived",
    "year": "first build : March 16 2026",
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
    "description": "A Minecraft themed website for a minecraft server that is made by W4Whiskers used to record scenes for a Series he is running over on youtube like UnstableSMP",
    "userShort": "A Website for a Minecraft Server Show/Serial like UnstableSMP",
    "features": [
      "Features the Creators and their YT channels",
      "Shows how to join",
      "Solves Frequently Asked Questions",
      "Multiple Languages",
      "Join the discord server"
    ],
    "details": [],
    "longDescription": "A Minecraft themed website for a minecraft server that is made by W4Whiskers used to record scenes for a Series he is running over on youtube like UnstableSMP",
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
    "description": "A website allowing u to download thumbnails from any ratio to any quality without getting banned or reported for.",
    "userShort": "A website with which you can grab any YouTube thumbnail by putting in the link.",
    "features": [
      "Download YouTube thumbnails",
      "At any quality",
      "At any ratio"
    ],
    "details": [],
    "longDescription": "A Website allowing u to download thumbnails from any ratio to any quality without getting banned or reported for.",
    "notes": "This website is not affiliated with, endorsed by, or associated with YouTube or Google LLC. YouTube is a trademark of Google LLC. All thumbnails are sourced from publicly available YouTube URLs.",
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
    "description": "Reduce image storage size, and size without loosing any quality and everything happens in your browser stored locally so nothing is upload to any server",
    "userShort": "Compress your images in seconds without losing quality.",
    "features": [
      "Compress Images",
      "Convert Formats",
      "Resize",
      "Remove metadata"
    ],
    "details": [],
    "longDescription": "Reduce image storage size, and size without loosing any quality and everything happens in your browser stored locally so nothing is upload to any server",
    "notes": "Absolutely. All image compression happens directly in your browser using the HTML5 Canvas API and WebAssembly. Your images are never uploaded to any server. When you close the tab, everything is gone, with zero traces left behind.\n\nLitePix supports PNG, JPG/JPEG, WebP, AVIF, and GIF (first frame or static) as input formats. You can output to PNG, JPG, WebP, or AVIF. We recommend WebP for the best balance of quality and file size.\n\nWe use the browser's built-in Canvas API to redraw your image at the desired quality and format settings. For advanced features like progressive JPEG encoding, we use a server-side API powered by Sharp that runs on our secure infrastructure.\n\nThe maximum file size per image is 50MB. For batch operations, there is no strict limit on the number of files, though we recommend processing no more than 20 images at a time for the best browser performance.\n\nYes! LitePix does not add any watermarks, and all processed images remain your property. You are free to use them for personal, commercial, or any other purpose without attribution required.\n\nLossy compression (the default) reduces file size by removing data that is less perceptible to the human eye. At higher quality settings (80-95%), the visual difference is virtually undetectable. We also offer a lossless mode for PNG that preserves every pixel perfectly.",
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
    "description": "A Utility Public Discord Bot",
    "userShort": "A Utility Public Discord Bot",
    "features": [
      "Tickets, Modmail",
      "Welcoming system",
      "AI Assistant",
      "Question of the Day",
      "Partnership System",
      "AI assistant",
      "Logs",
      "Giveaways"
    ],
    "details": [],
    "longDescription": "A Utility Public Discord Bot",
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
    "description": "A GameHub Website",
    "userShort": "A GameHub Website",
    "features": [
      "Showcases Multiple Games",
      "Free Games No Downloads",
      "Pick a game. and Play instantly",
      "Bots",
      "Play locally with friends"
    ],
    "details": [],
    "longDescription": "A Game Website, showcasing hundreds of game's created by W4Whiskers",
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
              <p className="project-modal-notes">{project.notes}</p>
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
              I like making things. Pick a shelf down there and I&apos;ll show you
              what fits on it.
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
