// Test API connectivity
export const testApiConnection = async () => {
  try {
    console.log('Testing API connection...');
    
    // Test categories endpoint (GET request)
    const response = await fetch('https://baydin.pnpmyanmar.com/api/categories', {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });
    
    console.log('Response status:', response.status);
    console.log('Response ok:', response.ok);
    
    if (response.ok) {
      const data = await response.json();
      console.log('API Test Success:', data);
      return { success: true, data };
    } else {
      const errorText = await response.text();
      console.log('API Test Failed:', errorText);
      return { success: false, error: errorText };
    }
    
  } catch (error) {
    console.error('API Test Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
};

// Test login endpoint
export const testLoginApi = async () => {
  try {
    console.log('Testing login API...');
    
    const response = await fetch('https://baydin.pnpmyanmar.com/api/login', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone: '09785220691',
        password: '12345678',
        device_name: 'web'
      }),
    });
    
    console.log('Login Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Login Test Success:', data);
      return { success: true, data };
    } else {
      const errorText = await response.text();
      console.log('Login Test Failed:', errorText);
      return { success: false, error: errorText };
    }
    
  } catch (error) {
    console.error('Login Test Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
};