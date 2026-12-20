import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Crown,
  QrCode,
  RefreshCw,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../data/seedData';
import type { BillingCycle, PaymentRecord, PlanId, UserProfile } from '../types';
import { ADMIN_EMAIL, calculatePlanPricing, formatInr } from '../utils/neetLogic';

interface PaymentConfigStatus {
  razorpayConfigured: boolean;
  upiConfigured: boolean;
  webhookConfigured: boolean;
  mode: 'test' | 'live' | 'unconfigured';
  keyId: string | null;
  merchantName: string;
  merchantUpiId: string | null;
  missingKeys: string[];
}

interface UpiQrPayload {
  configured: boolean;
  merchantName?: string;
  merchantUpiId?: string;
  amount?: number;
  qrDataUrl?: string;
  note?: string;
  error?: string;
}

interface SubscriptionViewProps {
  profile: UserProfile;
  isAuthenticated: boolean;
  getIdToken: () => Promise<string | null>;
  payments: PaymentRecord[];
  onVerifiedPayment: (record: PaymentRecord, expiresAt: string) => void;
  onCancelToFree: () => Promise<void>;
  onRequireSignIn: () => void;
}

export function SubscriptionView({
  profile,
  isAuthenticated,
  getIdToken,
  payments,
  onVerifiedPayment,
  onCancelToFree,
  onRequireSignIn,
}: SubscriptionViewProps) {
  const isAdmin = isAuthenticated && profile.email === ADMIN_EMAIL;
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [selectedQrPlan, setSelectedQrPlan] = useState<'plus' | 'pro'>('plus');
  const [config, setConfig] = useState<PaymentConfigStatus | null>(null);
  const [qrState, setQrState] = useState<UpiQrPayload | null>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ kind: 'info' | 'error' | 'success'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/payments/config-status');
      if (res.ok) {
        const data = (await res.json()) as PaymentConfigStatus;
        setConfig(data);
      }
    } catch {
      setConfig(null);
    }
  }, []);

  const loadUpiQr = useCallback(async (planId: 'plus' | 'pro', cycle: BillingCycle) => {
    setQrLoading(true);
    try {
      const res = await fetch(`/api/payments/upi-qr?planId=${planId}&billingCycle=${cycle}`);
      const data = (await res.json()) as UpiQrPayload;
      setQrState(data);
    } catch {
      setQrState({ configured: false, error: 'Unable to reach payment QR backend.' });
    } finally {
      setQrLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    void loadUpiQr(selectedQrPlan, billingCycle);
  }, [selectedQrPlan, billingCycle, loadUpiQr]);

  const handleRazorpayCheckout = async (planId: 'plus' | 'pro') => {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    setStatusMessage(null);
    if (!config?.razorpayConfigured) {
      setStatusMessage({
        kind: 'info',
        text: 'Razorpay credentials (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured on the server yet. Add TEST MODE keys in Settings > Secrets to enable live checkout verification.',
      });
      return;
    }

    setCheckoutBusy(true);
    try {
      const token = await getIdToken();
      if (!token) {
        setStatusMessage({ kind: 'error', text: 'Sign in session expired. Please sign in again.' });
        return;
      }

      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ planId, billingCycle }),
      });

      const orderData = (await orderRes.json()) as {
        orderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      };

      if (!orderRes.ok || !orderData.orderId || !orderData.keyId) {
        setStatusMessage({ kind: 'error', text: orderData.error || 'Could not create payment order.' });
        return;
      }

      // Dynamically load Razorpay Checkout JS only when real server order succeeds
      await new Promise<void>((resolve, reject) => {
        if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve();
        const s = document.createElement('script');
        s.src = 'https://checkout.razorpay.com/v1/checkout.js';
        s.onload = () => resolve();
        s.onerror = () => reject(new Error('Failed to load Razorpay Checkout SDK.'));
        document.body.appendChild(s);
      });

      const RazorpayCtor = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
      const rzp = new RazorpayCtor({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'NEETVERSE',
        description: `${planId === 'pro' ? 'NEETVERSE Pro' : 'NEETVERSE Plus'} (${billingCycle})`,
        order_id: orderData.orderId,
        prefill: {
          name: profile.displayName,
          email: profile.email || '',
        },
        theme: { color: '#2563eb' },
        handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verifyRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              ...resp,
              planId,
              billingCycle,
            }),
          });
          const verifyData = (await verifyRes.json()) as {
            verified?: boolean;
            amount?: number;
            expiresAt?: string;
            error?: string;
          };
          if (verifyRes.ok && verifyData.verified) {
            onVerifiedPayment(
              {
                id: `pay_${Date.now()}`,
                orderId: resp.razorpay_order_id,
                paymentId: resp.razorpay_payment_id,
                planId,
                billingCycle,
                amount: verifyData.amount || (planId === 'pro' ? 99 : 49),
                status: 'verified',
                method: 'Razorpay',
                createdAt: new Date().toISOString(),
              },
              verifyData.expiresAt || new Date(Date.now() + 30 * 86400_000).toISOString(),
            );
            setStatusMessage({ kind: 'success', text: `Payment verified securely! ${planId.toUpperCase()} unlocked.` });
          } else {
            setStatusMessage({ kind: 'error', text: verifyData.error || 'Server payment verification failed.' });
          }
        },
      });
      rzp.open();
    } catch (err) {
      setStatusMessage({ kind: 'error', text: err instanceof Error ? err.message : 'Checkout error occurred.' });
    } finally {
      setCheckoutBusy(false);
    }
  };

  const handleCopyUpi = () => {
    if (!qrState?.merchantUpiId) return;
    void navigator.clipboard.writeText(qrState.merchantUpiId);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header + Billing Switch */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase text-amber-500">
            <Crown className="w-4 h-4" />
            <span>Current Plan: {profile.planId.toUpperCase()} ({profile.subscriptionStatus})</span>
          </div>
          <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
            Subscriptions &amp; Secure Payments
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Essential NEET prep stays free forever. Paid upgrades unlock only after server-verified Razorpay confirmation.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-300 dark:border-slate-700 p-1 bg-slate-100 dark:bg-slate-900 shrink-0">
          {(['monthly', 'yearly'] as const).map((cycle) => (
            <button
              key={cycle}
              type="button"
              onClick={() => setBillingCycle(cycle)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                billingCycle === cycle ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {cycle === 'yearly' ? 'Yearly (Save ~15%)' : 'Monthly'}
            </button>
          ))}
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 ${
            statusMessage.kind === 'success'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : statusMessage.kind === 'error'
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
          }`}
        >
          {statusMessage.kind === 'success' ? <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* 3 Plan Cards: Free ₹0 / Plus ₹49 / Pro ₹99 */}
      <div className="grid md:grid-cols-3 gap-5">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const pricing = calculatePlanPricing(plan, billingCycle);
          const isCurrent = profile.planId === plan.id;
          return (
            <div
              key={plan.id}
              className={`glass-panel rounded-2xl p-6 flex flex-col justify-between gap-6 ${
                plan.highlighted ? 'ring-1 ring-blue-500/50 dark:ring-sky-400/50' : ''
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                  {plan.badge && (
                    <span className="text-[10px] font-mono uppercase font-semibold px-2 py-0.5 rounded bg-blue-600/15 text-blue-600 dark:text-sky-400">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-3xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
                    {formatInr(pricing.billedAmount)}
                    <span className="text-xs font-normal text-slate-500 ml-1">
                      /{billingCycle === 'yearly' ? 'year' : 'month'}
                    </span>
                  </div>
                  {pricing.annualSavings > 0 && (
                    <div className="text-xs text-emerald-500 mt-1">
                      Save {formatInr(pricing.annualSavings)} vs monthly billing
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{plan.description}</p>

                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
                  {plan.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.id === 'free' ? (
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => void onCancelToFree()}
                  className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isCurrent ? 'Active Free Plan' : 'Downgrade to Free'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={checkoutBusy || isCurrent}
                  onClick={() => void handleRazorpayCheckout(plan.id as 'plus' | 'pro')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isCurrent
                    ? `Active ${plan.name}`
                    : config?.razorpayConfigured
                      ? `Pay ${formatInr(pricing.billedAmount)} via Razorpay (${config.mode.toUpperCase()})`
                      : `Checkout with Razorpay (${formatInr(pricing.billedAmount)})`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Scan & Pay Dynamic UPI QR Section */}
      <section className="glass-panel rounded-2xl p-6 grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-sky-500">
            <QrCode className="w-4 h-4" />
            <span>Scan &amp; Pay · UPI Gateway</span>
          </div>
          <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            Scan &amp; Pay with UPI
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Dynamic UPI QR updates cleanly for your chosen plan ({selectedQrPlan === 'pro' ? 'NEETVERSE Pro' : 'NEETVERSE Plus'} · {billingCycle}). Scanning or paying alone never unlocks Premium until verified server-side confirmation completes.
          </p>

          <div className="flex flex-wrap gap-2">
            {(['plus', 'pro'] as const).map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => setSelectedQrPlan(pid)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                  selectedQrPlan === pid
                    ? 'border-blue-500 bg-blue-600/15 text-blue-700 dark:text-sky-300'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {pid === 'pro' ? `Pro (${formatInr(billingCycle === 'yearly' ? 999 : 99)})` : `Plus (${formatInr(billingCycle === 'yearly' ? 499 : 49)})`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {qrState?.configured && qrState.merchantUpiId && (
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? 'UPI ID Copied' : `Copy ${qrState.merchantUpiId}`}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                void loadStatus();
                void loadUpiQr(selectedQrPlan, billingCycle);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${qrLoading ? 'animate-spin' : ''}`} />
              Refresh Payment Status
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl border border-slate-200 dark:border-sky-500/20 bg-white/70 dark:bg-slate-950/70 text-center space-y-3">
          {qrState?.configured && qrState.qrDataUrl ? (
            <>
              <img src={qrState.qrDataUrl} alt="NEETVERSE dynamic UPI QR code" className="w-52 h-52 rounded-xl bg-white p-2 shadow-md" />
              <div className="text-xs font-mono text-slate-500">
                {qrState.merchantName} · <strong className="text-slate-900 dark:text-white">{formatInr(qrState.amount || 0)}</strong>
              </div>
              <div className="text-[11px] text-amber-600 dark:text-amber-300">
                Status: Pending server verification
              </div>
            </>
          ) : (
            <div className="space-y-2 py-4">
              <QrCode className="w-10 h-10 text-slate-400 mx-auto" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Merchant UPI QR Not Configured
              </div>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                No fake QR code is shown. Set <span className="font-mono">MERCHANT_UPI_ID</span> in server environment secrets to generate a real scannable UPI QR.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Feature Comparison Matrix */}
      <div className="glass-panel rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[580px]">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="p-4 font-semibold">Feature</th>
              <th className="p-4 font-semibold">Free (₹0)</th>
              <th className="p-4 font-semibold text-blue-600 dark:text-sky-400">Plus (₹49)</th>
              <th className="p-4 font-semibold text-violet-600 dark:text-violet-400">Pro (₹99)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {[
              ['Syllabus Tracker', 'syllabusTracker'],
              ['AI NEET Tutor', 'aiTutor'],
              ['Question Bank', 'questionBank'],
              ['Mock Tests', 'mockTests'],
              ['Smart Book Pass', 'bookPass'],
              ['Analytics', 'analytics'],
              ['Backlog Scheduler', 'backlogScheduler'],
            ].map(([label, key]) => (
              <tr key={key}>
                <td className="p-4 font-medium text-slate-900 dark:text-white">{label}</td>
                {SUBSCRIPTION_PLANS.map((p) => (
                  <td key={p.id} className="p-4 text-slate-600 dark:text-slate-300">
                    {p.limits[key as keyof typeof p.limits]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payment History & Admin Status */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className={`${isAdmin ? 'lg:col-span-7' : 'lg:col-span-12'} glass-panel rounded-2xl overflow-hidden`}>
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-sm font-semibold">Verified Payment History</span>
            {profile.planId !== 'free' && (
              <button
                type="button"
                onClick={() => void onCancelToFree()}
                className="text-xs text-rose-500 hover:underline cursor-pointer"
              >
                Cancel Subscription
              </button>
            )}
          </div>
          {payments.length === 0 ? (
            <div className="p-6 text-xs text-slate-500 text-center">
              No verified payment transactions recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {payments.map((p) => (
                <div key={p.id} className="px-5 py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {p.planId.toUpperCase()} ({p.billingCycle}) · {p.method}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">{p.paymentId}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold tabular-nums">{formatInr(p.amount)}</div>
                    <div className="text-emerald-500 text-[11px] capitalize">{p.status}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {isAdmin && (
          <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-3 border border-violet-500/30">
            <div className="text-xs font-mono uppercase text-violet-500 flex items-center gap-1.5">
              <Shield className="w-4 h-4" /> Admin Gateway Config Checklist
            </div>
            <div className="text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
              <div>Razorpay Mode: <strong className="uppercase">{config?.mode || 'checking'}</strong></div>
              <div>Order API Ready: <strong>{config?.razorpayConfigured ? 'Yes' : 'No'}</strong></div>
              <div>Webhook Secret: <strong>{config?.webhookConfigured ? 'Configured' : 'Missing'}</strong></div>
              <div>Merchant UPI QR: <strong>{config?.upiConfigured ? 'Configured' : 'Missing'}</strong></div>
              {config && config.missingKeys.length > 0 && (
                <div className="pt-2 text-[11px] text-amber-500 font-mono">
                  Missing server secrets: {config.missingKeys.join(', ')}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
