import { makeApiRequest } from './api';

export const testHistoryAPI = async (token: string) => {
  try {
    console.log('=== TESTING HISTORY API ===');
    console.log('Token:', token.substring(0, 20) + '...');
    
    const data = await makeApiRequest('/toasks', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('API Response Status:', data.status);
    console.log('API Response Data Length:', data.data ? data.data.length : 'No data');
    
    if (data.data) {
      console.log('All Questions:');
      data.data.forEach((item: any, index: number) => {
        console.log(`${index + 1}. ID: ${item.id}, Description: "${item.description.substring(0, 50)}...", Status: ${item.status}, Created: ${item.created_at}`);
      });
    }
    
    return data;
  } catch (error) {
    console.error('History API Test Error:', error);
    return null;
  }
};