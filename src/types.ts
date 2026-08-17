export interface ScriptHubItem {
  id?: string;
  name: string;
  code: string;
  isKeyRequired?: boolean;
}

export interface ScriptPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  imageUrl: string;
  description: string;
  scriptCode: string;
  scriptHubs?: ScriptHubItem[];
  status: 'working' | 'updated' | 'testing' | 'patched' | 'hot';
  keyStatus: 'no_key' | 'key_system';
  executors: string[];
  tags: string[];
  author: string;
  isPinned: boolean;
  views: number;
  copies: number;
  likes: number;
  createdAt: string;
  updatedAt: string;
  downloadUrl?: string;
  features?: string[];
  mobileSupported?: boolean;
  pcSupported?: boolean;
}

export type CategoryType = 
  | 'All'
  | 'Blox Fruits'
  | 'Scripts'
  | 'Executor'
  | 'Blade Ball'
  | 'Arsenal'
  | 'Anime Vanguards'
  | 'Utilities';

export interface SiteStats {
  totalScripts: number;
  totalCopies: number;
  totalViews: number;
  categories: { [key: string]: number };
}

export interface ScriptSuggestion {
  id: string;
  gameName: string;
  requestedFeatures: string;
  scriptLinkOrNotes?: string;
  userNickname?: string;
  status: 'pending' | 'reviewed' | 'published' | 'declined';
  createdAt: string;
}
