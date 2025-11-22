/**
 * API Error Handling Utilities
 */

export class ApiError extends Error {
  constructor(
    public status: number,
    public data: any
  ) {
    super(`API Error: ${status}`);
    this.name = "ApiError";
  }
}

export const handleApiError = (
  error: unknown
): { message: string; details?: string } => {
  if (error instanceof ApiError) {
    return {
      message: getApiErrorMessage(error.status),
      details: error.data?.message,
    };
  }

  if (error instanceof TypeError) {
    return {
      message: "Network error. Please check your connection.",
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }

  return {
    message: "An unexpected error occurred",
  };
};

export const getApiErrorMessage = (status: number): string => {
  const messages: Record<number, string> = {
    400: "Invalid request. Please check your input.",
    401: "You are not authorized. Please log in again.",
    403: "You don't have permission to perform this action.",
    404: "The requested resource was not found.",
    409: "This record already exists.",
    422: "Validation error. Please check your input.",
    429: "Too many requests. Please try again later.",
    500: "Server error. Please try again later.",
    502: "Bad gateway. Please try again later.",
    503: "Service unavailable. Please try again later.",
    504: "Gateway timeout. Please try again later.",
  };

  return messages[status] || "An error occurred. Please try again.";
};

/**
 * Fetch wrapper with better error handling
 */

export interface FetchOptions extends RequestInit {
  timeout?: number;
}

export const apiFetch = async <T = any>(
  url: string,
  options: FetchOptions = {}
): Promise<T> => {
  const { timeout = 30000, ...fetchOptions } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new ApiError(response.status, data);
    }

    const data: T = await response.json();
    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * Safe async operations with error handling
 */

export const tryCatch = async <T>(
  fn: () => Promise<T>
): Promise<[null, T] | [Error | ApiError, null]> => {
  try {
    const data = await fn();
    return [null, data];
  } catch (error) {
    return [error as Error | ApiError, null];
  }
};

/**
 * Retry logic with exponential backoff
 */

export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelayMs: number = 100
): Promise<T> => {
  let lastError: Error | ApiError | undefined;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error | ApiError;

      // Don't retry on client errors (4xx) except 429
      if (error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 429) {
        throw error;
      }

      if (i < maxRetries - 1) {
        const delay = initialDelayMs * Math.pow(2, i);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
};

/**
 * Check if response indicates an error
 */

export const isErrorResponse = (
  data: unknown
): data is { error: string; message?: string } => {
  return (
    typeof data === "object" &&
    data !== null &&
    "error" in data
  );
};

/**
 * Validate API response structure
 */

export const validateApiResponse = <T>(
  data: unknown,
  schema?: (data: any) => data is T
): data is T => {
  if (schema) {
    return schema(data);
  }
  return data !== null && data !== undefined;
};
