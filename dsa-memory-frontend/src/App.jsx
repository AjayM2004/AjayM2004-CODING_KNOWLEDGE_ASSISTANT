import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import { checkHealth, sendChatMessage } from './services/api';
import './App.css';

function createMessageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function App() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [backendStatus, setBackendStatus] = useState('checking');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    return window.localStorage.getItem('dsa-memory-theme') === 'dark'
      ? 'dark'
      : 'light';
  });

  const handleCheckHealth = async () => {
    setBackendStatus('checking');
    try {
      await checkHealth();
      setBackendStatus('online');
      setErrorMessage('');
    } catch {
      setBackendStatus('offline');
    }
  };

  useEffect(() => {
    let isActive = true;

    checkHealth()
      .then(() => {
        if (isActive) {
          setBackendStatus('online');
        }
      })
      .catch(() => {
        if (isActive) {
          setBackendStatus('offline');
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem('dsa-memory-theme', theme);
  }, [theme]);

  const handleSendMessage = async (question) => {
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;

    const userMessage = {
      id: createMessageId(),
      role: 'user',
      text: trimmed,
    };

    setErrorMessage('');
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const data = await sendChatMessage(trimmed);
      setBackendStatus('online');

      const assistantMessage = {
        id: createMessageId(),
        role: 'assistant',
        text: data.answer || 'No answer was returned by the backend.',
        sources: data.sources || [],
      };

      setMessages((prev) => [...prev, assistantMessage]);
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

  const handleClearChat = () => {
    setMessages([]);
    setErrorMessage('');
  };

  return (
    <div className="app-layout" data-theme={theme}>
      <Sidebar
        onClearChat={handleClearChat}
        theme={theme}
        onToggleTheme={() =>
          setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
        }
        hasMessages={messages.length > 0}
        backendStatus={backendStatus}
        onCheckHealth={handleCheckHealth}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="chat-panel">
        <header className="mobile-header">
          <button
            id="open-sidebar-btn"
            type="button"
            className="menu-btn"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <span className="mobile-header-title">DSA Memory</span>
          <button
            id="mobile-clear-chat-btn"
            type="button"
            className="mobile-clear-btn"
            onClick={handleClearChat}
            disabled={messages.length === 0}
          >
            Clear
          </button>
        </header>

        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onDismissError={() => setErrorMessage('')}
          onPromptClick={handleSendMessage}
        />

        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
}

export default App;
