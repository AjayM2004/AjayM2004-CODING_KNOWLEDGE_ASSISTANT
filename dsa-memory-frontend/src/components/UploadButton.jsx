import { useRef } from 'react';

const MAX_FILE_SIZE_MB = 25;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

function validatePdfFile(file) {
  const lowerName = file.name.toLowerCase();
  const hasPdfExtension = lowerName.endsWith('.pdf');
  const hasValidMime =
    !file.type || file.type === 'application/pdf' || file.type === 'application/x-pdf';

  if (!hasPdfExtension || !hasValidMime) {
    return 'Only PDF (.pdf) files are allowed.';
  }

  if (file.size === 0) {
    return `"${file.name}" is empty. Please choose a valid PDF file.`;
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the ${MAX_FILE_SIZE_MB} MB upload limit.`;
  }

  return '';
}

function UploadButton({ onFileSelect, onValidationError, isUploading, disabled }) {
  const fileInputRef = useRef(null);

  const handleClick = () => {
    if (isUploading || disabled) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    // Reset input value so the same file can be re-selected later
    event.target.value = '';

    if (!file || isUploading || disabled) return;

    const validationError = validatePdfFile(file);
    if (validationError) {
      onValidationError(validationError);
      return;
    }

    onFileSelect(file);
  };

  return (
    <div className="dm-upload-wrap">
      <input
        ref={fileInputRef}
        id="pdf-upload-input"
        type="file"
        accept=".pdf,application/pdf"
        className="dm-file-input"
        onChange={handleFileChange}
        disabled={isUploading || disabled}
        aria-hidden="true"
        tabIndex={-1}
      />

      <button
        id="upload-pdf-btn"
        type="button"
        className="dm-upload-btn"
        onClick={handleClick}
        disabled={isUploading || disabled}
        aria-busy={isUploading}
      >
        {isUploading ? (
          <>
            <span className="dm-spinner dm-spinner-on-accent" aria-hidden="true" />
            <span>Uploading...</span>
          </>
        ) : (
          <>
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
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>Upload PDF</span>
          </>
        )}
      </button>
    </div>
  );
}

export default UploadButton;