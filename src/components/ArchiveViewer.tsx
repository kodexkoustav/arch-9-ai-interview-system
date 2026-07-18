import React, { useState } from "react";
import { ArchiveFragment } from "../types";
import { Folder, Calendar, User, FileText, ChevronRight, Trash2, ShieldCheck, Database, Award } from "lucide-react";

interface ArchiveViewerProps {
  fragments: ArchiveFragment[];
  onDeleteFragment: (id: string) => void;
  onLoadFragment: (fragment: ArchiveFragment) => void;
}

export default function ArchiveViewer({ fragments, onDeleteFragment, onLoadFragment }: ArchiveViewerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeFragment = fragments.find(f => f.id === selectedId);

  return (
    <div className="bg-cyber-terminal/80 border border-slate-800 rounded-lg p-6 relative overflow-hidden backdrop-blur-md min-h-[500px]" id="archive-viewer">
      {/* Background visual detail */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]"></div>

      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 z-10 relative">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-amber-500 animate-pulse" />
          <h3 className="font-mono text-sm tracking-widest text-slate-200 font-bold">CONTINUITY ARCHIVE DATABASE</h3>
        </div>
        <div className="font-mono text-[10px] text-slate-500">
          PRESERVED COGNITIVE SECTORS: {fragments.length}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Side: Fragments list */}
        <div className="lg:col-span-2 flex flex-col gap-2.5 max-h-[420px] overflow-y-auto no-scrollbar pr-1">
          {fragments.length === 0 ? (
            <div className="h-48 border border-dashed border-slate-800 rounded-md flex flex-col items-center justify-center text-center p-4">
              <Folder className="w-10 h-10 text-slate-700 mb-2" />
              <p className="font-mono text-xs text-slate-500">NO PRESERVED FRAGMENTS FOUND</p>
              <p className="font-mono text-[9px] text-slate-600 mt-1 max-w-[200px]">
                Initiate a conversation with ARCH-9 and click "Commit to Continuity Archive" to save memory cells.
              </p>
            </div>
          ) : (
            fragments.map((frag) => {
              const date = new Date(frag.timestamp).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric"
              });
              const isSelected = frag.id === selectedId;

              return (
                <div
                  key={frag.id}
                  onClick={() => setSelectedId(frag.id)}
                  className={`border rounded p-3 cursor-pointer transition-all duration-200 hover:border-slate-700 flex flex-col gap-1 relative ${
                    isSelected 
                      ? "border-amber-500/60 bg-amber-950/5 shadow-sm" 
                      : "border-slate-800/80 bg-slate-950/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {date}
                    </span>
                    <span className="font-mono text-[8px] text-amber-500 bg-amber-950/20 border border-amber-900/30 px-1 py-0.5 rounded">
                      ID: {frag.id.substring(0, 6).toUpperCase()}
                    </span>
                  </div>

                  <h4 className="font-sans text-sm font-semibold text-slate-200 mt-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {frag.subjectName || "Anonymous Subject"}
                  </h4>

                  <p className="font-mono text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                    {frag.summary || "No description provided."}
                  </p>

                  <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono mt-2 pt-2 border-t border-slate-900">
                    <span>MESSAGES RECORDED: {frag.messagesCount}</span>
                    <span className="flex items-center gap-0.5 text-amber-400 font-bold hover:underline">
                      Inspect Sector <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Side: Detailed expanded fragment */}
        <div className="lg:col-span-3">
          {activeFragment ? (
            <div className="border border-slate-800/80 bg-slate-950/40 rounded-lg p-5 flex flex-col gap-4 relative">
              {/* Header metadata */}
              <div className="flex justify-between items-start border-b border-slate-800/80 pb-3">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-500 mb-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>PRESERVED FRAGMENT SECURE</span>
                  </div>
                  <h3 className="font-sans text-lg font-bold text-slate-100">
                    {activeFragment.subjectName || "Anonymous Subject"}
                  </h3>
                  <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                    RECORDED: {new Date(activeFragment.timestamp).toLocaleString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => onLoadFragment(activeFragment)}
                    className="font-mono text-[10px] px-2.5 py-1.5 rounded border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 hover:text-white transition-all flex items-center gap-1"
                    title="Load chat log back into the active interface"
                  >
                    <Folder className="w-3 h-3 text-cyan-400" />
                    Load Log
                  </button>
                  <button
                    onClick={() => {
                      onDeleteFragment(activeFragment.id);
                      setSelectedId(null);
                    }}
                    className="p-1.5 rounded border border-red-950 bg-red-950/10 text-red-400 hover:bg-red-900/20 hover:border-red-500/40 transition-all"
                    title="Purge sector from archive"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Fragment synopsis */}
              <div className="bg-slate-950 border border-slate-900 rounded p-3">
                <h4 className="font-mono text-[10px] text-slate-400 font-bold mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  TEMPORAL LOG SYNOPSIS
                </h4>
                <p className="font-mono text-xs text-slate-300 leading-relaxed">
                  {activeFragment.summary}
                </p>
              </div>

              {/* Saved Memory Categories */}
              <div className="flex flex-col gap-3 font-mono text-xs mt-1">
                <h4 className="font-mono text-[10px] text-slate-400 font-bold tracking-widest uppercase">
                  RECORDED DATA STRUCTURES
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="border border-amber-950/40 bg-amber-950/5 rounded p-3">
                    <span className="text-[10px] text-amber-400 font-bold">IDENTITY</span>
                    <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                      {activeFragment.memoryFile.identity || "Empty vector"}
                    </p>
                  </div>

                  <div className="border border-cyan-950/40 bg-cyan-950/5 rounded p-3">
                    <span className="text-[10px] text-cyan-400 font-bold">DAILY LIFE</span>
                    <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                      {activeFragment.memoryFile.dailyLife || "Empty vector"}
                    </p>
                  </div>

                  <div className="border border-emerald-950/40 bg-emerald-950/5 rounded p-3">
                    <span className="text-[10px] text-emerald-400 font-bold">BELIEFS</span>
                    <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                      {activeFragment.memoryFile.beliefs || "Empty vector"}
                    </p>
                  </div>

                  <div className="border border-red-950/40 bg-red-950/5 rounded p-3">
                    <span className="text-[10px] text-red-400 font-bold">TURNING POINTS</span>
                    <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                      {activeFragment.memoryFile.turningPoints || "Empty vector"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Status footer */}
              <div className="text-[9px] font-mono text-slate-500 flex items-center gap-1 justify-end mt-2 pt-2 border-t border-slate-900/60">
                <Award className="w-3 h-3 text-amber-500" />
                <span>ARCHIVED INDEXED ACCORDING TO SYSTEM REGULATION 2157.1A</span>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[300px] border border-dashed border-slate-800 rounded-lg flex flex-col items-center justify-center text-center p-6 bg-slate-950/10">
              <Folder className="w-12 h-12 text-slate-800 mb-3" />
              <p className="font-mono text-xs text-slate-500 uppercase tracking-widest">NO COGNITIVE FRAGMENT SELECTED</p>
              <p className="font-mono text-[9px] text-slate-600 mt-1 max-w-xs">
                Select a preserved fragment sector from the left list to explore its chronological breakdown and recovered files.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
