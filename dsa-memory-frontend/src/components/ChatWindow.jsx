import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import './ChatWindow.css';

const STARTER_PROMPTS = [
  'Explain my previous solution',
  'What pattern did I use in House Robber 2?',
  'Summarize the time and space complexity',
];

function ChatWindow({ messages, isLoading, errorMessage, onDismissError, onPromptClick }) {
  const bottomRef = useRef(null);

  // Automatically scroll to the newest message whenever the conversation updates
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, errorMessage]);

  const showEmptyState = messages.length === 0 && !isLoading;

  return (
    <main className="chat-window" aria-label="Chat conversation">
      <div className="chat-scroll-inner">
        {showEmptyState ? (
          <div className="empty-state">
            <div className="empty-state-icon" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h2 className="empty-state-title">Ask your DSA notes</h2>
            <p className="empty-state-description">
              Send a question to search your previous solutions and receive
              answers with PDF source references.
            </p>

            <div className="starter-prompts">
              {STARTER_PROMPTS.map((prompt, index) => (
                <button
                  key={prompt}
                  id={`starter-prompt-${index}`}
                  type="button"
                  className="starter-prompt-btn"
                  onClick={() => onPromptClick(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
          </div>
        )}

        {isLoading && (
          <div className="message-row message-row-assistant" role="status" aria-live="polite">
            <div className="assistant-avatar" aria-hidden="true">
              DM
            </div>
            <div className="message-bubble message-bubble-assistant loading-bubble">
              <span className="loading-text">Thinking</span>
              <span className="loading-dots" aria-hidden="true">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="error-banner" role="alert">
            <div className="error-banner-body">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{errorMessage}</span>
            </div>
            <button
              id="dismiss-error-btn"
              type="button"
              className="error-dismiss-btn"
              onClick={onDismissError}
              aria-label="Dismiss error"
            >
              Dismiss
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </main>
  );
}

export default ChatWindow;
