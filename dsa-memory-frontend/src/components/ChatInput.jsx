import { useRef, useState } from 'react';
import './ChatInput.css';

function ChatInput({ onSendMessage, isLoading }) {
  const [question, setQuestion] = useState('');
  const textareaRef = useRef(null);

  const resetHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const submitMessage = () => {
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;

    onSendMessage(trimmed);
    setQuestion('');
    resetHeight();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  };

  const handleChange = (event) => {
    setQuestion(event.target.value);

    // Grow textarea height naturally up to the CSS max-height
    const el = event.target;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  return (
    <footer className="chat-input-area">
      <form className="chat-input-form" onSubmit={handleSubmit}>
        <textarea
          ref={textareaRef}
          id="chat-input"
          className="chat-textarea"
          rows={1}
          value={question}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Ask about your DSA solutions..."
          aria-label="Message input"
          disabled={isLoading}
        />
        <button
          id="send-btn"
          type="submit"
          className="send-btn"
          disabled={isLoading || !question.trim()}
          aria-label="Send message"
        >
          <span>Send</span>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>
      <p className="input-hint">Press Enter to send · Shift + Enter for a new line</p>
    </footer>
  );
}

export default ChatInput;
