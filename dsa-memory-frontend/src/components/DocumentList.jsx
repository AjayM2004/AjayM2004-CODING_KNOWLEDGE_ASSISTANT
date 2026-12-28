function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) {
    return 'Unknown size';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(mb < 10 ? 2 : 1)} MB`;
}

function formatChunkCount(chunks) {
  const count = typeof chunks === 'number' && !Number.isNaN(chunks) ? chunks : 0;
  return `${count} ${count === 1 ? 'chunk' : 'chunks'}`;
}

function DocumentList({
  documents,
  isLoading,
  deletingFilename,
  isBusy,
  onRequestDelete,
}) {
  if (isLoading) {
    return (
      <div className="dm-state-box" role="status" aria-live="polite">
        <span className="dm-spinner dm-spinner-large" aria-hidden="true" />
        <p className="dm-state-title">Loading documents...</p>
        <p className="dm-state-text">Fetching indexed PDFs from your knowledge base.</p>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="dm-state-box">
        <div className="dm-empty-icon" aria-hidden="true">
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
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
        </div>
        <p className="dm-state-title">Your knowledge base is empty</p>
        <p className="dm-state-text">
          Upload a PDF note or DSA solution to make it searchable by the assistant.
        </p>
      </div>
    );
  }

  return (
    <ul className="dm-doc-list" aria-label="Uploaded PDF documents">
      {documents.map((doc) => {
        const isDeletingThis = deletingFilename === doc.filename;

        return (
          <li key={doc.filename} className="dm-doc-item">
            <div className="dm-doc-main">
              <div className="dm-doc-icon" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>

              <div className="dm-doc-info">
                <p className="dm-doc-name" title={doc.filename}>
                  {doc.filename}
                </p>
                <div className="dm-doc-meta">
                  <span className="dm-meta-item">{formatFileSize(doc.size_bytes)}</span>
                  <span className="dm-meta-separator" aria-hidden="true">
                    ·
                  </span>
                  <span className="dm-meta-badge">
                    {formatChunkCount(doc.chunks)} indexed
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="dm-delete-btn"
              onClick={() => onRequestDelete(doc)}
              disabled={isBusy}
              aria-label={`Delete ${doc.filename}`}
              aria-busy={isDeletingThis}
            >
              {isDeletingThis ? (
                <>
                  <span className="dm-spinner dm-spinner-danger" aria-hidden="true" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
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
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                  <span>Delete</span>
                </>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default DocumentList;