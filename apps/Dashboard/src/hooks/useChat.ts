import { useEffect, useMemo, useState } from 'react';

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
  typing?: boolean;
}

const STORAGE_KEY = 'replyiq-chat-history';

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function id() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useChat(pendingReviews: number, averageRating: number) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing) {
      try {
        setMessages(JSON.parse(existing) as ChatMessage[]);
        return;
      } catch {
        // Ignore parse failure and fall back to default welcome message.
      }
    }
    setMessages([
      {
        id: id(),
        role: 'assistant',
        content: "Hi! I'm your ReplyIQ assistant. Ask me anything about your reviews, profiles, or how to improve your rating! 👋",
        timestamp: nowTime(),
      },
    ]);
  }, []);

  useEffect(() => {
    if (!messages.length) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.filter((m) => !m.typing)));
  }, [messages]);

  const quickResponses = useMemo<Record<string, string>>(
    () => ({
      'Pending reviews': `You currently have ${pendingReviews} pending reviews waiting for response.`,
      'My average rating': `Your current average rating is ${Number(averageRating).toFixed(1)}★.`,
      'How to respond to negative reviews':
        'A good negative-review response should: acknowledge the issue, apologize sincerely, offer a solution, and invite the customer back.',
      'Setup help':
        'You can manage profiles and response settings from Settings > AI & Responses and Profiles > Add Profile.',
    }),
    [pendingReviews, averageRating]
  );

  const handleSend = async (content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;

    const userMessage: ChatMessage = {
      id: id(),
      role: 'user',
      content: trimmed,
      timestamp: nowTime(),
    };

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: id(), role: 'assistant', content: '...', timestamp: nowTime(), typing: true },
    ]);

    if (quickResponses[trimmed]) {
      setTimeout(() => {
        setMessages((prev) => {
          const withoutTyping = prev.filter((m) => !m.typing);
          return [
            ...withoutTyping,
            {
              id: id(),
              role: 'assistant',
              content: quickResponses[trimmed],
              timestamp: nowTime(),
            },
          ];
        });
      }, 500);
      return;
    }

    try {
      // TODO: connect this endpoint to backend AI provider.
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          systemPrompt:
            "You are the ReplyIQ AI assistant. Help users manage reviews and improve ratings.",
        }),
      });

      const data = await response.json();
      const aiContent = data?.reply || 'Thanks! I am unable to answer that right now.';

      setMessages((prev) => {
        const withoutTyping = prev.filter((m) => !m.typing);
        return [
          ...withoutTyping,
          { id: id(), role: 'assistant', content: aiContent, timestamp: nowTime() },
        ];
      });
    } catch {
      setMessages((prev) => {
        const withoutTyping = prev.filter((m) => !m.typing);
        return [
          ...withoutTyping,
          {
            id: id(),
            role: 'assistant',
            content: 'I could not reach AI right now. Please try again in a moment.',
            timestamp: nowTime(),
          },
        ];
      });
    }
  };

  return {
    messages,
    handleSend,
    quickReplyOptions: Object.keys(quickResponses),
  };
}

