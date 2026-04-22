/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Send, Play, Square, Volume2, VolumeX } from "lucide-react";
import VoiceInput from "./VoiceInput";
import * as googleTTS from "google-tts-api";

interface ChatAreaProps {
  selectedPersona: any;
  activeThreadId: string | null;
  messages: any[];
  setMessages: (msgs: any[] | ((prev: any[]) => any[])) => void;
}

export default function ChatArea({
  selectedPersona,
  activeThreadId,
  messages,
  setMessages,
}: ChatAreaProps) {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  // Cancel speech when switching threads or unmounting
  useEffect(() => {
    return () => {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current.currentTime = 0;
      }
      setPlayingIndex(null);
    };
  }, [activeThreadId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Keyboard Shortcut (Cmd / Ctrl + M)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "m") {
        e.preventDefault();
        document.getElementById("mic-button")?.click();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handlePlayAudio = useCallback(async (text: string, index: number) => {
    // 1. Instantly stop any currently playing audio
    if (currentAudioRef.current) {
       currentAudioRef.current.pause();
       currentAudioRef.current.currentTime = 0;
    }

    // 2. If the user clicked the specific message that was already playing, this acts as a hard "Stop".
    if (playingIndex === index) {
      setPlayingIndex(null);
      return;
    }

    // Set the UI visually to playing
    setPlayingIndex(index);

    const safeText = text || "Empty message";
    
    try {
      // 3. Request Base64 MP3 chunks from our backend proxy to completely bypass Browser CORS
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: safeText })
      });

      if (!res.ok) throw new Error(`Backend TTS failed: ${res.statusText}`);
      
      const { chunks } = await res.json();
      
      // We map these Base64 chunks to standard browser Audio objects
      const audioElements = chunks.map((b64: string) => new Audio(`data:audio/mp3;base64,${b64}`));
      let currentQueueIndex = 0;
      
      // 4. Recursive playback function to transition between MP3 chunks smoothly
      const playNextChunk = () => {
        // If we reached the end of the paragraph, reset everything
        if (currentQueueIndex >= audioElements.length) {
          setPlayingIndex(null);
          return;
        }
        
        const audio = audioElements[currentQueueIndex];
        currentAudioRef.current = audio;
        
        audio.onended = () => {
          currentQueueIndex++;
          playNextChunk();
        };

        audio.onerror = (e: any) => {
          console.error("Audio playback chunk failed:", e);
          setPlayingIndex(null);
        };

        audio.play().catch((e: any) => {
          console.error("Browser blocked audio play:", e);
          setPlayingIndex(null);
        });
      };
      
      // Start the chain
      playNextChunk();

    } catch (err) {
      console.error("Failed to generate TTS URLs", err);
      setPlayingIndex(null);
    }
  }, [playingIndex]);

  const handleSend = async () => {
    if (!input.trim() || !activeThreadId) return;

    const tempUserMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, tempUserMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: tempUserMsg.content,
          persona: selectedPersona?.name,
          threadId: activeThreadId,
        }),
      });

      const data = await res.json();
      if (data.response) {
        // Calculate the index where this new message will be placed
        const newIndex = messages.length + 1; // messages prop length + 1 (the user message we just pushed locally)
        
        setMessages((prev) => [...prev, { role: "assistant", content: data.response }]);
        
        // Trigger auto-play completely independent of the state setter
        if (autoPlay) {
           handlePlayAudio(data.response, newIndex);
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-white relative">
      {/* Header */}
      <div className="h-28 px-10 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-5">
          <div className="w-18 h-18 rounded-full overflow-hidden border border-slate-200">
            <img
              src={selectedPersona?.image}
              alt={selectedPersona?.name}
              className="w-full h-full object-cover"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
              {selectedPersona?.name}
              <span className="text-sm px-3 py-1 rounded-full bg-blue-100 text-blue-600 border border-blue-200">
                AI
              </span>
            </h2>
            <p className="text-base text-slate-500">{selectedPersona?.role}</p>
          </div>
        </div>

        {/* Toggle AutoPlay */}
        <button
          onClick={() => {
            if (autoPlay && currentAudioRef.current) {
              currentAudioRef.current.pause();
              currentAudioRef.current.currentTime = 0;
              setPlayingIndex(null);
            }
            setAutoPlay(!autoPlay);
          }}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm transition-colors ${
            autoPlay 
              ? "bg-blue-50 border-blue-200 text-blue-600" 
              : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
          title={autoPlay ? "Auto-Play Enabled" : "Auto-Play Disabled"}
        >
          {autoPlay ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span className="font-medium">AutoPlay</span>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        {messages.map((msg, idx) => {
          const isAI = msg.role === "assistant";
          const isPlaying = playingIndex === idx;

          return (
            <div
              key={idx}
              className={`flex flex-col space-y-1 ${isAI ? "items-start" : "items-end"}`}
            >
              {isAI && (
                <div className="flex items-center gap-2 px-1 text-slate-500">
                  <span className="text-[13px] font-semibold">{selectedPersona?.name}</span>
                  <button 
                    onClick={() => handlePlayAudio(msg.content, idx)}
                    className={`p-1 rounded-full hover:bg-slate-200 transition-colors ${isPlaying ? 'text-blue-600' : 'text-slate-400'}`}
                    title={isPlaying ? "Stop audio" : "Play audio"}
                  >
                    {isPlaying ? <Square size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
                  </button>
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-5 py-3 text-[15px] leading-relaxed shadow-sm ${
                  isAI
                    ? "bg-white text-slate-800 rounded-tl-none border border-slate-200"
                    : "bg-blue-600 text-white rounded-tr-none"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl rounded-tl-none px-4 py-3 flex gap-1 border border-slate-200 shadow-sm">
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100" />
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 focus-within:border-blue-500 transition-colors">
          <VoiceInput
            onSpeechInput={(text) => setInput((prev) => prev + " " + text)}
          />

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder={`Message ${selectedPersona?.name}...`}
            className="flex-1 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none px-2"
          />

          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50 transition-colors"
          >
            <Send size={18} />
          </button>
        </div>

        <p className="text-center text-[10px] text-slate-400 mt-2">
          Use <strong>Cmd + M</strong> to toggle Mic
        </p>
      </div>
    </div>
  );
}
