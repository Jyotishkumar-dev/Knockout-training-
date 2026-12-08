import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Check,
  AlertCircle,
  Loader2,
  ShieldCheck,
  X,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Shield,
  Zap,
  Award,
  CheckCircle2,
  Clock,
  Sparkles,
  CreditCard,
  RefreshCw
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { loadRazorpayScript } from '../utils/razorpay';

const guaranteeItems = [
  {
    title: 'Zero Hidden Fees',
    desc: 'No initiation fees, no card swipe surcharges, and no surprise annual maintenance charges. The price you see is the exact price you pay.',
    icon: ShieldCheck
  },
  {
    title: '7-Day Full Guarantee',
    desc: 'Train for 7 full days. If our facility, equipment, or coaching culture does not meet your standards, receive a 100% full refund.',
    icon: Shield
  },
  {
    title: 'Pause Anytime Policy',
    desc: 'Traveling for competition or recovery? Pause your active cycle up to 30 days once per membership period without penalty.',
    icon: Clock
  },
  {
    title: 'Price Lock Commitment',
    desc: 'Your active rate stays locked in for the duration of continuous renewal. You are immune to future price increases.',
    icon: Zap
  }
];

const perksGallery = [
  {
    title: 'Championship Combat Rings',
    subtitle: 'Competition Canvas & Ropes',
    desc: 'Full-size 20ft elevated boxing rings featuring shock-absorbing subfloors and high-tensile steel corner posts.',
    image: '/images/gym/membership/membership-boxing-ring.webp'
  },
  {
    title: 'Heavy Iron & Power Racks',
    subtitle: 'Eleiko & Rogue Rigging',
    desc: 'Calibrated steel Olympic weight plates, stainless power bars, and bespoke cages rated to 1,500 lbs.',
    image: '/images/gym/membership/membership-power-racks.webp'
  },
  {
    title: 'Regeneration Hydro Suite',
    subtitle: 'Sub-Zero Plunges & Sauna',
    desc: 'Finnish dry cedar saunas paired with 3°C cold plunge tubs to optimize CNS recovery and reduce inflammation.',
    image: '/images/gym/membership/membership-recovery-sauna.webp'
  }
];

const matrixFeatures = [
  { name: 'Full Arena & Weight Floor Access', monthly: true, halfYearly: true, yearly: true },
  { name: '30+ Heavy Punching Bags Access', monthly: true, halfYearly: true, yearly: true },
  { name: 'Locker Rooms, Steam & Showers', monthly: true, halfYearly: true, yearly: true },
  { name: 'Technical Sparring (Regulated)', monthly: true, halfYearly: true, yearly: true },
  { name: 'Contrast Therapy Cold Plunge & Sauna', monthly: false, halfYearly: true, yearly: true },
  { name: '1-on-1 Coach Focus Mitt Sessions', monthly: '1 / mo', halfYearly: '2 / mo', yearly: 'Weekly' },
  { name: 'Quarterly Biometric Screening', monthly: false, halfYearly: true, yearly: true },
  { name: 'Personalized Fight Nutrition Blueprint', monthly: false, halfYearly: false, yearly: true },
  { name: 'Knockout Official Combat Gear Kit', monthly: false, halfYearly: false, yearly: true },
  { name: 'Priority Ring Sparring Slot Booking', monthly: false, halfYearly: true, yearly: true }
];

const faqs = [
  {
    q: 'How does the billing cycle work?',
    a: 'Monthly passes renew every 30 days. Half-Yearly and Yearly tiers are paid in full upon registration to secure the discounted rate and guarantee price lock protection.'
  },
  {
    q: 'Can I upgrade my plan mid-cycle?',
    a: 'Yes. You can upgrade from Monthly to Half-Yearly or Yearly at any time. Your remaining balance will be credited directly towards your upgraded tier.'
  },
  {
    q: 'Are recovery cold plunge and saunas included in all tiers?',
    a: 'Unlimited access to the Cryo & Hydro recovery suites is included in the Half-Yearly and Yearly tiers. Monthly members can purchase single-session recovery passes at the front desk.'
  },
  {
    q: 'What is the refund and cancellation process?',
    a: 'We offer an unconditional 7-day money-back guarantee for first-time members. If you need to cancel a renewal, notify member support before your next billing date.'
  }
];

