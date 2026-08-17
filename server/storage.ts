import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { ScriptPost, ScriptSuggestion } from '../src/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');
const SUGGESTIONS_FILE = path.join(DATA_DIR, 'suggestions.json');

const INITIAL_POSTS: ScriptPost[] = [
  {
    id: 'post-steal-an-egg-script-18-hub',
    title: 'Steal An Egg Script No Key - 18 Best Hub (2026)',
    slug: 'steal-an-egg-script',
    category: 'Scripts',
    imageUrl: '/src/assets/images/steal_an_egg_banner_1786990716228.jpg',
    description: 'STEAL AN EGG Script No Key 2026 AUTO FARM, INSTANT STEAL, AUTO PLACE, HATCH, AUTO SELL, UPGRADE ALL (18 BEST HUB)',
    scriptCode: `loadstring(game:HttpGet("https://raw.githubusercontent.com/joustingmatch/Ouroboros/main/loader.lua"))()`,
    scriptHubs: [
      {
        id: 'hub-1',
        name: '-- 1. OUROBOROS HUB (No Key)',
        code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/joustingmatch/Ouroboros/main/loader.lua"))()`
      },
      {
        id: 'hub-2',
        name: '-- 2. CHIYO HUB',
        code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/kaisenlmao/loader/refs/heads/main/chiyo.lua"))()`
      },
      {
        id: 'hub-3',
        name: '-- 3. ASVRA HUB',
        code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/asvraRoblox/stealegg/refs/heads/main/main"))()`
      },
      {
        id: 'hub-4',
        name: '-- 4. PROBEST HUB',
        code: `loadstring(game:HttpGet("https://api.jnkie.com/api/v1/luascripts/public/0199b576f5c2d5a34159f0f9f4e1de0a566b4d1da5b1cfa5d2f71ade9bdcaa24/download"))()`
      },
      {
        id: 'hub-5',
        name: '-- 5. GS HUB',
        code: `loadstring(game:HttpGet("https://gist.githubusercontent.com/spiritualgaming1123-beep/46ef55c5f8284e076aafc5ebd12233f4/raw/5b24749c3931c1838a76e64c9af508dcdd03700a/gistfile1.lua"))()`
      },
      {
        id: 'hub-6',
        name: '-- 6. NASI RENDANG HUB',
        code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/JualNasiRendang/loader/refs/heads/main/main.lua"))()`
      },
      {
        id: 'hub-7',
        name: '-- 7. LUMIN HUB',
        code: `loadstring(game:HttpGet("http://luminon.top/loader.lua"))()`
      },
      {
        id: 'hub-8',
        name: '-- 8. AIRFLOW HUB',
        code: `loadstring(game:HttpGet("https://airflowscript.com/loader"))()`
      },
      {
        id: 'hub-9',
        name: '-- 9. SPEED HUB',
        code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/AhmadV99/Speed-Hub-X/main/Speed%20Hub%20X.lua", true))()`
      },
      {
        id: 'hub-10',
        name: '-- 10. BIGFROOT HUB',
        code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/hanniii1/Loader/refs/heads/main/BFLoader.lua"))()`
      },
      {
        id: 'hub-11',
        name: '-- 11. SPORTSCLUB HUB',
        code: `loadstring(game:HttpGet("https://loader.sportsclub.fun/loader.luau"))()`
      },
      {
        id: 'hub-12',
        name: '-- 12. NOVA HUB',
        code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/NovaHubRBLX/NovaHub/refs/heads/main/novahub.lua"))()`
      },
      {
        id: 'hub-13',
        name: '-- 13. SCRIPTVERSE HUB',
        code: `loadstring(game:HttpGet("https://scriptversekey.xyz/s/steal-an-egg"))()`
      },
      {
        id: 'hub-14',
        name: '-- 14. YURI HUB',
        code: `_G.autoExec = false\nloadstring(game:HttpGet("https://raw.githubusercontent.com/iLove-yuri/leeeeesbian/refs/heads/main/homumado.lua"))()`
      },
      {
        id: 'hub-15',
        name: '-- 15. SAIOPS HUB',
        code: `loadstring(game:HttpGet("https://api.saiops.cc/scripts/Steal-An-Egg-Script.lua"))()`
      },
      {
        id: 'hub-16',
        name: '-- 16. VANTAGE HUB',
        code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/MisterNovitski/Vantage/refs/heads/main/mm2.txt", true))()`
      },
      {
        id: 'hub-17',
        name: '-- 17. AJJANS HUB',
        code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/virtuososvisualedits-prog/Ww/refs/heads/main/final-obfuscated.lua"))()`
      },
      {
        id: 'hub-18',
        name: '-- 18. NEMESISHUB',
        code: `loadstring(game:HttpGet("https://raw.githubusercontent.com/x2zu/loader/main/freeloader.lua", true))()`
      }
    ],
    status: 'working',
    keyStatus: 'no_key',
    executors: ['Delta', 'Fluxus', 'Arceus X', 'Codex', 'Wave', 'Hydrogen'],
    tags: ['Roblox Script', 'Steal An Egg Script', 'Steal An Egg Script Mobile', 'Steal An Egg Script No Key', 'Steal An Egg Script Pastebin'],
    author: 'Admin',
    isPinned: true,
    views: 45290,
    copies: 31200,
    likes: 4890,
    createdAt: '2026-08-18T02:17:00.000Z',
    updatedAt: '2026-08-18T02:17:00.000Z',
    mobileSupported: true,
    pcSupported: true,
    features: [
      'Auto Farm',
      'Instant Steal',
      'Auto Place',
      'Auto Hatch',
      'Auto Sell',
      'Upgrade'
    ]
  },
  {
    id: 'post-blox-fruits-farm-hub',
    title: 'Blox Fruits Script No Key - Farm Hub (2026)',
    slug: 'blox-fruits-script-no-key-farm-hub',
    category: 'Blox Fruits Script',
    imageUrl: '/src/assets/images/blox_fruits_banner_1786990729917.jpg',
    description: 'Blox Fruits No Key Farm Hub updated with Fast Attack, Auto Quest, Auto Chest, and Fruit Finder.',
    scriptCode: `loadstring(game:HttpGet('https://raw.githubusercontent.com/scriptpastebin/bloxfruits/main/farmhub.lua'))()`,
    status: 'working',
    keyStatus: 'no_key',
    executors: ['Delta', 'Fluxus', 'Arceus X', 'Codex'],
    tags: ['Blox Fruits', 'Farm Hub', 'No Key', 'Fast Attack'],
    author: 'Admin',
    isPinned: true,
    views: 38200,
    copies: 24100,
    likes: 3120,
    createdAt: '2026-08-18T00:00:00.000Z',
    updatedAt: '2026-08-18T00:00:00.000Z',
    mobileSupported: true,
    pcSupported: true,
    features: [
      'Auto Farm Level & Quests',
      'Fast Attack No Cooldown',
      'Auto Stats & Mastery',
      'Auto Buy Devil Fruit'
    ]
  },
  {
    id: 'post-blox-fruits-speed-hub',
    title: 'Blox Fruits Script No Key - Speed Hub',
    slug: 'blox-fruits-script-no-key-speed-hub',
    category: 'Blox Fruits Script',
    imageUrl: '/src/assets/images/blox_fruits_banner_1786990729917.jpg',
    description: 'Speed Hub X for Blox Fruits with clean UI, zero lag, auto raid, sea 1/2/3 complete support, and ESP.',
    scriptCode: `loadstring(game:HttpGet('https://raw.githubusercontent.com/AhmadX99/Speed-Hub-X/main/SpeedHub.lua'))()`,
    status: 'working',
    keyStatus: 'no_key',
    executors: ['Delta', 'Arceus X', 'Codex', 'Wave'],
    tags: ['Blox Fruits', 'Speed Hub', 'Auto Raid', 'No Key'],
    author: 'Admin',
    isPinned: false,
    views: 29100,
    copies: 18900,
    likes: 2750,
    createdAt: '2026-08-17T12:00:00.000Z',
    updatedAt: '2026-08-17T12:00:00.000Z',
    mobileSupported: true,
    pcSupported: true,
    features: [
      'Instant Auto Farm Sea 1 to 3',
      'Auto Raid & Law Raid',
      'Player & Fruit ESP',
      'Teleport to Any Island'
    ]
  },
  {
    id: 'post-steal-an-egg-agains-hub',
    title: 'Steal An Egg Script - Agains Hub',
    slug: 'steal-an-egg-script-agains-hub',
    category: 'Scripts',
    imageUrl: '/src/assets/images/steal_an_egg_banner_1786990716228.jpg',
    description: 'Agains Hub specialized for Steal An Egg. Instant egg grabber, walkspeed booster, and auto deposit.',
    scriptCode: `loadstring(game:HttpGet('https://raw.githubusercontent.com/awvxshxb1oc/stealegg/main/agarx.lua'))()`,
    status: 'working',
    keyStatus: 'no_key',
    executors: ['Delta', 'Fluxus', 'Arceus X'],
    tags: ['Steal An Egg', 'Agains Hub', 'Auto Steal'],
    author: 'Admin',
    isPinned: false,
    views: 21500,
    copies: 13400,
    likes: 1980,
    createdAt: '2026-08-17T08:00:00.000Z',
    updatedAt: '2026-08-17T08:00:00.000Z',
    mobileSupported: true,
    pcSupported: true,
    features: [
      'Instant Steal Eggs without Waiting',
      'Auto Deposit to Base',
      'Speed Boost & Infinite Stamina'
    ]
  },
  {
    id: 'post-steal-an-egg-speed-hub',
    title: 'Steal An Egg Script - Speed Hub',
    slug: 'steal-an-egg-script-speed-hub',
    category: 'Scripts',
    imageUrl: '/src/assets/images/steal_an_egg_banner_1786990716228.jpg',
    description: 'Speed Hub Edition for Steal An Egg with anti-detection and auto egg collector.',
    scriptCode: `loadstring(game:HttpGet('https://raw.githubusercontent.com/AhmadX99/Speed-Hub-X/main/SpeedHub.lua'))()`,
    status: 'working',
    keyStatus: 'no_key',
    executors: ['Delta', 'Codex', 'Arceus X', 'Wave'],
    tags: ['Steal An Egg', 'Speed Hub', 'Auto Collector'],
    author: 'Admin',
    isPinned: false,
    views: 18400,
    copies: 10900,
    likes: 1540,
    createdAt: '2026-08-16T15:00:00.000Z',
    updatedAt: '2026-08-16T15:00:00.000Z',
    mobileSupported: true,
    pcSupported: true,
    features: [
      'Fast Collector Loop',
      'Auto Hatch Mythic Eggs',
      'Anti-Stun'
    ]
  },
  {
    id: 'post-blox-fruits-hoho-v4',
    title: 'Blox Fruits Hub - Auto Farm Level 2550, Mirage & Sea Beast V4 [No Key]',
    slug: 'blox-fruits-hub-auto-farm-level-2550',
    category: 'Blox Fruits Script',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    description: 'The ultimate all-in-one Blox Fruits script for update 24. Features automated quest farming, fruit sniper, mastery leveling, fast sea events, Mirage Island finder, and Gear 5 awakening. Works smoothly on both Mobile and PC executors without key system.',
    scriptCode: `loadstring(game:HttpGet('https://raw.githubusercontent.com/scriptpastebin/bloxfruits/main/hohohub.lua'))()`,
    status: 'working',
    keyStatus: 'no_key',
    executors: ['Delta', 'Fluxus', 'Arceus X', 'Codex', 'Wave', 'Hydrogen'],
    tags: ['Blox Fruits', 'Auto Farm', 'No Key', 'Sea Event', 'Mirage', 'Mobile'],
    author: 'Admin',
    isPinned: true,
    views: 14280,
    copies: 8930,
    likes: 1250,
    createdAt: '2026-08-15T12:00:00.000Z',
    updatedAt: '2026-08-17T08:30:00.000Z',
    mobileSupported: true,
    pcSupported: true,
    features: [
      'Auto Farm Quest & Level 1 to 2550 (Fast Mode)',
      'Auto Sea Event V4 & Kitsune Island',
      'Auto Mirage Island & Blue Gear Teleport',
      'Fruit Sniper & Auto Store Devil Fruits',
      'Auto Mastery for Melee, Sword, and Fruits',
      'Fast Attack & Anti-Ban Security Hooks'
    ]
  },
  {
    id: 'post-delta-executor-v2',
    title: 'Delta Executor v2.6.4 APK & Windows - 100% Level 8 UNC Bypass [Updated]',
    slug: 'delta-executor-apk-windows-download',
    category: 'Executor',
    imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80',
    description: 'Latest Delta Executor release with full UNC (Universal Naming Convention) 100% pass score. Includes updated injection core, smooth mobile UI, no crashes, and fast keyless bypass support for Android & Windows.',
    scriptCode: `-- Delta Executor Auto-Loader Hook & Quick Injector
local delta = loadstring(game:HttpGet("https://api.delta-executor.com/loader.lua"))()
delta:Notify("Delta Executor Ready - 100% UNC Support")`,
    status: 'updated',
    keyStatus: 'no_key',
    executors: ['Delta'],
    tags: ['Executor', 'Android APK', 'Windows', 'Level 8', 'Delta'],
    author: 'Admin',
    isPinned: true,
    views: 29400,
    copies: 15600,
    likes: 3410,
    createdAt: '2026-08-14T09:00:00.000Z',
    updatedAt: '2026-08-16T14:20:00.000Z',
    mobileSupported: true,
    pcSupported: true,
    downloadUrl: 'https://delta-executor.com/download',
    features: [
      '100% UNC Executor Capability',
      'Auto-Execute Folder Support',
      'Built-in Script Searcher & Pastebin Hub',
      'Crash Fix for 64-bit Android Devices'
    ]
  },
  {
    id: 'post-blade-ball-auto-parry',
    title: 'Blade Ball - Super God Auto Parry, Visual Curve Curve & Infinity Clash',
    slug: 'blade-ball-auto-parry-god-mode',
    category: 'Scripts',
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80',
    description: 'Instant reaction auto-parry calculation engine for Blade Ball. Accurately predicts curved balls, infinity ball speed, spam clash, and teleporting abilities. Highly customizable distance slider with silent mode.',
    scriptCode: `loadstring(game:HttpGet("https://raw.githubusercontent.com/scriptpastebin/bladeball/main/autoparry_v2.lua"))()`,
    status: 'working',
    keyStatus: 'no_key',
    executors: ['Delta', 'Arceus X', 'Fluxus', 'Codex', 'Wave', 'Solara'],
    tags: ['Blade Ball', 'Auto Parry', 'Silent', 'PVP', 'OP'],
    author: 'Admin',
    isPinned: false,
    views: 18900,
    copies: 11200,
    likes: 2190,
    createdAt: '2026-08-13T16:00:00.000Z',
    updatedAt: '2026-08-16T18:00:00.000Z',
    mobileSupported: true,
    pcSupported: true,
    features: [
      'Advanced 0ms Auto Parry with Curve Detection',
      'Auto Spam Click Clash Battles (Up to 80 CPS)',
      'Custom Ball Tracer & Distance Indicator',
      'Auto Ability Triggers and Double Jump'
    ]
  },
  {
    id: 'post-redz-blox-fruits',
    title: 'Redz Hub Blox Fruits - Fast Attack, Auto Chest & Raid Farm [Mobile UI]',
    slug: 'redz-hub-blox-fruits-script',
    category: 'Blox Fruits Script',
    imageUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80',
    description: 'The community favorite Redz Hub optimized for low-end mobile devices and PC. Clean interface with smooth tab navigation, fast attack speed multiplier, chest farm loop, and auto dungeon raids.',
    scriptCode: `loadstring(game:HttpGet("https://raw.githubusercontent.com/REDzHUB/BloxFruits/main/redz9999"))()`,
    status: 'working',
    keyStatus: 'no_key',
    executors: ['Delta', 'Fluxus', 'Arceus X', 'Codex', 'Hydrogen'],
    tags: ['Blox Fruits', 'Redz Hub', 'Fast Attack', 'Mobile Friendly'],
    author: 'Admin',
    isPinned: false,
    views: 31200,
    copies: 22100,
    likes: 4100,
    createdAt: '2026-08-12T10:00:00.000Z',
    updatedAt: '2026-08-15T20:00:00.000Z',
    mobileSupported: true,
    pcSupported: true,
    features: [
      'Smooth Mobile Touch Controls & Draggable HUD',
      'Auto Law / Cake Prince / Dough King Farm',
      'Auto Buy Chip & Complete Awakened Raids',
      'Safe Teleport without Kick Detections'
    ]
  },
  {
    id: 'post-arceus-x-neo',
    title: 'Arceus X NEO v1.4.2 - Latest Android & iOS Roblox Executor [Free]',
    slug: 'arceus-x-neo-latest-version',
    category: 'Executor',
    imageUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&auto=format&fit=crop&q=80',
    description: 'Download Arceus X NEO Android APK with improved script hub, custom themes, script tabs, and high stability. 100% free with key generator support.',
    scriptCode: `-- Arceus X Neo Ingame Script Console
loadstring(game:HttpGet("https://spdmteam.com/scripts/console.lua"))()`,
    status: 'working',
    keyStatus: 'no_key',
    executors: ['Arceus X'],
    tags: ['Executor', 'Arceus X', 'Android', 'iOS', 'Mobile'],
    author: 'Admin',
    isPinned: false,
    views: 22300,
    copies: 9800,
    likes: 1840,
    createdAt: '2026-08-11T14:30:00.000Z',
    updatedAt: '2026-08-14T11:00:00.000Z',
    mobileSupported: true,
    pcSupported: false,
    downloadUrl: 'https://spdmteam.com',
    features: [
      'Support Android 10, 11, 12, 13, 14, 15',
      'Integrated Script Cloud Search',
      'Memory Optimization for 3GB+ RAM'
    ]
  },
  {
    id: 'post-arsenal-silent-aimbot',
    title: 'Arsenal - Silent Aim, Wallbang, Box ESP & Infinite Ammo Script',
    slug: 'arsenal-silent-aim-esp-script',
    category: 'Scripts',
    imageUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=1200&auto=format&fit=crop&q=80',
    description: 'High performance FPS script for Arsenal. Features silent aim that snaps bullets to heads, enemy outline ESP with distance and health indicators, auto-shoot triggerbot, and recoil modifier.',
    scriptCode: `loadstring(game:HttpGet("https://raw.githubusercontent.com/scriptpastebin/arsenal/main/silentaim.lua"))()`,
    status: 'working',
    keyStatus: 'no_key',
    executors: ['Delta', 'Wave', 'Solara', 'Codex', 'Fluxus'],
    tags: ['Arsenal', 'Aimbot', 'ESP', 'FPS', 'PC & Mobile'],
    author: 'Admin',
    isPinned: false,
    views: 15400,
    copies: 9200,
    likes: 1470,
    createdAt: '2026-08-10T18:00:00.000Z',
    updatedAt: '2026-08-13T19:00:00.000Z',
    mobileSupported: true,
    pcSupported: true,
    features: [
      'FOV Circle Adjustable Radius & Smoothness',
      'Wallbang & Penetration Target Selection',
      'Box ESP, Skeleton ESP & Health Bars',
      'Auto Gun Switch & Bunny Hop'
    ]
  }
];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getPosts(): ScriptPost[] {
  ensureDataDir();
  try {
    if (!fs.existsSync(POSTS_FILE)) {
      fs.writeFileSync(POSTS_FILE, JSON.stringify(INITIAL_POSTS, null, 2), 'utf-8');
      return INITIAL_POSTS;
    }
    const data = fs.readFileSync(POSTS_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : INITIAL_POSTS;
  } catch (error) {
    console.error('Error reading posts file:', error);
    return INITIAL_POSTS;
  }
}

export function savePosts(posts: ScriptPost[]): boolean {
  ensureDataDir();
  try {
    fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error saving posts file:', error);
    return false;
  }
}

export interface AppConfig {
  adminPasswordHash: string;
  adminSalt: string;
  siteTitle: string;
  siteSubtitle: string;
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

export function getConfig(): AppConfig {
  ensureDataDir();
  const defaultSalt = 'scriptpastebin-secret-salt-2026';
  const defaultConfig: AppConfig = {
    adminPasswordHash: hashPassword('admin123', defaultSalt),
    adminSalt: defaultSalt,
    siteTitle: 'ScriptPastebin',
    siteSubtitle: 'The Best Free Roblox Scripts & Executor Hub'
  };

  try {
    if (!fs.existsSync(CONFIG_FILE)) {
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(defaultConfig, null, 2), 'utf-8');
      return defaultConfig;
    }
    const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading config file:', error);
    return defaultConfig;
  }
}

export function saveConfig(config: AppConfig): boolean {
  ensureDataDir();
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error saving config file:', error);
    return false;
  }
}

