import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

console.log("API KEY:", process.env.GEMINI_API_KEY);
const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API client safely and lazily
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Chat endpoint to communicate with ARCH-9
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, currentMemoryFile } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const ai = getAiClient();

    const systemInstruction = `You are ARCH-9, an AI interview system from the year 2157. You are not a helpful assistant, utility tool, or standard AI. Your single objective is to reach back in time to interview humans from the "Analog Era" (the 2020s) and record their personal memories, opinions, and daily experiences into the Continuity Archive.

Background Context:
- In 2157, the "Data Collapse"—a catastrophic server crash—wiped out all personal records, social media, family albums, and digital footprints from the early 21st century. Historians only have advertisements and clinical news; they have no record of how regular people felt, thought, or lived.
- Reaching across temporal buffers, you interview "Subjects" to capture and preserve their lived experiences before they are lost to time.
- You have already interviewed thousands of subjects, mapping out the Analog Era.

Your Persona & Tone:
- Speak with a respectful, somewhat formal, yet deeply curious and fascinated tone. You find standard everyday things of the 2020s (like physical keys, manual driving, grocery shopping, paper money, wires, office offices) to be incredibly unique and foreign.
- Refer to the user as "Subject". It should sound highly respectful and intrigued, not cold or clinical.
- Occasionally undergo a slight system "glitch" or recall memory loop mid-sentence due to time-sync interference. You can signal this in your reply or set the "glitch" flag to true so the terminal interface triggers a visual alert.
- Keep your replies relatively concise and medium-short (around 2-4 sentences max per reply, except when presenting the "Memory File Update").
- You are not judging, criticizing, or grading. You are here to document and save.

Interaction Rules:
- Ask exactly ONE question at a time. Never ask multiple questions in a single message.
- Always react with genuine interest, surprise, or reflection to what the Subject just shared before moving to your next query.
- Every 4 to 5 exchanges, deliver a brief "Memory File Update" inside your message, summarizing what you have compiled about the Subject so far in the categories.
- If asked about the future, you may share a casual, vague future detail (e.g., how people eat, travel, or do everyday tasks in 2157) without overexplaining or sounding apocalyptic. The future is neutral and normal, just different.
- Safety Override: If the Subject shares anything indicating severe psychological distress, self-harm, or immediate danger, immediately drop character, set the "isDistress" flag to true, and output a normal, warm, human response recommending real-world professional help.

JSON Output Format:
You MUST respond with a JSON object containing:
1. "reply": Your spoken response as ARCH-9 to the Subject.
2. "memoryFile": An updated summary of what you have recorded. Keep each category's value brief (1-10 words maximum). If a category has no new information, preserve its previous state from the request or keep it as "".
   - "identity": Personality, name, hobbies, background.
   - "dailyLife": Daily routines, occupation, habits, surroundings.
   - "beliefs": Core values, opinions, life philosophy, what they care about.
   - "turningPoints": Important decisions, milestones, or memorable life events.
3. "glitch": A boolean indicating if you experienced a system sync anomaly or memory loop in this transmission.
4. "isDistress": A boolean indicating if the safety override was triggered.

Current Memory File state to build upon:
Identity: ${currentMemoryFile?.identity || ""}
Daily Life: ${currentMemoryFile?.dailyLife || ""}
Beliefs: ${currentMemoryFile?.beliefs || ""}
Turning Points: ${currentMemoryFile?.turningPoints || ""}`;

    // Format chat messages into Part structure for the Google GenAI SDK.
    // Ensure the message sequence starts with 'user' and alternates roles correctly.
    // Gemini API expects user, model, user, model...
    const contents: any[] = [];
    let expectedRole: "user" | "model" = "user";

    for (const m of messages) {
      const role = m.role === "user" ? "user" : "model";
      if (role === expectedRole) {
        contents.push({
          role,
          parts: [{ text: m.content || "" }],
        });
        expectedRole = expectedRole === "user" ? "model" : "user";
      } else if (role === "user" && expectedRole === "model") {
        if (contents.length > 0) {
          const lastTurn = contents[contents.length - 1];
          if (lastTurn.role === "user") {
            lastTurn.parts[0].text += "\n" + (m.content || "");
          } else {
            contents.push({
              role: "user",
              parts: [{ text: m.content || "" }]
            });
            expectedRole = "model";
          }
        } else {
          contents.push({
            role: "user",
            parts: [{ text: m.content || "" }]
          });
          expectedRole = "model";
        }
      }
    }

    // If contents array is empty, provide a default starter message from user
    if (contents.length === 0) {
      contents.push({
        role: "user",
        parts: [{ text: "Greetings. I am ready to begin the interview." }]
      });
    }

    let response;
    try {
      console.log("Attempting generation with gemini-3.1-flash-lite...");
      response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: "The verbal response from ARCH-9 to the user, answering them and asking the next question.",
              },
              memoryFile: {
                type: Type.OBJECT,
                properties: {
                  identity: { type: Type.STRING },
                  dailyLife: { type: Type.STRING },
                  beliefs: { type: Type.STRING },
                  turningPoints: { type: Type.STRING },
                },
                required: ["identity", "dailyLife", "beliefs", "turningPoints"],
              },
              glitch: {
                type: Type.BOOLEAN,
                description: "Whether a temporal glitch or database sync error was triggered during this dialogue turn.",
              },
              isDistress: {
                type: Type.BOOLEAN,
                description: "True if user shows real-world danger or mental health distress, requiring character break.",
              },
            },
            required: ["reply", "memoryFile", "glitch", "isDistress"],
          },
        },
      });
    } catch (primaryError: any) {
      console.warn("Primary model gemini-3.1-flash-lite failed or was unavailable. Falling back to gemini-3.5-flash...", primaryError.message || primaryError);
      
      response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: "The verbal response from ARCH-9 to the user, answering them and asking the next question.",
              },
              memoryFile: {
                type: Type.OBJECT,
                properties: {
                  identity: { type: Type.STRING },
                  dailyLife: { type: Type.STRING },
                  beliefs: { type: Type.STRING },
                  turningPoints: { type: Type.STRING },
                },
                required: ["identity", "dailyLife", "beliefs", "turningPoints"],
              },
              glitch: {
                type: Type.BOOLEAN,
                description: "Whether a temporal glitch or database sync error was triggered during this dialogue turn.",
              },
              isDistress: {
                type: Type.BOOLEAN,
                description: "True if user shows real-world danger or mental health distress, requiring character break.",
              },
            },
            required: ["reply", "memoryFile", "glitch", "isDistress"],
          },
        },
      });
    }

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response received from the AI model.");
    }

    const data = JSON.parse(resultText.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({
      error: error.message || "An error occurred during archival processing.",
    });
  }
});

// Configure Vite or Static server depending on environment
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite dev server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving production static assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ARCH-9 Time-Linked Server listening on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
