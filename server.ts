import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  getPosts,
  savePosts,
  getConfig,
  saveConfig,
  verifyAdminPassword,
  updateAdminPassword,
  generateAdminToken,
  verifyAdminToken,
  getSuggestions,
  saveSuggestions
} from './server/storage';
import { ScriptPost, ScriptSuggestion } from './src/types';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body parsing with support for large image payloads (base64 data URLs)
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  // Helper auth middleware
  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');
    if (!verifyAdminToken(token)) {
      return res.status(401).json({ error: 'Unauthorized: Admin access required' });
    }
    next();
  };

  // ================= API ROUTES =================

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Public: Get all posts with filtering & search
  app.get('/api/posts', (req, res) => {
    try {
      const posts = getPosts();
      const { category, search, tag, executor, status, sort } = req.query;

      let filtered = [...posts];

      if (category && category !== 'All') {
        const catStr = String(category).toLowerCase();
        filtered = filtered.filter(p => 
          p.category.toLowerCase().includes(catStr) ||
          (catStr === 'blox fruits script' && p.category.toLowerCase().includes('blox')) ||
          (catStr === 'scripts' && p.category.toLowerCase().includes('script')) ||
          (catStr === 'executor' && p.category.toLowerCase().includes('executor'))
        );
      }

      if (search) {
        const q = String(search).toLowerCase().trim();
        filtered = filtered.filter(p =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q)) ||
          p.executors.some(e => e.toLowerCase().includes(q)) ||
          p.scriptCode.toLowerCase().includes(q)
        );
      }

      if (tag) {
        const tagStr = String(tag).toLowerCase();
        filtered = filtered.filter(p => p.tags.some(t => t.toLowerCase() === tagStr));
      }

      if (executor) {
        const execStr = String(executor).toLowerCase();
        filtered = filtered.filter(p => p.executors.some(e => e.toLowerCase().includes(execStr)));
      }

      if (status) {
        const stStr = String(status).toLowerCase();
        filtered = filtered.filter(p => p.status.toLowerCase() === stStr);
      }

      // Sorting
      if (sort === 'popular') {
        filtered.sort((a, b) => (b.views + b.copies * 2 + b.likes * 3) - (a.views + a.copies * 2 + a.likes * 3));
      } else if (sort === 'copies') {
        filtered.sort((a, b) => b.copies - a.copies);
      } else if (sort === 'likes') {
        filtered.sort((a, b) => b.likes - a.likes);
      } else {
        // Default latest + pinned first
        filtered.sort((a, b) => {
          if (a.isPinned && !b.isPinned) return -1;
          if (!a.isPinned && b.isPinned) return 1;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
      }

      res.json(filtered);
    } catch (error) {
      console.error('Failed to get posts:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Public: Get single post by ID or slug
  app.get('/api/posts/:id', (req, res) => {
    try {
      const posts = getPosts();
      const post = posts.find(p => p.id === req.params.id || p.slug === req.params.id);
      if (!post) {
        return res.status(404).json({ error: 'Post not found' });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch post' });
    }
  });

  // Public: Increment view count
  app.post('/api/posts/:id/view', (req, res) => {
    try {
      const posts = getPosts();
      const index = posts.findIndex(p => p.id === req.params.id);
      if (index !== -1) {
        posts[index].views = (posts[index].views || 0) + 1;
        savePosts(posts);
        return res.json({ success: true, views: posts[index].views });
      }
      res.status(404).json({ error: 'Post not found' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update view count' });
    }
  });

  // Public: Increment copy count
  app.post('/api/posts/:id/copy', (req, res) => {
    try {
      const posts = getPosts();
      const index = posts.findIndex(p => p.id === req.params.id);
      if (index !== -1) {
        posts[index].copies = (posts[index].copies || 0) + 1;
        savePosts(posts);
        return res.json({ success: true, copies: posts[index].copies });
      }
      res.status(404).json({ error: 'Post not found' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update copy count' });
    }
  });

  // Public: Toggle like count
  app.post('/api/posts/:id/like', (req, res) => {
    try {
      const posts = getPosts();
      const index = posts.findIndex(p => p.id === req.params.id);
      if (index !== -1) {
        const { action } = req.body; // 'add' or 'remove'
        if (action === 'remove') {
          posts[index].likes = Math.max(0, (posts[index].likes || 0) - 1);
        } else {
          posts[index].likes = (posts[index].likes || 0) + 1;
        }
        savePosts(posts);
        return res.json({ success: true, likes: posts[index].likes });
      }
      res.status(404).json({ error: 'Post not found' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update like count' });
    }
  });

  // Public: Site stats
  app.get('/api/stats', (req, res) => {
    try {
      const posts = getPosts();
      const totalScripts = posts.length;
      const totalCopies = posts.reduce((acc, p) => acc + (p.copies || 0), 0);
      const totalViews = posts.reduce((acc, p) => acc + (p.views || 0), 0);
      const categories: { [key: string]: number } = {};
      posts.forEach(p => {
        categories[p.category] = (categories[p.category] || 0) + 1;
      });

      res.json({
        totalScripts,
        totalCopies,
        totalViews,
        categories
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // Public: Submit a script request or suggestion
  app.post('/api/suggestions', (req, res) => {
    try {
      const { gameName, requestedFeatures, scriptLinkOrNotes, userNickname } = req.body;
      if (!gameName || !gameName.trim()) {
        return res.status(400).json({ error: 'Game name is required' });
      }

      const suggestions = getSuggestions();
      const newSuggestion: ScriptSuggestion = {
        id: 'sug-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
        gameName: gameName.trim(),
        requestedFeatures: (requestedFeatures || 'General script / Hub request').trim(),
        scriptLinkOrNotes: (scriptLinkOrNotes || '').trim(),
        userNickname: (userNickname || 'Anonymous Gamer').trim(),
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      suggestions.unshift(newSuggestion);
      saveSuggestions(suggestions);

      res.status(201).json({
        success: true,
        message: 'Your script suggestion was submitted successfully!',
        suggestion: newSuggestion
      });
    } catch (error) {
      console.error('Error saving suggestion:', error);
      res.status(500).json({ error: 'Failed to submit suggestion' });
    }
  });

  // Admin: Get all suggestions
  app.get('/api/admin/suggestions', requireAdmin, (req, res) => {
    try {
      const suggestions = getSuggestions();
      res.json(suggestions);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch suggestions' });
    }
  });

  // Admin: Update suggestion status
  app.put('/api/admin/suggestions/:id', requireAdmin, (req, res) => {
    try {
      const { status } = req.body;
      const suggestions = getSuggestions();
      const index = suggestions.findIndex(s => s.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ error: 'Suggestion not found' });
      }

      suggestions[index].status = status;
      saveSuggestions(suggestions);
      res.json({ success: true, suggestion: suggestions[index] });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update suggestion status' });
    }
  });

  // Admin: Delete suggestion
  app.delete('/api/admin/suggestions/:id', requireAdmin, (req, res) => {
    try {
      const suggestions = getSuggestions();
      const filtered = suggestions.filter(s => s.id !== req.params.id);
      if (filtered.length === suggestions.length) {
        return res.status(404).json({ error: 'Suggestion not found' });
      }

      saveSuggestions(filtered);
      res.json({ success: true, message: 'Suggestion removed' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete suggestion' });
    }
  });

  // Admin Auth: Verify password and get session token
  app.post('/api/admin/login', (req, res) => {
    try {
      const { password } = req.body;
      if (!password) {
        return res.status(400).json({ error: 'Password is required' });
      }

      if (verifyAdminPassword(password)) {
        const token = generateAdminToken();
        return res.json({
          success: true,
          token,
          message: 'Admin login successful'
        });
      } else {
        return res.status(401).json({
          success: false,
          error: 'Incorrect admin passcode/password'
        });
      }
    } catch (error) {
      res.status(500).json({ error: 'Authentication error' });
    }
  });

  // Admin: Check token validity
  app.get('/api/admin/verify', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');
    const isValid = verifyAdminToken(token);
    res.json({ isValid });
  });

  // Admin: Change password
  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!newPassword || newPassword.length < 4) {
        return res.status(400).json({ error: 'New password must be at least 4 characters long' });
      }

      if (!verifyAdminPassword(currentPassword)) {
        return res.status(400).json({ error: 'Current password is incorrect' });
      }

      updateAdminPassword(newPassword);
      const newToken = generateAdminToken();
      res.json({ success: true, message: 'Password updated successfully', token: newToken });
    } catch (error) {
      res.status(500).json({ error: 'Failed to change password' });
    }
  });

  // Admin: Create new post
  app.post('/api/admin/posts', requireAdmin, (req, res) => {
    try {
      const {
        title,
        category,
        imageUrl,
        description,
        scriptCode,
        scriptHubs = [],
        status = 'working',
        keyStatus = 'no_key',
        executors = [],
        tags = [],
        author = 'Admin',
        isPinned = false,
        downloadUrl = '',
        features = [],
        mobileSupported = true,
        pcSupported = true
      } = req.body;

      if (!title || !category || (!scriptCode && (!scriptHubs || scriptHubs.length === 0))) {
        return res.status(400).json({ error: 'Title, Category, and Script Code are required' });
      }

      const posts = getPosts();
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') + '-' + Date.now().toString(36).substring(4);

      const newPost: ScriptPost = {
        id: 'post-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 7),
        title,
        slug,
        category,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
        description: description || 'No description provided.',
        scriptCode: scriptCode || (scriptHubs.length > 0 ? scriptHubs[0].code : ''),
        scriptHubs: Array.isArray(scriptHubs) && scriptHubs.length > 0 ? scriptHubs : undefined,
        status,
        keyStatus,
        executors: Array.isArray(executors) ? executors : [executors],
        tags: Array.isArray(tags) ? tags : (typeof tags === 'string' ? (tags as string).split(',').map((t: string) => t.trim()).filter(Boolean) : []),
        author: author || 'Admin',
        isPinned: Boolean(isPinned),
        views: 1,
        copies: 0,
        likes: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        downloadUrl: downloadUrl || undefined,
        features: Array.isArray(features) ? features : [],
        mobileSupported: Boolean(mobileSupported),
        pcSupported: Boolean(pcSupported)
      };

      posts.unshift(newPost);
      savePosts(posts);

      res.status(201).json({ success: true, post: newPost });
    } catch (error) {
      console.error('Error creating post:', error);
      res.status(500).json({ error: 'Failed to create post' });
    }
  });

  // Admin: Update post
  app.put('/api/admin/posts/:id', requireAdmin, (req, res) => {
    try {
      const posts = getPosts();
      const index = posts.findIndex(p => p.id === req.params.id);

      if (index === -1) {
        return res.status(404).json({ error: 'Post not found' });
      }

      const existing = posts[index];
      const updatedPost: ScriptPost = {
        ...existing,
        ...req.body,
        id: existing.id, // prevent id overwrite
        views: existing.views,
        copies: existing.copies,
        likes: existing.likes,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString()
      };

      posts[index] = updatedPost;
      savePosts(posts);

      res.json({ success: true, post: updatedPost });
    } catch (error) {
      console.error('Error updating post:', error);
      res.status(500).json({ error: 'Failed to update post' });
    }
  });

  // Admin: Delete post
  app.delete('/api/admin/posts/:id', requireAdmin, (req, res) => {
    try {
      const posts = getPosts();
      const filtered = posts.filter(p => p.id !== req.params.id);

      if (filtered.length === posts.length) {
        return res.status(404).json({ error: 'Post not found' });
      }

      savePosts(filtered);
      res.json({ success: true, message: 'Post deleted successfully' });
    } catch (error) {
      console.error('Error deleting post:', error);
      res.status(500).json({ error: 'Failed to delete post' });
    }
  });

  // Admin: AI Script Assistant (using Gemini API server-side with multi-model fallback & resilience)
  app.post('/api/admin/ai-assistant', requireAdmin, async (req, res) => {
    const { prompt, gameName, scriptSnippet, taskType } = req.body;
    const combinedText = `${gameName || ''} ${prompt || ''} ${scriptSnippet || ''}`;

    // Smart heuristic fallback generator in case API is unavailable or high-traffic (503)
    const generateHeuristicResult = () => {
      const gName = gameName || (combinedText.toLowerCase().includes('blox') ? 'Blox Fruits' : combinedText.toLowerCase().includes('fisch') ? 'Fisch' : combinedText.toLowerCase().includes('rival') ? 'Rivals' : 'Roblox');
      const isNoKey = /no\s*key|keyless|without\s*key/i.test(combinedText);
      const isPatched = /patched/i.test(combinedText);
      
      const features: string[] = [];
      if (/blox/i.test(combinedText)) {
        features.push('Auto Farm Level 2550 & Mastery', 'Fast Attack / Kill Aura', 'Mirage Island & Kitsune Event', 'Devil Fruit Finder & Auto Store', 'ESP Chest & Players');
      } else if (/fisch/i.test(combinedText)) {
        features.push('Instant Reel & Perfect Shake (Bypassed)', 'Auto Catch All Mythic Fish', 'Aurora Rod & Speed Reel', 'Auto Sell at Best Merchant', 'Item & Fish ESP');
      } else if (/rival/i.test(combinedText)) {
        features.push('Silent Aim & Bullet Prediction', 'Player Box & Skeleton ESP', 'Anti-Recoil & Rapid Fire', 'Auto Shoot & Kill Aura', 'FOV Circle Customizer');
      } else {
        features.push('Auto Farm & Quest Completer', 'Safe Anti-Cheat Protection', isNoKey ? 'No Key Required (Keyless)' : 'Fast Key Bypass', 'Player & Item ESP (Wallhack)', 'Mobile & PC Executor Support');
      }

      return {
        title: `${gName} Script Hub [${isNoKey ? 'No Key' : 'Key'}] ${isPatched ? '(Patched)' : 'Auto Farm & Features'}`,
        description: `Verified high-performance ${gName} script hub. Packed with ${features.slice(0, 3).join(', ')}. Completely optimized for Mobile (Delta, Fluxus, Codex) and PC executors with zero lag.`,
        features,
        tags: [gName, 'Roblox', 'Script', isNoKey ? 'No Key' : 'Key System', 'Mobile', 'Auto Farm'],
        recommendedExecutors: ['Delta', 'Fluxus', 'Arceus X', 'Codex', 'Wave']
      };
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // If no API key configured, return high-quality heuristic result directly
      return res.json(generateHeuristicResult());
    }

    const ai = new GoogleGenAI({ apiKey });
    const modelsToTry = ['gemini-3.7-flash', 'gemini-2.5-flash-preview-12-2025', 'gemini-3.1-flash-lite'];

    const systemPrompt = `You are an expert Roblox script analyst and gaming content curator for ScriptPastebin.
Generate formatted markdown content for a script post. Keep it concise, engaging, and professional.
Output valid JSON with the following schema:
{
  "title": "Compelling Title with Status Tags",
  "description": "Engaging 2-3 sentence overview of what the script does",
  "features": ["Feature 1", "Feature 2", "Feature 3", "Feature 4", "Feature 5"],
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"],
  "recommendedExecutors": ["Delta", "Fluxus", "Arceus X", "Codex", "Wave"]
}`;

    const userMessage = `Game / Category: ${gameName || 'Roblox Script'}\nTask: ${taskType || 'Generate Description & Feature list'}\nScript code or info provided: ${scriptSnippet || prompt || 'Roblox script'}`;

    let lastError: any = null;

    for (const model of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: `${systemPrompt}\n\nUser Request:\n${userMessage}`,
          config: {
            responseMimeType: 'application/json'
          }
        });

        const responseText = response.text || '{}';
        try {
          const parsed = JSON.parse(responseText);
          return res.json(parsed);
        } catch {
          return res.json({
            title: `${gameName || 'Roblox'} Script Hub - Auto Features [Working]`,
            description: responseText,
            features: ['Auto Farm & Leveling', 'Safe Execution', 'No Key System'],
            tags: [gameName || 'Roblox', 'Script', 'No Key'],
            recommendedExecutors: ['Delta', 'Fluxus', 'Arceus X']
          });
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${model} failed:`, err?.message || err);
        // Continue to next model in ladder
      }
    }

    // If all models encountered high demand / 503 / 429, seamlessly return the heuristic result
    console.info('All Gemini models were busy or unavailable, serving heuristic AI result.');
    return res.json(generateHeuristicResult());
  });

  // ================= VITE / FRONTEND SERVING =================
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ScriptPastebin server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
