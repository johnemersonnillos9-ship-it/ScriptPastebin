import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { ScriptPost } from '../types';

// Initialize Firebase Web SDK
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Connect to Cloud Firestore
export const db = getFirestore(
  app,
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? firebaseConfig.firestoreDatabaseId
    : undefined
);

export const SCRIPTS_COLLECTION = 'scripts';

/**
 * Recursively strips undefined fields and cleans objects/arrays for Cloud Firestore compatibility
 */
export function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as any;
  }
  if (Array.isArray(data)) {
    return data
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item)) as any;
  }
  if (typeof data === 'object') {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        cleaned[key] = sanitizeForFirestore(value);
      }
    }
    return cleaned as T;
  }
  return data;
}

export async function safeSetDoc(docRef: any, data: any, options?: any) {
  const sanitized = sanitizeForFirestore(data);
  return options !== undefined ? setDoc(docRef, sanitized, options) : setDoc(docRef, sanitized);
}

export function normalizeScriptPost(docId: string, raw: any): ScriptPost {
  const title = raw.title || raw['Veyron Hub'] || raw['title'] || 'Veyron Script';
  const rawCode = raw.scriptCode || raw['Veyron Hub Script'] || raw.code || raw.script || '';
  const description = raw.description || 'Official Roblox Script provided by Veyron Hub.';
  const category = raw.category || 'Scripts';
  const slug = raw.slug || (title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + docId.substring(0, 6));
  
  let createdAt = new Date().toISOString();
  if (raw.createdAt) {
    if (typeof raw.createdAt === 'string') {
      createdAt = raw.createdAt;
    } else if (raw.createdAt.toDate && typeof raw.createdAt.toDate === 'function') {
      createdAt = raw.createdAt.toDate().toISOString();
    } else if (raw.createdAt.seconds) {
      createdAt = new Date(raw.createdAt.seconds * 1000).toISOString();
    }
  }

  const post: ScriptPost = {
    id: docId || raw.id || ('post-' + Math.random().toString(36).substring(2, 9)),
    title,
    slug,
    category,
    imageUrl: raw.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    description,
    scriptCode: rawCode,
    status: raw.status || 'working',
    keyStatus: raw.keyStatus || 'no_key',
    executors: Array.isArray(raw.executors) ? raw.executors : ['Delta Mobile', 'Fluxus', 'Arceus X', 'Hydrogen', 'Wave PC', 'Solara'],
    tags: Array.isArray(raw.tags) ? raw.tags : [category, 'Veyron Hub', 'Working'],
    author: raw.author || 'Veyron Hub',
    isPinned: Boolean(raw.isPinned),
    views: typeof raw.views === 'number' ? raw.views : 1,
    copies: typeof raw.copies === 'number' ? raw.copies : 0,
    likes: typeof raw.likes === 'number' ? raw.likes : 0,
    createdAt,
    updatedAt: raw.updatedAt || createdAt,
    mobileSupported: raw.mobileSupported !== undefined ? Boolean(raw.mobileSupported) : true,
    pcSupported: raw.pcSupported !== undefined ? Boolean(raw.pcSupported) : true,
    isVerifiedLegit: raw.isVerifiedLegit !== undefined ? Boolean(raw.isVerifiedLegit) : true,
    verifiedBy: raw.verifiedBy || 'Veyron Verified',
    verifiedExecutor: raw.verifiedExecutor || 'Delta Mobile & PC',
    verifiedDate: raw.verifiedDate || createdAt.split('T')[0],
    features: Array.isArray(raw.features) ? raw.features : ['Auto Farm & Leveling', 'Instant Execution', 'Bypass Detection']
  };

  if (Array.isArray(raw.scriptHubs) && raw.scriptHubs.length > 0) {
    post.scriptHubs = raw.scriptHubs;
  }
  if (raw.downloadUrl) post.downloadUrl = raw.downloadUrl;
  if (raw.proofImageUrl) post.proofImageUrl = raw.proofImageUrl;
  if (raw.verificationNotes) post.verificationNotes = raw.verificationNotes;

  return post;
}

/**
 * Fetch all scripts directly from Cloud Firestore 'scripts' collection
 */
export async function getScriptsFromFirestore(): Promise<ScriptPost[]> {
  try {
    const scriptsCol = collection(db, SCRIPTS_COLLECTION);
    const snap = await getDocs(scriptsCol);
    const scripts: ScriptPost[] = [];
    snap.forEach((d) => {
      const raw = d.data();
      if (raw) {
        scripts.push(normalizeScriptPost(d.id, raw));
      }
    });

    // Sort pinned first, then by date newest
    scripts.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return scripts;
  } catch (error) {
    console.error('Error fetching scripts from Firestore:', error);
    throw error;
  }
}

/**
 * Save or update a script directly in Cloud Firestore 'scripts' collection
 */
export async function saveScriptToFirestore(post: ScriptPost): Promise<void> {
  try {
    const docRef = doc(db, SCRIPTS_COLLECTION, post.id);
    await safeSetDoc(docRef, post, { merge: true });
    console.log(`✅ Saved script "${post.title}" (${post.id}) to Firestore 'scripts' collection.`);
  } catch (error) {
    console.error('Error saving script to Firestore:', error);
    throw error;
  }
}

/**
 * Delete a script directly from Cloud Firestore 'scripts' collection
 */
export async function deleteScriptFromFirestore(postId: string): Promise<void> {
  try {
    const docRef = doc(db, SCRIPTS_COLLECTION, postId);
    await deleteDoc(docRef);
    console.log(`✅ Deleted script ${postId} from Firestore 'scripts' collection.`);
  } catch (error) {
    console.error('Error deleting script from Firestore:', error);
    throw error;
  }
}

export { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, orderBy };
