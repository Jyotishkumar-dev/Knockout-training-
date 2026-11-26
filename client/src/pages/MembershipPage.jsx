import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, AlertCircle, Loader2, ShieldCheck, X } from 'lucide-react';
import Button from '../components/Button';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function MembershipPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Order initialization state
  const [orderProcessingId, setOrderProcessingId] = useState(null);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [orderError, setOrderError] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fetchPlans = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/plans');
      if (response.data?.success && Array.isArray(response.data.data)) {
        setPlans(response.data.data);
      } else {
        setPlans([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load membership plans. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleSelectPlan = async (plan) => {
    setOrderError('');

    // If visitor is not authenticated, redirect to login with intent
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setOrderProcessingId(plan._id);
    try {
      const res = await api.post('/orders/create', { planId: plan._id });
      if (res.data?.success && res.data.order) {
        setCreatedOrder(res.data.order);
      } else {
        setOrderError(res.data?.message || 'Failed to initialize order.');
      }
    } catch (err) {
      setOrderError(
        err.response?.data?.message || 'An error occurred while creating your order.'
      );
    } finally {
      setOrderProcessingId(null);
    }
  };

  return (
    <div className="w-full flex flex-col">
      {/* Header Banner */}
      <section className="relative w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin pt-space-xl pb-space-2xl text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded bg-surface-container-high mb-space-md border border-surface-container-highest">
          <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
          <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
            2024 ATHLETIC ADMISSIONS OPEN
          </span>
        </div>

        <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl uppercase tracking-tight text-on-surface max-w-4xl font-bold">
          INVEST IN YOUR <span className="text-primary-container">STRENGTH.</span>
        </h1>
        <p className="font-sans text-base sm:text-lg text-on-surface-variant max-w-2xl mt-space-sm">
          Transparent, flexible memberships. No hidden lock-ins. Pure athletic commitment.
        </p>

        {/* Key Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter w-full max-w-4xl mt-space-2xl p-space-md bg-surface-container rounded-lg border border-surface-container-high">
          <div className="flex flex-col items-center justify-center p-space-sm text-center">
            <span className="font-heading text-2xl md:text-3xl font-bold text-on-surface">
              22,000<span className="text-primary-container text-base ml-1">SQ FT</span>
            </span>
            <span className="font-heading text-[11px] uppercase text-on-surface-variant tracking-wider mt-1">
              Arena Floor
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-space-sm text-center">
            <span className="font-heading text-2xl md:text-3xl font-bold text-on-surface">
              1 : 4
            </span>
            <span className="font-heading text-[11px] uppercase text-on-surface-variant tracking-wider mt-1">
              Coach-to-Athlete
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-space-sm text-center">
            <span className="font-heading text-2xl md:text-3xl font-bold text-on-surface">
              3&deg;C / 90&deg;C
            </span>
            <span className="font-heading text-[11px] uppercase text-on-surface-variant tracking-wider mt-1">
              Contrast Therapy
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-space-sm text-center">
            <span className="font-heading text-2xl md:text-3xl font-bold text-primary-container">
              0%
            </span>
            <span className="font-heading text-[11px] uppercase text-on-surface-variant tracking-wider mt-1">
              Hidden Fees
            </span>
          </div>
        </div>
      </section>

      {/* Order Created Summary Modal */}
      {createdOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-surface-container-low rounded-2xl p-6 md:p-8 border border-primary-container/60 shadow-2xl space-y-6">
            <button
              onClick={() => setCreatedOrder(null)}
              className="absolute top-4 right-4 p-2 text-on-surface-variant hover:text-white rounded transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center text-primary-container">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
                  Order Initialized
                </span>
                <h3 className="font-heading text-2xl uppercase font-bold text-on-surface">
                  MEMBERSHIP ORDER READY
                </h3>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container border border-surface-container-high space-y-3 font-sans text-xs">
              <div className="flex justify-between items-center py-1 border-b border-surface-container-high/60">
                <span className="text-on-surface-variant">Order Reference:</span>
                <span className="font-mono text-on-surface font-semibold">{createdOrder.id}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-surface-container-high/60">
                <span className="text-on-surface-variant">Selected Protocol:</span>
                <span className="font-heading uppercase text-on-surface font-bold text-sm">
                  {createdOrder.plan?.name} ({createdOrder.plan?.durationMonths} mo)
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-surface-container-high/60">
                <span className="text-on-surface-variant">Plan Amount:</span>
                <span className="font-heading text-lg text-primary-container font-bold">
                  ₹{createdOrder.amount?.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-on-surface-variant">Payment Status:</span>
                <span className="uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-heading font-semibold text-[10px]">
                  {createdOrder.status} (Pending Verification)
                </span>
              </div>
            </div>

            <div className="p-3 rounded bg-surface-container text-xs text-on-surface-variant leading-relaxed">
              <strong className="text-on-surface">Phase 6 Notice:</strong> Razorpay Gateway Checkout will process live transactions and activate memberships in Phase 6. Your order has been registered securely in the backend.
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="primary"
                size="md"
                onClick={() => setCreatedOrder(null)}
                className="w-full sm:w-auto"
              >
                Acknowledge Order
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Global Order Error Alert */}
      {orderError && (
        <div className="max-w-xl mx-auto px-4 mb-6 w-full">
          <div className="p-4 rounded-lg bg-error-container/20 border border-error/40 flex items-start gap-3 text-error">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-xs font-sans leading-relaxed">{orderError}</p>
          </div>
        </div>
      )}

      {/* Pricing Matrix Section */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin pb-space-3xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary-container" />
            <span className="font-heading text-xs uppercase tracking-widest">
              Retrieving Arena Protocols...
            </span>
          </div>
        ) : error ? (
          <div className="max-w-md mx-auto text-center py-16 space-y-4">
            <AlertCircle className="w-10 h-10 text-error mx-auto" />
            <p className="font-sans text-sm text-error">{error}</p>
            <Button variant="outline" size="sm" onClick={fetchPlans}>
              Retry Loading Protocols
            </Button>
          </div>
        ) : plans.length === 0 ? (
          <div className="text-center py-16 text-on-surface-variant">
            <p className="font-heading text-lg uppercase">No membership plans are currently active.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-stretch">
            {plans.map((plan) => {
              const isPopular = plan.slug === 'half-yearly';
              const isProcessing = orderProcessingId === plan._id;

              return (
                <div
                  key={plan._id}
                  className={`flex flex-col justify-between rounded-xl p-space-xl relative transition-all duration-300 ${
                    isPopular
                      ? 'bg-surface-container border-2 border-primary-container shadow-[0_0_35px_rgba(227,27,35,0.3)] scale-[1.02] z-10'
                      : 'bg-surface-container-low border border-surface-container-high hover:bg-surface-container'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3.5 right-6 bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider px-3.5 py-1 rounded font-bold shadow-md">
                      Most Popular
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between pb-space-sm mb-space-md border-b border-surface-container-high/60">
                      <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
                        {plan.slug.toUpperCase()}
                      </span>
                      <span className="font-heading text-xs uppercase px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant">
                        {plan.durationMonths} {plan.durationMonths === 1 ? 'Month' : 'Months'}
                      </span>
                    </div>

                    <h2 className="font-heading text-3xl uppercase font-bold text-on-surface">
                      {plan.name}
                    </h2>
                    <p className="font-sans text-xs text-on-surface-variant mt-1">
                      {plan.description || `${plan.durationMonths} Month Commitment`}
                    </p>

                    <div className="my-space-lg flex items-baseline gap-1">
                      <span className="font-heading text-2xl text-on-surface font-semibold">
                        ₹
                      </span>
                      <span className="font-heading text-5xl font-bold text-on-surface tracking-tight">
                        {plan.price.toLocaleString('en-IN')}
                      </span>
                      <span className="font-sans text-xs text-on-surface-variant ml-2">
                        / {plan.durationMonths === 12 ? 'year' : plan.durationMonths === 6 ? '6 mos' : 'month'}
                      </span>
                    </div>

                    <div className="space-y-3 pt-space-sm">
                      <span className="font-heading text-xs uppercase tracking-wider text-on-surface block">
                        What's Included:
                      </span>
                      {plan.features?.map((feature, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 text-xs text-on-surface-variant font-sans"
                        >
                          <Check className="w-4 h-4 text-primary-container shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-surface-container-high/60">
                    <Button
                      variant={isPopular ? 'primary' : 'secondary'}
                      size="lg"
                      disabled={isProcessing}
                      onClick={() => handleSelectPlan(plan)}
                      className="w-full flex items-center justify-center gap-2"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Preparing Order...</span>
                        </>
                      ) : (
                        <span>Join As {plan.name}</span>
                      )}
                    </Button>
                    <p className="text-[10px] text-center text-on-surface-variant mt-2 font-sans">
                      Razorpay Checkout Ready &bull; Certified Protocols
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
