import { Request, Response, NextFunction } from 'express';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

interface LoginAttemptRecord {
  failedCount: number;
  lockoutUntil: number;
}

// In-memory rate limiting stores
const globalStore = new Map<string, RateLimitRecord>();
const chatStore = new Map<string, RateLimitRecord>();
const suggestionStore = new Map<string, RateLimitRecord>();
const interactionStore = new Map<string, RateLimitRecord>();
const loginStore = new Map<string, LoginAttemptRecord>();

// Blocked IP set (permanent or temporary auto-bans)
const blockedIPs = new Set<string>();

// Security metrics
export const securityStats = {
  totalRequestsChecked: 0,
  blockedRequests: 0,
  blockedBots: 0,
  rateLimitHits: 0,
  honeypotTrapped: 0,
  bruteForceBlocked: 0,
  startedAt: new Date().toISOString()
};

// Known scraper / malicious bot User-Agent signatures (when targeting sensitive endpoints)
const KNOWN_BOT_SIGNATURES = [
  'scrapy', 'nikto', 'sqlmap', 'nmap', 'masscan', 'gobuster', 'dirbuster',
  'python-requests', 'python-urllib', 'httpclient', 'zgrab', 'wprecon'
];

/**
 * Get client IP address reliably
 */
export function getClientIP(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded)) {
    return forwarded[0].trim();
  }
  return req.socket?.remoteAddress || '127.0.0.1';
}

/**
 * Global Anti-Bot & Scraper Protection Middleware
 */
export function globalAntiBotMiddleware(req: Request, res: Response, next: NextFunction) {
  securityStats.totalRequestsChecked++;
  const ip = getClientIP(req);

  // Check if IP is in blacklist
  if (blockedIPs.has(ip)) {
    securityStats.blockedRequests++;
    securityStats.blockedBots++;
    return res.status(403).json({
      error: 'Access Denied: Your IP has been flagged for automated abuse / bot activity.',
      security: 'ScriptPastebin Anti-Bot Shield'
    });
  }

  const userAgent = (req.headers['user-agent'] || '').toLowerCase();

  // Check for malicious scanning bots
  const isMaliciousBot = KNOWN_BOT_SIGNATURES.some(sig => userAgent.includes(sig));
  if (isMaliciousBot && req.path.startsWith('/api/')) {
    securityStats.blockedRequests++;
    securityStats.blockedBots++;
    console.warn(`[Anti-Bot Shield] Blocked suspicious automated bot (${userAgent}) from IP: ${ip}`);
    return res.status(403).json({
      error: 'Automated scraping and bot clients are strictly prohibited.',
      code: 'BOT_DETECTED'
    });
  }

  // Global IP rate limit (200 requests per minute)
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxGlobal = 200;

  const record = globalStore.get(ip);
  if (!record || now > record.resetTime) {
    globalStore.set(ip, { count: 1, resetTime: now + windowMs });
  } else {
    record.count++;
    if (record.count > maxGlobal) {
      securityStats.blockedRequests++;
      securityStats.rateLimitHits++;
      return res.status(429).json({
        error: 'Too Many Requests: Anti-DDoS rate limit triggered. Please slow down.',
        retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000)
      });
    }
  }

  next();
}

/**
 * AI Chat Rate Limiter (Max 15 AI chats per minute per IP)
 */
export function aiChatRateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = getClientIP(req);
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxChats = 15;

  const record = chatStore.get(ip);
  if (!record || now > record.resetTime) {
    chatStore.set(ip, { count: 1, resetTime: now + windowMs });
    return next();
  }

  record.count++;
  if (record.count > maxChats) {
    securityStats.blockedRequests++;
    securityStats.rateLimitHits++;
    return res.status(429).json({
      error: 'AI Chat Cooldown: Sobrang bilis ng pagtatanong. Maghintay muna ng 30 seconds bago magtanong ulit!',
      code: 'AI_RATE_LIMIT',
      retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000)
    });
  }

  next();
}

/**
 * Suggestion Form Anti-Spam & Honeypot Checker
 */
