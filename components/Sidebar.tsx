/* eslint-disable @next/next/no-img-element */
import { MessageSquare, Plus, User, Sparkles } from "lucide-react";

interface SidebarProps {
  personas: any[];
  selectedPersona: any;
  onSelectPersona: (persona: any) => void;
  threads: any[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onNewThread: () => void;
  isCollapsed?: boolean;
  setIsCollapsed?: (collapsed: boolean) => void;
}

export default function Sidebar({
  personas,
  selectedPersona,
  onSelectPersona,
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  isCollapsed,
  setIsCollapsed,
}: SidebarProps) {
  return (
    // LIGHT THEME: bg-slate-50, border-slate-200
    <div className="w-72 h-screen bg-slate-50 border-r border-slate-200 flex flex-col shrink-0">
      {/* Header */}
      <div className="h-28 px-10 border-b border-slate-200 bg-white flex items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
          <Sparkles size={24} className="text-blue-600" />
          InterviewPrep
        </h1>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Personas */}
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">
            Personas
          </h3>
          <div className="space-y-1">
            {(personas || []).map((persona) => {
              const isSelected = selectedPersona?.name === persona.name;
              return (
                <button
                  key={persona.id}
                  onClick={() => onSelectPersona(persona)}
                  className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-all ${
                    isSelected
                      ? "bg-blue-600 text-white shadow-md"
                      : "hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-9 h-9 rounded-full overflow-hidden border ${
                      isSelected ? "border-blue-400" : "border-slate-300"
                    }`}
                  >
                    <img
                      src={persona.image}
                      alt={persona.name}
                      className="w-full h-full object-cover"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                    />
                  </div>

                  <div>
                    <div className="text-sm font-semibold">{persona.name}</div>
                    <div
                      className={`text-[10px] ${
                        isSelected ? "text-blue-100" : "text-slate-500"
                      }`}
                    >
                      {persona.role}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Threads */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              History
            </h3>
            <button
              onClick={onNewThread}
              className="text-blue-600 hover:bg-blue-100 p-1 rounded transition-colors"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="space-y-1">
            {(threads || []).map((thread) => (
              <button
                key={thread._id}
                onClick={() => onSelectThread(thread._id)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-left text-sm transition-colors ${
                  activeThreadId === thread._id
                    ? "bg-white border border-slate-200 text-blue-700 font-medium shadow-sm"
                    : "text-slate-500 hover:bg-slate-200 hover:text-slate-800"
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
      <div className="p-4 border-t border-slate-200 bg-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
            <User size={16} />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-700">Made with ❤️</div>
            <div className="text-xs text-slate-400">
              by vaibhav, ritik & rohit
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
