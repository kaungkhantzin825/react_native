// Test categories API
export const testCategoriesAPI = async () => {
  try {
    console.log('Testing categories API...');
    
    const response = await fetch('https://baydin.pnpmyanmar.com/api/categories', {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });
    
    console.log('Categories API Response status:', response.status);
    console.log('Categories API Response ok:', response.ok);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Categories API Success:', data);
      return { success: true, data };
    } else {
      const errorText = await response.text();
      console.log('Categories API Failed:', errorText);
      return { success: false, error: errorText };
    }
    
  } catch (error) {
    console.error('Categories API Test Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
};