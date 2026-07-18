import React, { useState } from "react";
import { MemoryFile } from "../types";
import { Brain, Star, Clock, Compass, ShieldAlert, Sparkles } from "lucide-react";

interface VisualizerProps {
  memoryFile: MemoryFile;
}

export default function Visualizer({ memoryFile }: VisualizerProps) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // Nodes positions and icons
  const nodes = [
    {
      id: "identity",
      label: "IDENTITY NODE",
      icon: Star,
      x: 150,
      y: 100,
      color: "text-amber-400",
      glowColor: "rgba(245, 158, 11, 0.5)",
      borderColor: "border-amber-500",
      content: memoryFile.identity || "Awaiting temporal calibration...",
      desc: "Synthesized core personality, hobbies, and analog identifiers."
    },
    {
      id: "dailyLife",
      label: "DAILY LIFE NODE",
      icon: Clock,
      x: 350,
      y: 120,
      color: "text-cyan-400",
      glowColor: "rgba(6, 182, 212, 0.5)",
      borderColor: "border-cyan-500",
      content: memoryFile.dailyLife || "Awaiting temporal calibration...",
      desc: "Everyday routines, physical locations, and analog habits."
    },
    {
      id: "beliefs",
      label: "BELIEFS NODE",
      icon: Compass,
      x: 200,
      y: 280,
      color: "text-emerald-400",
      glowColor: "rgba(16, 185, 129, 0.5)",
      borderColor: "border-emerald-500",
      content: memoryFile.beliefs || "Awaiting temporal calibration...",
      desc: "Values, philosophy, opinions, and early 21st-century outlook."
    },
    {
      id: "turningPoints",
      label: "TURNING POINT NODE",
      icon: Brain,
      x: 400,
      y: 260,
      color: "text-red-400",
      glowColor: "rgba(239, 68, 68, 0.5)",
      borderColor: "border-red-500",
      content: memoryFile.turningPoints || "Awaiting temporal calibration...",
      desc: "Life-defining moments, critical memories, and pivotal events."
    }
  ];

  const hasData = (id: string) => {
    if (id === "identity") return !!memoryFile.identity;
    if (id === "dailyLife") return !!memoryFile.dailyLife;
    if (id === "beliefs") return !!memoryFile.beliefs;
    if (id === "turningPoints") return !!memoryFile.turningPoints;
    return false;
  };

  const activeNode = hoveredNode ? nodes.find(n => n.id === hoveredNode) : null;

  return (
    <div className="bg-cyber-terminal/80 border border-slate-800 rounded-lg p-6 relative overflow-hidden backdrop-blur-md h-[460px] flex flex-col justify-between" id="cognitive-visualizer">
      {/* Visual background details */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]"></div>
      
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          <h3 className="font-mono text-sm tracking-widest text-slate-400">COGNITIVE LATTICE MAP</h3>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          TEMPORAL SYNC: OPTIMAL
        </div>
      </div>

      {/* SVG Lattice Network */}
      <div className="flex-1 w-full relative flex items-center justify-center my-4 min-h-[260px]">
        <svg className="w-full h-full max-w-[500px] max-h-[320px] overflow-visible" viewBox="0 0 550 360">
          {/* Connector Lines with pulse effect */}
          <line x1="150" y1="100" x2="350" y2="120" stroke="#1e293b" strokeWidth="2" />
          <line x1="150" y1="100" x2="200" y2="280" stroke="#1e293b" strokeWidth="2" />
          <line x1="350" y1="120" x2="400" y2="260" stroke="#1e293b" strokeWidth="2" />
          <line x1="200" y1="280" x2="400" y2="260" stroke="#1e293b" strokeWidth="2" />
          <line x1="150" y1="100" x2="400" y2="260" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="350" y1="120" x2="200" y2="280" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />

          {/* Active Glowing Resonance Lines */}
          {hasData("identity") && hasData("dailyLife") && (
            <line x1="150" y1="100" x2="350" y2="120" stroke="#06b6d4" strokeWidth="1.5" className="animate-pulse" />
          )}
          {hasData("identity") && hasData("beliefs") && (
            <line x1="150" y1="100" x2="200" y2="280" stroke="#10b981" strokeWidth="1.5" className="animate-pulse" />
          )}
          {hasData("dailyLife") && hasData("turningPoints") && (
            <line x1="350" y1="120" x2="400" y2="260" stroke="#ef4444" strokeWidth="1.5" className="animate-pulse" />
          )}
          {hasData("beliefs") && hasData("turningPoints") && (
            <line x1="200" y1="280" x2="400" y2="260" stroke="#ef4444" strokeWidth="1.5" className="animate-pulse" />
          )}

          {/* Interactive Nodes */}
          {nodes.map((node) => {
            const active = hasData(node.id);
            const isHovered = hoveredNode === node.id;
            const IconComponent = node.icon;

            return (
              <g 
                key={node.id} 
                className="cursor-pointer group"
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                {/* Outer Glow */}
                {active && (
                  <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r={isHovered ? 26 : 22} 
                    fill="none" 
                    stroke={node.id === 'identity' ? '#f59e0b' : node.id === 'dailyLife' ? '#06b6d4' : node.id === 'beliefs' ? '#10b981' : '#ef4444'} 
                    strokeOpacity="0.4"
                    className="transition-all duration-300 animate-ping"
                    style={{ animationDuration: "3s" }}
                  />
                )}

                {/* Node circle */}
                <circle 
                  cx={node.x} 
                  cy={node.y} 
                  r={isHovered ? 22 : 18} 
                  fill="#0d1527" 
                  stroke={active ? (node.id === 'identity' ? '#f59e0b' : node.id === 'dailyLife' ? '#06b6d4' : node.id === 'beliefs' ? '#10b981' : '#ef4444') : "#1e293b"} 
                  strokeWidth={isHovered ? "3" : "1.5"} 
                  className="transition-all duration-300"
                />

                {/* Inner Icon representation as foreignObject */}
                <foreignObject 
                  x={node.x - 9} 
                  y={node.y - 9} 
                  width="18" 
                  height="18" 
                  className="pointer-events-none"
                >
                  <IconComponent className={`w-4.5 h-4.5 ${active ? node.color : "text-slate-600"} transition-colors`} />
                </foreignObject>
                
                {/* Floating Node Label */}
                <text 
                  x={node.x} 
                  y={node.y - 28} 
                  textAnchor="middle" 
                  className={`font-mono text-[9px] tracking-widest ${active ? "text-slate-300 font-semibold" : "text-slate-600"} select-none`}
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Info/Hover Panel */}
      <div className="bg-slate-950/90 border border-slate-800/80 rounded p-4 min-h-[110px] transition-all duration-300">
        {activeNode ? (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <activeNode.icon className={`w-4 h-4 ${hasData(activeNode.id) ? activeNode.color : "text-slate-500"}`} />
              <h4 className="font-mono text-xs font-bold tracking-widest text-slate-200">{activeNode.label}</h4>
              <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono ${hasData(activeNode.id) ? "bg-emerald-950 text-emerald-400 border border-emerald-900" : "bg-slate-900 text-slate-500 border border-slate-800"}`}>
                {hasData(activeNode.id) ? "ARCHIVED" : "CALIBRATING"}
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 mb-1.5 leading-snug">
              {activeNode.content}
            </p>
            <p className="text-[9px] text-slate-500 font-mono italic">
              {activeNode.desc}
            </p>
          </div>
        ) : (
          <div className="h-full flex flex-col justify-center items-center text-center py-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse mb-1.5"></span>
            <p className="font-mono text-[10px] text-slate-400 tracking-wider">
              HOVER OVER ACTIVE COGNITIVE LATTICE NODES
            </p>
            <p className="font-mono text-[9px] text-slate-600 mt-1 max-w-xs">
              Interact with mapped memory cells to view extracted digital fragments for this era.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
