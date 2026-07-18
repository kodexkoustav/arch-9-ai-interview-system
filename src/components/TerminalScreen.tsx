import React, { useRef, useEffect } from "react";
import { Message, MemoryFile } from "../types";
import { Send, Terminal, RefreshCw, Save, ShieldAlert, Sparkles, AlertCircle, Info } from "lucide-react";

interface TerminalScreenProps {
  messages: Message[];
  inputText: string;
  setInputText: (text: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
  isLoading: boolean;
  onRestart: () => void;
  onCommit: () => void;
  memoryFile: MemoryFile;
  glitchActive: boolean;
  triggerLocalGlitch: () => void;
}

export default function TerminalScreen({
  messages,
  inputText,
  setInputText,
  onSendMessage,
  isLoading,
  onRestart,
  onCommit,
  memoryFile,
  glitchActive,
  triggerLocalGlitch
}: TerminalScreenProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom when messages update
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Quick prompt starter click handler
  const handleStarterClick = (starterText: string) => {
    setInputText(starterText);
  };

  const isMemoryFileEmpty = !memoryFile.identity && !memoryFile.dailyLife && !memoryFile.beliefs && !memoryFile.turningPoints;

  return (
    <div className="bg-cyber-terminal border border-slate-800 rounded-lg overflow-hidden flex flex-col h-[580px] relative shadow-lg" id="terminal-interface">
      {/* CRT Scanline and Flicker layers */}
      <div className="absolute inset-0 crt-overlay pointer-events-none z-30 opacity-70"></div>
      <div className="absolute inset-0 bg-cyber-bg/2 pointer-events-none z-20 animate-flicker"></div>

      {/* Terminal Header */}
      <div className="bg-slate-950/90 border-b border-slate-800 px-4 py-3 flex items-center justify-between z-10 relative">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-amber-500" />
          <div className="flex flex-col">
            <span className="font-mono text-xs font-bold text-slate-200 tracking-widest">ARCH-9 // TEMP-COM LINK</span>
            <span className="font-mono text-[9px] text-slate-500 leading-none">TRANSMITTING PORT: 2157_STREAM_D</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Signal Indicator */}
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
            <span className={`w-1.5 h-1.5 rounded-full ${glitchActive ? "bg-red-500 animate-ping" : "bg-cyan-400 animate-pulse"}`}></span>
            <span>{glitchActive ? "GLITCH_SYNC" : "SYNC_ACTIVE"}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-1.5">
            <button
              onClick={onRestart}
              className="p-1.5 rounded border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-amber-500 hover:border-amber-500/40 transition-all cursor-pointer"
              title="Reset temporal uplink"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onCommit}
              disabled={isMemoryFileEmpty}
              className={`px-2 py-1 rounded border font-mono text-[10px] flex items-center gap-1.5 transition-all cursor-pointer ${
                isMemoryFileEmpty
                  ? "border-slate-800/40 bg-slate-900/10 text-slate-600 cursor-not-allowed"
                  : "border-amber-500/40 bg-amber-950/15 text-amber-400 hover:bg-amber-500 hover:text-slate-950 hover:border-amber-500"
              }`}
              title="Save memory progress to Archive"
            >
              <Save className="w-3 h-3" />
              Commit Sector
            </button>
          </div>
        </div>
      </div>

      {/* Temporal Glitch Overlay */}
      {glitchActive && (
        <div className="absolute inset-0 bg-red-950/15 backdrop-blur-xs z-20 flex flex-col justify-center items-center text-center pointer-events-none animate-glitch">
          <div className="bg-slate-950/90 border border-red-500/40 p-4 rounded max-w-xs font-mono">
            <ShieldAlert className="w-8 h-8 text-red-500 animate-bounce mx-auto mb-2" />
            <h4 className="text-xs font-bold text-red-400 tracking-widest uppercase">TEMPORAL INTERFERENCE</h4>
            <p className="text-[10px] text-slate-400 mt-1">
              Data buffers overlapping from year 2157. Calibrating memory cells...
            </p>
          </div>
        </div>
      )}

      {/* Messages area */}
      <div 
        ref={scrollRef}
        className="flex-1 p-4 overflow-y-auto no-scrollbar bg-slate-950/40 flex flex-col gap-4 font-mono z-10"
      >
        {/* Connection status card */}
        <div className="border border-slate-800/40 bg-slate-900/15 rounded p-3 text-[11px] text-slate-400 leading-relaxed max-w-md mx-auto text-center">
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-950/30 text-amber-500 border border-amber-900/40 font-bold tracking-widest uppercase inline-block mb-1.5">
            ESTABLISHING TEMPORAL TRANSMISSION
          </span>
          <p className="text-slate-500">
            Temporal receiver linked to early 21st century coordinates. High fidelity sound/data packets active. Continuity Archive system standing by to parse cognitive waveforms.
          </p>
        </div>

