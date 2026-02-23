import apiClient from "./apiClient";

// Send a message to the Samyati AI chatbot
export const sendChatMessage = async (message, sessionId = null) => {
  const { data } = await apiClient.post("/chat/message", { message, sessionId });
  return data.data; // { message, sessionId, intent }
};

// Get current user's chat sessions
export const getChatSessions = async () => {
  const { data } = await apiClient.get("/chat/sessions");
  return data.data;
};

// Get a specific session's history
export const getSessionHistory = async (sessionId) => {
  const { data } = await apiClient.get(`/chat/sessions/${sessionId}`);
  return data.data;
};

// Delete a chat session
export const deleteChatSession = async (sessionId) => {
  const { data } = await apiClient.delete(`/chat/sessions/${sessionId}`);
  return data;
};
