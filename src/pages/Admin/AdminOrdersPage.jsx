import React, { useState, useEffect, useMemo } from 'react';
import {
  ShoppingCart,
  CheckCircle2,
  Clock,
  XCircle,
  Copy,
  Check,
  AlertTriangle,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Search,
} from 'lucide-react';
import Button from '../../components/common/Button';
import LoadingState from '../../components/common/LoadingState';
import Modal from '../../components/common/Modal';
import {
  getAllOrders,
  approveUpiOrder,
  rejectUpiOrder,
  revokeUpiOrder,
  ORDER_STATUS,
} from '../../services/ordersService';
import { getUpiSettings, saveUpiSettings } from '../../services/paymentService';
import { isFirebaseConfigured } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

const FILTER_TABS = [
  { key: 'ALL', label: 'All Orders' },
  { key: ORDER_STATUS.PENDING, label: 'Pending Verification' },
  { key: ORDER_STATUS.COMPLETED, label: 'Approved' },
  { key: ORDER_STATUS.REJECTED, label: 'Rejected' },
];

const REJECT_PRESETS = [
  'Payment not received in bank / UPI app',
  'Invalid or mismatched 12-digit UTR',
  'Paid amount does not match order total',
];

export const AdminOrdersPage = () => {
  const { currentUser, userProfile } = useAuth();
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [processingId, setProcessingId] = useState(null);
  const [copiedUtrId, setCopiedUtrId] = useState(null);

  // UPI Settings form state
  const [upiId, setUpiId] = useState('');
  const [payeeName, setPayeeName] = useState('LearnPlatform');
  const [upiConfigured, setUpiConfigured] = useState(false);
  const [savingUpi, setSavingUpi] = useState(false);

  // Approve / Reject / Revoke Modal states
  const [approveModalOrder, setApproveModalOrder] = useState(null);
  const [rejectModalOrder, setRejectModalOrder] = useState(null);
  const [revokeModalOrder, setRevokeModalOrder] = useState(null);
  const [rejectReason, setRejectReason] = useState(REJECT_PRESETS[0]);
  const [revokeReason, setRevokeReason] = useState('Payment reversed / disputed');

  const loadData = async () => {
    setLoading(true);
    try {
      const [allOrders, upiConfig] = await Promise.all([
        getAllOrders(),
        getUpiSettings(),
      ]);
      setOrders(allOrders);
      setUpiId(upiConfig.upiId || '');
      setPayeeName(upiConfig.payeeName || 'LearnPlatform');
      setUpiConfigured(upiConfig.isConfigured);
    } catch (err) {
      console.error('Error loading admin orders:', err);
      showToast('Could not load orders: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    if (import.meta.env.DEV && !isFirebaseConfigured) {
      const handleStorageSync = (e) => {
        if (e.key === 'learnplatform_all_demo_orders' || e.key === 'learnplatform_upi_settings') {
          loadData();
        }
      };
      window.addEventListener('storage', handleStorageSync);
      return () => window.removeEventListener('storage', handleStorageSync);
    }
  }, []);

  const handleSaveUpiSettings = async (e) => {
    e.preventDefault();
    setSavingUpi(true);
    try {
      const saved = await saveUpiSettings({
        upiId,
        payeeName,
        updatedBy: currentUser?.email || userProfile?.email || 'admin',
      });
      setUpiId(saved.upiId);
      setPayeeName(saved.payeeName);
      setUpiConfigured(saved.isConfigured);
      showToast('UPI Payment Settings saved successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not save UPI settings.', 'error');
    } finally {
      setSavingUpi(false);
    }
  };

  const handleApprove = async (order) => {
    const orderKey = order.docId || order.id;
    setProcessingId(orderKey);
    try {
      await approveUpiOrder({
        orderId: orderKey,
        adminUid: currentUser?.uid,
        adminEmail: currentUser?.email || userProfile?.email,
      });
      setOrders((prev) =>
        prev.map((o) =>
          (o.docId || o.id) === orderKey
            ? { ...o, status: ORDER_STATUS.COMPLETED, rejectionReason: '' }
            : o
        )
      );
      setApproveModalOrder(null);
      showToast(
        `Order ${order.orderNumber} approved & materials unlocked for ${order.userEmail || order.userName}!`,
        'success'
      );
    } catch (err) {
      console.error('Approve order error:', err);
      showToast('Could not approve order: ' + err.message, 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleConfirmRevoke = async (e) => {
    e.preventDefault();
    if (!revokeModalOrder) return;

    const orderId = revokeModalOrder.docId || revokeModalOrder.id;
    setProcessingId(orderId);
    try {
      await revokeUpiOrder({
        orderId,
        reason: revokeReason,
        adminUid: currentUser?.uid,
        adminEmail: currentUser?.email || userProfile?.email,
      });
      setOrders((prev) =>
        prev.map((o) =>
          (o.docId || o.id) === orderId
            ? { ...o, status: ORDER_STATUS.REJECTED, rejectionReason: revokeReason }
            : o
        )
      );
      showToast(`Access revoked for order ${revokeModalOrder.orderNumber}.`, 'info');
      setRevokeModalOrder(null);
    } catch (err) {
      console.error('Revoke order error:', err);
      showToast('Could not revoke access: ' + err.message, 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModalOrder) return;

    const orderId = rejectModalOrder.docId || rejectModalOrder.id;
    setProcessingId(orderId);
    try {
      await rejectUpiOrder({
        orderId,
        reason: rejectReason,
        adminUid: currentUser?.uid,
        adminEmail: currentUser?.email || userProfile?.email,
      });
      setOrders((prev) =>
        prev.map((o) =>
          (o.docId || o.id) === orderId
            ? { ...o, status: ORDER_STATUS.REJECTED, rejectionReason: rejectReason }
            : o
        )
      );
      showToast(`Order ${rejectModalOrder.orderNumber} marked as Rejected.`, 'info');
      setRejectModalOrder(null);
    } catch (err) {
      console.error('Reject order error:', err);
      showToast('Could not reject order: ' + err.message, 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleCopyUtr = async (order) => {
    if (!order.utr) return;
    try {
      await navigator.clipboard.writeText(order.utr);
      setCopiedUtrId(order.docId || order.id);
      setTimeout(() => setCopiedUtrId(null), 1500);
    } catch {
      showToast('Could not copy UTR.', 'error');
    }
  };

  // Detect duplicate 12-digit UTRs across non-rejected orders
  const utrFrequency = useMemo(() => {
    const counts = new Map();
    orders.forEach((o) => {
      if (o.utr && o.utr !== 'FREE_COUPON' && o.status !== ORDER_STATUS.REJECTED) {
        counts.set(o.utr, (counts.get(o.utr) || 0) + 1);
      }
    });
    return counts;
  }, [orders]);

  const stats = useMemo(() => {
    let pending = 0;
    let completed = 0;
    let rejected = 0;
    let verifiedRevenue = 0;

    orders.forEach((o) => {
      if (o.status === ORDER_STATUS.PENDING) pending += 1;
      else if (o.status === ORDER_STATUS.COMPLETED) {
        completed += 1;
        verifiedRevenue += Number(o.totalAmount || 0);
      } else if (o.status === ORDER_STATUS.REJECTED) {
        rejected += 1;
      }
    });

    return { pending, completed, rejected, verifiedRevenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (activeTab !== 'ALL' && o.status !== activeTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        o.orderNumber?.toLowerCase().includes(q) ||
        o.userEmail?.toLowerCase().includes(q) ||
        o.userName?.toLowerCase().includes(q) ||
        o.utr?.toLowerCase().includes(q) ||
        o.items?.some((it) => it.title?.toLowerCase().includes(q))
      );
    });
  }, [orders, activeTab, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Student Orders & UPI Verification ({orders.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure your receiving UPI ID, verify student UTR numbers, and unlock purchased courses/notes.
          </p>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={loadData}
          icon={RefreshCw}
          disabled={loading}
        >
          Refresh Orders
        </Button>
      </div>

      {!isFirebaseConfigured && (
        <div
          className={`p-4 border rounded-xl flex items-start gap-3 text-xs ${
            import.meta.env.DEV
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <AlertTriangle
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              import.meta.env.DEV ? 'text-amber-600' : 'text-red-600'
            }`}
          />
          <div className="space-y-1">
            <strong className="font-bold block">
              {import.meta.env.DEV
                ? 'Local Demo Preview Mode (Firebase Not Configured Yet)'
                : 'Firebase Not Configured Yet'}
            </strong>
            <p className="leading-relaxed">
              {import.meta.env.DEV
                ? 'You can test UPI checkout, UTR submission, and Order Approval locally on this browser right now. Add your real Firebase keys in '
                : 'Add your real Firebase keys in '}
              <code
                className={`font-mono px-1 rounded ${
                  import.meta.env.DEV ? 'bg-amber-100' : 'bg-red-100'
                }`}
              >
                .env
              </code>{' '}
              (and Vercel Environment Variables) before accepting real-money UPI orders.
            </p>
          </div>
        </div>
      )}

      {/* UPI Receiving Settings Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Your Receiving UPI ID Settings
            </h3>
          </div>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded border self-start sm:self-auto ${
              upiConfigured
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            {upiConfigured ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                Active for Checkout
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5" />
                Setup Required for Real Payments
              </>
            )}
          </span>
        </div>

        <form onSubmit={handleSaveUpiSettings} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Merchant / Personal UPI ID *
            </label>
            <input
              type="text"
              placeholder="e.g. yourname@okicici or 9876543210@ybl"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-indigo-600"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Payee Display Name *
            </label>
            <input
              type="text"
              placeholder="e.g. LearnPlatform Academy"
              value={payeeName}
              onChange={(e) => setPayeeName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
            />
          </div>

          <div className="sm:col-span-3">
            <Button
              type="submit"
              size="sm"
              isLoading={savingUpi}
              className="w-full font-bold py-2"
            >
              Save UPI Settings
            </Button>
          </div>
        </form>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-amber-200/80 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Pending Review</span>
          <p className="text-2xl font-black text-amber-600">{stats.pending}</p>
          <span className="text-[11px] text-amber-700 font-medium">Awaiting UTR check</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Verified Revenue</span>
          <p className="text-2xl font-black text-emerald-600">
            {stats.verifiedRevenue === 0 ? '₹0' : formatCurrency(stats.verifiedRevenue)}
          </p>
          <span className="text-[11px] text-slate-500">From approved orders</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Approved Orders</span>
          <p className="text-2xl font-black text-slate-900">{stats.completed}</p>
          <span className="text-[11px] text-emerald-700 font-medium">Access unlocked</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Rejected</span>
          <p className="text-2xl font-black text-slate-700">{stats.rejected}</p>
          <span className="text-[11px] text-slate-400">Invalid / unreceived</span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
              {tab.key === ORDER_STATUS.PENDING && stats.pending > 0 && (
                <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold">
                  {stats.pending}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search UTR, Order #, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
          />
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <LoadingState message="Loading student orders..." className="min-h-[30vh]" />
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-12 text-center space-y-2">
          <ShoppingCart className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-800">No matching orders found</p>
          <p className="text-xs text-slate-500">
            When students pay via UPI and submit their 12-digit UTR, orders will appear here for approval.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const orderKey = order.docId || order.id;
            const isDuplicateUtr =
              order.utr &&
              order.utr !== 'FREE_COUPON' &&
              (utrFrequency.get(order.utr) || 0) > 1;
            const isPending = order.status === ORDER_STATUS.PENDING;
            const isCompleted = order.status === ORDER_STATUS.COMPLETED;
            const isRejected = order.status === ORDER_STATUS.REJECTED;
            const isBusy = processingId === orderKey;

            return (
              <div
                key={orderKey}
                className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-slate-900">
                      {order.orderNumber}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-500">{order.date}</span>
                    <span className="text-slate-300">•</span>
                    <span className="font-semibold text-slate-800">
                      {order.userName} ({order.userEmail})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-slate-900">
                      {formatCurrency(order.totalAmount)}
                    </span>
                    {isPending && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        <Clock className="w-3 h-3" />
                        Pending Verification
                      </span>
                    )}
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Approved
                      </span>
                    )}
                    {isRejected && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
                        <XCircle className="w-3 h-3" />
                        Rejected
                      </span>
                    )}
                  </div>
                </div>

                {/* UTR & Items */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      UPI Payment Details
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-slate-500">UTR:</span>
                      <code className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        {order.utr || 'N/A'}
                      </code>
                      {order.utr && (
                        <button
                          type="button"
                          onClick={() => handleCopyUtr(order)}
                          className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-semibold cursor-pointer"
                        >
                          {copiedUtrId === orderKey ? (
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
                      )}
                      {isDuplicateUtr && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-200">
                          <AlertTriangle className="w-3 h-3" />
                          Duplicate UTR!
                        </span>
                      )}
                    </div>
                    {order.payerUpiId && (
                      <p className="text-slate-500">
                        Student UPI ID: <code className="font-mono text-slate-800">{order.payerUpiId}</code>
                      </p>
                    )}
                    {order.upiIdPaidTo && (
                      <p className="text-slate-500">
                        Paid To: <code className="font-mono text-slate-700">{order.upiIdPaidTo}</code>
                      </p>
                    )}
                    {isRejected && order.rejectionReason && (
                      <p className="text-red-700 bg-red-50 border border-red-200 rounded px-2.5 py-1.5 mt-1">
                        Reason: {order.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Ordered Items ({order.items?.length || 0})
                    </span>
                    <ul className="space-y-1">
                      {order.items?.map((item, idx) => (
                        <li key={idx} className="flex items-center justify-between text-slate-700">
                          <span className="truncate pr-2">
                            <span className="text-[10px] uppercase font-bold text-indigo-600 mr-1.5">
                              [{item.type === 'course' ? 'Course' : 'Note'}]
                            </span>
                            {item.title}
                          </span>
                          <span className="font-semibold text-slate-900 shrink-0">
                            {formatCurrency(item.price)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {order.discount > 0 && (
                      <div className="flex items-center justify-between text-[11px] text-emerald-700 pt-1 border-t border-slate-100">
                        <span>Coupon Applied {order.coupon ? `(${order.coupon})` : ''}</span>
                        <span className="font-semibold">- {formatCurrency(order.discount)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
                  {isPending && (
                    <Button
                      size="sm"
                      variant="outlineDanger"
                      disabled={isBusy}
                      onClick={() => {
                        setRejectModalOrder(order);
                        setRejectReason(REJECT_PRESETS[0]);
                      }}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </Button>
                  )}

                  {(isPending || isRejected) && (
                    <Button
                      size="sm"
                      variant="success"
                      isLoading={isBusy}
                      onClick={() => setApproveModalOrder(order)}
                      className="font-bold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isRejected ? 'Re-Approve & Unlock' : 'Approve & Unlock Access'}</span>
                    </Button>
                  )}

                  {isCompleted && (
                    <Button
                      size="sm"
                      variant="outlineDanger"
                      disabled={isBusy}
                      onClick={() => {
                        setRevokeModalOrder(order);
                        setRevokeReason('Payment reversed / access revoked by admin');
                      }}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Revoke Access</span>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Approve Confirmation Modal */}
      <Modal
        isOpen={Boolean(approveModalOrder)}
        onClose={() => setApproveModalOrder(null)}
        title="Confirm UTR & Unlock Access"
        subtitle={approveModalOrder ? `Order ${approveModalOrder.orderNumber}` : ''}
        maxWidth="max-w-md"
      >
        {approveModalOrder && (
          <div className="space-y-4">
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 space-y-1.5">
              <div className="flex justify-between">
                <span>Student:</span>
                <strong className="truncate max-w-[220px]">
                  {approveModalOrder.userName} ({approveModalOrder.userEmail})
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Amount to Verify:</span>
                <strong className="text-sm">{formatCurrency(approveModalOrder.totalAmount)}</strong>
              </div>
              <div className="flex justify-between">
                <span>UTR / Ref ID:</span>
                <code className="font-mono font-bold">{approveModalOrder.utr || 'N/A'}</code>
              </div>
              <div className="flex justify-between">
                <span>Items to Unlock:</span>
                <strong>{approveModalOrder.items?.length || 0} material(s)</strong>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Confirm only after checking your UPI / bank app to ensure{' '}
              <strong>{formatCurrency(approveModalOrder.totalAmount)}</strong> was received against UTR{' '}
              <code className="font-mono font-bold">{approveModalOrder.utr || 'N/A'}</code>.
            </p>

            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setApproveModalOrder(null)}
                disabled={Boolean(processingId)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="success"
                isLoading={Boolean(processingId)}
                onClick={() => handleApprove(approveModalOrder)}
                className="font-bold"
              >
                Confirm & Unlock
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Order Modal */}
      <Modal
        isOpen={Boolean(rejectModalOrder)}
        onClose={() => setRejectModalOrder(null)}
        title="Reject UPI Payment"
        subtitle={rejectModalOrder ? `Order ${rejectModalOrder.orderNumber}` : ''}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-800">
              Select or enter rejection reason (shown to student)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {REJECT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRejectReason(preset)}
                  className={`text-[11px] px-2.5 py-1 rounded-md border cursor-pointer ${
                    rejectReason === preset
                      ? 'bg-red-50 border-red-300 text-red-800 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setRejectModalOrder(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              variant="danger"
              isLoading={Boolean(processingId)}
            >
              Confirm Reject
            </Button>
          </div>
        </form>
      </Modal>

      {/* Revoke Access Modal */}
      <Modal
        isOpen={Boolean(revokeModalOrder)}
        onClose={() => setRevokeModalOrder(null)}
        title="Revoke Course / Note Access"
        subtitle={revokeModalOrder ? `Order ${revokeModalOrder.orderNumber}` : ''}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmRevoke} className="space-y-4">
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
            This marks the order as Rejected and removes access to items from this order unless unlocked by another approved order.
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Revocation Reason
            </label>
            <textarea
              rows={3}
              required
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-red-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setRevokeModalOrder(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              variant="danger"
              isLoading={Boolean(processingId)}
            >
              Revoke Access
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminOrdersPage;