        {/* Message logs */}
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div 
              key={msg.id} 
              className={`flex flex-col max-w-[85%] ${
                isUser ? "self-end items-end" : "self-start items-start"
              }`}
            >
              {/* Message metadata tag */}
              <div className="flex items-center gap-1.5 text-[9px] text-slate-500 mb-1 px-1 font-mono">
                {isUser ? (
                  <>
                    <span>SUBJECT_LOG</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span className="text-amber-400 font-bold">ARCH-9_TRANS // TEMPORAL RECEIVER</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </>
                )}
              </div>

              {/* Message Content */}
              <div 
                className={`p-3 rounded-lg text-xs leading-relaxed font-mono relative overflow-hidden ${
                  isUser 
                    ? "bg-slate-900 text-slate-200 border border-slate-800 rounded-tr-none shadow-md" 
                    : "bg-slate-950/80 text-slate-300 border border-amber-500/20 rounded-tl-none shadow-[0_0_10px_rgba(245,158,11,0.02)]"
                }`}
              >
                {/* Visual side highlights */}
                <div className={`absolute top-0 bottom-0 w-0.5 ${isUser ? "right-0 bg-slate-700" : "left-0 bg-amber-500"}`}></div>
                
                {/* Text render */}
                <p className="whitespace-pre-wrap pl-1">{msg.content}</p>
              </div>
            </div>
          );
        })}

        {/* Loading state indicator */}
        {isLoading && (
          <div className="self-start flex flex-col items-start max-w-[80%]">
            <div className="flex items-center gap-1 text-[9px] text-slate-500 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
              <span className="text-amber-400 font-bold">ARCH-9 // STREAMING FROM 2157</span>
            </div>
            <div className="p-3 bg-slate-950/80 border border-amber-500/10 rounded-lg rounded-tl-none text-slate-500 text-xs flex items-center gap-3 font-mono">
              <div className="flex items-center justify-center relative">
                <span className="w-4 h-4 border-2 border-slate-800 border-t-amber-500 rounded-full animate-spin"></span>
              </div>
              <span>TRANSMITTING COGNITIVE WAVEFORMS ACROSS 131 YEARS...</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Panel (Quick Starters + Text Input) */}
      <div className="bg-slate-950/90 border-t border-slate-800 p-3 z-10 relative flex flex-col gap-2.5">
        
        {/* Conversation Starters (Visible only at the beginning) */}
        {messages.length <= 1 && !isLoading && (
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[9px] text-slate-500 tracking-wider">SELECT INITIAL CONVERSATION CHANNELS:</span>
            <div className="flex flex-wrap gap-1.5">
              <button 
                onClick={() => handleStarterClick("Greetings. I am ready, begin the interview.")}
                className="font-mono text-[10px] bg-slate-900 text-amber-500 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-950 rounded px-2.5 py-1.5 transition-all text-left truncate cursor-pointer"
              >
                "Ok, I'm ready, interview me"
              </button>
              <button 
                onClick={() => handleStarterClick("What parameters or memories are you hoping to archive?")}
                className="font-mono text-[10px] bg-slate-900 text-amber-500 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-950 rounded px-2.5 py-1.5 transition-all text-left truncate cursor-pointer"
              >
                "What do you want to know?"
              </button>
              <button 
                onClick={() => handleStarterClick("Before we start, can you tell me what is actually different in the future of 2157?")}
                className="font-mono text-[10px] bg-slate-900 text-amber-500 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-950 rounded px-2.5 py-1.5 transition-all text-left truncate cursor-pointer"
              >
                "What's actually different in the future?"
              </button>
            </div>
          </div>
        )}

        {/* Action Suggestion when file compiles */}
        {messages.length > 3 && !isMemoryFileEmpty && !isLoading && (
          <div className="bg-amber-950/10 border border-amber-900/30 rounded p-2 text-[10px] font-mono text-amber-400 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1">
              <Info className="w-3.5 h-3.5 flex-shrink-0 text-amber-500" />
              <span>Cognitive sectors extracted. You can click 'Commit Sector' above to permanently log this memory file.</span>
            </span>
            <button
              onClick={onCommit}
              className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 hover:bg-amber-400 transition-all font-bold"
            >
              Save Now
            </button>
          </div>
        )}

        {/* Core Input Form */}
        <form onSubmit={onSendMessage} className="flex gap-2">
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-md px-3 py-2 flex items-center gap-1.5 focus-within:border-amber-500/50 focus-within:shadow-[0_0_10px_rgba(245,158,11,0.03)] transition-all">
            <span className="font-mono text-xs text-amber-500 font-bold select-none">SUBJECT_LOG &gt;</span>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isLoading ? "TRANSMITTING DATA PACKETS..." : "Transmit reply to ARCH-9..."}
              disabled={isLoading}
              className="flex-1 bg-transparent font-mono text-xs text-slate-200 outline-none placeholder-slate-600 disabled:cursor-not-allowed"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className={`px-4 rounded-md flex items-center justify-center transition-all cursor-pointer ${
              isLoading || !inputText.trim()
                ? "bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed"
                : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md font-mono"
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
