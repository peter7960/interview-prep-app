/* eslint-disable @next/next/no-img-element */
"use client";
import { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react'; 
import VoiceInput from './VoiceInput';

interface ChatAreaProps {
  selectedPersona: any;
  activeThreadId: string | null;
  messages: any[];
  setMessages: (msgs: any[]) => void;
}

export default function ChatArea({ selectedPersona, activeThreadId, messages, setMessages }: ChatAreaProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Cmd+M (Mac) or Ctrl+M (Windows)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault(); // <--- STOP CHROME FROM MINIMIZING
        document.getElementById('mic-button')?.click(); // Click the mic
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSend = async () => {
    if (!input.trim() || !activeThreadId) return;

    const tempUserMsg = { role: 'user', content: input };
    setMessages([...messages, tempUserMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: tempUserMsg.content,
          persona: selectedPersona.name,
          threadId: activeThreadId
        }),
      });

      const data = await res.json();
      if (data.response) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      }
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-slate-900 relative">
      
      {/* Header */}
      <div className="h-16 px-6 border-b border-slate-800 flex items-center justify-between bg-slate-900 shrink-0">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            {selectedPersona?.name}
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
              AI
            </span>
          </h2>
          <p className="text-xs text-slate-400">{selectedPersona?.role}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-700">
        {messages.map((msg, idx) => {
           const isAI = msg.role === 'assistant';
           return (
            <div key={idx} className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[80%] rounded-2xl px-5 py-3 text-[15px] leading-relaxed shadow-sm ${
                isAI 
                  ? 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700' 
                  : 'bg-blue-600 text-white rounded-tr-none'
              }`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          );
        })}
        
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-slate-800 rounded-2xl rounded-tl-none px-4 py-3 flex gap-1 border border-slate-700">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-slate-800 bg-slate-900">
        <div className="max-w-4xl mx-auto flex items-center gap-2 bg-slate-800 p-2 rounded-xl border border-slate-700 focus-within:border-blue-500 transition-colors">
          
          <VoiceInput onSpeechInput={(text) => setInput(prev => prev + " " + text)} />
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder={`Message ${selectedPersona?.name}...`}
            className="flex-1 bg-transparent text-white placeholder-slate-500 focus:outline-none px-2"
          />
          
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg disabled:opacity-50 transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-center text-[10px] text-slate-500 mt-2">
          Use <strong>Cmd + M</strong> to toggle Mic
        </p>
      </div>
    </div>
  );
}