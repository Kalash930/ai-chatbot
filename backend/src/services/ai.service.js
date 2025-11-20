const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function generateResponse(history) {
  try {
    // 👇 Convert history to required format
    const formattedHistory = history.map(msg => ({
      role: msg.role,
      parts: msg.parts.map(p => ({ text: p }))  // FIX 🔥
    }));

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: formattedHistory   // 👈 send formatted chat
    });

    return (
      response?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response from AI."
    );
  } catch (err) {
    console.error("Gemini Error:", err.message);
    return "The AI is temporarily unavailable, please try again.";
  }
}

module.exports = generateResponse;
