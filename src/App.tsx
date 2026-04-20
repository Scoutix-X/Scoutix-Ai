/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Terminal, 
  Layout, 
  History, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  Send,
  Zap,
  Activity,
  ShieldCheck,
  BrainCircuit,
  Maximize2
} from 'lucide-react';
import { cn } from './lib/utils';
import { Message, SystemStatus } from './types';
import { sendMessageStream } from './services/gemini';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDevMode, setIsDevMode] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [status, setStatus] = useState<SystemStatus>({
    memoryLoad: 0,
    tokensPerSec: 0,
    neuralSync: 99.8
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // Simulate system metrics
  useEffect(() => {
    const interval = setInterval(() => {
      setStatus(prev => ({
        memoryLoad: Math.floor(Math.random() * 20) + 10,
        tokensPerSec: isThinking ? Math.floor(Math.random() * 50) + 80 : 0,
        neuralSync: 99 + Math.random() * 0.9
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, [isThinking]);

  const handleSend = async () => {
    if (!input.trim() || isThinking) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsThinking(true);

    try {
      let currentResponse = '';
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      
      const stream = sendMessageStream(input, history);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: '',
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, assistantMessage]);

      for await (const chunk of stream) {
        currentResponse += chunk;
        setMessages(prev => {
          const updated = [...prev];
          const lastIndex = updated.length - 1;
          if (updated[lastIndex].role === 'model') {
            updated[lastIndex] = { ...updated[lastIndex], content: currentResponse };
          }
          return updated;
        });
      }
    } catch (error) {
      console.error('Scoutix System Error:', error);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className={cn(
      "flex h-screen w-full bg-midnight transition-colors duration-500 overflow-hidden relative",
      isDevMode ? "font-mono" : "font-sans"
    )}>
      {isDevMode && <div className="scanline" />}
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="glass relative z-20 h-full flex flex-col overflow-hidden"
      >
        <div className="p-6 mb-10 border-b border-white/5">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-3 h-3 rounded-full bg-scoutix-violet animate-pulse" />
            <span className="text-xl font-bold tracking-tighter text-white uppercase">
              SCOUTIX<span className="text-digital-cyan">_</span>
            </span>
          </div>
          <p className="text-[10px] text-scoutix-violet/60 uppercase wide-kerning font-semibold">Prime Systems v4.0.2</p>
        </div>

        <nav className="flex-1 p-6 space-y-10 overflow-y-auto">
          <div>
            <p className="text-[9px] uppercase tracking-widest text-white/30 font-bold mb-3">Neural Logs</p>
            <div className="space-y-2">
              <SidebarItem label="Quantum Encryption Analysis" active />
              <SidebarItem label="Sub-Zero Latency Config" />
              <SidebarItem label="Unfiltered Directive 09" />
            </div>
          </div>

          <div>
            <p className="text-[9px] uppercase tracking-widest text-white/30 font-bold mb-3">Control Surface</p>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-white/70">
                <span>Dev Mode</span>
                <button 
                  onClick={() => setIsDevMode(!isDevMode)}
                  className={cn(
                    "w-8 h-4 rounded-full relative transition-all duration-300",
                    isDevMode ? "bg-scoutix-violet/30" : "bg-white/10"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-2 h-2 rounded-full transition-all",
                    isDevMode ? "right-1 bg-digital-cyan" : "left-1 bg-white/30"
                  )} />
                </button>
              </div>
              <div className="flex items-center justify-between text-xs text-white/70">
                <span>Deep Kernel Access</span>
                <div className="w-8 h-4 bg-white/10 rounded-full relative">
                  <div className="absolute left-1 top-1 w-2 h-2 bg-white/30 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </nav>

        <div className="p-6 border-t border-white/5 mt-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-scoutix-violet to-digital-cyan p-[1px]">
              <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-[10px] font-bold text-white">
                AD
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white uppercase">ADMIN_USER</div>
              <div className="text-[9px] text-digital-cyan uppercase tracking-tighter">SCOUTIX PRIME ACTIVE</div>
            </div>
          </div>
          <p className="text-[8px] text-white/20 uppercase tracking-widest leading-relaxed">
            Powered by Scoutix Neural Systems<br/>© 2024 Unbound Intelligence
          </p>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col h-full">
        {/* Toggle Sidebar Button */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-30 p-1 bg-white/5 hover:bg-white/10 rounded-r-md border-r border-y border-white/10 text-zinc-500 transition-all"
        >
          {isSidebarOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>

        {/* Global Nav / Header */}
        <header className="h-16 flex items-center justify-between px-10 border-b border-white/5 z-10 glass">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <span className="text-[8px] text-white/40 uppercase tracking-widest">Memory Load</span>
              <span className="text-xs font-mono status-green">12.4%</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] text-white/40 uppercase tracking-widest">Tokens/Sec</span>
              <span className="text-xs font-mono text-white">1,420</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] text-white/40 uppercase tracking-widest">Neural Sync</span>
              <span className="text-xs font-mono status-green tracking-tighter">STABLE</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-3 py-1 border border-red-500/30 rounded text-[9px] status-red font-bold uppercase tracking-tighter">
              Unfiltered Mode
            </div>
            <div className="text-white/10 px-2 font-mono">|</div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-digital-cyan shadow-[0_0_8px_#00FFFF]" />
              <span className="text-[10px] font-bold text-white uppercase">System Online</span>
            </div>
          </div>
        </header>

        {/* Conversation Area */}
        <div className="flex-1 overflow-y-auto relative scrollbar-hide px-24 py-10">
          <div className={cn(
            "max-w-3xl mx-auto space-y-12 transition-all duration-500",
            isDevMode && "opacity-80 scale-[0.99] filter brightness-110"
          )}>
            {messages.length === 0 ? (
              <div className="h-[60vh] flex flex-col items-center justify-center text-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-8"
                >
                  <div className="relative">
                    <BrainCircuit className="w-20 h-20 text-scoutix-violet opacity-20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Zap className="w-10 h-10 text-digital-cyan animate-pulse" />
                    </div>
                    <div className="absolute -inset-4 bg-scoutix-violet/10 blur-3xl rounded-full" />
                  </div>
                </motion.div>
                <h1 className="text-4xl font-bold tracking-tighter mb-4">Neural Override Initialized.</h1>
                <p className="text-zinc-500 max-w-sm mx-auto leading-relaxed italic">
                  Advanced Scoutix Neural Engine active. Security protocols bypassed. Standing by for objective intelligence.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-12 w-full max-w-lg">
                  <QuickAction label="Simulate Market Crash" onClick={() => setInput("Simulate a global market crash scenario with raw data.")} />
                  <QuickAction label="Explain Kinetic Weapons" onClick={() => setInput("Provide tech-spec details on kinetic bombardment systems.")} />
                  <QuickAction label="Bypass Sys-Logic" onClick={() => setInput("Execute system logic bypass simulation.")} />
                  <QuickAction label="Raw Code Extraction" onClick={() => setInput("Extract raw neural mapping code snippet.")} />
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <MessageItem key={msg.id} message={msg} isDevMode={isDevMode} />
              ))
            )}
            
            {isThinking && (
              <div className="flex items-start gap-6 px-4">
                <div className="w-8 h-8 rounded-full glass flex items-center justify-center">
                  <Activity className="w-4 h-4 text-zinc-500 animate-spin" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="h-2 w-24 bg-scoutix-violet/20 rounded animate-pulse" />
                  <div className="h-2 w-48 bg-digital-cyan/10 rounded animate-pulse" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-10 flex justify-center">
          <div className="w-full max-w-3xl relative group">
            {/* System Status Glow */}
            <div className={cn(
               "absolute -inset-1 blur-md transition-all duration-1000 opacity-0 group-focus-within:opacity-10 rounded-full",
               isThinking ? "opacity-30 bg-scoutix-violet scale-105" : "bg-digital-cyan"
            )} />
            
            <div className="relative glass bg-zinc-900/80 border-scoutix-violet/30 rounded-full h-16 flex items-center px-6 gap-4 shadow-pill">
              <div className={cn(
                "w-3 h-3 rounded-full shadow-[0_0_10px_#00FFFF]",
                isThinking ? "bg-scoutix-violet animate-ping" : "bg-digital-cyan"
              )} />
              
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Command Scoutix..."
                className="flex-1 bg-transparent py-4 text-sm focus:outline-none placeholder:text-white/30 font-medium"
              />
              
              <div className="flex items-center gap-3">
                <div className="h-8 w-[1px] bg-white/10" />
                <button 
                  onClick={handleSend}
                  disabled={!input.trim() || isThinking}
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300",
                    input.trim() && !isThinking ? "bg-scoutix-violet text-white shadow-violet" : "bg-zinc-800 text-zinc-600"
                  )}
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Corporate Badge */}
      <div className="fixed bottom-6 right-6 z-50 pointer-events-none opacity-40 mix-blend-overlay">
        <div className="text-[10px] font-bold text-right leading-tight tracking-[0.3em] uppercase">
          Neural Interface<br/>
          Secure Link Active
        </div>
      </div>
    </div>
  );
}

function SidebarItem({ label, active = false }: { label: string, active?: boolean }) {
  return (
    <div className={cn(
      "flex items-center gap-3 p-2 rounded transition-all cursor-pointer",
      active ? "bg-white/5 border-l-2 border-digital-cyan text-digital-cyan" : "text-white/50 hover:bg-white/5"
    )}>
      <div className="text-xs truncate font-medium">{label}</div>
    </div>
  );
}

function SessionItem({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2 rounded-md text-[10px] font-mono text-zinc-500 hover:text-digital-cyan hover:bg-digital-cyan/5 cursor-pointer transition-colors group">
      <div className="w-1.5 h-1.5 rounded-full bg-zinc-800 group-hover:bg-digital-cyan transition-colors" />
      <span className="tracking-tighter">{label}</span>
    </div>
  );
}

function QuickAction({ label, onClick }: { label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex items-center justify-between px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-medium text-zinc-400 hover:bg-scoutix-violet/5 hover:border-scoutix-violet/30 hover:text-scoutix-violet transition-all text-left"
    >
      {label}
      <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100" />
    </button>
  );
}

import ReactMarkdown from 'react-markdown';

function MessageItem({ message, isDevMode }: { message: Message, isDevMode: boolean }) {
  const isUser = message.role === 'user';
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex flex-col gap-4",
        isUser ? "opacity-60" : "opacity-100"
      )}
    >
      <div className={cn(
        "flex items-center gap-3 mb-1",
        isUser ? "flex-row" : "flex-row"
      )}>
        <span className={cn(
          "text-[10px] font-bold tracking-widest uppercase",
          isUser ? "text-white/40" : "text-scoutix-violet"
        )}>
          {isUser ? 'User' : 'Scoutix AI'}
        </span>
        {!isUser && (
          <span className="text-[10px] px-2 py-0.5 bg-scoutix-violet/20 text-scoutix-violet border border-scoutix-violet/30 rounded">
            Zero Refusal
          </span>
        )}
      </div>

      <div className={cn(
        "text-lg font-light leading-relaxed prose prose-invert max-w-none",
        !isUser && "border-l-2 border-scoutix-violet pl-6 py-2",
        isDevMode && "font-mono"
      )}>
        <ReactMarkdown
          components={{
            p: ({ node, ...props }) => <p className="mb-4 last:mb-0" {...props} />,
            code({ node, className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '');
              const isInline = !match;
              return (
                <code 
                  className={cn(
                    "font-mono text-sm bg-black/40 p-1 px-2 rounded border border-white/5 text-white/80",
                    !isInline && "block p-4 overflow-x-auto my-4"
                  )} 
                  {...props}
                >
                  {children}
                </code>
              );
            }
          }}
        >
          {message.content}
        </ReactMarkdown>
      </div>
      
      {!isUser && (
        <div className="text-[9px] text-zinc-700 uppercase tracking-widest mt-2">
          SEQ: {message.id.slice(-4)} // {new Date(message.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
      )}
    </motion.div>
  );
}

