// Wallet utility functions

export const formatCurrency = (amount: number, currency: string = 'MMK'): string => {
  return `${new Intl.NumberFormat('en-US').format(amount)} ${currency}`;
};

export const validateAmount = (amount: string): { isValid: boolean; error?: string } => {
  if (!amount.trim()) {
    return { isValid: false, error: 'Please enter amount' };
  }

  const numAmount = parseInt(amount);
  
  if (isNaN(numAmount)) {
    return { isValid: false, error: 'Please enter a valid number' };
  }

  if (numAmount <= 0) {
    return { isValid: false, error: 'Amount must be greater than 0' };
  }

  if (numAmount < 1000) {
    return { isValid: false, error: 'Minimum amount is 1,000 MMK' };
  }

  if (numAmount > 10000000) {
    return { isValid: false, error: 'Maximum amount is 10,000,000 MMK' };
  }

  return { isValid: true };
};

export const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'pending':
      return '#FF9800';
    case 'approved':
    case 'success':
      return '#4CAF50';
    case 'rejected':
    case 'failed':
      return '#F44336';
    default:
      return '#757575';
  }
};

export const getStatusText = (status: string, t: (key: string) => string): string => {
  switch (status.toLowerCase()) {
    case 'pending':
      return t('pending');
    case 'approved':
    case 'success':
      return t('approved');
    case 'rejected':
    case 'failed':
      return t('rejected');
    default:
      return status;
  }
};

export const formatTransactionDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Generate payment reference number
export const generatePaymentReference = (): string => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `PAY${timestamp}${random}`;
};

// Validate payment image
export const validatePaymentImage = (image: any): { isValid: boolean; error?: string } => {
  if (!image) {
    return { isValid: false, error: 'Please upload payment proof' };
  }

  if (!image.uri) {
    return { isValid: false, error: 'Invalid image file' };
  }

  // Check file size (assuming we can get it)
  if (image.fileSize && image.fileSize > 5 * 1024 * 1024) { // 5MB limit
    return { isValid: false, error: 'Image size must be less than 5MB' };
  }

  return { isValid: true };
};