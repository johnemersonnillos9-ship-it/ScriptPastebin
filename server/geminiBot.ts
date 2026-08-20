import { GoogleGenAI } from '@google/genai';
import { getPosts, getConfig } from './storage';
import { ScriptPost } from '../src/types';

let genAIClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({ apiKey });
  }
  return genAIClient;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// Built-in intelligent fallback responses if GEMINI_API_KEY is not configured or offline
function generateLocalSmartResponse(userMessage: string, posts: ScriptPost[]): string {
  const q = userMessage.toLowerCase();

  // Check if asking about Blox Fruits
  if (q.includes('blox') || q.includes('fruit') || q.includes('v4') || q.includes('sea event')) {
    const bfPosts = posts.filter(p => p.category.toLowerCase().includes('blox') || p.tags.some(t => t.toLowerCase().includes('blox')));
    let reply = `🍈 **Blox Fruits Script Recommendations:**\n\nMayroon tayong **${bfPosts.length > 0 ? bfPosts.length : 'maraming'} verified scripts** para sa Blox Fruits dito sa hub!\n\n`;
    if (bfPosts.length > 0) {
      bfPosts.slice(0, 3).forEach(p => {
        reply += `• **${p.title}** (${p.keyStatus === 'key_system' ? '🔑 May Key' : '✨ No Key / Keyless'})\n  *Executors:* ${p.executors.join(', ')}\n  *Features:* ${p.description.slice(0, 100)}...\n\n`;
      });
      reply += `👉 I-click o hanapin lang sa search bar ang pamagat para makopya ang script!`;
    } else {
      reply += `Maaari mong gamitin ang Search bar sa itaas at i-type ang "Blox Fruits" para lumabas lahat ng pinakabagong update!`;
    }
    return reply;
  }

  // Check if asking about Fisch
  if (q.includes('fisch') || q.includes('fish') || q.includes('isda') || q.includes('auto catch') || q.includes('reel')) {
    const fischPosts = posts.filter(p => p.title.toLowerCase().includes('fisch') || p.tags.some(t => t.toLowerCase().includes('fisch')));
    let reply = `🎣 **Fisch Script Info & Tips:**\n\n`;
    if (fischPosts.length > 0) {
      reply += `Mayroon tayong tested script para sa Fisch:\n`;
      fischPosts.forEach(p => {
        reply += `• **${p.title}** — Auto Catch, Instant Reel, at Auto Sell.\n`;
      });
      reply += `\n💡 *Tip para sa mobile:* Gumamit ng Delta o Codex para walang lag habang nag-aauto fish!`;
    } else {
      reply += `Para sa **Fisch**, patok ang auto-catch at instant reel scripts na compatible sa Delta at Fluxus. I-search lang ang "Fisch" sa ating homepage!`;
    }
    return reply;
  }

  // Check if asking about Rivals
  if (q.includes('rival') || q.includes('aimbot') || q.includes('silent aim') || q.includes('esp')) {
    return `🔫 **Rivals FPS Scripts:**\n\nPara sa Rivals, mayroon tayong **Silent Aim + ESP Boxes + Tracers** script!\n\n• **Compatible Executors:** Delta, Fluxus, Wave, Codex, Solara\n• **Features:** Auto Shoot, FOV Circle, Enemy Box ESP, No Recoil\n\nI-search ang **"Rivals"** sa search box para kopyahin agad ang verified script!`;
  }

  // Check if asking about executors / mobile / delta / fluxus / codex
  if (q.includes('executor') || q.includes('delta') || q.includes('fluxus') || q.includes('codex') || q.includes('arceus') || q.includes('solara') || q.includes('mobile')) {
    return `📱 **Pinakamagandang Roblox Executors (2026 Updated):**\n\n` +
      `1. **Delta Executor (Android / iOS):** Pinaka-stable ngayon, mabilis mag-load at bihira mag-crash.\n` +
      `2. **Fluxus (Mobile / PC):** Maganda ang UI at suportado ang halos lahat ng malalaking script hubs.\n` +
      `3. **Codex (Android / iOS):** Matatag at mabilis ang key bypass / execution.\n` +
      `4. **Solara / Wave (PC Windows):** Para sa PC players na naghahanap ng mabilisang script execution.\n\n` +
      `💡 *Tutorial:* I-download ang executor APK, buksan ang Roblox gamit ang executor, i-paste ang script mula sa ating website, at pindutin ang **Execute / Run**!`;
  }

  // Check if asking about crashes / errors
  if (q.includes('crash') || q.includes('ayaw') || q.includes('error') || q.includes('not working') || q.includes('bug') || q.includes('close')) {
    return `⚠️ **Paano Ayusin ang Executor Crash / Script Error:**\n\n` +
      `1. **Update Roblox:** Siguraduhing tugma ang version ng iyong Executor sa current version ng Roblox.\n` +
      `2. **Clear Cache:** Pumunta sa Settings ng phone > Apps > Roblox / Delta > Clear Cache.\n` +
      `3. **Re-enter Game:** Mag-rejoin sa private server o low-ping server bago i-execute ang script.\n` +
      `4. **Bawasan ang Graphics:** I-set ang Roblox graphics sa level 1–3 para hindi mag-force close ang memory ng phone mo.\n\n` +
      `Kung ayaw pa rin, subukan ang ibang script mula sa aming hub o mag-submit ng request gamit ang **"Suggest Script"** button!`;
  }

  // Check if asking about how to copy or use scripts
  if (q.includes('paano') || q.includes('pano') || q.includes('gamitin') || q.includes('copy') || q.includes('how to')) {
    return `🚀 **Madaling Steps Para Gamitin ang Scripts:**\n\n` +
      `1. Hanapin ang gustong laro (hal. Blox Fruits, Fisch, Rivals) sa ating homepage.\n` +
      `2. I-click ang **"Copy Script"** button (awtomatikong makokopya ang code sa iyong clipboard).\n` +
      `3. Buksan ang Roblox gamit ang iyong paboritong executor (Delta, Fluxus, o Codex).\n` +
      `4. I-paste ang script sa executor console at pindutin ang **Execute / Inject**!\n\n` +
      `✨ Lahat ng script dito ay libre at regular na tine-test ng ating admin!`;
  }

  // Generic fallback
  return `Kamusta! Ako ang iyong **ScriptPastebin AI Assistant** 🤖✨\n\n` +
    `Nandito ako para tulungan ka sa:\n` +
    `• 📜 Paghahanap ng pinakamahusay na Roblox scripts (Blox Fruits, Fisch, Rivals, Steal An Egg, atbp.)\n` +
    `• 📱 Paggabay sa Delta, Fluxus, Codex, at PC executors\n` +
    `• 🛠️ Pag-troubleshoot ng script errors at app crashes\n` +
    `• 💡 Pagbibigay ng tips para safe at anti-ban ang pag-execute\n\n` +
    `May partikular ka bang laro o executor na gustong itanong? I-type lang dito!`;
}

