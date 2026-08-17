import { ScriptHubItem } from '../types';

export function parseScriptHubs(scriptCode: string, existingHubs?: ScriptHubItem[]): ScriptHubItem[] {
  // If explicitly structured hubs exist and has at least 1 item
  if (existingHubs && existingHubs.length > 0) {
    // If there's only 1 hub and it has the entire multi-hub text inside its code, try to parse it
    if (existingHubs.length === 1 && (existingHubs[0].code.includes('-- 2.') || (existingHubs[0].code.match(/loadstring/g) || []).length > 1)) {
      const parsed = parseRawScriptText(existingHubs[0].code);
      if (parsed.length > 1) return parsed;
    }
    return existingHubs;
  }

  if (!scriptCode || !scriptCode.trim()) {
    return [];
  }

  return parseRawScriptText(scriptCode);
}

export function parseRawScriptText(rawText: string): ScriptHubItem[] {
  if (!rawText || !rawText.trim()) return [];

  const lines = rawText.split(/\r?\n/);
  const hubs: ScriptHubItem[] = [];
  let currentName = '';
  let currentCodeLines: string[] = [];

  // Filter and normalize lines
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Skip empty lines or pure UI copy button leftovers like "Copy", "COPY", "[Copy]"
    if (!trimmed || /^(\[?copy\]?|copy script|copied!?)$/i.test(trimmed)) {
      continue;
    }

    // Check if line is a title or header like "18 Best Steal An Egg..." without script code
    const isTopHeaderWithoutNumber = 
      hubs.length === 0 && 
      currentCodeLines.length === 0 && 
      !trimmed.startsWith('--') && 
      !trimmed.startsWith('//') && 
      !trimmed.startsWith('loadstring') &&
      !trimmed.startsWith('_G') &&
      !/^\d+[\.\)]/.test(trimmed);

    if (isTopHeaderWithoutNumber) {
      continue;
    }

    // Check if line is a Hub header: e.g. "-- 1. OUROBOROS HUB (No Key)", "1. CHIYO HUB", "-- Hub 2"
    const isHubComment = 
      trimmed.startsWith('--') || 
      trimmed.startsWith('//') || 
      /^\d+[\.\)]\s*[A-Za-z0-9]/.test(trimmed) ||
      /^hub\s*\d+/i.test(trimmed);

    const hasHubIndicator = 
      trimmed.toLowerCase().includes('hub') || 
      trimmed.toLowerCase().includes('script') || 
      trimmed.toLowerCase().includes('key') ||
      /^\d+[\.\)]/i.test(trimmed);

    if (isHubComment && hasHubIndicator && !trimmed.startsWith('loadstring') && !trimmed.startsWith('_G')) {
      if (currentCodeLines.length > 0) {
        const code = currentCodeLines.join('\n').trim();
        if (code) {
          hubs.push({
            name: currentName || `-- Hub #${hubs.length + 1}`,
            code
          });
        }
        currentCodeLines = [];
      }
      
      // Clean header format
      let formattedName = trimmed;
      if (formattedName.startsWith('//')) {
        formattedName = '--' + formattedName.substring(2);
      }
      if (!formattedName.startsWith('--')) {
        formattedName = `-- ${formattedName}`;
      }
      // Avoid double "-- --"
      formattedName = formattedName.replace(/^--\s*--\s*/, '-- ');
      currentName = formattedName;

    } else if (trimmed.startsWith('loadstring(') && currentCodeLines.some(l => l.trim().startsWith('loadstring('))) {
      // Detected a new loadstring in a block without comment header
      const code = currentCodeLines.join('\n').trim();
      if (code) {
        hubs.push({
          name: currentName || `-- Hub #${hubs.length + 1}`,
          code
        });
      }
      currentName = '';
      currentCodeLines = [line];
    } else {
      currentCodeLines.push(line);
    }
  }

  if (currentCodeLines.length > 0) {
    const code = currentCodeLines.join('\n').trim();
    if (code) {
      hubs.push({
        name: currentName || (hubs.length > 0 ? `-- Hub #${hubs.length + 1}` : '-- Main Script'),
        code
      });
    }
  }

  // Fallback: If nothing was split by headers, check if there are multiple loadstring(...) lines
  if (hubs.length <= 1) {
    const loadstringMatches = rawText.match(/loadstring\([^\n]+\)(\(\))?/g);
    if (loadstringMatches && loadstringMatches.length > 1) {
      return loadstringMatches.map((ls, idx) => ({
        name: `-- Hub #${idx + 1}`,
        code: ls
      }));
    }
  }

  return hubs.length > 0 ? hubs : [{ name: '-- Main Script', code: rawText.trim() }];
}
