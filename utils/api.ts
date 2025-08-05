// API Configuration and Network Utils
export const API_BASE_URL = 'https://baydin.pnpmyanmar.com/api';

// Network request with better error handling
export const makeApiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  // Don't set Content-Type for FormData - let the browser handle it
  const isFormData = options.body instanceof FormData;
  
  const defaultHeaders: Record<string, string> = {
    'Accept': 'application/json',
  };
  
  // Only add Content-Type for non-FormData requests
  if (!isFormData) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  // Create a timeout promise for React Native compatibility
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Request timeout')), 10000);
  });

  try {
    console.log('Making API request to:', url);
    console.log('Request config:', config);

    const response = await Promise.race([
      fetch(url, config),
      timeoutPromise
    ]) as Response;

    console.log('Response status:', response.status);
    console.log('Response ok:', response.ok);

    // Accept 200, 201, and other 2xx status codes as success
    if (response.status < 200 || response.status >= 300) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      throw new Error(`HTTP ${response.status}: ${errorText || 'Request failed'}`);
    }

    const data = await response.json();
    console.log('API Response data:', data);
    return data;

  } catch (error) {
    console.error('API Request Error:', error);

    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Network connection failed. Please check your internet connection.');
    }

    if (error instanceof Error && error.message === 'Request timeout') {
      throw new Error('Request timeout. Please try again.');
    }

    throw error;
  }
};

// Profile Edit API
export const updateUserProfile = async (profileData: {
  name?: string;
  email?: string;
  phone?: string;
  dob?: string;
  address?: string;
  hour?: string;
  minute?: string;
  password?: string;
  profile?: any; // File object
  images?: any[]; // Array of file objects
}, token: string) => {
  const formData = new FormData();
  
  // Add text fields
  if (profileData.name) formData.append('name', profileData.name);
  if (profileData.email) formData.append('email', profileData.email);
  if (profileData.phone) formData.append('phone', profileData.phone);
  if (profileData.dob) formData.append('dob', profileData.dob);
  if (profileData.address) formData.append('address', profileData.address);
  if (profileData.hour) formData.append('hour', profileData.hour);
  if (profileData.minute) formData.append('minute', profileData.minute);
  if (profileData.password) formData.append('password', profileData.password);
  
  // Add profile image if provided
  if (profileData.profile) {
    formData.append('profile', profileData.profile);
  }
  
  // Add additional images if provided
  if (profileData.images && profileData.images.length > 0) {
    profileData.images.forEach((image, index) => {
      formData.append(`image[]`, image);
    });
  }

  return makeApiRequest('/user/edit', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      // Don't set Content-Type for FormData, let the browser set it
    },
    body: formData,
  });
};

// Money Cut API for category purchase
export const cutMoney = async (categoryId: number, description: string, token: string) => {
  return makeApiRequest('/user/money-cut', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      category_id: categoryId,
      description: description,
    }),
  });
};