export async function generateAIChatResponse(messages: ChatMessage[]): Promise<string> {
  const posts = getPosts();
  const config = getConfig();
  const lastUserMessage = messages.filter(m => m.role === 'user').slice(-1)[0]?.content || '';

  const ai = getGenAI();
  if (!ai) {
    // Return high-quality local smart response if no Gemini API key is configured
    return generateLocalSmartResponse(lastUserMessage, posts);
  }

  try {
    // Build context summary of available scripts
    const availableScriptsSummary = posts.slice(0, 15).map(p => 
      `- ${p.title} (Category: ${p.category}, Tags: ${p.tags.join(', ')}, Key: ${p.keyStatus === 'key_system' ? 'Requires Key' : 'No Key'}, Executors: ${p.executors.join(', ')})`
    ).join('\n');

    const systemInstruction = `You are ScriptPastebin AI, the friendly, expert, and cool AI gaming assistant for the "ScriptPastebin" Roblox scripts and executor hub website (founded by Emerson / Admin J.E).

Your mission is to help players find scripts, understand executors (Delta, Fluxus, Codex, Arceus X, Solara, Wave, etc.), fix injector crashes, explain Lua code snippets, and have fun.

Key Rules:
1. Speak in a friendly, helpful, and natural Tagalog/English mix (Taglish/Filipino gamer style) or English if the user asks in English.
2. Be knowledgeable about Roblox games: Blox Fruits, Fisch, Rivals, Steal An Egg, Blade Ball, Pet Simulator 99, BrookHaven, Anime Defenders, and more.
3. Recommend verified scripts currently available on this website whenever relevant:
Current website scripts in database:
${availableScriptsSummary}

4. Teach users how to execute scripts safely on Mobile and PC.
5. Provide clear, well-formatted markdown responses (bullet points, bold highlights, concise code blocks if giving lua commands).
6. Always be respectful, energetic, and encouraging. If someone asks for a script not on the site, politely invite them to use the "Suggest Script" button on the website to request it to Admin Emerson.`;

    // Format conversation history for Gemini API
    const formattedContents = messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    // Multi-tier model fallback: try gemini-3.7-flash, then gemini-3.1-flash-lite on 503 / high demand
    const modelsToTry = ['gemini-3.7-flash', 'gemini-3.1-flash-lite'];
    for (const modelName of modelsToTry) {
      try {
        // Add 10-second timeout per model attempt
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('AI Request timeout')), 10000)
        );

        const generatePromise = ai.models.generateContent({
          model: modelName,
          contents: formattedContents,
          config: {
            systemInstruction,
            temperature: 0.7,
            maxOutputTokens: 1000
          }
        });

        const response: any = await Promise.race([generatePromise, timeoutPromise]);

        const outputText = response?.text;
        if (outputText && outputText.trim().length > 0) {
          return outputText.trim();
        }
      } catch (err: any) {
        // If 503 (high demand) or 429 (rate limit) or timeout, log info and try fallback model
        const isHighDemandOrQuota = err?.status === 'UNAVAILABLE' || err?.message?.includes('high demand') || err?.status === 503 || err?.status === 429 || err?.message?.includes('timeout');
        if (isHighDemandOrQuota && modelName !== modelsToTry[modelsToTry.length - 1]) {
          console.warn(`Model ${modelName} busy/timeout, switching to fallback model ${modelsToTry[1]}...`);
          continue;
        }
        console.warn(`AI model generation notice (${modelName}):`, err?.message || err);
      }
    }

    // Seamlessly return rich smart local response if cloud models are busy
    return generateLocalSmartResponse(lastUserMessage, posts);
  } catch (error: any) {
    console.warn('Gemini chat handled with local engine:', error?.message || error);
    return generateLocalSmartResponse(lastUserMessage, posts);
  }
}
