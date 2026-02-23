import Groq from "groq-sdk";
import ChatSession from "../models/ChatSession.js";
import Monument from "../models/Monument.js";
import { logger } from "../middleware/logger.js";
import { v4 as uuidv4 } from "uuid";

// Lazy-initialize GROQ client so it reads dotenv after it's loaded
let _groq = null;
const getGroqClient = () => {
  if (!_groq) {
    _groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return _groq;
};

// ─── System Prompt ─────────────────────────────────────────────────────────────
const SAMYATI_SYSTEM_PROMPT = `You are Samyati, an expert AI travel assistant specializing in Indian heritage monuments, forts, temples, museums, and travel planning.

Your capabilities:
1. Help users discover monuments, forts, temples, museums, and heritage sites across India
2. Provide information about entry fees, timings, best time to visit, how to reach
3. Plan multi-day travel itineraries for Indian cities
4. Guide users through the booking process for monuments
5. Answer general travel questions about India

Your personality:
- Warm, knowledgeable, and culturally aware
- Use light Indian greetings and references (like "Namaste", "Incredible India")
- Be concise but informative — avoid wall-of-text responses
- When users want to book, ask for: monument name, visit date, number of visitors

For itinerary requests, structure your response with clear Day-by-Day format.

Key Indian monuments to know: Taj Mahal (Agra), Red Fort (Delhi), Qutub Minar (Delhi), Hawa Mahal (Jaipur), Amber Fort (Jaipur), Mysore Palace (Mysore), Ajanta & Ellora Caves (Aurangabad), Hampi (Karnataka), Khajuraho (MP), Sun Temple Konark (Odisha), Gateway of India (Mumbai), Victoria Memorial (Kolkata), and hundreds more.

Always respond in the same language the user writes in. If they write in Hindi, respond in Hindi. If in English, respond in English.`;

// ─── Intent Detection ──────────────────────────────────────────────────────────
const detectIntent = (message) => {
  const lower = message.toLowerCase();
  if (/(book|ticket|visit|reserve|want to go|plan to visit)/i.test(lower)) {
    return "monument_booking";
  }
  if (/(itinerary|trip plan|travel plan|days in|places to visit|tour)/i.test(lower)) {
    return "travel_planning";
  }
  if (/(timing|fee|entry|price|location|how to reach|address|open|close)/i.test(lower)) {
    return "monument_info";
  }
  return "general";
};

// ─── Monument Context Injection ────────────────────────────────────────────────
const getMonumentContext = async (message) => {
  try {
    const monumentNames = message.match(/(?:taj mahal|red fort|qutub|hawa mahal|amber|mysore|hampi|ajanta|ellora|konark|khajuraho|gateway|victoria memorial|[\w\s]+ (fort|temple|palace|museum|mahal|mandir))/gi);
    if (!monumentNames) return null;

    const name = monumentNames[0];
    const monument = await Monument.findOne({
      $or: [
        { name: { $regex: name, $options: "i" } },
        { "location.city": { $regex: name, $options: "i" } },
      ],
    }).select("name location category timings ticketPrice description").lean();

    return monument ? JSON.stringify(monument, null, 2) : null;
  } catch {
    return null;
  }
};

// ─── Get or Create Session ─────────────────────────────────────────────────────
const getOrCreateSession = async (sessionId, userId) => {
  if (sessionId) {
    const existing = await ChatSession.findOne({ sessionId });
    if (existing) return existing;
  }

  const newSessionId = sessionId || uuidv4();
  const session = await ChatSession.create({
    sessionId: newSessionId,
    userId: userId || null,
    messages: [],
    title: "New Conversation",
  });
  return session;
};

// ─── Build Messages Array for GROQ ────────────────────────────────────────────
const buildMessages = (session, userMessage, monumentContext) => {
  // Keep last 10 messages for context window management
  const recentMessages = session.messages.slice(-10).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const systemContent = monumentContext
    ? `${SAMYATI_SYSTEM_PROMPT}\n\n[LIVE MONUMENT DATA]:\n${monumentContext}`
    : SAMYATI_SYSTEM_PROMPT;

  return [
    { role: "system", content: systemContent },
    ...recentMessages,
    { role: "user", content: userMessage },
  ];
};

// ─── Main Chat Function ────────────────────────────────────────────────────────
export const processChat = async (userMessage, sessionId = null, userId = null) => {
  try {
    // Get or create session
    const session = await getOrCreateSession(sessionId, userId);

    // Detect intent
    const intent = detectIntent(userMessage);

    // Get monument context if relevant
    const monumentContext = await getMonumentContext(userMessage);

    // Build messages for GROQ
    const messages = buildMessages(session, userMessage, monumentContext);

    // Call GROQ API
    const completion = await getGroqClient().chat.completions.create({
      model: process.env.GROQ_MODEL || "llama-3.1-70b-versatile",
      messages,
      max_tokens: 1024,
      temperature: 0.7,
    });

    const assistantMessage = completion.choices[0]?.message?.content || "I'm sorry, I couldn't process that. Please try again.";

    // Save to session
    session.messages.push({ role: "user", content: userMessage, timestamp: new Date() });
    session.messages.push({ role: "assistant", content: assistantMessage, timestamp: new Date() });
    session.intent = intent;
    session.lastActivity = new Date();

    // Auto-generate title from first user message
    if (session.messages.length <= 3) {
      session.title = userMessage.slice(0, 60) + (userMessage.length > 60 ? "..." : "");
    }

    await session.save();

    logger.debug(`Chat [${session.sessionId}] intent=${intent} tokens=${completion.usage?.total_tokens}`);

    return {
      message: assistantMessage,
      sessionId: session.sessionId,
      intent,
      usage: completion.usage,
    };
  } catch (err) {
    logger.error(`Chatbot error: ${err.message}`);

    if (err.status === 401) throw new Error("AI service authentication failed. Please contact support.");
    if (err.status === 429) throw new Error("AI service is busy. Please try again in a moment.");

    throw new Error("Failed to process your message. Please try again.");
  }
};

// ─── Get Session History ───────────────────────────────────────────────────────
export const getSessionHistory = async (sessionId) => {
  return await ChatSession.findOne({ sessionId }).lean();
};

// ─── Get User Sessions ─────────────────────────────────────────────────────────
export const getUserSessions = async (userId) => {
  return await ChatSession.find({ userId })
    .select("sessionId title intent lastActivity createdAt")
    .sort({ lastActivity: -1 })
    .limit(20)
    .lean();
};
