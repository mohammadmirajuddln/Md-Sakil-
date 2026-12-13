import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==========================================
// SAVEXPAY OFFICIAL GATEWAY CONFIGURATION & SIGNING
// Production Gateway: https://api.savexpay.com/
// ==========================================
const SAVEX_CONFIG_FILE = path.join(__dirname, 'savexpay-config.json');

function getSavexConfig(): {
  merchantId: string;
  secretKey: string;
  gatewayUrl: string;
  isLive: boolean;
  bkashPayType: number;
  nagadPayType: number;
} {
  try {
    if (fs.existsSync(SAVEX_CONFIG_FILE)) {
      const raw = fs.readFileSync(SAVEX_CONFIG_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          merchantId: parsed.merchantId || process.env.SAVEXPAY_MERCHANT_ID || '2131054240518688769',
          secretKey: parsed.secretKey || process.env.SAVEXPAY_SECRET_KEY || 'c335fc9d65dc84fbacf2d927f93d099d',
          gatewayUrl: parsed.gatewayUrl || 'https://api.savexpay.com',
          isLive: parsed.isLive !== false,
          bkashPayType: Number(parsed.bkashPayType) || 102,
          nagadPayType: Number(parsed.nagadPayType) || 101
        };
      }
    }
  } catch (e) {
    console.error('Error reading savexpay-config.json:', e);
  }
  return {
    merchantId: process.env.SAVEXPAY_MERCHANT_ID || '2131054240518688769',
    secretKey: process.env.SAVEXPAY_SECRET_KEY || 'c335fc9d65dc84fbacf2d927f93d099d',
    gatewayUrl: 'https://api.savexpay.com',
    isLive: true,
    bkashPayType: 102,
    nagadPayType: 101
  };
}

