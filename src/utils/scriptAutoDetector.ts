import { ScriptPost, ScriptHubItem } from '../types';
import { parseRawScriptText } from './hubParser';

export interface AutoDetectedScriptInfo {
  title?: string;
  category?: string;
  description?: string;
  features: string[];
  keyStatus: 'no_key' | 'key_system';
  status: 'working' | 'updated' | 'patched';
  executors: string[];
  tags: string[];
  imageUrl?: string;
  mobileSupported: boolean;
  pcSupported: boolean;
  scriptHubs: ScriptHubItem[];
  cleanedCode: string;
}

const GAME_MAPPINGS: { name: string; category: string; keywords: string[]; defaultImage: string }[] = [
  {
    name: 'Blox Fruits',
    category: 'Blox Fruits Script',
    keywords: ['blox fruit', 'bloxfruit', 'blox fruits', 'bloxfruits', 'sea 1', 'sea 2', 'sea 3', 'mirage', 'dough', 'godhuman', 'devil fruit', 'hoho', 'w-azure', 'redz'],
    defaultImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80'
  },
  {
    name: 'Fisch',
    category: 'Fisch',
    keywords: ['fisch', 'fish', 'fishing', 'rod', 'instant catch', 'auto reel', 'shake', 'aurora rod', 'speed reel'],
    defaultImage: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&auto=format&fit=crop&q=80'
  },
  {
    name: 'Rivals',
    category: 'Rivals',
    keywords: ['rivals', 'rival', 'silent aim', 'aimbot', 'auto shoot', 'esp rival', 'gun', 'fps'],
    defaultImage: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=1200&auto=format&fit=crop&q=80'
  },
  {
    name: 'Steal An Egg',
    category: 'Steal An Egg',
    keywords: ['steal an egg', 'stealanegg', 'egg', 'ouroboros', 'nest', 'infinite stamina'],
    defaultImage: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?w=1200&auto=format&fit=crop&q=80'
  },
  {
    name: 'Blade Ball',
    category: 'Scripts',
    keywords: ['blade ball', 'bladeball', 'auto parry', 'parry', 'curve', 'ball spam', 'infinity'],
    defaultImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80'
  },
  {
    name: 'Anime Vanguards',
    category: 'Scripts',
    keywords: ['anime vanguard', 'anime vanguards', 'vanguards', 'auto place', 'auto upgrade', 'infinite gems', 'macro'],
    defaultImage: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80'
  },
  {
    name: 'Pet Simulator 99',
    category: 'Scripts',
    keywords: ['pet sim', 'ps99', 'pet simulator', 'auto farm coins', 'auto hatch', 'huges'],
    defaultImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80'
  },
  {
    name: 'Da Hood',
    category: 'Scripts',
    keywords: ['da hood', 'dahood', 'lock', 'camlock', 'silent lock', 'auto reload', 'anticheat bypass'],
    defaultImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80'
  },
  {
    name: 'Murder Mystery 2',
    category: 'Scripts',
    keywords: ['mm2', 'murder mystery', 'auto grab gun', 'kill all', 'esp murderer', 'sheriff'],
    defaultImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80'
  },
  {
    name: 'Executor',
    category: 'Executor',
    keywords: ['executor', 'delta executor', 'fluxus', 'arceus x', 'codex', 'wave', 'solara', 'hydrogen', 'apk', 'vng', 'byfron'],
    defaultImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80'
  }
];

const FEATURE_PATTERNS: { pattern: RegExp; featureName: string }[] = [
  { pattern: /auto\s*farm|autofarm|level\s*farm/i, featureName: 'Auto Farm & Fast Level' },
  { pattern: /fast\s*attack|fast\s*punch|speed\s*attack/i, featureName: 'Fast Attack / Kill Aura' },
  { pattern: /instant\s*catch|auto\s*catch|auto\s*fish|auto\s*reel/i, featureName: 'Instant Reel & Auto Catch' },
  { pattern: /auto\s*shake|shake\s*bypass/i, featureName: 'Auto Shake (Bypassed)' },
  { pattern: /silent\s*aim|aimbot|auto\s*aim/i, featureName: 'Silent Aim & Aimbot' },
  { pattern: /esp|wallhack|player\s*esp|box\s*esp|tracers/i, featureName: 'Player & Item ESP (Wallhack)' },
  { pattern: /auto\s*parry|perfect\s*parry|parry\s*aura/i, featureName: 'Auto Parry & Ball Predictor' },
  { pattern: /no\s*key|keyless|without\s*key|no\s*linkvertise/i, featureName: 'No Key System (100% Keyless)' },
  { pattern: /teleport|tp\s*to|island\s*tp|bring\s*mobs/i, featureName: 'Mob & Island Teleport' },
  { pattern: /auto\s*sell|auto\s*chest|collect\s*drops/i, featureName: 'Auto Sell & Chest Collect' },
  { pattern: /god\s*mode|infinite\s*health|immortal/i, featureName: 'God Mode / Damage Reducer' },
  { pattern: /walkspeed|fly|infinite\s*jump|noclip/i, featureName: 'WalkSpeed, Fly & NoClip' },
  { pattern: /anti\s*ban|bypass|safe\s*execution/i, featureName: 'Safe Anti-Cheat Protection' },
  { pattern: /mobile\s*support|delta\s*support|fluxus\s*support/i, featureName: 'Mobile (Delta/Fluxus) & PC Ready' },
  { pattern: /infinite\s*stamina|inf\s*stamina/i, featureName: 'Infinite Stamina' }
];

