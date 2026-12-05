// SECURITY: Use environment variable for API URL
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// SECURITY: Request timeout to prevent hanging connections
const REQUEST_TIMEOUT = 30000; // 30 seconds

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`
  
  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
      signal: controller.signal,
    })

    clearTimeout(timeoutId);

    const data = await response.json()

    if (!response.ok) {
      // SECURITY: Better error categorization
      if (response.status === 401) {
        // Clear local auth state on 401
        throw new Error('Your session has expired. Please login again.')
      }
      
      if (response.status === 403) {
        throw new Error(data.message || 'You do not have permission to perform this action.')
      }
      
      if (response.status === 429) {
        throw new Error('Too many requests. Please try again later.')
      }
      
      if (response.status >= 500) {
        throw new Error('Server error. Please try again later.')
      }
      
      throw new Error(data.message || 'Something went wrong')
    }

    return data
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to server. Please check your internet connection.')
    }
    
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.')
    }
    
    throw error
  }
}