function saveSavexConfig(cfg: any) {
  try {
    fs.writeFileSync(SAVEX_CONFIG_FILE, JSON.stringify(cfg, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing savexpay-config.json:', e);
  }
}

/**
 * Official SavexPay MD5 Signature Generation
 */
function generateSavexMd5Sign(params: Record<string, any>, secretKey: string): string {
  const sortedKeys = Object.keys(params)
    .filter((k) => k !== 'sign' && params[k] !== undefined && params[k] !== null)
    .sort();

  let signStr = '';
  for (const key of sortedKeys) {
    signStr += `${key}=${params[key]}&`;
  }
  signStr += secretKey;
  return crypto.createHash('md5').update(signStr, 'utf8').digest('hex');
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  // SavexPay Config Endpoints
  app.get('/api/savexpay/config', (_req, res) => {
    const cfg = getSavexConfig();
    return res.json({
      success: true,
      config: {
        merchantId: cfg.merchantId,
        gatewayUrl: cfg.gatewayUrl,
        hasSecretKey: Boolean(cfg.secretKey && cfg.secretKey.length > 0),
        secretKeyPreview: cfg.secretKey ? `${cfg.secretKey.slice(0, 4)}••••${cfg.secretKey.slice(-4)}` : '',
        isLive: cfg.isLive,
        bkashPayType: cfg.bkashPayType,
        nagadPayType: cfg.nagadPayType
      }
    });
  });

  app.post('/api/savexpay/config', (req, res) => {
    try {
      const { merchantId, secretKey, gatewayUrl, isLive, bkashPayType, nagadPayType } = req.body;
      const current = getSavexConfig();
      const updated = {
        merchantId: (merchantId || current.merchantId || '').trim(),
        secretKey: secretKey !== undefined ? (secretKey || '').trim() : current.secretKey,
        gatewayUrl: (gatewayUrl || current.gatewayUrl || 'https://api.savexpay.com').trim(),
        isLive: isLive !== undefined ? Boolean(isLive) : current.isLive,
        bkashPayType: bkashPayType !== undefined ? Number(bkashPayType) || 102 : current.bkashPayType,
        nagadPayType: nagadPayType !== undefined ? Number(nagadPayType) || 101 : current.nagadPayType
      };
      saveSavexConfig(updated);
      return res.json({ success: true, message: 'SavexPay configuration updated successfully.' });
    } catch (e: any) {
      return res.status(500).json({ error: e.message });
    }
  });

  // SavexPay Pending/Completed Order Tracking & Idempotent Crediting
  const SAVEX_ORDERS_FILE = path.join(__dirname, 'savexpay-orders.json');

  function getSavexOrders(): Record<string, any> {
    try {
      if (fs.existsSync(SAVEX_ORDERS_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(SAVEX_ORDERS_FILE, 'utf-8'));
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {
      console.error('Error reading savexpay-orders.json:', e);
    }
    return {};
  }

  function saveSavexOrders(orders: Record<string, any>) {
    try {
      fs.writeFileSync(SAVEX_ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error writing savexpay-orders.json:', e);
    }
  }

  function creditAccountDeposit(phone: string, orderAmount: number, methodLabel: string, orderId: string) {
    const list = getRealAccounts();
    const cleanPhone = (phone || '').trim();
    const targetAcc = list.find((a) => a.phone === cleanPhone || (cleanPhone && a.phone.includes(cleanPhone)));
    if (!targetAcc || orderAmount <= 0) {
      return { credited: false, alreadyCredited: false, account: null };
    }

    if (!targetAcc.deposits) targetAcc.deposits = [];
    const existing = targetAcc.deposits.find(
      (d: any) => (d.trxId === orderId || d.id === orderId) && d.status === 'completed'
    );
    if (existing) {
      return { credited: false, alreadyCredited: true, account: targetAcc };
    }

    targetAcc.deposits.unshift({
      id: `dep-${Date.now()}`,
      amount: orderAmount,
      method: methodLabel,
      trxId: orderId,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'completed'
    });
    targetAcc.profile.balance = (Number(targetAcc.profile.balance) || 0) + orderAmount;
    saveRealAccounts(list);
    return { credited: true, alreadyCredited: false, account: targetAcc };
  }

  // 1. SavexPay Payin (Collection / Deposit / 代收)
  // Official API: POST https://api.savexpay.com/api/order/api/payOrder/publicCreatePayOrder
  app.post('/api/savexpay/payin', async (req, res) => {
    try {
      const cfg = getSavexConfig();
      const { amount, pay_type, user_id, order_id, phone, name } = req.body;
      const orderAmount = Number(amount) || 0;
      if (orderAmount < 100) {
        return res.status(400).json({ success: false, error: 'Minimum deposit amount is 100 BDT.' });
      }

      const payerPhone = (phone || user_id || '').trim();
      if (!payerPhone || payerPhone.length < 10) {
        return res.status(400).json({ success: false, error: 'Valid user mobile number is required.' });
      }

      const orderId = order_id || `ORD_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      // SavexPay active Payin PayType codes (verified: nagad = 101, bkash = 102)
      const numericPayType = pay_type === 'nagad' ? cfg.nagadPayType : pay_type === 'rocket' ? 103 : cfg.bkashPayType;
      const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || '127.0.0.1';

      const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'https';
      const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host') || '';
      const callbackUrl =
        host && !host.includes('localhost') && !host.includes('127.0.0.1')
          ? `${proto}://${host}/api/savexpay/payin-callback`
          : undefined;

      const requestParams: Record<string, any> = {
        ip: clientIp,
        merchantId: cfg.merchantId,
        merchantOrderId: orderId,
        payerKey: payerPhone,
        payerName: (name || 'Member').trim(),
        payType: numericPayType,
        transAmt: String(orderAmount)
      };

      if (callbackUrl) {
        requestParams.callbackUrl = callbackUrl;
      }

      if (!cfg.secretKey) {
        return res.status(400).json({ success: false, error: 'SavexPay Secret Key is not configured.' });
      }

      requestParams.sign = generateSavexMd5Sign(requestParams, cfg.secretKey);

      const response = await fetch(`${cfg.gatewayUrl}/api/order/api/payOrder/publicCreatePayOrder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestParams)
      });
      const result = await response.json();

      if (result && result.code === 200 && result.data) {
        const methodLabel = pay_type === 'nagad' ? 'Nagad' : 'bKash';
        const orders = getSavexOrders();
        orders[orderId] = {
          orderId,
          phone: payerPhone,
          amount: orderAmount,
          method: methodLabel,
          payUrl: result.data,
          status: 'pending',
          createdAt: new Date().toISOString()
        };
        saveSavexOrders(orders);

        return res.json({
          success: true,
          isLiveGateway: true,
          data: {
            status: 'pending',
            order_id: orderId,
            pay_url: result.data,
            amount: orderAmount,
            method: pay_type === 'nagad' ? 'nagad' : 'bkash',
            payer_phone: payerPhone,
            gateway: 'SavexPay (api.savexpay.com)'
          }
        });
      }

      return res.status(400).json({
        success: false,
        isLiveGateway: false,
        error: result?.msg || 'SavexPay gateway failed to create payment order.',
        code: result?.code
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // Query Payin Order Status from SavexPay and credit balance ONLY when paid (orderStatus === 3)
  // Official API: POST https://api.savexpay.com/api/order/api/payOrder/queryPayOrder
  app.post('/api/savexpay/query-order', async (req, res) => {
    try {
      const cfg = getSavexConfig();
      const { orderId } = req.body;
      if (!orderId) {
        return res.status(400).json({ success: false, error: 'orderId is required.' });
      }

      const orders = getSavexOrders();
      const trackedOrder = orders[orderId];

      // If webhook already completed and credited this order, return immediately
      if (trackedOrder && trackedOrder.status === 'completed') {
        const list = getRealAccounts();
        const acc = list.find((a) => a.phone === trackedOrder.phone);
        return res.json({
          success: true,
          paid: true,
          status: 'completed',
          orderId,
          amount: trackedOrder.amount,
          method: trackedOrder.method,
          phone: trackedOrder.phone,
          balance: acc?.profile?.balance
        });
      }

      if (!cfg.secretKey) {
        return res.status(400).json({ success: false, error: 'SavexPay Secret Key is not configured.' });
      }

      const params: Record<string, any> = {
        merchantId: cfg.merchantId,
        merchantOrderId: orderId
      };
      params.sign = generateSavexMd5Sign(params, cfg.secretKey);

      const response = await fetch(`${cfg.gatewayUrl}/api/order/api/payOrder/queryPayOrder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const result = await response.json();
      const d = result?.data || {};
      const orderStatus = Number(d.orderStatus ?? d.status ?? d.orderState);

      if (result?.code === 200 && orderStatus === 3) {
        const targetPhone = trackedOrder?.phone || d.payerKey || '';
        const paidAmount = Number(trackedOrder?.amount || d.transAmt || 0);
        const methodLabel = trackedOrder?.method || (Number(d.payType) === 1 ? 'Nagad' : 'bKash');

        const creditRes = creditAccountDeposit(targetPhone, paidAmount, methodLabel, orderId);

        if (trackedOrder) {
          trackedOrder.status = 'completed';
          trackedOrder.completedAt = new Date().toISOString();
          saveSavexOrders(orders);
        }

        return res.json({
          success: true,
          paid: true,
          status: 'completed',
          orderId,
          amount: paidAmount,
          method: methodLabel,
          phone: targetPhone,
          balance: creditRes.account?.profile?.balance
        });
      }

      return res.json({
        success: true,
        paid: false,
        status: 'pending',
        orderStatus: isNaN(orderStatus) ? null : orderStatus,
        msg: result?.msg || null
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // Alias for backward compatibility
  app.post('/api/winypay/payin', async (req, res) => {
    return (app as any)._router.handle({ ...req, url: '/api/savexpay/payin' }, res);
  });

  // 2. SavexPay Payout (Withdrawal / 代付)
  // Official API: POST https://api.savexpay.com/api/order/api/order/publicWithdrawal
  app.post('/api/savexpay/payout', async (req, res) => {
    try {
      const cfg = getSavexConfig();
      const { amount, pay_type, user_id, order_id, account_no, name } = req.body;
      const orderAmount = Number(amount) || 0;
      if (orderAmount <= 0) {
        return res.status(400).json({ success: false, error: 'Valid withdrawal amount is required.' });
      }

      const targetPhone = (account_no || user_id || '').trim();
      if (!targetPhone || targetPhone.length < 11) {
        return res.status(400).json({ success: false, error: 'Valid 11-digit recipient number is required.' });
      }

      const orderId = order_id || `WDR_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const numericPayType = pay_type === 'nagad' ? 1 : 2;
      const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || '127.0.0.1';

      const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'https';
      const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host') || '';
      const callbackUrl =
        host && !host.includes('localhost') && !host.includes('127.0.0.1')
          ? `${proto}://${host}/api/savexpay/payout-callback`
          : undefined;

      const requestParams: Record<string, any> = {
        account: targetPhone,
        bnkCode: '',
        ip: clientIp,
        merchantId: cfg.merchantId,
        merchantOrderId: orderId,
        name: (name || 'Member').trim(),
        payType: numericPayType,
        remark: 'Withdrawal',
        transAmt: String(orderAmount)
      };

      if (callbackUrl) {
        requestParams.callbackUrl = callbackUrl;
      }

      if (!cfg.secretKey) {
        return res.status(400).json({ success: false, error: 'SavexPay Secret Key is not configured.' });
      }

      requestParams.sign = generateSavexMd5Sign(requestParams, cfg.secretKey);

      const response = await fetch(`${cfg.gatewayUrl}/api/order/api/order/publicWithdrawal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestParams)
      });
      const result = await response.json();

      if (result && result.code === 200) {
        // Deduct balance on server if account exists
        const ownerPhone = (user_id || targetPhone).trim();
        const list = getRealAccounts();
        const acc = list.find((a) => a.phone === ownerPhone);
        if (acc) {
          acc.profile.balance = Math.max(0, (Number(acc.profile.balance) || 0) - orderAmount);
          saveRealAccounts(list);
        }

        return res.json({
          success: true,
          isLiveGateway: true,
          data: {
            status: 'success',
            message: 'Payout dispatched to SavexPay successfully.',
            order_id: orderId,
            internal_txn_id: orderId
          }
        });
      }

      return res.status(400).json({
        success: false,
        isLiveGateway: false,
        error: result?.msg || 'Withdrawal rejected by SavexPay gateway.',
        code: result?.code
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // Alias for backward compatibility
  app.post('/api/winypay/payout', async (req, res) => {
    return (app as any)._router.handle({ ...req, url: '/api/savexpay/payout' }, res);
  });

  // 3. SavexPay Live Merchant Balance Query
  // Official API: POST https://api.savexpay.com/api/order/amount/balance
  app.get('/api/savexpay/balance', async (_req, res) => {
    try {
      const cfg = getSavexConfig();
      if (!cfg.secretKey) {
        return res.json({
          success: false,
          error: 'Secret Key is not yet configured. Please set Secret Key in Admin Panel.'
        });
      }

      const params: Record<string, any> = { merchantId: cfg.merchantId };
      params.sign = generateSavexMd5Sign(params, cfg.secretKey);

      const response = await fetch(`${cfg.gatewayUrl}/api/order/amount/balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await response.json();
      return res.json({ success: true, data });
    } catch (e: any) {
      return res.status(500).json({ success: false, error: e.message });
    }
  });

  // 4. SavexPay Webhook Callbacks - Must return plain text "success" as required in official doc
  app.post('/api/savexpay/payin-callback', (req, res) => {
    console.log('Received SavexPay Payin Webhook:', req.body);
    try {
      const { merchantOrderId, transAmt, orderStatus, payType, payerKey } = req.body;
      if (Number(orderStatus) === 3 && (transAmt || merchantOrderId)) {
        const orders = getSavexOrders();
        const trackedOrder = merchantOrderId ? orders[merchantOrderId] : null;
        const targetPhone = trackedOrder?.phone || payerKey || '';
        const orderAmount = Number(trackedOrder?.amount || transAmt || 0);
        const methodLabel = trackedOrder?.method || (Number(payType) === 1 ? 'Nagad' : 'bKash');
        const finalOrderId = merchantOrderId || `DEP_${Date.now()}`;

        const creditRes = creditAccountDeposit(targetPhone, orderAmount, methodLabel, finalOrderId);
        if (trackedOrder) {
          trackedOrder.status = 'completed';
          trackedOrder.completedAt = new Date().toISOString();
          saveSavexOrders(orders);
        }
        if (creditRes.credited) {
          console.log(`Successfully credited ৳${orderAmount} to account ${targetPhone} via SavexPay webhook!`);
        }
      }
    } catch (err) {
      console.error('Error processing SavexPay webhook:', err);
    }

    res.setHeader('Content-Type', 'text/plain');
    return res.send('success');
  });

  app.get('/api/savexpay/payin-callback', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain');
    return res.send('success');
  });

  app.post('/api/savexpay/payout-callback', (req, res) => {
    console.log('Received SavexPay Payout Webhook:', req.body);
    res.setHeader('Content-Type', 'text/plain');
    return res.send('success');
  });

  // Backward compatibility callback
  app.post('/api/winypay/callback', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain');
    return res.send('success');
  });

  // ==========================================
  // REAL USER ACCOUNTS & REAL DEPOSITS PERSISTENCE
  // ==========================================
  const FAKE_NUMBERS = new Set([
    '01734891244',
    '01982736120',
    '01633901284',
    '01827491023',
    '01712345678',
    '01309827163'
  ]);

  const ACCOUNTS_FILE = path.join(__dirname, 'accounts.json');

  function getRealAccounts(): any[] {
    try {
      if (fs.existsSync(ACCOUNTS_FILE)) {
        const raw = fs.readFileSync(ACCOUNTS_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // Filter out any fake numbers
          return parsed.filter((a) => !FAKE_NUMBERS.has(a.phone));
        }
      }
    } catch (e) {
      console.error('Error reading accounts.json:', e);
    }

    // Default with only the Super Admin
    const defaultAccounts = [
      {
        phone: '01866906599',
        password: 'DF550F28OB',
        createdAt: '2026-10-21 12:00',
        profile: {
          username: 'Super Admin (মাস্টার এডমিন)',
          phone: '01866906599',
          balance: 50000.0,
          currentVip: 'VIP A10 (ADMIN)',
          todayIncome: 15000.0,
          yesterdayIncome: 12000.0,
          monthIncome: 250000.0,
          totalIncome: 750000.0,
          referralCode: 'ADMIN-890659',
          teamMembers: 420,
          teamCommission: 85000.0,
          adsCompletedToday: 10,
          isAdmin: true,
          role: 'admin'
        },
        deposits: []
      }
    ];
    saveRealAccounts(defaultAccounts);
    return defaultAccounts;
  }

  function saveRealAccounts(accounts: any[]) {
    try {
      const clean = accounts.filter((a) => !FAKE_NUMBERS.has(a.phone));
      fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(clean, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error writing accounts.json:', e);
    }
  }

  // Get real accounts & their real deposits
  app.get('/api/accounts', (_req, res) => {
    const list = getRealAccounts();
    return res.json({ success: true, accounts: list });
  });

  // Get a single account's authoritative profile & deposits
  app.get('/api/accounts/me', (req, res) => {
    const phone = String(req.query.phone || '').trim();
    if (!phone) {
      return res.status(400).json({ success: false, error: 'phone is required' });
    }
    const list = getRealAccounts();
    const acc = list.find((a) => a.phone === phone);
    if (!acc) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }
    return res.json({ success: true, account: acc });
  });

  // Sync real accounts from client (e.g. Md Sakil) into server
  app.post('/api/accounts/sync', (req, res) => {
    try {
      const clientAccounts: any[] = req.body.accounts || [];
      const serverAccounts = getRealAccounts();

      clientAccounts.forEach((cAcc) => {
        if (!cAcc.phone || FAKE_NUMBERS.has(cAcc.phone)) return;
        const exists = serverAccounts.find((s) => s.phone === cAcc.phone);
        if (!exists) {
          serverAccounts.push(cAcc);
        } else {
          // Merge deposits if any new ones
          if (Array.isArray(cAcc.deposits)) {
            const seen = new Set((exists.deposits || []).map((d: any) => d.id || d.trxId));
            cAcc.deposits.forEach((dep: any) => {
              const key = dep.id || dep.trxId;
              if (key && !seen.has(key)) {
                exists.deposits.push(dep);
              }
            });
          }
        }
      });

      saveRealAccounts(serverAccounts);
      return res.json({ success: true, accounts: serverAccounts });
    } catch (e: any) {
      return res.status(500).json({ error: e.message });
    }
  });

  // Register a new real user
  app.post('/api/accounts/register', (req, res) => {
    try {
      const { phone, password, fullName, referralCode } = req.body;
      const cleanPhone = (phone || '').trim();
      if (!cleanPhone || cleanPhone.length < 11) {
        return res.status(400).json({ error: 'Valid 11-digit phone number is required.' });
      }

      const list = getRealAccounts();
      const existing = list.find((a) => a.phone === cleanPhone);
      if (existing) {
        return res.status(400).json({ error: 'Account already exists with this phone number.' });
      }

      const newAccount = {
        phone: cleanPhone,
        password: password || '123456',
        createdAt: new Date().toISOString(),
        profile: {
          username: (fullName || cleanPhone.slice(0, 5) + '***').trim(),
          phone: cleanPhone,
          balance: 0.0,
          currentVip: null,
          todayIncome: 0,
          yesterdayIncome: 0,
          monthIncome: 0,
          totalIncome: 0,
          referralCode: referralCode || `ALL26-${cleanPhone.slice(-6)}`,
          teamMembers: 0,
          teamCommission: 0,
          adsCompletedToday: 0
        },
        deposits: []
      };

      list.push(newAccount);
      saveRealAccounts(list);
      return res.json({ success: true, account: newAccount });
    } catch (e: any) {
      return res.status(500).json({ error: e.message });
    }
  });

  // Record a real deposit for an account
  app.post('/api/accounts/deposit', (req, res) => {
    try {
      const { phone, amount, method, trxId } = req.body;
      const orderAmount = Number(amount) || 0;
      if (orderAmount <= 0) {
        return res.status(400).json({ error: 'Valid deposit amount required.' });
      }

      const list = getRealAccounts();
      const acc = list.find((a) => a.phone === phone);
      const newDeposit = {
        id: `dep-${Date.now()}`,
        amount: orderAmount,
        method: method || 'bKash',
        trxId: trxId || `TXN_${Date.now()}`,
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        status: 'completed'
      };

      if (acc) {
        if (!acc.deposits) acc.deposits = [];
        acc.deposits.unshift(newDeposit);
        acc.profile.balance = (acc.profile.balance || 0) + orderAmount;
        saveRealAccounts(list);
        return res.json({ success: true, deposit: newDeposit, account: acc });
      } else {
        // If account not found, record under temporary or create
        return res.json({ success: true, deposit: newDeposit });
      }
    } catch (e: any) {
      return res.status(500).json({ error: e.message });
    }
  });

  // Admin adjust balance
  app.post('/api/accounts/update-balance', (req, res) => {
    try {
      const { phone, newBalance } = req.body;
      const list = getRealAccounts();
      const acc = list.find((a) => a.phone === phone);
      if (acc) {
        acc.profile.balance = Number(newBalance);
        saveRealAccounts(list);
        return res.json({ success: true, account: acc });
      }
      return res.status(404).json({ error: 'Account not found' });
    } catch (e: any) {
      return res.status(500).json({ error: e.message });
    }
  });

  // Admin update VIP
  app.post('/api/accounts/update-vip', (req, res) => {
    try {
      const { phone, vipLevel } = req.body;
      const list = getRealAccounts();
      const acc = list.find((a) => a.phone === phone);
      if (acc) {
        acc.profile.currentVip = vipLevel;
        saveRealAccounts(list);
        return res.json({ success: true, account: acc });
      }
      return res.status(404).json({ error: 'Account not found' });
    } catch (e: any) {
      return res.status(500).json({ error: e.message });
    }
  });

  // Admin Assign / Buy VIP Plan (A1, A2, etc.) for any user
  app.post('/api/accounts/assign-plan', (req, res) => {
    try {
      const { phone, planName, deductBalance, planPrice } = req.body;
      const list = getRealAccounts();
      const acc = list.find((a) => a.phone === phone);
      if (acc) {
        acc.profile.currentVip = planName; // e.g. "A1", "A2", etc. or null
        const priceNum = Number(planPrice) || 0;
        if (deductBalance && priceNum > 0) {
          const curBal = Number(acc.profile.balance) || 0;
          acc.profile.balance = Math.max(0, curBal - priceNum);
        }
        if (!acc.planHistory) acc.planHistory = [];
        acc.planHistory.unshift({
          id: `plan-${Date.now()}`,
          planName: planName || 'Free Plan',
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          assignedBy: 'Admin',
          deductedAmount: deductBalance ? priceNum : 0
        });
        saveRealAccounts(list);
        return res.json({ success: true, account: acc });
      }
      return res.status(404).json({ error: 'Account not found' });
    } catch (e: any) {
      return res.status(500).json({ error: e.message });
    }
  });


  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
