const API_BASE_URL = import.meta.env.DEV ? 'http://127.0.0.1:8000' : '';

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
 * @returns {Promise<{ answer: string, sources: Array<{ pdf: string, page: number }> }>}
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
    let detail = `Request failed with status ${response.status}.`;
    try {
      const errorData = await response.json();
      if (errorData && typeof errorData.detail === 'string') {
        detail = errorData.detail;
      }
    } catch {
      // Keep default status message when response body is not JSON
    }
    throw new Error(detail);
  }

  const data = await response.json();

  return {
    answer: typeof data.answer === 'string' ? data.answer : '',
    sources: Array.isArray(data.sources) ? data.sources : [],
  };
}