export function suggestionAntiSpam(req: Request, res: Response, next: NextFunction) {
  const ip = getClientIP(req);
  const { _honeypot, hp_company, formStartTime } = req.body;

  // 1. Honeypot check: Bots fill hidden fields
  if (_honeypot || hp_company) {
    securityStats.blockedRequests++;
    securityStats.honeypotTrapped++;
    securityStats.blockedBots++;
    console.warn(`[Anti-Bot Honeypot] Trapped bot attempting spam submission from IP: ${ip}`);
    // Return fake success to fool bot scripts
    return res.status(200).json({
      success: true,
      message: 'Suggestion submitted successfully.'
    });
  }

  // 2. Speed check: Human cannot fill form in < 800ms
  if (formStartTime && typeof formStartTime === 'number') {
    const elapsed = Date.now() - formStartTime;
    if (elapsed < 800) {
      securityStats.blockedRequests++;
      securityStats.blockedBots++;
      console.warn(`[Anti-Bot FastFill] Blocked sub-second automated submission (${elapsed}ms) from IP: ${ip}`);
      return res.status(400).json({
        error: 'Submission too fast. Please take your time to fill the form.'
      });
    }
  }

  // 3. Rate Limit: Max 5 submissions per 10 minutes
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxSuggestions = 5;

  const record = suggestionStore.get(ip);
  if (!record || now > record.resetTime) {
    suggestionStore.set(ip, { count: 1, resetTime: now + windowMs });
    return next();
  }

  record.count++;
  if (record.count > maxSuggestions) {
    securityStats.blockedRequests++;
    securityStats.rateLimitHits++;
    return res.status(429).json({
      error: 'Limit Reached: Naka-5 suggestions ka na. Maghintay muna ng ilang minuto bago mag-submit ulit.',
      retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000)
    });
  }

  next();
}

/**
 * Post Interaction (Like / Copy) Bot Protection
 */
export function interactionRateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = getClientIP(req);
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxInteractions = 35; // max 35 clicks/minute

  const record = interactionStore.get(ip);
  if (!record || now > record.resetTime) {
    interactionStore.set(ip, { count: 1, resetTime: now + windowMs });
    return next();
  }

  record.count++;
  if (record.count > maxInteractions) {
    securityStats.blockedRequests++;
    securityStats.rateLimitHits++;
    return res.status(429).json({
      error: 'Anti-Autoclicker: Napakabilis ng pag-click. Pakihintay ang cooldown.',
      retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000)
    });
  }

  next();
}

/**
 * Admin Login Brute Force Defender
 */
export function checkLoginBruteForce(ip: string): { isLocked: boolean; remainingLockoutSec: number } {
  const now = Date.now();
  const record = loginStore.get(ip);

  if (record && record.lockoutUntil > now) {
    return {
      isLocked: true,
      remainingLockoutSec: Math.ceil((record.lockoutUntil - now) / 1000)
    };
  }

  return { isLocked: false, remainingLockoutSec: 0 };
}

export function recordFailedLogin(ip: string): { isNowLocked: boolean; attemptsLeft: number } {
  const now = Date.now();
  const maxAttempts = 5;
  const lockoutDurationMs = 15 * 60 * 1000; // 15 minutes lockout

  let record = loginStore.get(ip);
  if (!record || (record.lockoutUntil > 0 && record.lockoutUntil < now)) {
    record = { failedCount: 1, lockoutUntil: 0 };
    loginStore.set(ip, record);
    return { isNowLocked: false, attemptsLeft: maxAttempts - 1 };
  }

  record.failedCount++;
  if (record.failedCount >= maxAttempts) {
    record.lockoutUntil = now + lockoutDurationMs;
    securityStats.bruteForceBlocked++;
    securityStats.blockedRequests++;
    console.warn(`[Anti-BruteForce] IP ${ip} has been LOCKED OUT for 15 minutes due to 5 consecutive failed admin passcode attempts.`);
    return { isNowLocked: true, attemptsLeft: 0 };
  }

  return { isNowLocked: false, attemptsLeft: maxAttempts - record.failedCount };
}

export function recordSuccessfulLogin(ip: string) {
  loginStore.delete(ip);
}
