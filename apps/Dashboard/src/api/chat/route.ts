// NOTE:
// This file mirrors a Next.js-style API route contract for future migration.
// In the current Vite app, client calls should be proxied to backend API.

export async function postChatMessage(_payload: {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  systemPrompt?: string;
}): Promise<{ reply: string }> {
  try {
    // TODO: call Anthropic/OpenAI provider through backend API.
    // Example:
    // const response = await fetch('/api/chat', { method: 'POST', body: JSON.stringify(payload) });
    // return await response.json();
    return { reply: "I received your message. AI provider integration is pending." };
  } catch {
    return { reply: 'Unable to process chat request right now.' };
  }
}

