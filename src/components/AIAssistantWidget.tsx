import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, Send, X, Sparkles, RefreshCw, Copy, Check, ChevronDown, 
  Terminal, ShieldCheck, Zap, HelpCircle, MessageSquare, AlertCircle
} from 'lucide-react';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

const QUICK_PROMPTS = [
  '🍈 Blox Fruits auto-farm script?',
  '📱 Paano mag-execute sa Mobile?',
  '⚡ Delta vs Fluxus vs Codex',
  '🎣 Fisch auto catch script',
  '⚠️ Paano ayusin ang crash/error?'
];

const INITIAL_GREETING: ChatMessage = {
  role: 'assistant',
  content: `Kamusta gamer! Ako si **ScriptPastebin AI** 🤖✨\n\nNandito ako para tulungan ka maghanap ng scripts, mag-guide sa mobile/PC executors (Delta, Fluxus, Codex), at mag-ayos ng errors!\n\nAno ang hinahanap mo ngayong araw? Pwede kang pumili sa quick questions sa ibaba o mag-type ng tanong mo!`,
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
};

export const AIAssistantWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setUnreadCount(0);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputMessage('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      });

      const data = await res.json();
      if (res.ok && data.reply) {
        const botReply: ChatMessage = {
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, botReply]);
        if (!isOpen) {
          setUnreadCount(prev => prev + 1);
        }
      } else {
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: 'Paumanhin gamer, nagkaroon ng saglit na issue. Paki-ulit o mag-tanong ulit!',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: '⚠️ Network error. Pakisubukang muli pagkaraan ng ilang segundo.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([INITIAL_GREETING]);
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeIndex(id);
    setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  // Simple Markdown renderer for chat bubbles
  const renderFormattedContent = (content: string, msgIndex: number) => {
    // Split by code blocks ```lua ... ```
    const codeBlockRegex = /```(?:lua|javascript|js)?\n?([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', value: content.substring(lastIndex, match.index) });
      }
      parts.push({ type: 'code', value: match[1].trim() });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
      parts.push({ type: 'text', value: content.substring(lastIndex) });
    }

    return (
      <div className="space-y-2 text-xs sm:text-sm leading-relaxed">
        {parts.map((part, idx) => {
          if (part.type === 'code') {
            const codeId = `${msgIndex}-${idx}`;
            return (
              <div key={idx} className="my-2 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950/90 shadow-inner">
                <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-900 border-b border-zinc-800/80 text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1.5 font-mono">
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" /> Lua Script Code
                  </span>
                  <button
                    onClick={() => handleCopyCode(part.value, codeId)}
                    className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
                  >
                    {copiedCodeIndex === codeId ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy Code
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3 text-[11px] sm:text-xs font-mono text-emerald-300/90 overflow-x-auto whitespace-pre-wrap">
                  {part.value}
                </pre>
              </div>
            );
          }

          // Process normal text (bolding, bullet points, emojis)
          const lines = part.value.split('\n');
          return (
            <div key={idx} className="space-y-1">
              {lines.map((line, lineIdx) => {
                if (!line.trim()) return <div key={lineIdx} className="h-1" />;

                // Format **bold**
                const boldFormatted = line.split(/(\*\*.*?\*\*)/g).map((chunk, cIdx) => {
                  if (chunk.startsWith('**') && chunk.endsWith('**')) {
                    return <strong key={cIdx} className="font-bold text-zinc-100">{chunk.slice(2, -2)}</strong>;
                  }
                  return chunk;
                });

                if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
                  return (
                    <div key={lineIdx} className="flex items-start gap-1.5 pl-1">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{boldFormatted}</span>
                    </div>
                  );
                }

                return <p key={lineIdx}>{boldFormatted}</p>;
              })}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            aria-label="Open AI Assistant"
            className="group relative flex items-center gap-2.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white px-4 py-3 rounded-full shadow-2xl shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-105 active:scale-95 transition-all duration-300 border border-emerald-400/40"
          >
            {/* Animated Pulse Ring */}
            <span className="absolute -inset-1 rounded-full bg-emerald-500/30 animate-pulse blur-sm -z-10" />

            {/* Glowing Bot Icon */}
            <div className="relative w-7 h-7 rounded-full bg-zinc-950/80 border border-emerald-400/60 flex items-center justify-center text-emerald-400 group-hover:rotate-12 transition-transform">
              <Bot className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400" />
            </div>

            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold flex items-center gap-1">
                AI Script Bot <Sparkles className="w-3 h-3 text-amber-300" />
              </div>
              <div className="text-[10px] text-emerald-100/80">Online & Ready to Help</div>
            </div>

            {unreadCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center animate-bounce shadow">
                {unreadCount}
              </span>
            )}
          </button>
        )}
      </div>

      {/* Expanded AI Chat Widget Drawer / Box */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-[calc(100vw-32px)] sm:w-[420px] max-h-[600px] h-[85vh] bg-zinc-900/95 backdrop-blur-2xl border border-zinc-700/80 rounded-2xl shadow-2xl shadow-black/80 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          
          {/* Header */}
          <div className="p-3.5 bg-zinc-950/90 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 p-[1px]">
                <div className="w-full h-full bg-zinc-950 rounded-[11px] flex items-center justify-center text-emerald-400">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-zinc-950" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  ScriptPastebin AI
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    GEMINI
                  </span>
                </h3>
                <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Roblox Scripts & Executor Helper
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                title="Reset / Clear Chat"
                className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800/80 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Minimize / Close"
                className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800/80 transition-colors"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Action Prompt Chips */}
          <div className="px-3 py-2 bg-zinc-950/50 border-b border-zinc-800/60 overflow-x-auto scrollbar-none flex items-center gap-1.5 flex-nowrap">
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                disabled={isLoading}
                className="flex-shrink-0 text-[11px] font-medium bg-zinc-800/70 hover:bg-emerald-950/60 hover:text-emerald-300 hover:border-emerald-500/40 text-zinc-300 px-2.5 py-1 rounded-full border border-zinc-700/50 transition-all active:scale-95"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Message List */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 text-zinc-200">
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={index}
                  className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-500/30 flex-shrink-0 flex items-center justify-center text-emerald-400 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-3 shadow-md ${
                      isUser
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-tr-none'
                        : 'bg-zinc-800/90 text-zinc-200 border border-zinc-700/50 rounded-tl-none'
                    }`}
                  >
                    {renderFormattedContent(msg.content, index)}

                    {msg.timestamp && (
                      <div
                        className={`text-[10px] mt-1.5 text-right ${
                          isUser ? 'text-emerald-100/70' : 'text-zinc-500'
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-500/30 flex-shrink-0 flex items-center justify-center text-emerald-400">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="bg-zinc-800/90 border border-zinc-700/50 rounded-2xl rounded-tl-none p-3 shadow-md flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-zinc-950/90 border-t border-zinc-800 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Tanungin si AI (hal. Blox Fruits script, Delta fix)..."
              disabled={isLoading}
              className="flex-1 bg-zinc-900 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 px-3.5 py-2.5 rounded-xl border border-zinc-700/80 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="p-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 text-white rounded-xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
