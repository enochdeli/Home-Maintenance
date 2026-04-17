import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { Task } from "./types";

// Always prefer process.env.GEMINI_API_KEY in this environment
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || "").trim();

const isPlaceholder = (key: string) => {
  return !key || key === "MY_GEMINI_API_KEY" || key === "INSERT_YOUR_KEY_HERE" || key === "TODO";
};

if (isPlaceholder(GEMINI_API_KEY)) {
  console.error("AI CONFIGURATION ERROR: GEMINI_API_KEY is missing or using a placeholder. Please set a valid API key in the project Secrets.");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export async function generateMaintenanceSteps(taskTitle: string, taskDescription: string): Promise<string[]> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are Sanctuary's professional home maintenance expert.
    Break down the following task into clear, numbered, actionable steps for a non-expert.
    Keep each step concise but descriptive.
    
    Return a JSON object with a 'steps' array of strings.
    Example: { "steps": ["Check the air filter", "Remove the screws", ...] }
    
    Task: ${taskTitle}
    Description: ${taskDescription}
  `;

  if (isPlaceholder(GEMINI_API_KEY)) {
    throw new Error("API_KEY_INVALID: No valid Gemini API key found in project secrets.");
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: "Break down this task into steps.",
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");
    return result.steps || [];
  } catch (error: any) {
    console.error("Generate Steps Error:", error);
    if (error?.message?.includes("API key not valid") || error?.status === "INVALID_ARGUMENT") {
      throw new Error("Invalid API key. Check project secrets.");
    }
    return [];
  }
}

export async function chatWithAssistant(message: string, currentTasks: Task[]) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are Sanctuary's Home Stewardship AI. You help users maintain their homes with precision and care.
    Your tone is expert, encouraging, and highly organized.
    
    The user's current tasks are: ${JSON.stringify(currentTasks.map(t => t.title))}
    
    If the user describes a problem, suggest a specific solution.
    Crucially, if you identify a needed maintenance action, return a 'suggestedAction' of type 'task'.
    This task should be detailed enough to be added directly to their list.
    
    Always return your response in JSON format:
    {
      "content": "Your conversational response text here",
      "suggestedAction": { 
        "type": "task", 
        "task": { 
          "title": "Clear action name", 
          "description": "Why this is needed", 
          "priority": "low" | "medium" | "high" | "urgent",
          "category": "e.g. HVAC, Electrical, Plumbing",
          "difficulty": "easy" | "medium" | "hard",
          "estCost": "$X-$Y",
          "estDuration": "X mins",
          "tools": ["tool 1", "tool 2"]
        } 
      },
      "stewardshipTip": "An expert tip related to the topic"
    }
  `;

  if (isPlaceholder(GEMINI_API_KEY)) {
    throw new Error("API_KEY_INVALID: No valid Gemini API key found in project secrets.");
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: message,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error: any) {
    console.error("Assistant Error:", error);
    if (error?.message?.includes("API key not valid") || error?.status === "INVALID_ARGUMENT") {
      return {
        content: "I'm unable to connect to my logic core. Please verify that a valid Gemini API key is configured in the project secrets.",
      };
    }
    return {
      content: "System synchronization interrupted. I'm currently unable to process your request.",
    };
  }
}

export async function analyzeIssue(imageBase64: string) {
  const model = "gemini-3-flash-preview";
  
  const prompt = "Analyze this home maintenance visual and provide a precise diagnostic architectural report.";
  
  const systemInstruction = `
    You are Sanctuary's expert diagnostic AI. 
    Analyze the provided image and return a detailed JSON diagnostic report.
    This report will be used to generate maintenance logic.
    
    JSON Schema:
    {
      "title": "Technical name of the issue",
      "severity": "low" | "medium" | "high" | "urgent",
      "location": "Probable architectural location",
      "estCost": "$X-$Y",
      "reliability": 0-100,
      "description": "Architectural analysis of the failure or wear",
      "suggestedFixes": [
        { "title": "Corrective Action", "description": "Specific functional instruction" }
      ]
    }
  `;

  if (isPlaceholder(GEMINI_API_KEY)) {
    throw new Error("API_KEY_INVALID: No valid Gemini API key found in project secrets.");
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { data: imageBase64, mimeType: "image/jpeg" } },
          { text: prompt }
        ]
      },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error: any) {
    console.error("Scan Error:", error);
    // Propagate meaningful error messages
    if (error?.message?.includes("API key not valid") || error?.status === "INVALID_ARGUMENT") {
      throw new Error("The Gemini API key provided is invalid. Please verify it in your project secrets.");
    }
    throw error;
  }
}
