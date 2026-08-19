/**
 * Robust API Client with Exponential Backoff & Retry logic
 * Handles HTTP 429 (Rate Limit) and 503/5xx errors gracefully
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 3
): Promise<Response> {
  let delay = 1000;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      // If rate-limited or transient server error, back off and retry
      if (
        response.status === 429 ||
        response.status === 503 ||
        (response.status >= 500 && response.status <= 599)
      ) {
        if (attempt === maxRetries) {
          return response;
        }
        console.warn(
          `[Google API] Received HTTP ${response.status}. Retrying in ${delay}ms (attempt ${attempt}/${maxRetries})...`
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2;
        continue;
      }

      return response;
    } catch (err: any) {
      if (attempt === maxRetries) {
        throw err;
      }
      console.warn(
        `[Google API] Network exception: ${err?.message || err}. Retrying in ${delay}ms (attempt ${attempt}/${maxRetries})...`
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
      delay *= 2;
    }
  }

  throw new Error('Maximum API retry attempts exceeded.');
}
