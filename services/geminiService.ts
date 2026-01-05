

import { GoogleGenAI } from "@google/genai";
import { GameState, TeamState } from "../types";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCommentary = async (
  gameState: GameState,
  home: TeamState,
  away: TeamState,
  lastAction?: string
) => {
  // Use ai.models.generateContent directly to query the model.
  // Fixed: changed incorrect 'gameState.gameState' property access to 'gameState.gameClock'.
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Act as a professional high-energy basketball commentator. 
      Current Situation:
      Home Team (${home.name}): ${home.score} points, ${home.fouls} fouls.
      Away Team (${away.name}): ${away.score} points, ${away.fouls} fouls.
      Period: ${gameState.period}
      Time Remaining: ${Math.floor(gameState.gameClock / 60)}:${(gameState.gameClock % 60).toString().padStart(2, '0')}
      Possession: ${gameState.possession || 'Neutral'}
      
      Generate a short (max 2 sentences) exciting commentary snippet. 
      If lastAction is provided: "${lastAction}", incorporate it. 
      Otherwise, give a general analysis of the current game momentum.
    `,
    config: {
      temperature: 0.9,
      // Removed maxOutputTokens to prevent potential blocking issues as per recommendation.
    }
  });

  // Access text directly from the response object as it's a getter property, not a method.
  return response.text || "The crowd is going wild!";
};
