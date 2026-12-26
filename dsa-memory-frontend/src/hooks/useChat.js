import { useState } from 'react';
import { sendChatMessage } from '../services/api';

function createMessageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useChat(setBackendStatus) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const sendMessage = async (question) => {
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage('');
    setMessages((previousMessages) => [
      ...previousMessages,
      { id: createMessageId(), role: 'user', text: trimmed },
    ]);
    setIsLoading(true);

    try {
      const data = await sendChatMessage(trimmed);
      setBackendStatus('online');
      setMessages((previousMessages) => [
        ...previousMessages,
        {
          id: createMessageId(),
          role: 'assistant',
          text: data.answer || 'No answer was returned by the backend.',
          sources: data.sources || [],
        },
      ]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to reach the backend server. Please try again.';

      setErrorMessage(message);
      setBackendStatus('offline');
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setErrorMessage('');
  };

  return {
    messages,
    isLoading,
    errorMessage,
    setErrorMessage,
    sendMessage,
    clearChat,
  };
}
