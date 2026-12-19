// server.ts
import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var SAVEX_CONFIG_FILE = path.join(__dirname, "savexpay-config.json");
function getSavexConfig() {
  try {
    if (fs.existsSync(SAVEX_CONFIG_FILE)) {
      const raw = fs.readFileSync(SAVEX_CONFIG_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return {
          merchantId: parsed.merchantId || process.env.SAVEXPAY_MERCHANT_ID || "2131054240518688769",
          secretKey: parsed.secretKey || process.env.SAVEXPAY_SECRET_KEY || "c335fc9d65dc84fbacf2d927f93d099d",
          gatewayUrl: parsed.gatewayUrl || "https://api.savexpay.com",
          isLive: parsed.isLive !== false,
          bkashPayType: Number(parsed.bkashPayType) || 102,
          nagadPayType: Number(parsed.nagadPayType) || 101
        };
      }
    }
  } catch (e) {
    console.error("Error reading savexpay-config.json:", e);
  }
  return {
    merchantId: process.env.SAVEXPAY_MERCHANT_ID || "2131054240518688769",
    secretKey: process.env.SAVEXPAY_SECRET_KEY || "c335fc9d65dc84fbacf2d927f93d099d",
    gatewayUrl: "https://api.savexpay.com",
    isLive: true,
    bkashPayType: 102,
    nagadPayType: 101
  };
}
function saveSavexConfig(cfg) {
  try {
    fs.writeFileSync(SAVEX_CONFIG_FILE, JSON.stringify(cfg, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing savexpay-config.json:", e);
  }
}
function generateSavexMd5Sign(params, secretKey) {
  const sortedKeys = Object.keys(params).filter((k) => k !== "sign" && params[k] !== void 0 && params[k] !== null).sort();
  let signStr = "";
  for (const key of sortedKeys) {
    signStr += `${key}=${params[key]}&`;
  }
  signStr += secretKey;
  return crypto.createHash("md5").update(signStr, "utf8").digest("hex");
}
async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3e3;
  app.use(express.json());
  app.get("/api/savexpay/config", (_req, res) => {
    const cfg = getSavexConfig();
    return res.json({
      success: true,
      config: {
        merchantId: cfg.merchantId,
        gatewayUrl: cfg.gatewayUrl,
        hasSecretKey: Boolean(cfg.secretKey && cfg.secretKey.length > 0),
        secretKeyPreview: cfg.secretKey ? `${cfg.secretKey.slice(0, 4)}\u2022\u2022\u2022\u2022${cfg.secretKey.slice(-4)}` : "",
        isLive: cfg.isLive,
        bkashPayType: cfg.bkashPayType,
        nagadPayType: cfg.nagadPayType
      }
    });
  });
  app.post("/api/savexpay/config", (req, res) => {
    try {
      const { merchantId, secretKey, gatewayUrl, isLive, bkashPayType, nagadPayType } = req.body;
      const current = getSavexConfig();
      const updated = {
        merchantId: (merchantId || current.merchantId || "").trim(),
        secretKey: secretKey !== void 0 ? (secretKey || "").trim() : current.secretKey,
        gatewayUrl: (gatewayUrl || current.gatewayUrl || "https://api.savexpay.com").trim(),
        isLive: isLive !== void 0 ? Boolean(isLive) : current.isLive,
        bkashPayType: bkashPayType !== void 0 ? Number(bkashPayType) || 102 : current.bkashPayType,
        nagadPayType: nagadPayType !== void 0 ? Number(nagadPayType) || 101 : current.nagadPayType
      };
      saveSavexConfig(updated);
      return res.json({ success: true, message: "SavexPay configuration updated successfully." });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  });
  const SAVEX_ORDERS_FILE = path.join(__dirname, "savexpay-orders.json");
  function getSavexOrders() {
    try {
      if (fs.existsSync(SAVEX_ORDERS_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(SAVEX_ORDERS_FILE, "utf-8"));
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (e) {
      console.error("Error reading savexpay-orders.json:", e);
    }
    return {};
  }
  function saveSavexOrders(orders) {
    try {
      fs.writeFileSync(SAVEX_ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
    } catch (e) {
      console.error("Error writing savexpay-orders.json:", e);
    }
  }
  function creditAccountDeposit(phone, orderAmount, methodLabel, orderId) {
    const list = getRealAccounts();
    const cleanPhone = (phone || "").trim();
    const targetAcc = list.find((a) => a.phone === cleanPhone || cleanPhone && a.phone.includes(cleanPhone));
    if (!targetAcc || orderAmount <= 0) {
      return { credited: false, alreadyCredited: false, account: null };
    }
    if (!targetAcc.deposits) targetAcc.deposits = [];
    const existing = targetAcc.deposits.find(
      (d) => (d.trxId === orderId || d.id === orderId) && d.status === "completed"
    );
    if (existing) {
      return { credited: false, alreadyCredited: true, account: targetAcc };
    }
    targetAcc.deposits.unshift({
      id: `dep-${Date.now()}`,
      amount: orderAmount,
      method: methodLabel,
      trxId: orderId,
      date: (/* @__PURE__ */ new Date()).toISOString().replace("T", " ").substring(0, 16),
      status: "completed"
    });
    targetAcc.profile.balance = (Number(targetAcc.profile.balance) || 0) + orderAmount;
    saveRealAccounts(list);
    return { credited: true, alreadyCredited: false, account: targetAcc };
  }
  app.post("/api/savexpay/payin", async (req, res) => {
    try {
      const cfg = getSavexConfig();
      const { amount, pay_type, user_id, order_id, phone, name } = req.body;
      const orderAmount = Number(amount) || 0;
      if (orderAmount < 100) {
        return res.status(400).json({ success: false, error: "Minimum deposit amount is 100 BDT." });
      }
      const payerPhone = (phone || user_id || "").trim();
      if (!payerPhone || payerPhone.length < 10) {
        return res.status(400).json({ success: false, error: "Valid user mobile number is required." });
      }
      const orderId = order_id || `ORD_${Date.now()}_${Math.floor(Math.random() * 1e3)}`;
      const numericPayType = pay_type === "nagad" ? cfg.nagadPayType : pay_type === "rocket" ? 103 : cfg.bkashPayType;
      const clientIp = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.ip || "127.0.0.1";
      const proto = req.headers["x-forwarded-proto"]?.split(",")[0]?.trim() || req.protocol || "https";
      const host = req.headers["x-forwarded-host"]?.split(",")[0]?.trim() || req.get("host") || "";
      const callbackUrl = host && !host.includes("localhost") && !host.includes("127.0.0.1") ? `${proto}://${host}/api/savexpay/payin-callback` : void 0;
      const requestParams = {
        ip: clientIp,
        merchantId: cfg.merchantId,
        merchantOrderId: orderId,
        payerKey: payerPhone,
        payerName: (name || "Member").trim(),
        payType: numericPayType,
        transAmt: String(orderAmount)
      };
      if (callbackUrl) {
        requestParams.callbackUrl = callbackUrl;
      }
      if (!cfg.secretKey) {
        return res.status(400).json({ success: false, error: "SavexPay Secret Key is not configured." });
      }
      requestParams.sign = generateSavexMd5Sign(requestParams, cfg.secretKey);
      const response = await fetch(`${cfg.gatewayUrl}/api/order/api/payOrder/publicCreatePayOrder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestParams)
      });
      const result = await response.json();
      if (result && result.code === 200 && result.data) {
        const methodLabel = pay_type === "nagad" ? "Nagad" : "bKash";
        const orders = getSavexOrders();
        orders[orderId] = {
          orderId,
          phone: payerPhone,
          amount: orderAmount,
          method: methodLabel,
          payUrl: result.data,
          status: "pending",
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        saveSavexOrders(orders);
        return res.json({
          success: true,
          isLiveGateway: true,
          data: {
            status: "pending",
            order_id: orderId,
            pay_url: result.data,
            amount: orderAmount,
            method: pay_type === "nagad" ? "nagad" : "bkash",
            payer_phone: payerPhone,
            gateway: "SavexPay (api.savexpay.com)"
          }
        });
      }
      return res.status(400).json({
        success: false,
        isLiveGateway: false,
        error: result?.msg || "SavexPay gateway failed to create payment order.",
        code: result?.code
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });
  app.post("/api/savexpay/query-order", async (req, res) => {
    try {
      const cfg = getSavexConfig();
      const { orderId } = req.body;
      if (!orderId) {
        return res.status(400).json({ success: false, error: "orderId is required." });
      }
      const orders = getSavexOrders();
      const trackedOrder = orders[orderId];
      if (trackedOrder && trackedOrder.status === "completed") {
        const list = getRealAccounts();
        const acc = list.find((a) => a.phone === trackedOrder.phone);
        return res.json({
          success: true,
          paid: true,
          status: "completed",
          orderId,
          amount: trackedOrder.amount,
          method: trackedOrder.method,
          phone: trackedOrder.phone,
          balance: acc?.profile?.balance
        });
      }
      if (!cfg.secretKey) {
        return res.status(400).json({ success: false, error: "SavexPay Secret Key is not configured." });
      }
      const params = {
        merchantId: cfg.merchantId,
        merchantOrderId: orderId
      };
      params.sign = generateSavexMd5Sign(params, cfg.secretKey);
      const response = await fetch(`${cfg.gatewayUrl}/api/order/api/payOrder/queryPayOrder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params)
      });
      const result = await response.json();
      const d = result?.data || {};
      const orderStatus = Number(d.orderStatus ?? d.status ?? d.orderState);
      if (result?.code === 200 && orderStatus === 3) {
        const targetPhone = trackedOrder?.phone || d.payerKey || "";
        const paidAmount = Number(trackedOrder?.amount || d.transAmt || 0);
        const methodLabel = trackedOrder?.method || (Number(d.payType) === 1 ? "Nagad" : "bKash");
        const creditRes = creditAccountDeposit(targetPhone, paidAmount, methodLabel, orderId);
        if (trackedOrder) {
          trackedOrder.status = "completed";
          trackedOrder.completedAt = (/* @__PURE__ */ new Date()).toISOString();
          saveSavexOrders(orders);
        }
        return res.json({
          success: true,
          paid: true,
          status: "completed",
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
        status: "pending",
        orderStatus: isNaN(orderStatus) ? null : orderStatus,
        msg: result?.msg || null
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });
  app.post("/api/winypay/payin", async (req, res) => {
    return app._router.handle({ ...req, url: "/api/savexpay/payin" }, res);
  });
  app.post("/api/savexpay/payout", async (req, res) => {
    try {
      const cfg = getSavexConfig();
      const { amount, pay_type, user_id, order_id, account_no, name } = req.body;
      const orderAmount = Number(amount) || 0;
      if (orderAmount <= 0) {
        return res.status(400).json({ success: false, error: "Valid withdrawal amount is required." });
      }
      const targetPhone = (account_no || user_id || "").trim();
      if (!targetPhone || targetPhone.length < 11) {
        return res.status(400).json({ success: false, error: "Valid 11-digit recipient number is required." });
      }
      const orderId = order_id || `WDR_${Date.now()}_${Math.floor(Math.random() * 1e3)}`;
      const numericPayType = pay_type === "nagad" ? 1 : 2;
      const clientIp = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.ip || "127.0.0.1";
      const proto = req.headers["x-forwarded-proto"]?.split(",")[0]?.trim() || req.protocol || "https";
      const host = req.headers["x-forwarded-host"]?.split(",")[0]?.trim() || req.get("host") || "";
      const callbackUrl = host && !host.includes("localhost") && !host.includes("127.0.0.1") ? `${proto}://${host}/api/savexpay/payout-callback` : void 0;
      const requestParams = {
        account: targetPhone,
        bnkCode: "",
        ip: clientIp,
        merchantId: cfg.merchantId,
        merchantOrderId: orderId,
        name: (name || "Member").trim(),
        payType: numericPayType,
        remark: "Withdrawal",
        transAmt: String(orderAmount)
      };
      if (callbackUrl) {
        requestParams.callbackUrl = callbackUrl;
      }
      if (!cfg.secretKey) {
        return res.status(400).json({ success: false, error: "SavexPay Secret Key is not configured." });
      }
      requestParams.sign = generateSavexMd5Sign(requestParams, cfg.secretKey);
      const response = await fetch(`${cfg.gatewayUrl}/api/order/api/order/publicWithdrawal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestParams)
      });
      const result = await response.json();
      if (result && result.code === 200) {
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
            status: "success",
            message: "Payout dispatched to SavexPay successfully.",
            order_id: orderId,
            internal_txn_id: orderId
          }
        });
      }
      return res.status(400).json({
        success: false,
        isLiveGateway: false,
        error: result?.msg || "Withdrawal rejected by SavexPay gateway.",
        code: result?.code
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });
  app.post("/api/winypay/payout", async (req, res) => {
    return app._router.handle({ ...req, url: "/api/savexpay/payout" }, res);
  });
  app.get("/api/savexpay/balance", async (_req, res) => {
    try {
      const cfg = getSavexConfig();
      if (!cfg.secretKey) {
        return res.json({
          success: false,
          error: "Secret Key is not yet configured. Please set Secret Key in Admin Panel."
        });
      }
      const params = { merchantId: cfg.merchantId };
      params.sign = generateSavexMd5Sign(params, cfg.secretKey);
      const response = await fetch(`${cfg.gatewayUrl}/api/order/amount/balance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params)
      });
      const data = await response.json();
      return res.json({ success: true, data });
    } catch (e) {
      return res.status(500).json({ success: false, error: e.message });
    }
  });
  app.post("/api/savexpay/payin-callback", (req, res) => {
    console.log("Received SavexPay Payin Webhook:", req.body);
    try {
      const { merchantOrderId, transAmt, orderStatus, payType, payerKey } = req.body;
      if (Number(orderStatus) === 3 && (transAmt || merchantOrderId)) {
        const orders = getSavexOrders();
        const trackedOrder = merchantOrderId ? orders[merchantOrderId] : null;
        const targetPhone = trackedOrder?.phone || payerKey || "";
        const orderAmount = Number(trackedOrder?.amount || transAmt || 0);
        const methodLabel = trackedOrder?.method || (Number(payType) === 1 ? "Nagad" : "bKash");
        const finalOrderId = merchantOrderId || `DEP_${Date.now()}`;
        const creditRes = creditAccountDeposit(targetPhone, orderAmount, methodLabel, finalOrderId);
        if (trackedOrder) {
          trackedOrder.status = "completed";
          trackedOrder.completedAt = (/* @__PURE__ */ new Date()).toISOString();
          saveSavexOrders(orders);
        }
        if (creditRes.credited) {
          console.log(`Successfully credited \u09F3${orderAmount} to account ${targetPhone} via SavexPay webhook!`);
        }
      }
    } catch (err) {
      console.error("Error processing SavexPay webhook:", err);
    }
    res.setHeader("Content-Type", "text/plain");
    return res.send("success");
  });
  app.get("/api/savexpay/payin-callback", (_req, res) => {
    res.setHeader("Content-Type", "text/plain");
    return res.send("success");
  });
  app.post("/api/savexpay/payout-callback", (req, res) => {
    console.log("Received SavexPay Payout Webhook:", req.body);
    res.setHeader("Content-Type", "text/plain");
    return res.send("success");
  });
  app.post("/api/winypay/callback", (_req, res) => {
    res.setHeader("Content-Type", "text/plain");
    return res.send("success");
  });
  const FAKE_NUMBERS = /* @__PURE__ */ new Set([
    "01734891244",
    "01982736120",
    "01633901284",
    "01827491023",
    "01712345678",
    "01309827163"
  ]);
  const ACCOUNTS_FILE = path.join(__dirname, "accounts.json");
  function getRealAccounts() {
    try {
      if (fs.existsSync(ACCOUNTS_FILE)) {
        const raw = fs.readFileSync(ACCOUNTS_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((a) => !FAKE_NUMBERS.has(a.phone));
        }
      }
    } catch (e) {
      console.error("Error reading accounts.json:", e);
    }
    const defaultAccounts = [
      {
        phone: "01866906599",
        password: "DF550F28OB",
        createdAt: "2026-10-21 12:00",
        profile: {
          username: "Super Admin (\u09AE\u09BE\u09B8\u09CD\u099F\u09BE\u09B0 \u098F\u09A1\u09AE\u09BF\u09A8)",
          phone: "01866906599",
          balance: 5e4,
          currentVip: "VIP A10 (ADMIN)",
          todayIncome: 15e3,
          yesterdayIncome: 12e3,
          monthIncome: 25e4,
          totalIncome: 75e4,
          referralCode: "ADMIN-890659",
          teamMembers: 420,
          teamCommission: 85e3,
          adsCompletedToday: 10,
          isAdmin: true,
          role: "admin"
        },
        deposits: []
      }
    ];
    saveRealAccounts(defaultAccounts);
    return defaultAccounts;
  }
  function saveRealAccounts(accounts) {
    try {
      const clean = accounts.filter((a) => !FAKE_NUMBERS.has(a.phone));
      fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(clean, null, 2), "utf-8");
    } catch (e) {
      console.error("Error writing accounts.json:", e);
    }
  }
  app.get("/api/accounts", (_req, res) => {
    const list = getRealAccounts();
    return res.json({ success: true, accounts: list });
  });
  app.get("/api/accounts/me", (req, res) => {
    const phone = String(req.query.phone || "").trim();
    if (!phone) {
      return res.status(400).json({ success: false, error: "phone is required" });
    }
    const list = getRealAccounts();
    const acc = list.find((a) => a.phone === phone);
    if (!acc) {
      return res.status(404).json({ success: false, error: "Account not found" });
    }
    return res.json({ success: true, account: acc });
  });
  app.post("/api/accounts/sync", (req, res) => {
    try {
      const clientAccounts = req.body.accounts || [];
      const serverAccounts = getRealAccounts();
      clientAccounts.forEach((cAcc) => {
        if (!cAcc.phone || FAKE_NUMBERS.has(cAcc.phone)) return;
        const exists = serverAccounts.find((s) => s.phone === cAcc.phone);
        if (!exists) {
          serverAccounts.push(cAcc);
        } else {
          if (Array.isArray(cAcc.deposits)) {
            const seen = new Set((exists.deposits || []).map((d) => d.id || d.trxId));
            cAcc.deposits.forEach((dep) => {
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
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  });
  app.post("/api/accounts/register", (req, res) => {
    try {
      const { phone, password, fullName, referralCode } = req.body;
      const cleanPhone = (phone || "").trim();
      if (!cleanPhone || cleanPhone.length < 11) {
        return res.status(400).json({ error: "Valid 11-digit phone number is required." });
      }
      const list = getRealAccounts();
      const existing = list.find((a) => a.phone === cleanPhone);
      if (existing) {
        return res.status(400).json({ error: "Account already exists with this phone number." });
      }
      const newAccount = {
        phone: cleanPhone,
        password: password || "123456",
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        profile: {
          username: (fullName || cleanPhone.slice(0, 5) + "***").trim(),
          phone: cleanPhone,
          balance: 0,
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
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  });
  app.post("/api/accounts/deposit", (req, res) => {
    try {
      const { phone, amount, method, trxId } = req.body;
      const orderAmount = Number(amount) || 0;
      if (orderAmount <= 0) {
        return res.status(400).json({ error: "Valid deposit amount required." });
      }
      const list = getRealAccounts();
      const acc = list.find((a) => a.phone === phone);
      const newDeposit = {
        id: `dep-${Date.now()}`,
        amount: orderAmount,
        method: method || "bKash",
        trxId: trxId || `TXN_${Date.now()}`,
        date: (/* @__PURE__ */ new Date()).toISOString().replace("T", " ").substring(0, 16),
        status: "completed"
      };
      if (acc) {
        if (!acc.deposits) acc.deposits = [];
        acc.deposits.unshift(newDeposit);
        acc.profile.balance = (acc.profile.balance || 0) + orderAmount;
        saveRealAccounts(list);
        return res.json({ success: true, deposit: newDeposit, account: acc });
      } else {
        return res.json({ success: true, deposit: newDeposit });
      }
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  });
  app.post("/api/accounts/update-balance", (req, res) => {
    try {
      const { phone, newBalance } = req.body;
      const list = getRealAccounts();
      const acc = list.find((a) => a.phone === phone);
      if (acc) {
        acc.profile.balance = Number(newBalance);
        saveRealAccounts(list);
        return res.json({ success: true, account: acc });
      }
      return res.status(404).json({ error: "Account not found" });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  });
  app.post("/api/accounts/update-vip", (req, res) => {
    try {
      const { phone, vipLevel } = req.body;
      const list = getRealAccounts();
      const acc = list.find((a) => a.phone === phone);
      if (acc) {
        acc.profile.currentVip = vipLevel;
        saveRealAccounts(list);
        return res.json({ success: true, account: acc });
      }
      return res.status(404).json({ error: "Account not found" });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  });
  app.post("/api/accounts/assign-plan", (req, res) => {
    try {
      const { phone, planName, deductBalance, planPrice } = req.body;
      const list = getRealAccounts();
      const acc = list.find((a) => a.phone === phone);
      if (acc) {
        acc.profile.currentVip = planName;
        const priceNum = Number(planPrice) || 0;
        if (deductBalance && priceNum > 0) {
          const curBal = Number(acc.profile.balance) || 0;
          acc.profile.balance = Math.max(0, curBal - priceNum);
        }
        if (!acc.planHistory) acc.planHistory = [];
        acc.planHistory.unshift({
          id: `plan-${Date.now()}`,
          planName: planName || "Free Plan",
          date: (/* @__PURE__ */ new Date()).toISOString().replace("T", " ").substring(0, 16),
          assignedBy: "Admin",
          deductedAmount: deductBalance ? priceNum : 0
        });
        saveRealAccounts(list);
        return res.json({ success: true, account: acc });
      }
      return res.status(404).json({ error: "Account not found" });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  });
  if (process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  }
  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
