import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
const PORT = 3000;

// Initialize the recommended GoogleGenAI client on the server side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// AI Language Coach chat proxy endpoint
app.post("/api/tutor/chat", async (req, res) => {
  try {
    const { message, language, history } = req.body;

    if (!message || !language) {
      return res.status(400).json({ error: "Message and language are required fields." });
    }

    const languageInstruction = {
      spanish: "You are talking to a native Spanish tutor from Spain or Latin America. Reply in fluent natural Spanish, and keep it engaging.",
      french: "You are talking to an elegant native French tutor from Paris. Reply in fluent natural French, and keep it engaging.",
      japanese: "You are talking to an enthusiastic native Japanese tutor from Tokyo. Reply in fluent natural Japanese, with natural expressions, and keep it engaging."
    }[language as "spanish" | "french" | "japanese"] || "You are a bilingual tutor. Reply in the selected language.";

    // Build model configuration
    const systemInstruction = `You are a helpful, encouraging native language tutor for LinuguaConnect.
The user's selected language is: ${language}.
${languageInstruction}

Your task:
1. Analyze the user's input: "${message}". If there are spelling or grammatical mistakes in that language, provide a friendly correction in 'correctedText' and a helpful tip in 'grammarTip'. If it's correct, keep 'correctedText' and 'grammarTip' empty or null.
2. Reply back in the selected language to continue the conversation in 'nativeReply'. Make it match an appropriate conversational standard (level-appropriate for a learner).
3. Provide the English translation of your reply in 'englishTranslation'.
4. Provide a very informative 'culturalNote' (1 short sentence) explaining any fascinating cultural custom, polite styling, gesture, pronunciation trick, or usage variation related to your native reply.
5. Provide a helpful 'vocabExpansion' array containing 1 or 2 high-value vocabulary items, verbs, or expressions extracted from your native reply to enrich their learning dictionary.

Please outputs in JSON structure with the designated schema.`;

    // Construct simple context prompt using history if available
    let promptText = "Here is the conversation history so far:\n";
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        promptText += `${h.sender === "user" ? "Student" : "Tutor"}: ${h.text}\n`;
      });
    }
    promptText += `\nStudent: ${message}\n\nPlease generate your corrected text, tip, native reply, English translation, cultural note, and 1-2 vocabulary items:`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: promptText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            correctedText: {
              type: Type.STRING,
              description: "Grammatically corrected version of user's message, or empty string/null if their message was perfect."
            },
            grammarTip: {
              type: Type.STRING,
              description: "Friendly tip explaining what the grammar issue was, or empty/null if correct."
            },
            nativeReply: {
              type: Type.STRING,
              description: "The tutor's conversational reply in the selected language (Spanish, French, or Japanese)."
            },
            englishTranslation: {
              type: Type.STRING,
              description: "English translation of the tutor's native reply."
            },
            culturalNote: {
              type: Type.STRING,
              description: "A short, fun, 1-sentence cultural note or contextual insight about the nativeReply (e.g. slang, polite levels, or customs) in English, or empty."
            },
            vocabExpansion: {
              type: Type.ARRAY,
              description: "An array of 1 or 2 interesting/useful vocabulary items extracted directly from the nativeReply.",
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING, description: "The word or expression in the native language" },
                  meaning: { type: Type.STRING, description: "English translation of that specific word" },
                  partOfSpeech: { type: Type.STRING, description: "Part of speech, e.g. noun, verb, idiom, phrase" }
                },
                required: ["word", "meaning"]
              }
            }
          },
          required: ["correctedText", "grammarTip", "nativeReply", "englishTranslation", "culturalNote", "vocabExpansion"]
        }
      }
    });

    const bodyText = response.text;
    if (!bodyText) {
      throw new Error("Empty response returned from Gemini.");
    }

    const payload = JSON.parse(bodyText.trim());
    return res.json(payload);

  } catch (error: any) {
    console.error("Error in /api/tutor/chat:", error);
    return res.status(500).json({
      error: "Failed to query Gemini tutor.",
      details: error.message || String(error)
    });
  }
});

// server-side TTS proxy endpoint
app.post("/api/tutor/tts", async (req, res) => {
  try {
    const { text, voice } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text string is required for voice generation." });
    }

    // Determine voice config based on preference/voice input
    const voiceName = voice || "Zephyr"; // 'Zephyr', 'Kore', 'Fenrir', 'Puck', 'Charon'

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName }
          }
        }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No inline audio data generated from Gemini flash-tts.");
    }

    return res.json({ audio: base64Audio });

  } catch (error: any) {
    console.error("Error in /api/tutor/tts:", error);
    return res.status(550).json({
      error: "Speech synthesis failed.",
      details: error.message || String(error)
    });
  }
});

