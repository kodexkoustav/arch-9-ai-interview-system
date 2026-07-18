import React from "react";
import { MemoryFile } from "../types";
import { User, Calendar, ShieldCheck, Milestone, Activity } from "lucide-react";

interface MemorySidebarProps {
  memoryFile: MemoryFile;
}

export default function MemorySidebar({ memoryFile }: MemorySidebarProps) {
  // Determine if a field has data and calculate session progress
  const fields = [
    {
      key: "identity" as const,
      name: "IDENTITY STRUCTURE",
      icon: User,
      color: "border-amber-500/30 text-amber-400 bg-amber-950/10",
      progressColor: "bg-amber-500",
      value: memoryFile.identity,
      placeholder: "Awaiting Subject details...",
      description: "Subject's profile, designation, core hobbies, and era identifiers."
    },
    {
      key: "dailyLife" as const,
      name: "DAILY ROUTINE LAB",
      icon: Calendar,
      color: "border-cyan-500/30 text-cyan-400 bg-cyan-950/10",
      progressColor: "bg-cyan-500",
      value: memoryFile.dailyLife,
      placeholder: "Scanning daily cycles...",
      description: "Working methodologies, commuting channels, and physical environment."
    },
    {
      key: "beliefs" as const,
      name: "CONVICTION MATRIX",
      icon: ShieldCheck,
      color: "border-emerald-500/30 text-emerald-400 bg-emerald-950/10",
      progressColor: "bg-emerald-500",
      value: memoryFile.beliefs,
      placeholder: "Awaiting ideological values...",
      description: "Early 21st-century values, philosophical stance, and human opinions."
    },
    {
      key: "turningPoints" as const,
      name: "CRITICAL VECTORS",
      icon: Milestone,
      color: "border-red-500/30 text-red-400 bg-red-950/10",
      progressColor: "bg-red-500",
      value: memoryFile.turningPoints,
      placeholder: "Scanning pivotal vectors...",
      description: "Life-defining decisions, high-impact memories, and crossroads."
    }
  ];

  const archivedCount = fields.filter(f => !!f.value).length;
  const totalPercentage = Math.round((archivedCount / 4) * 100);

  return (
    <div className="bg-cyber-terminal/85 border border-slate-800 rounded-lg p-5 flex flex-col gap-4 backdrop-blur-md h-full" id="memory-file-sidebar">
      {/* Sidebar Header */}
      <div className="border-b border-slate-800 pb-3">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-mono text-sm tracking-widest text-slate-200 font-bold">MEMORY FILE</h3>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/30 border border-cyan-800/40 px-1.5 py-0.5 rounded flex items-center gap-1">
            <Activity className="w-3 h-3 animate-pulse" />
            LIVE MONITOR
          </span>
        </div>
        <p className="text-[11px] font-mono text-slate-500 leading-tight">
          Systematically recording Subject memories into the Continuity Archive.
        </p>
      </div>

      {/* Global Progress Bar */}
      <div className="bg-slate-950/90 border border-slate-800/80 rounded p-3 font-mono">
        <div className="flex justify-between items-center text-[10px] text-slate-400 mb-1.5 font-bold">
          <span>ARCHIVE COMPILE STATUS</span>
          <span className={totalPercentage === 100 ? "text-emerald-400" : "text-cyan-400"}>
            {totalPercentage}% COMPLETE
          </span>
        </div>
        <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
          <div 
            className={`h-full rounded-full transition-all duration-700 ${totalPercentage === 100 ? "bg-emerald-500" : "bg-cyan-500 animate-pulse"}`}
            style={{ width: `${Math.max(totalPercentage, 6)}%` }}
          ></div>
        </div>
        <div className="flex justify-between items-center text-[9px] text-slate-600 mt-2 font-mono">
          <span>NODES COMMITTED: {archivedCount}/4</span>
          <span>INTEGRITY RATE: {90 + archivedCount * 2.5}%</span>
        </div>
      </div>

      {/* Categories List */}
      <div className="flex-1 flex flex-col gap-3 overflow-y-auto no-scrollbar max-h-[480px]">
        {fields.map((field) => {
          const isArchived = !!field.value;
          const IconComponent = field.icon;

          return (
            <div 
              key={field.key} 
              className={`border rounded p-3 transition-all duration-300 flex flex-col gap-1.5 ${
                isArchived 
                  ? "border-slate-700 bg-slate-900/40 shadow-sm" 
                  : "border-slate-800 bg-slate-950/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-1 rounded ${field.color}`}>
                    <IconComponent className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="font-mono text-xs font-bold text-slate-200 tracking-wider">
                    {field.name}
                  </h4>
                </div>
                <span className={`font-mono text-[8px] px-1.5 py-0.5 rounded border ${
                  isArchived 
                    ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/50" 
                    : "bg-slate-900/60 text-slate-500 border-slate-800"
                }`}>
                  {isArchived ? "ARCHIVED" : "BUFFERING"}
                </span>
              </div>

              {/* Data display or placeholder */}
              <div className="mt-1 font-mono text-[11px] leading-relaxed">
                {isArchived ? (
                  <p className="text-slate-300 border-l-2 border-slate-700 pl-2">
                    "{field.value}"
                  </p>
                ) : (
                  <p className="text-slate-600 italic">
                    {field.placeholder}
                  </p>
                )}
              </div>

              <div className="text-[9px] text-slate-500 mt-1 italic font-mono leading-tight">
                {field.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
