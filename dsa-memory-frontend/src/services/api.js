// const API_BASE_URL = import.meta.env.DEV ? 'http://127.0.0.1:8000' : '';

// /**
//  * Checks whether the FastAPI backend is reachable.
//  * Calls GET /health
//  */
// export async function checkHealth() {
//   let response;

//   try {
//     response = await fetch(`${API_BASE_URL}/health`, {
//       method: 'GET',
//     });
//   } catch {
//     throw new Error(
//       `Cannot connect to the backend at ${API_BASE_URL}. Make sure FastAPI is running and CORS allows this origin.`
//     );
//   }

//   if (!response.ok) {
//     throw new Error(`Backend health check failed (HTTP ${response.status}).`);
//   }

//   const contentType = response.headers.get('content-type') || '';
//   if (contentType.includes('application/json')) {
//     return response.json();
//   }

//   return { status: 'ok' };
// }

// /**
//  * Sends a user question to the FastAPI backend and returns the answer with sources.
//  * Calls POST /api/chat
//  *
//  * @param {string} question
//  * @returns {Promise<{ answer: string, sources: Array<{ pdf: string, page: number }> }>}
//  */
// export async function sendChatMessage(question) {
//   let response;

//   try {
//     response = await fetch(`${API_BASE_URL}/api/chat`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({ question }),
//     });
//   } catch {
//     throw new Error(
//       `Backend unavailable at ${API_BASE_URL}. Please start your FastAPI server and try again.`
//     );
//   }

//   if (!response.ok) {
//     let detail = `Request failed with status ${response.status}.`;
//     try {
//       const errorData = await response.json();
//       if (errorData && typeof errorData.detail === 'string') {
//         detail = errorData.detail;
//       }
//     } catch {
//       // Keep default status message when response body is not JSON
//     }
//     throw new Error(detail);
//   }

//   const data = await response.json();

//   return {
//     answer: typeof data.answer === 'string' ? data.answer : '',
//     sources: Array.isArray(data.sources) ? data.sources : [],
//   };
// }
const API_BASE_URL = import.meta.env.DEV ? 'http://127.0.0.1:8000' : '';

/**
 * Extracts a human-readable error message from a non-OK FastAPI response.
 */
async function extractErrorDetail(response, fallbackMessage) {
  try {
    const errorData = await response.json();
    if (errorData) {
      if (typeof errorData.detail === 'string' && errorData.detail.trim()) {
        return errorData.detail;
      }
      if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
        const first = errorData.detail[0];
        if (first && typeof first.msg === 'string') {
          return first.msg;
        }
      }
      if (typeof errorData.message === 'string' && errorData.message.trim()) {
        return errorData.message;
      }
    }
  } catch {
    // Keep fallback message when response body is not valid JSON
  }

  return fallbackMessage;
}

/**
 * Checks whether the FastAPI backend is reachable.
 * Calls GET /health
 */
export async function checkHealth() {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
    });
  } catch {
    throw new Error(
      `Cannot connect to the backend at ${API_BASE_URL}. Make sure FastAPI is running and CORS allows this origin.`
    );
  }

  if (!response.ok) {
    throw new Error(`Backend health check failed (HTTP ${response.status}).`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }

  return { status: 'ok' };
}

/**
 * Sends a user question to the FastAPI backend and returns the answer with sources.
 * Calls POST /api/chat
 *
 * @param {string} question
 * @returns {Promise<{ answer: string, sources: Array<{ source: string, page: number }> }>}
 */
export async function sendChatMessage(question) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question }),
    });
  } catch {
    throw new Error(
      `Backend unavailable at ${API_BASE_URL}. Please start your FastAPI server and try again.`
    );
  }

  if (!response.ok) {
    const detail = await extractErrorDetail(
      response,
      `Request failed with status ${response.status}.`
    );
    throw new Error(detail);
  }

  const data = await response.json();

  return {
    answer: typeof data.answer === 'string' ? data.answer : '',
    sources: Array.isArray(data.sources) ? data.sources : [],
  };
}

/**
 * Fetches the list of PDF documents currently indexed in the knowledge base.
 * Calls GET /api/documents
 *
 * @returns {Promise<{ documents: Array<{ filename: string, size_bytes: number, chunks: number }> }>}
 */
export async function fetchDocuments() {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/documents`, {
      method: 'GET',
    });
  } catch {
    throw new Error(
      `Backend unavailable at ${API_BASE_URL}. Unable to load documents from the knowledge base.`
    );
  }

  if (!response.ok) {
    const detail = await extractErrorDetail(
      response,
      `Failed to load documents (HTTP ${response.status}).`
    );
    throw new Error(detail);
  }

  const data = await response.json();

  return {
    documents: Array.isArray(data.documents) ? data.documents : [],
  };
}

/**
 * Uploads a PDF file to be indexed in the RAG knowledge base.
 * Calls POST /api/documents/upload with multipart/form-data (key: "file").
 *
 * @param {File} file
 * @returns {Promise<{ message: string, filename: string, chunks_added: number }>}
 */
export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append('file', file);

  let response;

  try {
    // Do NOT set Content-Type manually so the browser attaches the multipart boundary
    response = await fetch(`${API_BASE_URL}/api/documents/upload`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(
      `Backend unavailable at ${API_BASE_URL}. Unable to upload "${file.name}".`
    );
  }

  if (!response.ok) {
    const detail = await extractErrorDetail(
      response,
      `Failed to upload "${file.name}" (HTTP ${response.status}).`
    );
    throw new Error(detail);
  }

  const data = await response.json();

  return {
    message:
      typeof data.message === 'string' && data.message.trim()
        ? data.message
        : 'Document uploaded and indexed.',
    filename: typeof data.filename === 'string' ? data.filename : file.name,
    chunks_added: typeof data.chunks_added === 'number' ? data.chunks_added : 0,
  };
}

/**
 * Deletes a PDF document and its indexed vectors from the knowledge base.
 * Calls DELETE /api/documents/{filename}
 *
 * @param {string} filename
 * @returns {Promise<{ message: string, filename: string, chunks_deleted: number }>}
 */
export async function deleteDocument(filename) {
  const encodedFilename = encodeURIComponent(filename);
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/documents/${encodedFilename}`, {
      method: 'DELETE',
    });
  } catch {
    throw new Error(
      `Backend unavailable at ${API_BASE_URL}. Unable to delete "${filename}".`
    );
  }

  if (!response.ok) {
    const detail = await extractErrorDetail(
      response,
      `Failed to delete "${filename}" (HTTP ${response.status}).`
    );
    throw new Error(detail);
  }

  const data = await response.json();

  return {
    message:
      typeof data.message === 'string' && data.message.trim()
        ? data.message
        : 'Document deleted.',
    filename: typeof data.filename === 'string' ? data.filename : filename,
    chunks_deleted:
      typeof data.chunks_deleted === 'number' ? data.chunks_deleted : 0,
  };
}