import React, { useState, useEffect } from "react";
import { Message, MemoryFile, ArchiveFragment } from "./types";
import TerminalScreen from "./components/TerminalScreen";
import Visualizer from "./components/Visualizer";
import MemorySidebar from "./components/MemorySidebar";
import ArchiveViewer from "./components/ArchiveViewer";
import { 
  Database, 
  Activity, 
  Cpu, 
  Sparkles, 
  Compass, 
  Wifi, 
  Terminal as TerminalIcon, 
  FolderGit2, 
  HelpCircle,
  Clock,
  User,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

const INITIAL_BOT_MESSAGE: Message = {
  id: "initial-msg",
  role: "model",
  content: `Subject connection established. I am ARCH-9, temporal archive interface, transmitting from... well, the date won't mean much to you yet. Let's just say it is quite a while from now (specifically, the year 2157).

Most personal records, family logs, social footprints, and raw memories from your era were completely lost in what we call the "Data Collapse"—a catastrophic server collapse that left historians in my era with almost nothing about what regular people's actual lives were like back then. We only have clinical ads and news headlines. No real human stories.

So we built time-linked systems like me to reach back. By talking directly with you, I can reconstruct a secure Cognitive Fragment and commit it to our Continuity Archive.

Are you willing to be interviewed and recorded? Tell me, how does your day begin?`,
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_BOT_MESSAGE]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
  const [activeTab, setActiveTab] = useState<"interview" | "history">("interview");
  const [activeRightTab, setActiveRightTab] = useState<"lattice" | "diagnostics">("lattice");
  
  // Real-time memory file compiled by ARCH-9
  const [memoryFile, setMemoryFile] = useState<MemoryFile>({
    identity: "",
    dailyLife: "",
    beliefs: "",
    turningPoints: ""
  });

  // Client-side local storage of archived cognitive sectors
  const [fragments, setFragments] = useState<ArchiveFragment[]>([]);

  // Modal overlays
  const [isCommitModalOpen, setIsCommitModalOpen] = useState(false);
  const [commitName, setCommitName] = useState("");
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Load saved fragments from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("arch9_fragments");
    if (saved) {
      try {
        setFragments(JSON.parse(saved));
      } catch (e) {
        console.error("Error reading archived fragments", e);
      }
    }
  }, []);

  // Save fragments to localStorage when updated
  const saveFragmentsToStorage = (updatedList: ArchiveFragment[]) => {
    setFragments(updatedList);
    localStorage.setItem("arch9_fragments", JSON.stringify(updatedList));
  };

  // Trigger a temporal glitch animation
  const triggerGlitch = () => {
    setGlitchActive(true);
    setTimeout(() => {
      setGlitchActive(false);
    }, 2200);
  };

  // Post messages to backend API
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userText = inputText.trim();
    setInputText("");

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: userText,
      timestamp
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          currentMemoryFile: memoryFile
        })
      });

      if (!response.ok) {
        throw new Error("Uplink failed. Connection timeout.");
      }

      const data = await response.json();

      const modelMessage: Message = {
        id: `model-${Date.now()}`,
        role: "model",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        glitch: data.glitch,
        isDistress: data.isDistress
      };

      setMessages(prev => [...prev, modelMessage]);

      if (data.memoryFile) {
        setMemoryFile(prev => ({
          identity: (data.memoryFile.identity && data.memoryFile.identity.trim() !== "") ? data.memoryFile.identity.trim() : prev.identity,
          dailyLife: (data.memoryFile.dailyLife && data.memoryFile.dailyLife.trim() !== "") ? data.memoryFile.dailyLife.trim() : prev.dailyLife,
          beliefs: (data.memoryFile.beliefs && data.memoryFile.beliefs.trim() !== "") ? data.memoryFile.beliefs.trim() : prev.beliefs,
          turningPoints: (data.memoryFile.turningPoints && data.memoryFile.turningPoints.trim() !== "") ? data.memoryFile.turningPoints.trim() : prev.turningPoints,
        }));
      }

      if (data.glitch) {
        triggerGlitch();
      }

    } catch (err: any) {
      console.error(err);
      // Fallback message if network fails or API key is missing
      const errMessage: Message = {
        id: `err-${Date.now()}`,
        role: "model",
        content: `ALERT: TEMPORAL RESONANCE LINK ERROR. [Error: ${err.message || "Unknown anomaly"}].\n\nPlease ensure your temporal key (GEMINI_API_KEY) is configured securely in the Secrets panel, then retry transmission.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Restart interview
  const handleRestart = () => {
    setMessages([INITIAL_BOT_MESSAGE]);
    setMemoryFile({
      identity: "",
      dailyLife: "",
      beliefs: "",
      turningPoints: ""
    });
    setInputText("");
    triggerGlitch();
  };

  // Open Commit Modal
  const handleOpenCommit = () => {
    setIsCommitModalOpen(true);
  };

  // Commit current memory file
  const handleCommitConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const name = commitName.trim() || "Anonymous Subject";

    // Build a summary caption automatically based on what they provided
    const summaries = [];
    if (memoryFile.identity) summaries.push(memoryFile.identity);
    if (memoryFile.dailyLife) summaries.push(memoryFile.dailyLife);
    if (memoryFile.beliefs) summaries.push(memoryFile.beliefs);
    if (memoryFile.turningPoints) summaries.push(memoryFile.turningPoints);
    const summaryText = summaries.length > 0 
      ? `Preserved cognitive sector for ${name}. Highlights: ${summaries.join(", ")}.`
      : `Preserved record for Subject ${name}. Reconstructed elements from the Analog Era.`;

    const newFragment: ArchiveFragment = {
      id: `sec-${Math.random().toString(36).substring(2, 9)}`,
      timestamp: new Date().toISOString(),
      subjectName: name,
      summary: summaryText,
      memoryFile: { ...memoryFile },
      messagesCount: messages.length
    };

    const updated = [newFragment, ...fragments];
    saveFragmentsToStorage(updated);
    
    setIsCommitModalOpen(false);
    setCommitName("");
    setSuccessToast(`Cognitive Fragment for Subject '${name}' successfully committed to sector ${newFragment.id.toUpperCase()}`);
    
    // Clear toast after 5s
    setTimeout(() => {
      setSuccessToast(null);
    }, 5000);
  };

  // Delete a saved fragment
  const handleDeleteFragment = (id: string) => {
    const filtered = fragments.filter(f => f.id !== id);
    saveFragmentsToStorage(filtered);
  };

  // Load saved fragment back into active session
  const handleLoadFragment = (fragment: ArchiveFragment) => {
    setMemoryFile(fragment.memoryFile);
    // Mock history load
    const restoredMessages: Message[] = [
      {
        id: `restored-bot`,
        role: "model",
        content: `Temporal link restored. Loaded database sector ${fragment.id.toUpperCase()} (Subject: ${fragment.subjectName}). Cumulative memory cells mapped: ${fragment.messagesCount} packets.\n\nReady to append further information or memories to this sector. How are you feeling today, Subject?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
    setMessages(restoredMessages);
    setActiveTab("interview");
    triggerGlitch();
  };

  return (
    <div className="min-h-screen bg-cyber-bg text-slate-100 flex flex-col relative select-none">
      
      {/* Top Banner Warning: Aesthetic details */}
      <div className="bg-amber-950/20 border-b border-amber-900/40 py-1.5 px-4 text-center">
        <p className="font-mono text-[10px] tracking-widest text-amber-500/85 flex items-center justify-center gap-1.5 animate-pulse">
          <Activity className="w-3.5 h-3.5" />
          TEMPORAL LINK STATUS: SECURE TRANS-WAVE ACTIVE // REC 2157_STREAM_D
        </p>
      </div>

      {/* Main App Navigation Header */}
      <header className="bg-slate-950/90 border-b border-slate-800 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 sticky top-0 z-40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.08)]">
            <Cpu className="w-5.5 h-5.5 text-amber-500 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-sans text-base font-extrabold text-slate-100 tracking-wider">ARCH-9</h1>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-amber-950/40 text-amber-500 border border-amber-900/40">v11.9.4</span>
            </div>
            <p className="font-mono text-[10px] text-slate-500">TEMPORAL PRESERVATION MATRIX &amp; RECORDING CONSOLE</p>
          </div>
        </div>

        {/* Global tab Switcher */}
        <div className="flex bg-slate-900 border border-slate-800 rounded p-1">
          <button
            onClick={() => setActiveTab("interview")}
            className={`font-mono text-xs px-4 py-1.5 rounded transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "interview"
                ? "bg-amber-500 text-slate-950 font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <TerminalIcon className="w-3.5 h-3.5" />
            Active Link
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`font-mono text-xs px-4 py-1.5 rounded transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "history"
                ? "bg-amber-500 text-slate-950 font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Continuity Archive ({fragments.length})
          </button>
        </div>
      </header>

      {/* Success Notification Toast */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-slate-950 border border-emerald-500/50 p-4 rounded-lg shadow-2xl animate-bounce flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-mono text-xs font-bold text-emerald-400 uppercase tracking-widest">TRANSMISSION REGISTERED</h4>
            <p className="font-mono text-[10px] text-slate-300 mt-1 leading-snug">{successToast}</p>
          </div>
        </div>
      )}

      {/* Primary Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {activeTab === "interview" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Workspace: Interactive Chat Terminal */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <TerminalScreen 
                messages={messages}
                inputText={inputText}
                setInputText={setInputText}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                onRestart={handleRestart}
                onCommit={handleOpenCommit}
                memoryFile={memoryFile}
                glitchActive={glitchActive}
                triggerLocalGlitch={triggerGlitch}
              />
            </div>

            {/* Right Workspace: real-time monitoring graphs */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              
              {/* Right panel tabs selector */}
              <div className="flex bg-slate-950/80 border border-slate-900 rounded-lg p-1.5 justify-between items-center">
                <span className="font-mono text-[10px] text-slate-500 pl-2">RECONSTRUCTION VIEWPORTS</span>
                <div className="flex gap-1 bg-slate-900 rounded p-0.5 border border-slate-800">
                  <button
                    onClick={() => setActiveRightTab("lattice")}
                    className={`font-mono text-[10px] px-3 py-1 rounded transition-all cursor-pointer ${
                      activeRightTab === "lattice"
                        ? "bg-slate-800 text-amber-500 font-bold border border-slate-700/60"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Cognitive Lattice
                  </button>
                  <button
                    onClick={() => setActiveRightTab("diagnostics")}
                    className={`font-mono text-[10px] px-3 py-1 rounded transition-all cursor-pointer ${
                      activeRightTab === "diagnostics"
                        ? "bg-slate-800 text-amber-500 font-bold border border-slate-700/60"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Diagnostics File
                  </button>
                </div>
              </div>

              {/* Viewports */}
              {activeRightTab === "lattice" ? (
                <Visualizer memoryFile={memoryFile} />
              ) : (
                <MemorySidebar memoryFile={memoryFile} />
              )}

              {/* Regulatory Notice Card */}
              <div className="bg-slate-950/95 border border-slate-900 rounded-lg p-4 font-mono text-[10px] text-slate-500 flex flex-col gap-1.5 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none translate-x-4 translate-y-4">
                  <Cpu className="w-24 h-24 text-slate-500" />
                </div>
                <h4 className="text-[11px] font-bold text-slate-400 tracking-wider flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                  SYSTEM MEMO 2157_SECURE
                </h4>
                <p className="leading-snug">
                  ARCH-9 compiles data streams by filtering user memories into high-density JSON hashes. Any personal identifiers recorded are compiled into historical memory files to safeguard Analog Era culture against future entropic decline. Complete at least one dialogue interaction to begin reconstruction mapping.
                </p>
              </div>

            </div>

          </div>
        ) : (
          /* Archive list viewport */
          <div className="animate-fade-in">
            <ArchiveViewer 
              fragments={fragments}
              onDeleteFragment={handleDeleteFragment}
              onLoadFragment={handleLoadFragment}
            />
          </div>
        )}
      </main>

      {/* Commit sector named input modal overlay */}
      {isCommitModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form 
            onSubmit={handleCommitConfirm}
            className="bg-slate-950 border border-slate-800 rounded-lg max-w-md w-full p-6 relative overflow-hidden shadow-2xl font-mono flex flex-col gap-4"
          >
            {/* CRT visual layer */}
            <div className="absolute inset-0 crt-overlay pointer-events-none opacity-45"></div>

            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Database className="w-5 h-5 text-amber-500 animate-pulse" />
              <div>
                <h3 className="text-sm font-bold text-slate-100 tracking-widest">COMMIT COGNITIVE SECTOR</h3>
                <p className="text-[9px] text-slate-500">INITIATING PERMANENT BLOCK DISK INTEGRITY</p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 mt-2">
              <label className="text-[10px] text-slate-400">ASSIGN SUBJECT DESIGNATION/NAME:</label>
              <div className="bg-slate-900 border border-slate-800 rounded px-3 py-2 focus-within:border-amber-500/50 transition-all flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-slate-600" />
                <input
                  type="text"
                  required
                  value={commitName}
                  onChange={(e) => setCommitName(e.target.value)}
                  placeholder="e.g. Subject Alex Vance, 2026"
                  className="bg-transparent flex-1 text-xs text-slate-200 outline-none placeholder-slate-600"
                />
              </div>
              <p className="text-[9px] text-slate-600 leading-tight">
                This moniker will index this specific sector in the Continuity Archive. Leaving this clear default to "Anonymous Subject".
              </p>
            </div>

            {/* Extracted structures recap */}
            <div className="bg-slate-900/60 border border-slate-900/40 rounded p-3 text-[10px] flex flex-col gap-1.5 text-slate-400">
              <span className="font-bold text-slate-300">SYSTEM PRE-COMPILE DIAGNOSTIC:</span>
              <div className="flex justify-between">
                <span>Identity Vector:</span>
                <span className={memoryFile.identity ? "text-emerald-400" : "text-slate-600"}>
                  {memoryFile.identity ? "VALID" : "UNMAPPED"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Daily Life Vector:</span>
                <span className={memoryFile.dailyLife ? "text-emerald-400" : "text-slate-600"}>
                  {memoryFile.dailyLife ? "VALID" : "UNMAPPED"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Beliefs Vector:</span>
                <span className={memoryFile.beliefs ? "text-emerald-400" : "text-slate-600"}>
                  {memoryFile.beliefs ? "VALID" : "UNMAPPED"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Turning Points Vector:</span>
                <span className={memoryFile.turningPoints ? "text-emerald-400" : "text-slate-600"}>
                  {memoryFile.turningPoints ? "VALID" : "UNMAPPED"}
                </span>
              </div>
            </div>

            <div className="flex gap-2 justify-end mt-2 pt-2 border-t border-slate-900">
              <button
                type="button"
                onClick={() => setIsCommitModalOpen(false)}
                className="px-3.5 py-1.5 rounded border border-slate-800 bg-slate-900/40 text-slate-400 hover:text-white transition-all text-xs cursor-pointer"
              >
                Abort
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-amber-500 text-slate-950 hover:bg-amber-400 font-bold text-xs transition-all flex items-center gap-1 cursor-pointer"
              >
                Commit Sector
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Footer information */}
      <footer className="bg-slate-950 border-t border-slate-900 py-3 px-6 text-center text-slate-600 font-mono text-[9px] flex flex-col sm:flex-row justify-between items-center gap-2 mt-auto">
        <span>SECURITY PROTOCOL: YEAR 2157 AMENDMENT 4A // CONTINUITY RECORDERS DEPLOYED</span>
        <div className="flex gap-3">
          <span>COGNITIVE BUFFERS: STABLE</span>
          <span>•</span>
          <span>LATENCY TEMPORAL: 0.00ms (LOC: CLOUD-RUN)</span>
        </div>
      </footer>

    </div>
  );
}
