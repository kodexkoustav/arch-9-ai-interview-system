export interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
  glitch?: boolean;
  isDistress?: boolean;
}

export interface MemoryFile {
  identity: string;
  dailyLife: string;
  beliefs: string;
  turningPoints: string;
}

export interface ArchiveFragment {
  id: string;
  timestamp: string;
  subjectName: string;
  summary: string;
  memoryFile: MemoryFile;
  messagesCount: number;
}
