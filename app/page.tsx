'use client';

import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import { personas } from '../lib/personas';

export interface Thread {
  _id: string;
  title: string;
  persona: string;
  createdAt: string;
}

interface Message {
  id: string;
  role: string;
  content: string;
}

export default function Home() {
  const [selectedPersona, setSelectedPersona] = useState(personas[0]);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const fetchThreads = async (personaName: string) => {
    try {
      const res = await fetch(`/api/threads?persona=${personaName}`);
      if (!res.ok) throw new Error("Failed to fetch threads");
      const fetchedThreads: Thread[] = await res.json();
      if (Array.isArray(fetchedThreads)) {
        setThreads(fetchedThreads);
        if (fetchedThreads.length > 0) {
          setActiveThreadId(fetchedThreads[0]._id);
        } else {
          handleNewThread(personaName);
        }
      } else {
        console.error('API did not return an array for threads:', fetchedThreads);
        setThreads([]);
      }
    } catch (error) {
      console.error('Failed to fetch threads:', error);
      setThreads([]); // Fallback to empty array to prevent map errors
    }
  };

  const fetchHistory = async (threadId: string) => {
    if (!threadId) {
      setMessages([]);
      return;
    }
    try {
      const res = await fetch(`/api/history?threadId=${threadId}`);
      if (!res.ok) throw new Error("Failed to fetch history");
      const data = await res.json();
      const formattedMessages = data.map((msg: any) => ({
        id: msg._id, 
        role: msg.role || (msg.isUser ? 'user' : 'assistant'),
        content: msg.content || msg.text,
      }));
      setMessages(formattedMessages);
    } catch (error) {
      console.error('Failed to fetch history:', error);
      setMessages([]);
    }
  };

  useEffect(() => {
    if (selectedPersona) {
      fetchThreads(selectedPersona.name);
    }
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPersona]);

  useEffect(() => {
    if (activeThreadId) {
      fetchHistory(activeThreadId);
    }
  }, [activeThreadId]);

  const handleSelectPersona = (persona: any) => {
    setSelectedPersona(persona);
  };

  const handleNewThread = async (personaName = selectedPersona.name) => {
    try {
      console.log('Sending POST to /api/threads with personaName:', personaName);
      const res = await fetch('/api/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona: personaName }),
      });
      if (res.ok) {
        const newThread: Thread = await res.json();
        console.log('Successfully created new thread:', newThread);
        setThreads(prev => [newThread, ...prev]);
        setActiveThreadId(newThread._id);
        setMessages([]);
      } else {
        const err = await res.text();
        console.error('Failed to create a new thread. Status:', res.status, 'Body:', err);
      }
    } catch (error) {
      console.error('Failed to create a new thread exception:', error);
    }
  };

  return (
    <div className="flex h-screen bg-background text-foreground">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
          personas={personas}
          selectedPersona={selectedPersona}
          onSelectPersona={handleSelectPersona}
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={setActiveThreadId}
          onNewThread={() => handleNewThread()}
        />
      <main className="flex-1 flex flex-col transition-all duration-300">
          <ChatArea
            key={activeThreadId} // Force re-render on thread change
            selectedPersona={selectedPersona}
            activeThreadId={activeThreadId}
            messages={messages}
            setMessages={setMessages}
          />
      </main>
    </div>
  );
}
