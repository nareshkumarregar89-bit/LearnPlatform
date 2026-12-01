import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Clock,
  FileText,
  Video,
  QrCode,
} from 'lucide-react';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import UpiCheckoutModal from '../../components/checkout/UpiCheckoutModal';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

export const CartPage = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    removeFromCart,
    clearCart,
    subtotal,
    total,
  } = useCart();

  const { currentUser, userProfile } = useAuth();
  const { showToast } = useToast();

  const [upiModalOpen, setUpiModalOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);

  const handleInitiateCheckout = () => {
    if (!currentUser) {
      showToast('Please log in to your account first so your notes are linked to your profile.', 'info');
      navigate('/login?redirect=/cart');
      return;
    }

    setUpiModalOpen(true);
  };

  const handleUpiOrderSubmitted = (order) => {
    setUpiModalOpen(false);
    setSubmittedOrder(order);
    clearCart();
    setCheckoutModalOpen(true);
    showToast('Order submitted! Access will unlock once the admin verifies your UTR.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Shopping Cart ({cartItems.length})
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Review your selected study notes and video courses before proceeding.
        </p>
      </div>

      {cartItems.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="You haven't added any study notes or video courses yet. Discover high-yield materials in our catalog."
          actionLabel="Browse Study Notes"
          onAction={() => navigate('/notes')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Cart Items List (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs divide-y divide-slate-100 overflow-hidden">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    {/* Visual Thumbnail */}
                    <div className={`w-12 h-12 rounded-lg ${
                      item.type === 'course' ? 'bg-slate-800' : `bg-gradient-to-br ${item.coverColor}`
                    } flex items-center justify-center text-white shrink-0 shadow-2xs`}>
                      {item.type === 'course' ? (
                        <Video className="w-5 h-5" />
                      ) : (
                        <FileText className="w-5 h-5" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                        {item.type === 'course' ? 'Video Course' : 'PDF Study Material'}
                      </span>
                      <Link
                        to={item.type === 'course' ? `/courses/${item.id}` : `/notes/${item.id}`}
                        className="block font-bold text-slate-900 hover:text-indigo-600 transition-colors text-sm sm:text-base leading-snug"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {item.category} • Lifetime Access
                      </p>
                    </div>
                  </div>

                  {/* Price & Delete Button */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 pt-2 sm:pt-0 border-t sm:border-0 border-slate-100">
                    <span className="font-extrabold text-slate-900 text-base">
                      {formatCurrency(item.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1 transition-colors cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <Link to="/notes" className="hover:text-indigo-600 transition-colors">
                ← Continue browsing notes
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="hover:text-red-600 transition-colors cursor-pointer"
              >
                Clear all items
              </button>
            </div>
          </div>

          {/* Cart Summary Card (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-5">
              <h3 className="font-bold text-slate-900 text-base pb-3 border-b border-slate-100">
                Order Summary
              </h3>

              {/* Price Breakdown */}
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Platform Access</span>
                  <span className="text-emerald-700 font-medium">Lifetime (No extra fee)</span>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-base font-extrabold text-slate-900">
                  <span>Total Amount</span>
                  <span className="text-indigo-600">{formatCurrency(total)}</span>
                </div>
              </div>

              {/* Direct UPI Checkout CTA */}
              <Button
                size="lg"
                onClick={handleInitiateCheckout}
                className="w-full font-bold shadow-xs flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700"
              >
                <QrCode className="w-4 h-4" />
                <span>Pay via UPI ({formatCurrency(total)})</span>
                <ArrowRight className="w-4 h-4" />
              </Button>

              {/* Trust Badges */}
              <div className="pt-2 text-[11px] text-slate-500 space-y-2 text-center">
                <div className="flex items-center justify-center gap-1.5 text-emerald-700 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Direct UPI Payment • Zero Extra Fees</span>
                </div>
                <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400">
                  <span>GPay</span>
                  <span>•</span>
                  <span>PhonePe</span>
                  <span>•</span>
                  <span>Paytm</span>
                  <span>•</span>
                  <span>BHIM UPI</span>
                </div>
                <p className="text-[10px] text-slate-500 pt-1">
                  🔒 Submit your 12-digit UTR after paying; access unlocks in your dashboard once verified.
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Direct UPI QR & UTR Modal */}
      <UpiCheckoutModal
        isOpen={upiModalOpen}
        onClose={() => setUpiModalOpen(false)}
        totalAmount={total}
        items={cartItems}
        currentUser={currentUser}
        userProfile={userProfile}
        onOrderSubmitted={handleUpiOrderSubmitted}
      />

      {/* Order Submitted Modal (Pending Admin UTR Verification) */}
      <Modal
        isOpen={checkoutModalOpen}
        onClose={() => {
          setCheckoutModalOpen(false);
          setSubmittedOrder(null);
        }}
        title="Payment Submitted — Verification Pending"
        maxWidth="max-w-lg"
      >
        <div className="space-y-5 text-center py-2">
          <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
            <Clock className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <h4 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Order Received! Waiting for UTR Verification
            </h4>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              We received your UPI payment details for <strong className="text-slate-900">{formatCurrency(submittedOrder?.totalAmount ?? total)}</strong>. Your notes & courses will unlock automatically as soon as the admin confirms your UTR.
            </p>
          </div>

          {submittedOrder && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-left space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Order Number:</span>
                <span className="font-mono font-bold text-slate-900">{submittedOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Submitted UTR:</span>
                <span className="font-mono font-bold text-indigo-700">{submittedOrder.utr}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Status:</span>
                <span className="font-bold text-amber-700">{submittedOrder.status}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Items Requested:</span>
                <span className="font-bold text-slate-900">{submittedOrder.items?.length || 1} material(s)</span>
              </div>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setCheckoutModalOpen(false);
                navigate('/notes');
              }}
            >
              Browse More Notes
            </Button>

            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                setCheckoutModalOpen(false);
                navigate('/dashboard/orders');
              }}
              className="font-bold shadow-xs"
            >
              Track Verification Status →
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default CartPage;
