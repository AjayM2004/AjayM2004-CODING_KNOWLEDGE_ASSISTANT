import { useCallback, useEffect, useState } from 'react';
import { deleteDocument, fetchDocuments, uploadDocument } from '../services/api';
import DocumentList from './DocumentList';
import UploadButton from './UploadButton';
import './DocumentManager.css';

function DocumentManager({ onClose, onStatusChange }) {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingFilename, setDeletingFilename] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const isDeleting = Boolean(deletingFilename);
  const isBusy = isUploading || isDeleting;

  const loadDocuments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await fetchDocuments();
      setDocuments(data.documents);
      onStatusChange?.('online');
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Failed to load documents from the knowledge base.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [onStatusChange]);

  useEffect(() => {
    let isActive = true;

    fetchDocuments()
      .then((data) => {
        if (!isActive) return;
        setDocuments(data.documents);
        onStatusChange?.('online');
      })
      .catch((error) => {
        if (!isActive) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Failed to load documents from the knowledge base.'
        );
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [onStatusChange]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape' || isBusy) return;

      if (pendingDelete) {
        setPendingDelete(null);
      } else {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBusy, pendingDelete, onClose]);

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !isBusy && !pendingDelete) {
      onClose();
    }
  };

  const handleValidationError = (message) => {
    setSuccessMessage('');
    setErrorMessage(message);
  };

  const handleUpload = async (file) => {
    if (isBusy) return;

    setIsUploading(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const result = await uploadDocument(file);
      onStatusChange?.('online');

      const chunksLabel = `${result.chunks_added} ${
        result.chunks_added === 1 ? 'chunk' : 'chunks'
      }`;
      setSuccessMessage(
        `"${result.filename}" uploaded and indexed (${chunksLabel} added).`
      );

      // Refresh the list from the backend to stay in sync
      await loadDocuments();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : `Failed to upload "${file.name}". Please try again.`
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || isBusy) return;

    const targetFilename = pendingDelete.filename;
    setDeletingFilename(targetFilename);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const result = await deleteDocument(targetFilename);
      onStatusChange?.('online');

      setDocuments((previous) =>
        previous.filter((doc) => doc.filename !== targetFilename)
      );
      setPendingDelete(null);

      const chunksLabel = `${result.chunks_deleted} ${
        result.chunks_deleted === 1 ? 'chunk' : 'chunks'
      }`;
      setSuccessMessage(
        `"${result.filename}" deleted (${chunksLabel} removed).`
      );
    } catch (error) {
      setPendingDelete(null);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : `Failed to delete "${targetFilename}". Please try again.`
      );
    } finally {
      setDeletingFilename('');
    }
  };

  const totalCount = documents.length;
  const totalCountLabel = `${totalCount} ${totalCount === 1 ? 'document' : 'documents'}`;

  return (
    <div
      className="dm-backdrop"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        className="dm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="kb-modal-title"
        aria-describedby="kb-modal-description"
      >
        <div className="dm-header">
          <div className="dm-title-group">
            <div className="dm-header-icon" aria-hidden="true">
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
              <h2 id="kb-modal-title" className="dm-title">
                Knowledge Base
              </h2>
              <p id="kb-modal-description" className="dm-subtitle">
                Uploaded PDFs are indexed and immediately searchable by the AI assistant.
              </p>
            </div>
          </div>

          <button
            id="close-documents-btn"
            type="button"
            className="dm-close-btn"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close Knowledge Base"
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

        <div className="dm-toolbar">
          <div className="dm-stats">
            <span className="dm-count-pill" aria-live="polite">
              <span className="dm-count-value">{isLoading ? '—' : totalCount}</span>
              <span>{isLoading ? 'Loading' : totalCount === 1 ? 'document' : 'documents'}</span>
            </span>
            <button
              id="refresh-documents-btn"
              type="button"
              className="dm-refresh-btn"
              onClick={loadDocuments}
              disabled={isLoading || isBusy}
              aria-label={`Refresh document list (${totalCountLabel})`}
              title="Refresh list"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={isLoading ? 'dm-spin-icon' : ''}
                aria-hidden="true"
              >
                <polyline points="23 4 23 10 17 10" />
                <polyline points="1 20 1 14 7 14" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
              <span>Refresh</span>
            </button>
          </div>

          <UploadButton
            onFileSelect={handleUpload}
            onValidationError={handleValidationError}
            isUploading={isUploading}
            disabled={isDeleting}
          />
        </div>

        {successMessage && (
          <div className="dm-banner dm-banner-success" role="status" aria-live="polite">
            <div className="dm-banner-body">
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
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span>{successMessage}</span>
            </div>
            <button
              type="button"
              className="dm-banner-dismiss"
              onClick={() => setSuccessMessage('')}
              aria-label="Dismiss success message"
            >
              Dismiss
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="dm-banner dm-banner-error" role="alert">
            <div className="dm-banner-body">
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
              type="button"
              className="dm-banner-dismiss"
              onClick={() => setErrorMessage('')}
              aria-label="Dismiss error message"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="dm-body">
          <DocumentList
            documents={documents}
            isLoading={isLoading}
            deletingFilename={deletingFilename}
            isBusy={isBusy}
            onRequestDelete={(doc) => {
              setErrorMessage('');
              setPendingDelete(doc);
            }}
          />
        </div>

        {pendingDelete && (
          <div
            className="dm-confirm-backdrop"
            role="presentation"
            onClick={(event) => {
              if (event.target === event.currentTarget && !isDeleting) {
                setPendingDelete(null);
              }
            }}
          >
            <div
              className="dm-confirm-dialog"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="dm-confirm-title"
              aria-describedby="dm-confirm-description"
            >
              <h3 id="dm-confirm-title" className="dm-confirm-title">
                Delete document?
              </h3>
              <p id="dm-confirm-description" className="dm-confirm-text">
                Are you sure you want to delete{' '}
                <strong className="dm-confirm-filename">
                  {pendingDelete.filename}
                </strong>
                ? Deleting this document also removes its indexed vectors from
                the knowledge base, so the AI assistant will no longer be able
                to search or cite it.
              </p>

              <div className="dm-confirm-actions">
                <button
                  id="cancel-delete-pdf-btn"
                  type="button"
                  className="dm-cancel-btn"
                  onClick={() => setPendingDelete(null)}
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  id="confirm-delete-pdf-btn"
                  type="button"
                  className="dm-confirm-delete-btn"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  aria-busy={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <span
                        className="dm-spinner dm-spinner-on-accent"
                        aria-hidden="true"
                      />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <span>Delete PDF</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DocumentManager;