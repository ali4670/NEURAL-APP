import { useState } from 'react';

interface NeuralFeedback {
  status: string;
  insights?: string;
  suggestions?: string[];
  score?: number;
  [key: string]: any;
}

interface ProjectData {
  code?: string;
  focus?: string;
  metrics?: Record<string, any>;
  [key: string]: any;
}

export const useNeuralAI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<NeuralFeedback | null>(null);

  const analyzeProgress = async (projectData: ProjectData) => {
    setLoading(true);
    setError(null);

    try {
      console.log("🧬 Neural: Initiating Intelligence Sync...");
      const response = await fetch('/api/neural-sync', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(projectData),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
          const text = await response.text();
          console.error("Neural Error: Expected JSON, got:", text.substring(0, 100));
          throw new Error("Neural AI Core returned an invalid response (HTML). Check if n8n is Active.");
      }

      const data = await response.json();
      setFeedback(data);
      console.log("✅ Neural Architect Synced:", data);
      return data;

    } catch (err: any) {
      const errorMessage = err.message || "🧬 Neural Sync Failed";
      setError(errorMessage);
      console.error("Neural Sync Error:", err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { analyzeProgress, loading, error, feedback };
};
