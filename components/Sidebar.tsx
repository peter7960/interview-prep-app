import { MessageSquare, Plus, User, Sparkles } from 'lucide-react';

interface SidebarProps {
  selectedPersona: any;
  onSelectPersona: (persona: any) => void;
  threads: any[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onNewThread: () => void;
}

// Hardcoded Personas (Stable)
const personas = [
  { name: "Narendra Modi", role: "Prime Minister of India", id: "NM" },
  { name: "Shah Rukh Khan", role: "Bollywood Actor", id: "SRK" },
  { name: "Ratan Tata", role: "Former Chairman of Tata Group", id: "RT" },
  { name: "Mahatma Gandhi", role: "Father of the Nation", id: "MG" }
];

export default function Sidebar({ 
  selectedPersona, 
  onSelectPersona, 
  threads, 
  activeThreadId, 
  onSelectThread, 
  onNewThread 
}: SidebarProps) {
  
  return (
    <div className="w-72 h-screen bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
      
      {/* Header */}
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkles size={20} className="text-blue-500" />
          FamChat
        </h1>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* Personas */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 px-2">
            Personas
          </h3>
          <div className="space-y-1">
            {personas.map((persona) => (
              <button
                key={persona.id}
                onClick={() => onSelectPersona(persona)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                  selectedPersona?.name === persona.name
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                   selectedPersona?.name === persona.name ? 'bg-white/20' : 'bg-slate-800'
                }`}>
                  {persona.id}
                </div>
                <div>
                  <div className="text-sm font-medium">{persona.name}</div>
                  <div className={`text-[10px] ${selectedPersona?.name === persona.name ? 'text-blue-200' : 'text-slate-500'}`}>
                    {persona.role}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Threads */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              History
            </h3>
            <button 
              onClick={onNewThread}
              className="text-blue-400 hover:text-white p-1 rounded hover:bg-blue-600 transition-colors"
            >
              <Plus size={16} />
            </button>
          </div>
          
          <div className="space-y-1">
            {threads.map((thread) => (
              <button
                key={thread._id}
                onClick={() => onSelectThread(thread._id)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-left text-sm transition-colors ${
                  activeThreadId === thread._id
                    ? 'bg-slate-800 text-blue-100 border-l-2 border-blue-500'
                    : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-300'
                }`}
              >
                <MessageSquare size={14} className="shrink-0 opacity-50" />
                <span className="truncate">{thread.title || "New Chat"}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-400">
            <User size={16} />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-300">Made with ❤️</div>
            <div className="text-xs text-slate-500">by vaibhav, ritik & rohit</div>
          </div>
        </div>
      </div>
    </div>
  );
}