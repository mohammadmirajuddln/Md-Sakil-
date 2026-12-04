// SavexPay Bangladesh Official Gateway Service
export interface SavexPayResponse {
  success: boolean;
  message: string;
  orderId: string;
  internalTxnId?: string;
  payUrl?: string;
  amount: number;
  method: 'bkash' | 'nagad';
  status: 'pending' | 'success' | 'failed';
}

export const SAVEXPAY_CONFIG = {
  gatewayUrl: 'https://api.savexpay.com',
  payinEndpoint: '/api/order/api/payOrder/publicCreatePayOrder',
  queryOrderEndpoint: '/api/order/api/payOrder/queryPayOrder',
  payoutEndpoint: '/api/order/api/order/publicWithdrawal',
  balanceEndpoint: '/api/order/amount/balance'
};

/**
 * Create a real SavexPay Deposit (Payin) order and get checkout URL
 */
export async function initiateSavexPayDeposit(
  amount: number,
  method: 'bkash' | 'nagad' = 'bkash',
  userPhone: string,
  userName: string = 'Member'
): Promise<SavexPayResponse> {
  const orderId = `ORD_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  const res = await fetch('/api/savexpay/payin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount,
      pay_type: method,
      user_id: userPhone,
      phone: userPhone,
      name: userName,
      order_id: orderId
    })
  });

  const json = await res.json();
  if (!res.ok || !json.success || !json.data?.pay_url) {
    throw new Error(json.error || json.data?.apiMsg || 'SavexPay অর্ডার তৈরি করতে ব্যর্থ হয়েছে।');
  }

  return {
    success: true,
    message: 'Payment order created on SavexPay.',
    orderId: json.data.order_id || orderId,
    internalTxnId: json.data.order_id || orderId,
    payUrl: json.data.pay_url,
    amount,
    method,
    status: 'pending'
  };
}

/**
 * Query SavexPay order payment status
 */
export async function querySavexPayOrder(orderId: string): Promise<{
  paid: boolean;
  status: string;
  amount?: number;
  balance?: number;
  method?: string;
}> {
  const res = await fetch('/api/savexpay/query-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId })
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'অর্ডার স্ট্যাটাস যাচাই করতে সমস্যা হয়েছে।');
  }
  return {
    paid: Boolean(json.paid),
    status: json.status || 'pending',
    amount: json.amount,
    balance: json.balance,
    method: json.method
  };
}

/**
 * Initiate a real SavexPay Withdrawal (Payout)
 */
export async function initiateSavexPayWithdraw(
  amount: number,
  method: 'bkash' | 'nagad' = 'bkash',
  recipientPhone: string,
  ownerPhone?: string,
  userName: string = 'Member'
): Promise<SavexPayResponse> {
  const orderId = `WDR_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  const res = await fetch('/api/savexpay/payout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount,
      pay_type: method,
      user_id: ownerPhone || recipientPhone,
      account_no: recipientPhone,
      name: userName,
      order_id: orderId
    })
  });

  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'SavexPay উত্তোলন রিকোয়েস্ট ব্যর্থ হয়েছে।');
  }

  return {
    success: true,
    message: json.data?.message || 'Payout dispatched to SavexPay successfully.',
    orderId: json.data?.order_id || orderId,
    internalTxnId: json.data?.internal_txn_id || orderId,
    amount,
    method,
    status: 'success'
  };
}

// Backward-compatible aliases
export const WINYPAY_CONFIG = SAVEXPAY_CONFIG;
export const initiateWinyPayDeposit = initiateSavexPayDeposit;
export const initiateWinyPayWithdraw = initiateSavexPayWithdraw;