// AI Quiz Explanation endpoint
app.post("/api/tutor/explain", async (req, res) => {
  try {
    const { questionText, correctAnswer, userAnswer, language } = req.body;

    if (!questionText || !correctAnswer) {
      return res.status(400).json({ error: "questionText and correctAnswer are required." });
    }

    const systemInstruction = `You are a professional, motivating language learning coach for LinguaConnect.
The user is studying: ${language || "English"}.
Provide a very sweet, concise, friendly explanation stating why the correct translation is "${correctAnswer}".
If the user answered incorrectly with "${userAnswer}", briefly explain the key grammatical difference or nuance in English.
Keep the entire explanation under 3 sentences, using clean text with clear spacing. Be positive and encouraging!`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Question/Phrase: "${questionText}"
Correct Answer: "${correctAnswer}"
User Answer: "${userAnswer || "None"}"

Please explain why the correct translation is "${correctAnswer}" and how to remember it next time.`,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    return res.json({ explanation: response.text || "Your Coach is rooting for you! Keep up the practice!" });

  } catch (error: any) {
    console.error("Error in /api/tutor/explain:", error);
    return res.status(500).json({
      error: "Failed to get quiz explanation.",
      details: error.message || String(error)
    });
  }
});

// Analyze direct email content to explain vocabulary and culture
app.post("/api/tutor/analyze-email", async (req, res) => {
  try {
    const { emailSubject, emailBody, language } = req.body;
    if (!language) {
      return res.status(400).json({ error: "Language is required." });
    }

    const systemInstruction = `You are a professional native language consultant for LinguaConnect. 
Analyze the provided email subject and body in the context of learning ${language}.
Your tasks are:
1. Detect if the email is primarily in English, or primarily in ${language}.
2. Provide a natural translation:
   - If the email is in ${language}, translate it fully and beautifully into English.
   - If the email is in English, translate it fully and beautifully into ${language}.
3. Extract 3-5 high-value native vocabulary words, expressions, or polite idioms from the email (especially formal style like "Estimado", "Cordialement", "宜しくお願い致します").
4. Provide 2-3 key linguistic/grammar tips explaining the tone of the email (casual vs formal letters) and cultural contexts.
5. Create a short polite reply template (1-2 sentences) in ${language} that the student can copy and customize to reply to this email!

Return the output strictly as a JSON object matching the requested schema.`;

    const promptText = `Email Subject: ${emailSubject || "No Subject"}\nEmail Body:\n${emailBody || "Empty Body"}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: promptText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            translation: { type: Type.STRING, description: "Translation text." },
            vocabItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                  context: { type: Type.STRING, description: "How or why this word is used in this email style." }
                },
                required: ["word", "meaning"]
              }
            },
            toneAndStyle: { type: Type.STRING, description: "Analysis of the email's tone: is it formal, casual, or business?" },
            grammarTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            suggestedReplyTemplate: { type: Type.STRING, description: "Pre-written polite reply template in the target language." }
          },
          required: ["translation", "vocabItems", "toneAndStyle", "grammarTips", "suggestedReplyTemplate"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json(parsedData);
  } catch (err: any) {
    console.error("Error in analyze-email:", err);
    res.status(500).json({ error: "Failed to analyze email content.", details: err.message });
  }
});

// Help draft custom emails in target language
app.post("/api/tutor/help-draft-email", async (req, res) => {
  try {
    const { prompt, language, tone } = req.body;
    if (!prompt || !language) {
      return res.status(400).json({ error: "Prompt and language are required." });
    }

    const systemInstruction = `You are an expert native correspondence writer for LinguaConnect.
The student wants to write an email in ${language}.
Their raw description/draft prompt: "${prompt}"
Requested Tone: ${tone || "polite/neutral"}

Generate:
1. A beautifully polished, complete email in ${language} matching the description.
2. English translation of the generated email.
3. 2 key sentence structure tips or grammar explanations to teach them how to write in this specific style/tone.

Please output strictly in JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Drafting Prompt: ${prompt}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            draftText: { type: Type.STRING, description: "The compiled email draft in the target language." },
            draftTranslation: { type: Type.STRING, description: "The English translation of the draft." },
            grammarExplanations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Linguistic tips explaining the structure of this email draft."
            }
          },
          required: ["draftText", "draftTranslation", "grammarExplanations"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json(parsedData);
  } catch (err: any) {
    console.error("Error in help-draft-email:", err);
    res.status(500).json({ error: "Failed to draft email.", details: err.message });
  }
});

// Vite middleware for dev or Static delivery for release
async function setupViteAndListen() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

setupViteAndListen();