export default function MembershipPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Payment and Checkout state
  const [processingPlanId, setProcessingPlanId] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [paymentSuccessData, setPaymentSuccessData] = useState(null);
  const [paymentError, setPaymentError] = useState('');
  const [paymentCancelledNotice, setPaymentCancelledNotice] = useState(false);
  const [currentMembership, setCurrentMembership] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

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

  const fetchCurrentMembership = async () => {
    if (!user) {
      setCurrentMembership(null);
      return;
    }
    try {
      const res = await api.get('/memberships/me/current');
      if (res.data?.success && res.data.data) {
        setCurrentMembership(res.data.data);
      } else {
        setCurrentMembership(null);
      }
    } catch {
      setCurrentMembership(null);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  useEffect(() => {
    fetchCurrentMembership();
  }, [user]);

  /**
   * Complete Razorpay Standard Checkout Flow:
   * 1. Check user authentication.
   * 2. Create internal order: POST /api/orders/create.
   * 3. Create Razorpay order: POST /api/payments/create-order.
   * 4. Load Razorpay Checkout SDK.
   * 5. Open Checkout modal.
   * 6. On payment callback, send credentials to: POST /api/payments/verify.
   * 7. Display success banner only after verified backend activation.
   */
  const handleCheckout = async (plan) => {
    // Prevent duplicate checkout submissions while a request is in progress
    if (processingPlanId || isVerifying) {
      return;
    }

    setPaymentError('');
    setPaymentCancelledNotice(false);

    // If visitor is not authenticated, redirect to login with intent
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setProcessingPlanId(plan._id);

    try {
      // Step 1: Create internal order
      const orderRes = await api.post('/orders/create', { planId: plan._id });
      if (!orderRes.data?.success || !orderRes.data.order) {
        throw new Error(orderRes.data?.message || 'Failed to initialize internal order');
      }
      const internalOrder = orderRes.data.order;

      // Step 2: Create Razorpay order
      const paymentOrderRes = await api.post('/payments/create-order', {
        internalOrderId: internalOrder._id || internalOrder.id,
      });

      if (!paymentOrderRes.data?.success || !paymentOrderRes.data.data) {
        throw new Error(paymentOrderRes.data?.message || 'Failed to generate Razorpay checkout order');
      }
      const checkoutData = paymentOrderRes.data.data;

      // Step 3: Ensure Razorpay SDK is loaded safely without duplicate injection
      const isSdkLoaded = await loadRazorpayScript();
      if (!isSdkLoaded || !window.Razorpay) {
        throw new Error('Razorpay Checkout SDK failed to load. Please verify your internet connection.');
      }

      // Step 4: Configure Razorpay Checkout options
      const options = {
        key: checkoutData.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: checkoutData.amount,
        currency: checkoutData.currency || 'INR',
        name: 'Knockout Training',
        description: `${checkoutData.planName} Membership`,
        image: '/images/gym/brand/logo.png',
        order_id: checkoutData.orderId,
        prefill: {
          name: checkoutData.customer?.name || user.name || '',
          email: checkoutData.customer?.email || user.email || '',
          contact: checkoutData.customer?.phone || user.phone || '',
        },
        theme: {
          color: '#E31B23', // Championship crimson brand color
        },
        handler: async function (response) {
          // Callback received from Razorpay Checkout modal
          setProcessingPlanId(null);
          setIsVerifying(true);
          try {
            const verifyRes = await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              internalOrderId: internalOrder._id || internalOrder.id,
            });

            if (verifyRes.data?.success && verifyRes.data.data) {
              setPaymentSuccessData(verifyRes.data.data);
              // Refresh active membership state from backend
              fetchCurrentMembership();
              // Scroll to confirmation view
              window.scrollTo({ top: 120, behavior: 'smooth' });
            } else {
              setPaymentError(verifyRes.data?.message || 'Payment verification failed');
            }
          } catch (err) {
            setPaymentError(
              err.response?.data?.message ||
                'Payment verification could not be completed immediately. If your account was debited, your membership will activate automatically via our webhook service.'
            );
          } finally {
            setIsVerifying(false);
          }
        },
        modal: {
          ondismiss: function () {
            setProcessingPlanId(null);
            setPaymentCancelledNotice(true);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', function (response) {
        setProcessingPlanId(null);
        setPaymentError(
          response.error?.description || 'Payment was declined or failed by your financial institution'
        );
      });

      // Step 5: Open Checkout Modal
      razorpayInstance.open();
    } catch (err) {
      setProcessingPlanId(null);
      setPaymentError(
        err.response?.data?.message || err.message || 'An error occurred during checkout initialization'
      );
    }
  };

  const getPlanDetails = (planSlug) => {
    switch (planSlug) {
      case 'monthly':
        return {
          protocol: 'Standard Protocol',
          tag: 'Flexible',
          badge: null,
          commitment: '1 Month Commitment',
          periodLabel: '/ month',
          popular: false,
          features: [
            'Full 24/7 Biometric Arena & Weight Floor Access',
            'Full Access to 30+ Heavy Punching Bags',
            'General Sparring & Strike Conditioning Drills',
            'Locker Room, Steam & Sauna Facilities'
          ]
        };
      case 'half-yearly':
        return {
          protocol: 'Fighter Protocol',
          tag: 'Most Popular',
          badge: 'MOST POPULAR',
          commitment: '6 Months Commitment',
          periodLabel: '/ 6 months',
          popular: true,
          features: [
            'All Monthly Features Included',
            'Unlimited Contrast Therapy Cold Plunge & Sauna',
            '2x Monthly 1-on-1 Coach Focus Mitt Sessions',
            'Quarterly Biometric Movement Assessment',
            'Priority Championship Ring Booking Slot'
          ]
        };
      case 'yearly':
        return {
          protocol: 'Championship Protocol',
          tag: 'Best Value',
          badge: 'BEST VALUE &bull; SAVE 25%',
          commitment: '12 Months Commitment',
          periodLabel: '/ year',
          popular: false,
          features: [
            'All Half-Yearly Features Included',
            'Weekly 1-on-1 Technical Fight Sparring',
            'Personalized Fight Camp Nutrition Blueprint',
            'Official Knockout Combat Gear Kit Included',
            'Guaranteed Fixed Lifetime Renewal Rate'
          ]
        };
      default:
        return {
          protocol: 'Custom Tier',
          tag: 'Athlete Access',
          badge: null,
          commitment: 'Full Cycle Access',
          periodLabel: '',
          popular: false,
          features: []
        };
    }
  };

  return (
    <div className="w-full flex flex-col bg-background text-on-background">
      {/* =========================================================================
          SECTION 1: HERO SECTION
      ========================================================================= */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest pt-28 pb-space-2xl md:pb-space-3xl -mt-20">
        <div className="absolute -top-32 -left-20 w-96 h-96 rounded-full bg-primary-container/10 blur-[140px] pointer-events-none" />
        <div className="absolute top-1/2 -right-32 w-96 h-96 rounded-full bg-primary-container/10 blur-[140px] pointer-events-none" />

        <div className="w-full max-w-4xl mx-auto px-margin-mobile md:px-margin relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-container rounded-full mb-space-md border border-surface-container-high/40 max-w-full">
            <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse shrink-0" />
            <span className="font-heading text-[10px] sm:text-xs uppercase tracking-widest text-primary-container font-semibold">
              TRANSPARENT COMMITMENTS &bull; SECURE RAZORPAY CHECKOUT
            </span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl md:text-6xl lg:text-7xl uppercase text-on-surface tracking-tight font-bold leading-none mb-space-md">
            INVEST IN YOUR STRENGTH. <br />
            <span className="text-primary-container">COMMAND YOUR LIMITS.</span>
          </h1>

          <p className="font-sans text-sm sm:text-lg text-tertiary-fixed max-w-2xl mx-auto leading-relaxed">
            No hidden initiation fees. No lock-in penalties. Select the commitment tier designed to push your athletic envelope under championship guidance.
          </p>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: MEMBERSHIP PRICING CARDS & PAYMENT STATUS
      ========================================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin pb-space-2xl sm:pb-space-3xl" id="plans">
        {/* Verification in progress modal/banner */}
        {isVerifying && (
          <div className="mb-space-xl p-5 sm:p-space-lg rounded-xl bg-surface-container-high border-2 border-primary-container flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-space-md shadow-2xl animate-pulse">
            <Loader2 className="w-7 h-7 text-primary-container animate-spin shrink-0" />
            <div>
              <h3 className="font-heading text-lg sm:text-xl uppercase text-on-surface font-bold">
                Verifying Cryptographic Payment Signature...
              </h3>
              <p className="font-sans text-xs text-on-surface-variant">
                Authenticating with Razorpay and initializing membership in database. Please do not close this window.
              </p>
            </div>
          </div>
        )}

        {/* Current Active Membership Status Banner */}
        {user && currentMembership && !paymentSuccessData && (
          <div className="mb-space-lg p-4 sm:p-space-md rounded-xl bg-surface-container-high border border-surface-container-highest flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-space-md">
            <div className="flex items-start sm:items-center gap-space-sm text-xs font-sans text-on-surface">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0 mt-1 sm:mt-0" />
              <span>
                Active Membership:{' '}
                <strong className="text-primary-container font-heading uppercase">
                  {currentMembership.plan?.name || 'Knockout Member'}
                </strong>{' '}
                (Valid until{' '}
                {new Date(currentMembership.endDate).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
                )
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-heading text-[10px] uppercase font-bold tracking-wider shrink-0">
              Active
            </span>
          </div>
        )}

        {/* Verified Payment Success Card */}
        {paymentSuccessData && (
          <div className="mb-space-xl p-5 sm:p-space-lg md:p-space-xl rounded-2xl bg-surface-container-high border-2 border-primary-container shadow-[0_0_40px_rgba(227,27,35,0.35)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary-container/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg">
              <div className="flex flex-col sm:flex-row items-start gap-space-md min-w-0">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container shrink-0 shadow-[0_0_20px_rgba(227,27,35,0.7)]">
                  <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-primary-container font-heading text-[10px] uppercase font-bold tracking-wider text-on-primary-container">
                      Verified &amp; Active
                    </span>
                    <span className="font-heading text-xs uppercase tracking-wider text-on-surface-variant break-all">
                      Payment Ref: {paymentSuccessData.order?.razorpayPaymentId || 'Verified'}
                    </span>
                  </div>
                  <h3 className="font-heading text-2xl sm:text-3xl uppercase text-on-surface font-bold mt-1">
                    WELCOME TO KNOCKOUT TRAINING CAMP
                  </h3>
                  <p className="font-sans text-sm text-tertiary-fixed mt-1 max-w-2xl leading-relaxed">
                    Your membership has been verified and activated in MongoDB. Present your registered email or active phone number at the arena entrance.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-sans text-on-surface-variant">
                    <div>
                      <span className="text-on-surface font-semibold font-heading uppercase mr-1">Status:</span>
                      <span className="uppercase text-primary-container font-bold">{paymentSuccessData.membership?.status}</span>
                    </div>
                    <div>
                      <span className="text-on-surface font-semibold font-heading uppercase mr-1">Valid Until:</span>
                      <span className="text-on-surface font-medium">
                        {paymentSuccessData.membership?.endDate
                          ? new Date(paymentSuccessData.membership.endDate).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'Active'}
                      </span>
                    </div>
                    <div>
                      <span className="text-on-surface font-semibold font-heading uppercase mr-1">Amount Paid:</span>
                      <span className="text-on-surface font-bold">₹{paymentSuccessData.order?.amount?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPaymentSuccessData(null)}
                className="px-6 py-3 rounded bg-surface-container font-heading text-xs uppercase tracking-wider text-on-surface hover:text-primary-container border border-surface-container-highest transition-colors font-semibold shrink-0"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Payment Error Alert */}
        {paymentError && (
          <div className="mb-space-lg p-space-md rounded-xl bg-error-container/20 border border-error/50 flex items-center justify-between gap-space-md text-error text-xs font-sans">
            <div className="flex items-center gap-space-md">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{paymentError}</span>
            </div>
            <button
              type="button"
              onClick={() => setPaymentError('')}
              className="p-1 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Cancellation Notice */}
        {paymentCancelledNotice && (
          <div className="mb-space-lg p-space-md rounded-xl bg-surface-container border border-surface-container-high flex items-center justify-between gap-space-md text-on-surface-variant text-xs font-sans">
            <div className="flex items-center gap-space-sm">
              <Clock className="w-4 h-4 text-primary-container shrink-0" />
              <span>Checkout was closed before completion. You can retry anytime when you are ready.</span>
            </div>
            <button
              type="button"
              onClick={() => setPaymentCancelledNotice(false)}
              className="p-1 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-stretch py-12">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-surface-container-low rounded-xl p-space-xl flex flex-col justify-between border border-surface-container-high/40 animate-pulse h-96"
              >
                <div className="space-y-4">
                  <div className="h-4 bg-surface-container-high rounded w-1/3" />
                  <div className="h-8 bg-surface-container-high rounded w-2/3" />
                  <div className="h-12 bg-surface-container-high rounded w-1/2" />
                </div>
                <div className="h-10 bg-surface-container-high rounded w-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-space-xl bg-surface-container rounded-xl text-center border border-error/40 my-8">
            <AlertCircle className="w-8 h-8 text-error mx-auto mb-2" />
            <p className="font-sans text-sm text-error mb-4">{error}</p>
            <button
              type="button"
              onClick={fetchPlans}
              className="px-6 py-2 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase font-bold"
            >
              Retry Loading Plans
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-y-8 gap-x-gutter items-stretch pt-2">
            {plans.map((plan) => {
              const details = getPlanDetails(plan.slug);
              const isProcessing = processingPlanId === plan._id;

              return (
                <div
                  key={plan._id}
                  className={`flex flex-col justify-between rounded-xl p-5 sm:p-space-xl relative transition-all duration-300 ${
                    details.popular
                      ? 'bg-surface-container border-2 border-primary-container shadow-[0_0_35px_rgba(227,27,35,0.25)] lg:-translate-y-2'
                      : 'bg-surface-container-low border border-surface-container-high/40 hover:bg-surface-container'
                  }`}
                >
                  {/* Badge */}
                  {details.badge && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 sm:px-4 py-1 rounded-full bg-primary-container font-heading text-[9px] sm:text-[10px] uppercase font-bold tracking-widest text-on-primary-container shadow-md whitespace-nowrap">
                      {details.badge}
                    </div>
                  )}

                  <div className="flex flex-col">
                    <div className="flex items-center justify-between pb-space-sm mb-space-md">
                      <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant font-medium">
                        {details.protocol}
                      </span>
                      <span className="font-heading text-[10px] uppercase px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-semibold">
                        {details.tag}
                      </span>
                    </div>

                    <h2 className="font-heading text-3xl uppercase text-on-surface font-bold">
                      {plan.name}
                    </h2>
                    <p className="font-sans text-xs text-on-surface-variant mt-1">
                      {plan.durationMonths} {plan.durationMonths === 1 ? 'Month' : 'Months'} Commitment
                    </p>

                    <div className="my-space-lg flex items-baseline gap-1">
                      <span className="font-heading text-2xl text-on-surface font-bold">₹</span>
                      <span className="font-heading text-5xl sm:text-6xl text-on-surface font-bold tracking-tight">
                        {plan.price?.toLocaleString()}
                      </span>
                      <span className="font-sans text-xs text-on-surface-variant ml-2 font-medium">
                        {details.periodLabel}
                      </span>
                    </div>

                    <div className="h-[1px] w-full bg-surface-variant mb-space-lg opacity-40" />

                    {/* Features Checklist */}
                    <ul className="flex flex-col gap-space-sm mb-space-xl">
                      {((plan.features && plan.features.length > 0) ? plan.features : details.features).map((feat, i) => (
                        <li key={i} className="flex items-start gap-space-sm">
                          <CheckCircle2 className="w-4 h-4 text-primary-container shrink-0 mt-0.5" />
                          <span className="font-sans text-xs text-on-surface-variant leading-relaxed">
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action CTA: Razorpay Checkout Trigger */}
                  <div className="pt-space-md border-t border-surface-container-high/30">
                    <button
                      type="button"
                      disabled={isProcessing || isVerifying}
                      onClick={() => handleCheckout(plan)}
                      className={`w-full py-3.5 rounded font-heading text-xs uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-2 ${
                        details.popular
                          ? 'bg-primary-container text-on-primary-container hover:bg-[#ff343b] shadow-[0_0_20px_rgba(227,27,35,0.4)]'
                          : 'bg-surface-container-high text-on-surface hover:bg-primary-container hover:text-on-primary-container'
                      } ${isProcessing || isVerifying ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Opening Razorpay Checkout...</span>
                        </>
                      ) : isVerifying ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Verifying Payment...</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4" />
                          <span>
                            {user ? 'Pay with Razorpay' : 'Login & Join Camp'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* =========================================================================
          SECTION 3: 100% SATISFACTION GUARANTEE
      ========================================================================= */}
      <section className="w-full bg-surface-container-low py-space-3xl border-t border-surface-container-high/40">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="text-center max-w-2xl mx-auto mb-space-2xl">
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-bold">
              ATHLETE PROTECTION
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl uppercase text-on-surface font-bold mt-1">
              100% SATISFACTION GUARANTEE
            </h2>
            <p className="font-sans text-sm text-on-surface-variant mt-space-xs leading-relaxed">
              We stand firmly behind the standard of our facility, training quality, and coaching staff.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {guaranteeItems.map((g, idx) => {
              const Icon = g.icon;
              return (
                <div
                  key={idx}
                  className="bg-surface-container p-space-lg rounded-xl flex flex-col justify-between border border-surface-container-high/40"
                >
                  <div>
                    <div className="w-12 h-12 rounded bg-surface-container-high flex items-center justify-center text-primary-container mb-space-md">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-heading text-lg uppercase text-on-surface mb-2 font-bold">
                      {g.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                      {g.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: WHERE CHAMPIONS ARE FORGED (ARENA GALLERY)
      ========================================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin py-space-2xl sm:py-space-3xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-space-lg gap-space-sm">
          <div>
            <span className="font-heading text-xs uppercase text-primary-container tracking-widest font-bold">
              FACILITY PRIVILEGES
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl uppercase text-on-surface font-bold mt-1">
              WHERE CHAMPIONS ARE FORGED
            </h2>
          </div>
          <p className="font-sans text-xs sm:text-sm text-on-surface-variant max-w-md leading-relaxed">
            Every tier grants immediate immersion into our state-of-the-art combat rings, Olympic lifting rigs, and contrast therapy pools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
          {perksGallery.map((perk, idx) => (
            <div
              key={idx}
              className="group relative h-72 sm:h-80 rounded-xl overflow-hidden bg-surface-container border border-surface-container-high/40"
            >
              <img
                src={perk.image}
                alt={perk.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent opacity-90" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6">
                <span className="font-heading text-[10px] uppercase tracking-widest text-primary-container font-semibold">
                  {perk.subtitle}
                </span>
                <h3 className="font-heading text-xl uppercase text-on-surface font-bold mt-0.5">
                  {perk.title}
                </h3>
                <p className="font-sans text-xs text-on-surface-variant mt-1 leading-relaxed">
                  {perk.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: SPECIFICATION MATRIX TABLE
      ========================================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin pb-space-3xl">
        <div className="text-center max-w-2xl mx-auto mb-space-2xl">
          <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-bold">
            DETAILED BREAKDOWN
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl uppercase text-on-surface font-bold mt-1">
            MEMBERSHIP SPECIFICATIONS
          </h2>
          <p className="font-sans text-sm text-on-surface-variant mt-space-xs">
            Direct feature-by-feature comparison across all three commitment levels.
          </p>
        </div>

        <div className="bg-surface-container-low rounded-xl overflow-hidden border border-surface-container-high/40">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left border-collapse">
              <thead>
                <tr className="border-b border-surface-container-high bg-surface-container">
                  <th className="p-4 font-heading text-xs uppercase tracking-wider text-on-surface font-semibold">
                    Arena Features & Privileges
                  </th>
                  <th className="p-4 font-heading text-xs uppercase tracking-wider text-on-surface text-center font-semibold">
                    Monthly Plan
                  </th>
                  <th className="p-4 font-heading text-xs uppercase tracking-wider text-primary-container text-center font-bold">
                    Half-Yearly (Popular)
                  </th>
                  <th className="p-4 font-heading text-xs uppercase tracking-wider text-on-surface text-center font-semibold">
                    Yearly Elite
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/40 font-sans text-xs">
                {matrixFeatures.map((row, idx) => (
                  <tr key={idx} className="hover:bg-surface-container/50 transition-colors">
                    <td className="p-4 font-sans text-on-surface font-medium">
                      {row.name}
                    </td>
                    <td className="p-4 text-center">
                      {typeof row.monthly === 'boolean' ? (
                        row.monthly ? (
                          <Check className="w-4 h-4 text-primary-container mx-auto" />
                        ) : (
                          <X className="w-4 h-4 text-on-surface-variant/40 mx-auto" />
                        )
                      ) : (
                        <span className="font-heading text-xs uppercase text-on-surface">{row.monthly}</span>
                      )}
                    </td>
                    <td className="p-4 text-center bg-primary-container/5">
                      {typeof row.halfYearly === 'boolean' ? (
                        row.halfYearly ? (
                          <Check className="w-4 h-4 text-primary-container mx-auto" />
                        ) : (
                          <X className="w-4 h-4 text-on-surface-variant/40 mx-auto" />
                        )
                      ) : (
                        <span className="font-heading text-xs uppercase text-primary-container font-semibold">{row.halfYearly}</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      {typeof row.yearly === 'boolean' ? (
                        row.yearly ? (
                          <Check className="w-4 h-4 text-primary-container mx-auto" />
                        ) : (
                          <X className="w-4 h-4 text-on-surface-variant/40 mx-auto" />
                        )
                      ) : (
                        <span className="font-heading text-xs uppercase text-on-surface font-semibold">{row.yearly}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: FAQ
      ========================================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin pb-space-3xl">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-space-2xl">
          <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-bold">
            COMMON INQUIRIES
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl uppercase text-on-surface tracking-tight font-bold mt-1">
            FREQUENTLY ASKED QUESTIONS
          </h2>
        </div>

        <div className="max-w-3xl mx-auto space-y-space-sm">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-surface-container-low rounded-xl overflow-hidden border border-surface-container-high/40"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full p-space-md text-left flex items-center justify-between gap-4 font-heading text-base uppercase text-on-surface font-bold hover:text-primary-container transition-colors"
              >
                <span>{faq.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="w-5 h-5 text-primary-container shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-on-surface-variant shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <div className="px-space-md pb-space-md font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed border-t border-surface-container-high/30 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: READY TO ENTER THE RING? (FINAL CTA)
      ========================================================================= */}
      <section className="w-full bg-surface-container-low py-space-3xl border-t border-surface-container-high/40">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin text-center">
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-space-sm">
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-bold">
              Immediate Camp Access
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl uppercase text-on-surface tracking-tight font-bold">
              READY TO ENTER THE RING?
            </h2>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant max-w-xl leading-relaxed mb-space-md">
              Secure your training slot today. Our coaching team will reach out within 2 hours to confirm your biometric orientation.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-space-md w-full sm:w-auto">
              <a
                href="#plans"
                className="w-full sm:w-auto h-12 px-8 bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider rounded flex items-center justify-center font-bold shadow-[0_0_20px_rgba(227,27,35,0.4)] hover:bg-[#ff343b] transition-all"
              >
                Choose Membership Tier
              </a>
              <Link
                to="/contact"
                className="w-full sm:w-auto h-12 px-8 bg-surface-container-highest text-on-surface font-heading text-xs uppercase tracking-wider rounded flex items-center justify-center border border-surface-container-high hover:bg-surface-bright transition-colors font-semibold"
              >
                Visit Combat Compound
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
