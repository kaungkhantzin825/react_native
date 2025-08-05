// Test wallet API endpoints
import { makeApiRequest } from './api';

// Test function to verify wallet APIs
export const testWalletAPIs = async (token: string) => {
  console.log('Testing wallet APIs...');
  
  try {
    // Test 1: Fetch payment types (bank types)
    console.log('1. Testing payment types API...');
    const paymentTypes = await makeApiRequest('/user/banktyle', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    console.log('Payment types response:', paymentTypes);
    
    // Test 2: Fetch wallet balance
    console.log('2. Testing wallet balance API...');
    const balance = await makeApiRequest('/user/user_money_list', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    console.log('Wallet balance response:', balance);
    
    // Test 3: Fetch money input history
    console.log('3. Testing money input history API...');
    const history = await makeApiRequest('/user/moneyinput_list', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    console.log('Money input history response:', history);
    
    return {
      paymentTypes: paymentTypes.status ? paymentTypes.data : [],
      balance: balance.status ? balance.current_balance : 0,
      history: history.status ? history.data.data : [],
    };
    
  } catch (error) {
    console.error('Wallet API test error:', error);
    throw error;
  }
};

// Test money input submission (for testing purposes only)
export const testMoneyInputSubmission = async (token: string, testData: {
  money: string;
  type_id: string;
  // For testing, we'll use a mock image
}) => {
  console.log('Testing money input submission...');
  
  try {
    // Create a mock image for testing
    const mockImage = {
      uri: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
      name: 'test-payment.jpg',
      type: 'image/jpeg',
    };
    
    const formData = new FormData();
    formData.append('money', testData.money);
    formData.append('type_id', testData.type_id);
    formData.append('image', mockImage as any);
    
    const response = await fetch('https://baydin.pnpmyanmar.com/api/money/input', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
      body: formData,
    });
    
    const result = await response.json();
    console.log('Money input submission test result:', result);
    
    return result;
    
  } catch (error) {
    console.error('Money input submission test error:', error);
    throw error;
  }
};