export function autoDetectScriptDetails(rawInput: string, existingTitle?: string): AutoDetectedScriptInfo {
  const text = rawInput || '';
  const lower = text.toLowerCase();

  // 1. Detect Game & Category
  let detectedGame = 'Roblox';
  let detectedCategory = 'Scripts';
  let defaultImage = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80';

  for (const item of GAME_MAPPINGS) {
    if (item.keywords.some(k => lower.includes(k))) {
      detectedGame = item.name;
      detectedCategory = item.category;
      defaultImage = item.defaultImage;
      break;
    }
  }

  // 2. Detect Key System Status
  const isNoKey = /no\s*key|keyless|without\s*key|bypassed\s*key|no\s*getkey|no-key/i.test(text);
  const isKeySystem = /get\s*key|key\s*system|linkvertise|lootlabs|workink|key:\s*http/i.test(text);
  const keyStatus = isNoKey ? 'no_key' : (isKeySystem ? 'key_system' : 'no_key');

  // 3. Detect Status
  let status: 'working' | 'updated' | 'patched' = 'working';
  if (/patched|outdated|not\s*working/i.test(text)) {
    status = 'patched';
  } else if (/updated|new\s*update|v\d+/i.test(text)) {
    status = 'updated';
  }

  // 4. Detect Highlight Features
  const detectedFeatures: string[] = [];
  for (const feat of FEATURE_PATTERNS) {
    if (feat.pattern.test(text)) {
      if (!detectedFeatures.includes(feat.featureName)) {
        detectedFeatures.push(feat.featureName);
      }
    }
  }

  // Ensure at least top default features exist if none parsed
  if (detectedFeatures.length === 0) {
    detectedFeatures.push('Auto Farm & Level Up', 'Safe Script Hub', keyStatus === 'no_key' ? 'No Key System' : 'Key System Included');
  }

  // 5. Detect Executors
  const availableExecutors = ['Delta', 'Fluxus', 'Arceus X', 'Codex', 'Wave', 'Hydrogen', 'Solara', 'KRNL', 'Synapse Z'];
  const foundExecutors: string[] = [];
  for (const exec of availableExecutors) {
    if (lower.includes(exec.toLowerCase())) {
      foundExecutors.push(exec);
    }
  }
  const executors = foundExecutors.length > 0 ? foundExecutors : ['Delta', 'Fluxus', 'Arceus X', 'Codex', 'Wave'];

  // 6. Detect Mobile / PC Support
  const mobileSupported = true; // Roblox mobile scripts are standard on this site
  const pcSupported = !lower.includes('mobile only');

  // 7. Parse Hubs
  const scriptHubs = parseRawScriptText(text);

  // 8. Generate Auto Title if not provided or messy
  let cleanTitle = existingTitle?.trim() || '';
  if (!cleanTitle || cleanTitle.length < 5) {
    const firstLine = text.split('\n')[0]?.trim() || '';
    if (firstLine && firstLine.length > 5 && firstLine.length < 80 && !firstLine.startsWith('loadstring') && !firstLine.startsWith('_G')) {
      cleanTitle = firstLine.replace(/^[#\-\*\s]+/, '').replace(/\[copy\]/gi, '').trim();
    } else {
      const keySuffix = keyStatus === 'no_key' ? 'No Key' : 'Key';
      cleanTitle = `${detectedGame} Script ${keySuffix} (Auto Farm & Features)`;
    }
  }

  // 9. Generate Tags
  const tagsSet = new Set<string>();
  tagsSet.add(detectedGame);
  tagsSet.add('Roblox');
  tagsSet.add('Script');
  if (keyStatus === 'no_key') tagsSet.add('No Key');
  if (detectedFeatures.some(f => f.toLowerCase().includes('auto farm'))) tagsSet.add('Auto Farm');
  if (detectedFeatures.some(f => f.toLowerCase().includes('esp'))) tagsSet.add('ESP');
  if (detectedFeatures.some(f => f.toLowerCase().includes('aim'))) tagsSet.add('Aimbot');
  if (detectedFeatures.some(f => f.toLowerCase().includes('catch') || f.toLowerCase().includes('reel'))) tagsSet.add('Auto Catch');
  tagsSet.add('Mobile');

  // 10. Generate Description Summary
  const desc = `${detectedGame.toUpperCase()} Script Hub. Includes ${detectedFeatures.slice(0, 3).join(', ')}. Verified working with ${keyStatus === 'no_key' ? 'No Key required' : 'quick key system'}. Compatible with Mobile (${executors.slice(0, 3).join(', ')}) and PC executors.`;

  return {
    title: cleanTitle,
    category: detectedCategory,
    description: desc,
    features: detectedFeatures,
    keyStatus,
    status,
    executors,
    tags: Array.from(tagsSet),
    imageUrl: defaultImage,
    mobileSupported,
    pcSupported,
    scriptHubs,
    cleanedCode: text.trim()
  };
}
