import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Copy,
  Check,
  Smartphone,
  ShieldCheck,
  AlertCircle,
  Loader2,
  ArrowRight,
  Info,
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import {
  getUpiSettings,
  buildUpiIntentUrl,
  generateUpiQrDataUrl,
  isValidUtr,
  normalizeUtr,
} from '../../services/paymentService';
import { createUpiOrder, generateOrderNumber } from '../../services/ordersService';
import { isFirebaseConfigured } from '../../services/firebase';
import { formatCurrency } from '../../utils/formatters';

export const UpiCheckoutModal = ({
  isOpen,
  onClose,
  totalAmount,
  items = [],
  coupon = null,
  currentUser,
  userProfile,
  onOrderSubmitted,
}) => {
  const [orderNumber, setOrderNumber] = useState('');
  const [upiSettings, setUpiSettings] = useState({
    upiId: '',
    payeeName: 'LearnPlatform',
    isConfigured: false,
  });
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [upiIntentUrl, setUpiIntentUrl] = useState('');
  const [loadingSetup, setLoadingSetup] = useState(true);

  const [utrInput, setUtrInput] = useState('');
  const [payerUpiId, setPayerUpiId] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isFreeOrder = Number(totalAmount) <= 0;
  const isLocalDemo = import.meta.env.DEV && !isFirebaseConfigured;
  const effectiveUpiId = upiSettings.isConfigured
    ? upiSettings.upiId
    : isLocalDemo
      ? 'demo@upi'
      : '';
  const canAcceptUpiPayment =
    (isFirebaseConfigured || isLocalDemo) && (isFreeOrder || Boolean(effectiveUpiId));

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    const initCheckout = async () => {
      setLoadingSetup(true);
      setErrorMsg('');
      setUtrInput('');
      setPayerUpiId('');
      setCopiedUpi(false);

      const newOrderNo = generateOrderNumber();
      setOrderNumber(newOrderNo);

      try {
        const settings = await getUpiSettings();
        if (cancelled) return;
        setUpiSettings(settings);

        const targetUpiId = settings.isConfigured
          ? settings.upiId
          : isLocalDemo
            ? 'demo@upi'
            : '';

        if ((isFirebaseConfigured || isLocalDemo) && Number(totalAmount) > 0 && targetUpiId) {
          const intent = buildUpiIntentUrl({
            upiId: targetUpiId,
            payeeName: settings.payeeName,
            amount: totalAmount,
            orderNumber: newOrderNo,
            note: `Order ${newOrderNo}`,
          });
          const dataUrl = await generateUpiQrDataUrl(intent);
          if (cancelled) return;
          setUpiIntentUrl(intent);
          setQrDataUrl(dataUrl);
        } else {
          setUpiIntentUrl('');
          setQrDataUrl('');
        }
      } catch (err) {
        console.error('Error initializing UPI checkout:', err);
        if (!cancelled) {
          setErrorMsg('Could not generate UPI QR code. Please try again.');
        }
      } finally {
        if (!cancelled) setLoadingSetup(false);
      }
    };

    initCheckout();
    return () => {
      cancelled = true;
    };
  }, [isOpen, totalAmount]);

  const handleCopyUpiId = async () => {
    if (!effectiveUpiId) return;
    try {
      await navigator.clipboard.writeText(effectiveUpiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      setErrorMsg('Could not copy automatically. Please copy the UPI ID manually.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!canAcceptUpiPayment) {
      setErrorMsg('Merchant UPI ID is not configured yet.');
      return;
    }

    const cleanUtr = normalizeUtr(utrInput);
    if (!isFreeOrder && !isValidUtr(cleanUtr)) {
      setErrorMsg('Please enter the exact 12-digit UTR / UPI Reference Number (digits only).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createUpiOrder({
        orderNumber,
        userId: currentUser?.uid,
        userEmail: currentUser?.email || userProfile?.email || '',
        userName: currentUser?.displayName || userProfile?.name || 'Student',
        items,
        coupon,
        utr: cleanUtr,
        payerUpiId,
        upiIdPaidTo: effectiveUpiId,
      });
      onOrderSubmitted(res.order);
    } catch (err) {
      console.error('Submit UTR order error:', err);
      setErrorMsg(err.message || 'Could not submit order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={submitting ? () => {} : onClose}
      title={isFreeOrder ? 'Complete Free Order' : 'Pay via UPI & Submit UTR'}
      subtitle={orderNumber ? `Order Reference: ${orderNumber}` : ''}
      maxWidth="max-w-lg"
    >
      {loadingSetup ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
          <span>Generating your UPI payment QR code...</span>
        </div>
      ) : !canAcceptUpiPayment ? (
        <div className="space-y-4 py-2">
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-xs text-red-800">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="block font-bold">
                {!isFirebaseConfigured
                  ? 'Firebase Configuration Required'
                  : 'Merchant UPI ID Not Configured'}
              </strong>
              <p className="leading-relaxed">
                {!isFirebaseConfigured ? (
                  <>
                    Please add your real Firebase credentials to{' '}
                    <code className="font-mono bg-red-100 px-1 rounded">.env</code> (and Vercel
                    Environment Variables) before accepting real UPI orders.
                  </>
                ) : (
                  <>
                    Payments cannot be accepted until the administrator sets a valid UPI ID in{' '}
                    <strong>Admin Portal → Student Orders → UPI Settings</strong> or via{' '}
                    <code className="font-mono bg-red-100 px-1 rounded">VITE_UPI_ID</code>.
                  </>
                )}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {isLocalDemo && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Local Demo Mode:</strong> Orders are stored in this browser for testing.
                {!upiSettings.isConfigured && (
                  <>
                    {' '}
                    Using preview UPI ID (<code className="font-mono">demo@upi</code>) — you can set your own in Admin → Student Orders.
                  </>
                )}{' '}
                Add Firebase keys in <code className="font-mono">.env</code> before accepting real money.
              </span>
            </div>
          )}

          {/* Amount Header */}
          <div className="p-3.5 bg-indigo-50/70 border border-indigo-200/80 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] text-indigo-700 font-semibold block">
                Total Payable Amount
              </span>
              <span className="text-xl font-black text-slate-900">
                {formatCurrency(totalAmount)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-500 block">Items</span>
              <span className="text-xs font-bold text-slate-800">
                {items.length} material(s)
              </span>
            </div>
          </div>

          {!isFreeOrder && (
            <>
              {/* Step 1: QR & UPI Details */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-indigo-600" />
                    Step 1: Scan QR or Pay via UPI App
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                    0% Gateway Fee
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {qrDataUrl && (
                    <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-2xs shrink-0">
                      <img
                        src={qrDataUrl}
                        alt="UPI Payment QR Code"
                        className="w-40 h-40 object-contain"
                      />
                    </div>
                  )}

                  <div className="flex-1 w-full space-y-3 text-xs">
                    <div>
                      <span className="text-[11px] text-slate-500 block">Payee Name</span>
                      <strong className="text-slate-900">{upiSettings.payeeName}</strong>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-500 block mb-1">UPI ID</span>
                      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
                        <code className="font-mono text-slate-900 font-semibold truncate flex-1">
                          {effectiveUpiId}
                        </code>
                        <button
                          type="button"
                          onClick={handleCopyUpiId}
                          className="text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          {copiedUpi ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {upiIntentUrl && (
                      <div className="space-y-1">
                        <a
                          href={upiIntentUrl}
                          className="inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Open UPI App (Mobile)</span>
                        </a>
                        <p className="text-[10px] text-slate-400 text-center">
                          Works on phones with GPay / PhonePe / Paytm. On PC, scan the QR.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 2: UTR Input */}
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="utr-input"
                    className="block text-xs font-bold text-slate-900 mb-1"
                  >
                    Step 2: Enter 12-Digit UTR / UPI Reference Number *
                  </label>
                  <input
                    id="utr-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={16}
                    required
                    placeholder="e.g. 432198765432"
                    value={utrInput}
                    onChange={(e) => {
                      setUtrInput(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-600"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    After paying in GPay, PhonePe, Paytm, or BHIM, copy the 12-digit <strong>UTR / UPI Ref ID</strong> from your receipt.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="payer-upi-input"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Your UPI ID (Optional — helps faster verification)
                  </label>
                  <input
                    id="payer-upi-input"
                    type="text"
                    placeholder="e.g. student@okicici"
                    value={payerUpiId}
                    onChange={(e) => setPayerUpiId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>
            </>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="pt-1 space-y-3">
            <Button
              type="submit"
              size="lg"
              isLoading={submitting}
              className="w-full font-bold bg-indigo-600 hover:bg-indigo-700"
            >
              <span>
                {isFreeOrder ? 'Submit Free Order' : 'Submit UTR & Request Access'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Button>

            <p className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                Admin verifies your UTR and unlocks your materials in your dashboard.
              </span>
            </p>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default UpiCheckoutModal;
