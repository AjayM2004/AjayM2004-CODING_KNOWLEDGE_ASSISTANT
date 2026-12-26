import './MobileHeader.css';

function MobileHeader({ onOpenSidebar, onClearChat, canClearChat }) {
  return (
    <header className="mobile-header">
      <button
        id="open-sidebar-btn"
        type="button"
        className="menu-btn"
        onClick={onOpenSidebar}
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
        onClick={onClearChat}
        disabled={!canClearChat}
      >
        Clear
      </button>
    </header>
  );
}

export default MobileHeader;
