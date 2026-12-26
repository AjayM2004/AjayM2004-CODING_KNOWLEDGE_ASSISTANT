import './MessageBubble.css';

function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const hasSources = Array.isArray(message.sources) && message.sources.length > 0;

  return (
    <div className={`message-row ${isUser ? 'message-row-user' : 'message-row-assistant'}`}>
      {!isUser && (
        <div className="assistant-avatar" aria-hidden="true">
          DM
        </div>
      )}

      <div className="message-content">
        <div
          className={`message-bubble ${
            isUser ? 'message-bubble-user' : 'message-bubble-assistant'
          } ${message.isError ? 'message-bubble-error' : ''}`}
        >
          <p className="message-text">{message.text}</p>
        </div>

        {!isUser && hasSources && (
          <div className="message-sources" aria-label="PDF source references">
           <span className="source-filename">{source.source}</span>
            <ul className="sources-list">
              {message.sources.map((source, index) => (
                <li
                  key={`${source.source}-${source.page}-${index}`}
                  className="source-item"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <span className="source-filename">{source.pdf}</span>
                  <span className="source-page">Page {source.page}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default MessageBubble;
