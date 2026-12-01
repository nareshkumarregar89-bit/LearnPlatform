import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  CheckCircle2,
  Clock,
  XCircle,
  CreditCard,
  AlertCircle,
} from 'lucide-react';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getUserOrders, ORDER_STATUS } from '../../services/ordersService';
import { formatCurrency } from '../../utils/formatters';

const STATUS_BADGE = {
  [ORDER_STATUS.COMPLETED]: {
    classes: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    icon: CheckCircle2,
    label: 'Completed (Unlocked)',
  },
  [ORDER_STATUS.PENDING]: {
    classes: 'text-amber-700 bg-amber-50 border-amber-200',
    icon: Clock,
    label: 'Pending Verification',
  },
  [ORDER_STATUS.REJECTED]: {
    classes: 'text-red-700 bg-red-50 border-red-200',
    icon: XCircle,
    label: 'Rejected',
  },
};

export const OrdersPage = () => {
  const { currentUser, userProfile } = useAuth();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const userId = currentUser?.uid || userProfile?.uid;
        if (!userId) {
          setOrders([]);
          return;
        }
        const userOrders = await getUserOrders(userId);
        setOrders(userOrders);
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [currentUser, userProfile]);

  const handleDownloadInvoice = (orderId) => {
    showToast(`Order reference ${orderId} copied to view/print.`, 'info');
  };

  if (loading) {
    return <LoadingState message="Loading your transaction history..." className="min-h-[40vh]" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Order & Transaction History ({orders.length})
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Track your UPI payment verification status and purchased study materials.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="No transactions yet"
          description="Your orders and UPI payment verification statuses will appear here once you purchase notes or courses."
          actionLabel="Explore Notes"
          onAction={() => (window.location.href = '/notes')}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => {
            const badge = STATUS_BADGE[ord.status] || STATUS_BADGE[ORDER_STATUS.COMPLETED];
            const StatusIcon = badge.icon;
            const utrDisplay = ord.utr || ord.paymentId;

            return (
              <div
                key={ord.docId || ord.id}
                className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-slate-900">
                      {ord.orderNumber || ord.id}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500">{ord.date}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-700 font-medium flex items-center gap-1">
                      <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{ord.paymentMethod}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded border ${badge.classes}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      {badge.label}
                    </span>
                    {ord.status === ORDER_STATUS.COMPLETED && (
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(ord.orderNumber || ord.id)}
                        className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold underline cursor-pointer ml-2"
                      >
                        Receipt
                      </button>
                    )}
                  </div>
                </div>

                {utrDisplay && (
                  <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
                    <span className="text-slate-400 font-medium">UTR / Ref ID:</span>
                    <code className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                      {utrDisplay}
                    </code>
                  </div>
                )}

                {ord.status === ORDER_STATUS.PENDING && (
                  <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-start gap-2">
                    <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      Your UPI payment is awaiting admin verification. Purchased items will unlock automatically in your dashboard as soon as approved.
                    </span>
                  </div>
                )}

                {ord.status === ORDER_STATUS.REJECTED && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block">Verification Rejected</strong>
                      <span>{ord.rejectionReason || 'UTR could not be verified. Please contact support or reorder with a valid UTR.'}</span>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5 text-xs text-slate-700">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                    Requested Content:
                  </span>
                  <ul className="list-disc list-inside space-y-0.5">
                    {ord.items &&
                      ord.items.map((it, i) => (
                        <li key={i} className="font-medium text-slate-800">
                          {it}
                        </li>
                      ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500">Total Amount:</span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {formatCurrency(ord.total)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