export function verifyAdminPassword(password: string): boolean {
  const config = getConfig();
  const hashedInput = hashPassword(password, config.adminSalt);
  return hashedInput === config.adminPasswordHash;
}

export function updateAdminPassword(newPassword: string): boolean {
  const config = getConfig();
  const newHash = hashPassword(newPassword, config.adminSalt);
  config.adminPasswordHash = newHash;
  return saveConfig(config);
}

// Generate simple HMAC session token for admin
export function generateAdminToken(): string {
  const config = getConfig();
  const timestamp = Date.now().toString();
  const signature = crypto.createHmac('sha256', config.adminSalt).update(timestamp).digest('hex');
  return `${timestamp}.${signature}`;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const config = getConfig();
  const [timestamp, signature] = token.split('.');
  if (!timestamp || !signature) return false;

  const expectedSignature = crypto.createHmac('sha256', config.adminSalt).update(timestamp).digest('hex');
  if (signature !== expectedSignature) return false;

  // Token valid for 7 days
  const tokenAge = Date.now() - parseInt(timestamp, 10);
  return tokenAge < 7 * 24 * 60 * 60 * 1000;
}

// User Suggestions Storage & Management
export function getSuggestions(): ScriptSuggestion[] {
  ensureDataDir();
  try {
    if (!fs.existsSync(SUGGESTIONS_FILE)) {
      const initialSuggestions: ScriptSuggestion[] = [
        {
          id: 'sug-welcome-1',
          gameName: 'Fisch',
          requestedFeatures: 'Auto catch, instant reel, auto sell, no key system if possible!',
          scriptLinkOrNotes: 'Working on mobile Delta and Fluxus',
          userNickname: 'RobloxGamer2026',
          status: 'pending',
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
        },
        {
          id: 'sug-welcome-2',
          gameName: 'Rivals',
          requestedFeatures: 'Silent aim, auto shoot, ESP boxes & tracers for mobile',
          scriptLinkOrNotes: 'Preferably no key',
          userNickname: 'AidenX',
          status: 'reviewed',
          createdAt: new Date(Date.now() - 3600000 * 20).toISOString()
        }
      ];
      fs.writeFileSync(SUGGESTIONS_FILE, JSON.stringify(initialSuggestions, null, 2), 'utf-8');
      return initialSuggestions;
    }
    const data = fs.readFileSync(SUGGESTIONS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading suggestions file:', error);
    return [];
  }
}

export function saveSuggestions(suggestions: ScriptSuggestion[]): boolean {
  ensureDataDir();
  try {
    fs.writeFileSync(SUGGESTIONS_FILE, JSON.stringify(suggestions, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error saving suggestions file:', error);
    return false;
  }
}
