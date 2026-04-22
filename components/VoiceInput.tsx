"use client";
import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface VoiceInputProps {
  onSpeechInput: (text: string) => void;
}

export default function VoiceInput({ onSpeechInput }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-IN'; // Indian English

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        onSpeechInput(transcript);
        setIsRecording(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        // Silently ignore 'no-speech' — it fires harmlessly when mic times out with no input
        if (event.error === 'no-speech') {
          setIsRecording(false);
          return;
        }
        console.error("Speech error:", event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, [onSpeechInput]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  return (
    <button
      id="mic-button" // <--- CRITICAL FIX: Allows keyboard to find this button
      onClick={toggleRecording}
      className={`p-2 rounded-full transition-all duration-300 ${
        isRecording 
          ? 'bg-red-500/20 text-red-500 animate-pulse ring-2 ring-red-500/50' 
          : 'text-slate-400 hover:text-white hover:bg-slate-700'
      }`}
      title="Toggle Voice Input (Cmd+M)"
    >
      {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
    </button>
  );
}