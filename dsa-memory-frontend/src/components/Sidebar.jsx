// import './Sidebar.css';

// function Sidebar({
//   onClearChat,
//   theme,
//   onToggleTheme,
//   hasMessages,
//   backendStatus,
//   onCheckHealth,
//   isOpen,
//   onClose,
// }) {
//   const statusLabel = {
//     checking: 'Checking backend...',
//     online: 'Backend connected',
//     offline: 'Backend offline',
//   }[backendStatus];

//   return (
//     <>
//       {isOpen && (
//         <div
//           className="sidebar-backdrop"
//           onClick={onClose}
//           aria-hidden="true"
//         />
//       )}

//       <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Sidebar">
//         <div className="sidebar-top">
//           <div className="brand">
//             <div className="brand-icon" aria-hidden="true">
//               <svg
//                 width="18"
//                 height="18"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
//                 <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//               </svg>
//             </div>
//             <div>
//               <h1 className="brand-title">DSA Memory</h1>
//               <p className="brand-subtitle">Knowledge Assistant</p>
//             </div>
//           </div>

//           <button
//             id="close-sidebar-btn"
//             type="button"
//             className="sidebar-close-btn"
//             onClick={onClose}
//             aria-label="Close sidebar"
//           >
//             <svg
//               width="18"
//               height="18"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="2"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//             >
//               <line x1="18" y1="6" x2="6" y2="18" />
//               <line x1="6" y1="6" x2="18" y2="18" />
//             </svg>
//           </button>
//         </div>

//         <button
//           id="clear-chat-btn"
//           type="button"
//           className="clear-chat-btn"
//           onClick={() => {
//             onClearChat();
//             onClose();
//           }}
//           disabled={!hasMessages}
//         >
//           <svg
//             width="16"
//             height="16"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="currentColor"
//             strokeWidth="2"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             aria-hidden="true"
//           >
//             <polyline points="3 6 5 6 21 6" />
//             <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
//             <path d="M10 11v6" />
//             <path d="M14 11v6" />
//             <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
//           </svg>
//           Clear Chat
//         </button>

//         <button
//           id="theme-toggle-btn"
//           type="button"
//           className="theme-toggle-btn"
//           onClick={onToggleTheme}
//           aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
//           aria-pressed={theme === 'dark'}
//         >
//           {theme === 'dark' ? (
//             <svg
//               width="16"
//               height="16"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="2"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               aria-hidden="true"
//             >
//               <circle cx="12" cy="12" r="4" />
//               <path d="M12 2v2" />
//               <path d="M12 20v2" />
//               <path d="m4.93 4.93 1.42 1.42" />
//               <path d="m17.65 17.65 1.42 1.42" />
//               <path d="M2 12h2" />
//               <path d="M20 12h2" />
//               <path d="m6.35 17.65-1.42 1.42" />
//               <path d="m19.07 4.93-1.42 1.42" />
//             </svg>
//           ) : (
//             <svg
//               width="16"
//               height="16"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="2"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               aria-hidden="true"
//             >
//               <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6.5 6.5 0 0 0 8.268 8.268c.344-.215.825-.003.803.401" />
//             </svg>
//           )}
//           {theme === 'dark' ? 'Light theme' : 'Dark theme'}
//         </button>

//         <div className="sidebar-info">
//           <p className="sidebar-info-heading">How it works</p>
//           <p className="sidebar-info-text">
//             Ask questions about your saved DSA solutions and PDF notes. Answers
//             are fetched from your FastAPI backend with filename and page
//             references.
//           </p>
//         </div>

//         <div className="sidebar-footer">
//           <div className="status-row" role="status" aria-live="polite">
//             <span className={`status-dot status-${backendStatus}`} aria-hidden="true" />
//             <span className="status-text">{statusLabel}</span>
//           </div>

//           <button
//             id="check-health-btn"
//             type="button"
//             className="status-refresh-btn"
//             onClick={onCheckHealth}
//             disabled={backendStatus === 'checking'}
//           >
//             {backendStatus === 'checking' ? 'Checking...' : 'Check'}
//           </button>
//         </div>
//       </aside>
//     </>
//   );
// }

// export default Sidebar;
import './Sidebar.css';

function Sidebar({
  onClearChat,
  onOpenDocuments,
  theme,
  onToggleTheme,
  hasMessages,
  backendStatus,
  onCheckHealth,
  isOpen,
  onClose,
}) {
  const statusLabel = {
    checking: 'Checking backend...',
    online: 'Backend connected',
    offline: 'Backend offline',
  }[backendStatus];

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Sidebar">
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-icon" aria-hidden="true">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <div>
              <h1 className="brand-title">DSA Memory</h1>
              <p className="brand-subtitle">Knowledge Assistant</p>
            </div>
          </div>

          <button
            id="close-sidebar-btn"
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <button
          id="clear-chat-btn"
          type="button"
          className="clear-chat-btn"
          onClick={() => {
            onClearChat();
            onClose();
          }}
          disabled={!hasMessages}
        >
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
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
          Clear Chat
        </button>

        <button
          id="manage-pdfs-btn"
          type="button"
          className="manage-pdfs-btn"
          onClick={() => {
            onOpenDocuments();
            onClose();
          }}
        >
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
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          Manage PDFs
        </button>

        <button
          id="theme-toggle-btn"
          type="button"
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          aria-pressed={theme === 'dark'}
        >
          {theme === 'dark' ? (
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
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.42 1.42" />
              <path d="m17.65 17.65 1.42 1.42" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.35 17.65-1.42 1.42" />
              <path d="m19.07 4.93-1.42 1.42" />
            </svg>
          ) : (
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
              <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6.5 6.5 0 0 0 8.268 8.268c.344-.215.825-.003.803.401" />
            </svg>
          )}
          {theme === 'dark' ? 'Light theme' : 'Dark theme'}
        </button>

        <div className="sidebar-info">
          <p className="sidebar-info-heading">How it works</p>
          <p className="sidebar-info-text">
            Ask questions about your saved DSA solutions and PDF notes. Answers
            are fetched from your FastAPI backend with filename and page
            references.
          </p>
        </div>

        <div className="sidebar-footer">
          <div className="status-row" role="status" aria-live="polite">
            <span className={`status-dot status-${backendStatus}`} aria-hidden="true" />
            <span className="status-text">{statusLabel}</span>
          </div>

          <button
            id="check-health-btn"
            type="button"
            className="status-refresh-btn"
            onClick={onCheckHealth}
            disabled={backendStatus === 'checking'}
          >
            {backendStatus === 'checking' ? 'Checking...' : 'Check'}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;