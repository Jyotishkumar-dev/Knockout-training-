import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  Shield,
  Users,
  CreditCard,
  Calendar,
  Layers,
  BarChart3,
  Settings,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  X,
  Plus,
  Edit2,
  Eye,
  RefreshCw,
  Loader2,
  DollarSign,
  UserCheck,
  UserX,
  TrendingUp,
  FileCheck,
  Clock,
  ArrowUpRight,
  Mail,
  Send,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [activeSection, setActiveSection] = useState('overview'); // 'overview' | 'users' | 'plans' | 'orders' | 'memberships' | 'analytics' | 'settings'

  // Overview State
  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(true);

  // Users State
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Plans State
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [planFormData, setPlanFormData] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    durationMonths: '1',
    features: '',
    isActive: true,
  });
  const [planActionError, setPlanActionError] = useState('');

  // Orders State
  const [orders, setOrders] = useState([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedOrderDetail, setSelectedOrderDetail] = useState(null);

  // Memberships State
  const [memberships, setMemberships] = useState([]);
  const [membershipStatusFilter, setMembershipStatusFilter] = useState('');
  const [membershipsLoading, setMembershipsLoading] = useState(false);

  // Analytics State
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  // Email Notifications State
  const [emails, setEmails] = useState([]);
  const [emailsLoading, setEmailsLoading] = useState(false);
  const [emailStats, setEmailStats] = useState({ total: 0, sent: 0, queued: 0, failed: 0, processing: 0, skipped: 0 });
  const [emailStatsLoading, setEmailStatsLoading] = useState(false);
  const [emailProvider, setEmailProvider] = useState({
    activeProvider: 'resend',
    configured: false,
    sender: '',
    status: '',
    details: '',
  });
  const [testingConnection, setTestingConnection] = useState(false);
  const [emailStatusFilter, setEmailStatusFilter] = useState('');
  const [emailTypeFilter, setEmailTypeFilter] = useState('');
  const [emailSearch, setEmailSearch] = useState('');
  const [emailPage, setEmailPage] = useState(1);
  const [emailTotalPages, setEmailTotalPages] = useState(1);
  const [retryingEmailId, setRetryingEmailId] = useState(null);
  const [scanningExpiries, setScanningExpiries] = useState(false);

  // Alerts
  const [feedbackMessage, setFeedbackMessage] = useState({ type: '', text: '' });

  const showFeedback = (type, text) => {
    setFeedbackMessage({ type, text });
    setTimeout(() => setFeedbackMessage({ type: '', text: '' }), 4500);
  };

  // 1. Fetch Overview Metrics
  const fetchOverview = async () => {
    setOverviewLoading(true);
    try {
      const res = await api.get('/admin/overview');
      if (res.data?.success) {
        setOverview(res.data.data);
      }
    } catch {
      showFeedback('error', 'Failed to load administrative overview metrics.');
    } finally {
      setOverviewLoading(false);
    }
  };

  // 2. Fetch Users
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const params = {};
      if (userSearch.trim()) params.search = userSearch.trim();
      if (userStatusFilter) params.status = userStatusFilter;
      const res = await api.get('/admin/users', { params });
      if (res.data?.success) {
        setUsers(res.data.data || []);
      }
    } catch {
      showFeedback('error', 'Failed to retrieve registered athlete roster.');
    } finally {
      setUsersLoading(false);
    }
  };

  // 3. Fetch Plans
  const fetchPlans = async () => {
    setPlansLoading(true);
    try {
      const res = await api.get('/admin/plans');
      if (res.data?.success) {
        setPlans(res.data.data || []);
      }
    } catch {
      showFeedback('error', 'Failed to load membership plans.');
    } finally {
      setPlansLoading(false);
    }
  };

  // 4. Fetch Orders
  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const params = {};
      if (orderSearch.trim()) params.search = orderSearch.trim();
      if (orderStatusFilter) params.status = orderStatusFilter;
      const res = await api.get('/admin/orders', { params });
      if (res.data?.success) {
        setOrders(res.data.data || []);
      }
    } catch {
      showFeedback('error', 'Failed to load order audit log.');
    } finally {
      setOrdersLoading(false);
    }
  };

  // 5. Fetch Memberships
  const fetchMemberships = async () => {
    setMembershipsLoading(true);
    try {
      const params = {};
      if (membershipStatusFilter) params.status = membershipStatusFilter;
      const res = await api.get('/admin/memberships', { params });
      if (res.data?.success) {
        setMemberships(res.data.data || []);
      }
    } catch {
      showFeedback('error', 'Failed to load membership logs.');
    } finally {
      setMembershipsLoading(false);
    }
  };

  // 6. Fetch Analytics
  const fetchAnalytics = async () => {
    setAnalyticsLoading(true);
    try {
      const res = await api.get('/admin/analytics');
      if (res.data?.success) {
        setAnalytics(res.data.data);
      }
    } catch {
      showFeedback('error', 'Failed to calculate analytics trends.');
    } finally {
      setAnalyticsLoading(false);
    }
  };

  // 7. Fetch Email Stats & Active Provider
  const fetchEmailStats = async () => {
    setEmailStatsLoading(true);
    try {
      const [statsRes, providerRes] = await Promise.allSettled([
        api.get('/admin/emails/stats'),
        api.get('/admin/emails/provider'),
      ]);

      if (statsRes.status === 'fulfilled' && statsRes.value?.data?.success) {
        setEmailStats(statsRes.value.data.stats);
        if (statsRes.value.data.provider) {
          setEmailProvider(statsRes.value.data.provider);
        }
      }

      if (providerRes.status === 'fulfilled' && providerRes.value?.data?.success) {
        setEmailProvider(providerRes.value.data.diagnostics);
      }
    } catch {
      showFeedback('error', 'Failed to retrieve email statistics.');
    } finally {
      setEmailStatsLoading(false);
    }
  };

  const handleTestProviderConnection = async () => {
    setTestingConnection(true);
    try {
      const res = await api.post('/admin/emails/provider/test-connection');
      if (res.data?.success) {
        const { result } = res.data;
        if (result.success || result.status === 'verified') {
          showFeedback('success', result.message || 'Email provider connection test succeeded!');
        } else {
          showFeedback('error', result.message || 'Provider verification check failed.');
        }
      }
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to verify provider connection.');
    } finally {
      setTestingConnection(false);
    }
  };

  // 8. Fetch Email Notifications Queue
  const fetchEmails = async (page = 1) => {
    setEmailsLoading(true);
    try {
      const params = { page, limit: 15 };
      if (emailSearch.trim()) params.search = emailSearch.trim();
      if (emailStatusFilter && emailStatusFilter !== 'all') params.status = emailStatusFilter;
      if (emailTypeFilter && emailTypeFilter !== 'all') params.type = emailTypeFilter;

      const res = await api.get('/admin/emails', { params });
      if (res.data?.success) {
        setEmails(res.data.data || []);
        setEmailPage(res.data.page || 1);
        setEmailTotalPages(res.data.totalPages || 1);
      }
    } catch {
      showFeedback('error', 'Failed to retrieve email notification queue.');
    } finally {
      setEmailsLoading(false);
    }
  };

  const handleRetryEmail = async (emailId) => {
    setRetryingEmailId(emailId);
    try {
      const res = await api.post(`/admin/emails/${emailId}/retry`);
      if (res.data?.success) {
        showFeedback('success', 'Email notification requeued for redelivery.');
        fetchEmails(emailPage);
        fetchEmailStats();
      }
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to retry email delivery.');
    } finally {
      setRetryingEmailId(null);
    }
  };

  const handleScanExpiries = async () => {
    setScanningExpiries(true);
    try {
      const res = await api.post('/admin/emails/scan-expiries');
      if (res.data?.success) {
        const queuedCount = res.data.summary?.queued || 0;
        showFeedback('success', `Expiry check complete: ${queuedCount} reminder(s) queued.`);
        fetchEmails(1);
        fetchEmailStats();
      }
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to trigger expiry scan.');
    } finally {
      setScanningExpiries(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchOverview();
  }, []);

  // Section change triggering
  useEffect(() => {
    if (activeSection === 'users') fetchUsers();
    if (activeSection === 'plans') fetchPlans();
    if (activeSection === 'orders') fetchOrders();
    if (activeSection === 'memberships') fetchMemberships();
    if (activeSection === 'analytics') fetchAnalytics();
    if (activeSection === 'emails') {
      fetchEmailStats();
      fetchEmails(1);
    }
  }, [activeSection]);

  // Handle User Status Toggle
  const handleToggleUserStatus = async (userObj) => {
    try {
      const res = await api.put(`/admin/users/${userObj._id}/status`, {
        isActive: !userObj.isActive,
      });
      if (res.data?.success) {
        showFeedback('success', res.data.message);
        fetchUsers();
      }
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to update user status.');
    }
  };

  // Handle User Details View
  const handleViewUserDetails = async (userId) => {
    setDetailLoading(true);
    try {
      const res = await api.get(`/admin/users/${userId}`);
      if (res.data?.success) {
        setSelectedUserDetail(res.data.data);
      }
    } catch (err) {
      showFeedback('error', 'Failed to retrieve detailed athlete file.');
    } finally {
      setDetailLoading(false);
    }
  };

  // Plan Modal Open
  const handleOpenPlanModal = (plan = null) => {
    setPlanActionError('');
    if (plan) {
      setEditingPlan(plan);
      setPlanFormData({
        name: plan.name || '',
        slug: plan.slug || '',
        description: plan.description || '',
        price: plan.price ? plan.price.toString() : '',
        durationMonths: plan.durationMonths ? plan.durationMonths.toString() : '1',
        features: Array.isArray(plan.features) ? plan.features.join('\n') : '',
        isActive: plan.isActive ?? true,
      });
    } else {
      setEditingPlan(null);
      setPlanFormData({
        name: '',
        slug: '',
        description: '',
        price: '',
        durationMonths: '1',
        features: '',
        isActive: true,
      });
    }
    setIsPlanModalOpen(true);
  };

  // Handle Save Plan
  const handleSavePlan = async (e) => {
    e.preventDefault();
    setPlanActionError('');

    const payload = {
      name: planFormData.name,
      slug: planFormData.slug,
      description: planFormData.description,
      price: parseInt(planFormData.price, 10),
      durationMonths: parseInt(planFormData.durationMonths, 10),
      features: planFormData.features
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean),
      isActive: Boolean(planFormData.isActive),
    };

    try {
      if (editingPlan) {
        const res = await api.put(`/admin/plans/${editingPlan._id}`, payload);
        if (res.data?.success) {
          showFeedback('success', 'Plan updated successfully.');
          setIsPlanModalOpen(false);
          fetchPlans();
        }
      } else {
        const res = await api.post('/admin/plans', payload);
        if (res.data?.success) {
          showFeedback('success', 'New membership tier created successfully.');
          setIsPlanModalOpen(false);
          fetchPlans();
        }
      }
    } catch (err) {
      setPlanActionError(err.response?.data?.message || 'Failed to save plan changes.');
    }
  };

  // Handle Membership Cancel
  const handleCancelMembership = async (membershipId) => {
    if (!window.confirm('Are you sure you want to cancel this membership?')) return;
    try {
      const res = await api.put(`/admin/memberships/${membershipId}/status`, {
        status: 'cancelled',
      });
      if (res.data?.success) {
        showFeedback('success', 'Membership status updated to cancelled.');
        fetchMemberships();
      }
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to cancel membership.');
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'memberships', label: 'Memberships', icon: Calendar },
    { id: 'plans', label: 'Plans', icon: Layers },
    { id: 'orders', label: 'Orders', icon: CreditCard },
    { id: 'emails', label: 'Emails', icon: Mail },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-full flex-1 py-space-xl md:py-space-2xl relative z-10">
      <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
        {/* Top Header */}
        <div className="mb-space-xl flex flex-col md:flex-row md:items-center justify-between gap-space-md p-4 sm:p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high/60 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <div className="flex items-start sm:items-center gap-3 sm:gap-space-md min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-primary-container flex items-center justify-center text-on-primary-container shadow-[0_0_20px_rgba(227,27,35,0.5)] shrink-0">
              <Shield className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-primary-container/20 text-primary-container font-heading text-[10px] uppercase font-bold tracking-wider">
                  Admin Command Center
                </span>
                <span className="text-[10px] text-emerald-400 font-heading uppercase font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live MongoDB Atlas
                </span>
              </div>
              <h1 className="font-heading text-xl sm:text-2xl md:text-3xl uppercase font-bold text-on-surface mt-1">
                Arena Management Console
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={() => {
                fetchOverview();
                if (activeSection === 'users') fetchUsers();
                if (activeSection === 'plans') fetchPlans();
                if (activeSection === 'orders') fetchOrders();
                if (activeSection === 'memberships') fetchMemberships();
                if (activeSection === 'analytics') fetchAnalytics();
              }}
              className="w-full md:w-auto justify-center px-3.5 py-2 rounded bg-surface-container font-heading text-xs uppercase tracking-wider text-on-surface hover:text-primary-container border border-surface-container-highest transition-colors flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>Sync Metrics</span>
            </button>
          </div>
        </div>

        {/* Global Alert Notification */}
        {feedbackMessage.text && (
          <div
            className={`mb-space-lg p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs font-sans animate-fade-in ${
              feedbackMessage.type === 'error'
                ? 'bg-error-container/20 border-error/50 text-error'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedbackMessage.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{feedbackMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackMessage({ type: '', text: '' })}
              className="p-1 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Admin Navigation Bar */}
        <div className="flex border-b border-surface-container-high mb-space-xl gap-2 overflow-x-auto pb-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center gap-2 px-4 py-3 font-heading text-xs uppercase tracking-wider font-semibold border-b-2 transition-all whitespace-nowrap ${
                  isActive
                    ? 'border-primary-container text-primary-container bg-primary-container/5'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface hover:border-surface-container-highest'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* =========================================================================
            SECTION 1: OVERVIEW METRICS
        ========================================================================= */}
        {activeSection === 'overview' && (
          <div className="flex flex-col gap-space-xl">
            {overviewLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 text-primary-container animate-spin" />
                <span className="font-heading text-xs uppercase tracking-wider text-on-surface-variant">
                  Computing Live MongoDB Aggregates...
                </span>
              </div>
            ) : (
              <>
                {/* 8 Live Stat Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
                  {/* Revenue Card */}
                  <div className="p-space-lg rounded-2xl bg-gradient-to-br from-surface-container-low to-surface-container border-2 border-primary-container/50 shadow-[0_0_25px_rgba(227,27,35,0.2)]">
                    <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-2">
                      <span>Confirmed Revenue</span>
                      <DollarSign className="w-4 h-4 text-primary-container" />
                    </div>
                    <h2 className="font-heading text-3xl font-bold text-on-surface">
                      ₹{overview?.confirmedRevenue?.toLocaleString() || 0}
                    </h2>
                    <span className="text-[10px] text-emerald-400 font-sans mt-1 block">
                      Strictly confirmed paid transactions
                    </span>
                  </div>

                  {/* Registered Users */}
                  <div className="p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                    <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-2">
                      <span>Registered Athletes</span>
                      <Users className="w-4 h-4 text-on-surface-variant" />
                    </div>
                    <h2 className="font-heading text-3xl font-bold text-on-surface">
                      {overview?.totalUsers || 0}
                    </h2>
                    <span className="text-[10px] text-on-surface-variant font-sans mt-1 block">
                      Excludes administrator accounts
                    </span>
                  </div>

                  {/* Active Memberships */}
                  <div className="p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                    <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-2">
                      <span>Active Memberships</span>
                      <Calendar className="w-4 h-4 text-emerald-400" />
                    </div>
                    <h2 className="font-heading text-3xl font-bold text-emerald-400">
                      {overview?.activeMemberships || 0}
                    </h2>
                    <span className="text-[10px] text-on-surface-variant font-sans mt-1 block">
                      Facility entry authorized
                    </span>
                  </div>

                  {/* Expired Memberships */}
                  <div className="p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                    <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-2">
                      <span>Expired Cycles</span>
                      <Clock className="w-4 h-4 text-amber-400" />
                    </div>
                    <h2 className="font-heading text-3xl font-bold text-amber-400">
                      {overview?.expiredMemberships || 0}
                    </h2>
                    <span className="text-[10px] text-on-surface-variant font-sans mt-1 block">
                      Requires renewal purchase
                    </span>
                  </div>

                  {/* Total Orders */}
                  <div className="p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                    <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-2">
                      <span>Total Orders</span>
                      <CreditCard className="w-4 h-4 text-on-surface-variant" />
                    </div>
                    <h2 className="font-heading text-3xl font-bold text-on-surface">
                      {overview?.totalOrders || 0}
                    </h2>
                    <span className="text-[10px] text-on-surface-variant font-sans mt-1 block">
                      Internal order tokens generated
                    </span>
                  </div>

                  {/* Paid Orders */}
                  <div className="p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                    <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-2">
                      <span>Paid Orders</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>
                    <h2 className="font-heading text-3xl font-bold text-emerald-400">
                      {overview?.paidOrders || 0}
                    </h2>
                    <span className="text-[10px] text-on-surface-variant font-sans mt-1 block">
                      Cryptographically verified & captured
                    </span>
                  </div>

                  {/* Pending Orders */}
                  <div className="p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                    <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-2">
                      <span>Pending Checkout</span>
                      <Clock className="w-4 h-4 text-amber-400" />
                    </div>
                    <h2 className="font-heading text-3xl font-bold text-amber-400">
                      {overview?.pendingOrders || 0}
                    </h2>
                    <span className="text-[10px] text-on-surface-variant font-sans mt-1 block">
                      Awaiting checkout authorization
                    </span>
                  </div>

                  {/* Failed Orders */}
                  <div className="p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                    <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-2">
                      <span>Failed / Declined</span>
                      <AlertCircle className="w-4 h-4 text-error" />
                    </div>
                    <h2 className="font-heading text-3xl font-bold text-error">
                      {overview?.failedOrders || 0}
                    </h2>
                    <span className="text-[10px] text-on-surface-variant font-sans mt-1 block">
                      Declined by bank or gateway
                    </span>
                  </div>
                </div>

                {/* Quick Shortcuts */}
                <div className="p-4 sm:p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md">
                  <div>
                    <h3 className="font-heading text-lg uppercase font-bold text-on-surface">
                      Arena Operating Directives
                    </h3>
                    <p className="font-sans text-xs text-on-surface-variant mt-1">
                      Manage athlete accounts, monitor incoming Razorpay transactions, and inspect training tier pricing.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setActiveSection('users')}
                      className="flex-1 sm:flex-initial px-4 py-2 rounded bg-surface-container font-heading text-xs uppercase tracking-wider text-on-surface hover:text-primary-container border border-surface-container-highest transition-colors font-semibold"
                    >
                      Inspect Athletes
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('analytics')}
                      className="flex-1 sm:flex-initial px-4 py-2 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold hover:bg-[#ff343b] transition-all"
                    >
                      View Revenue Analytics
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* =========================================================================
            SECTION 2: USER MANAGEMENT
        ========================================================================= */}
        {activeSection === 'users' && (
          <div className="flex flex-col gap-space-md">
            {/* Search and Filter Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-3.5" />
                  <input
                    type="text"
                    placeholder="Search by name, email or phone..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
                    className="w-full h-11 pl-9 pr-3 rounded bg-surface-container-low text-on-surface font-sans text-xs border border-surface-container-high focus:outline-none focus:border-primary-container"
                  />
                </div>
                <button
                  type="button"
                  onClick={fetchUsers}
                  className="px-3 h-11 rounded bg-surface-container text-on-surface font-heading text-xs uppercase tracking-wider border border-surface-container-highest hover:text-primary-container shrink-0"
                >
                  Search
                </button>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={userStatusFilter}
                  onChange={(e) => {
                    setUserStatusFilter(e.target.value);
                  }}
                  className="w-full sm:w-auto h-11 px-3 rounded bg-surface-container-low text-on-surface font-sans text-xs border border-surface-container-high focus:outline-none"
                >
                  <option value="">All Account Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="suspended">Suspended Only</option>
                </select>
              </div>
            </div>

            {/* Users Table */}
            {usersLoading ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 text-primary-container animate-spin" />
              </div>
            ) : users.length === 0 ? (
              <div className="p-8 sm:p-12 text-center rounded-2xl bg-surface-container-low border border-surface-container-high">
                <Users className="w-10 h-10 text-on-surface-variant mx-auto mb-2 opacity-50" />
                <p className="font-heading text-sm uppercase font-semibold text-on-surface">No Athletes Found</p>
                <p className="font-sans text-xs text-on-surface-variant mt-1">Try modifying your search or filter criteria.</p>
              </div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="md:hidden flex flex-col gap-3">
                  {users.map((u) => (
                    <div
                      key={u._id}
                      className="p-4 rounded-xl border border-surface-container-high bg-surface-container-low flex flex-col gap-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-heading text-sm font-semibold text-on-surface truncate">
                            {u.name}
                          </h4>
                          <p className="text-[11px] text-on-surface-variant break-all">{u.email}</p>
                          <p className="text-[11px] text-on-surface-variant mt-0.5">
                            Phone: {u.phone || '—'}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                              u.role === 'admin'
                                ? 'bg-primary-container text-on-primary-container'
                                : 'bg-surface-container-highest text-on-surface'
                            }`}
                          >
                            {u.role}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                              u.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-error/20 text-error'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-container-high/50">
                        <button
                          type="button"
                          onClick={() => handleViewUserDetails(u._id)}
                          className="px-3 py-1.5 rounded bg-surface-container text-on-surface-variant hover:text-on-surface font-heading text-[11px] uppercase tracking-wider flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Dossier</span>
                        </button>
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleToggleUserStatus(u)}
                            className={`px-3 py-1.5 rounded bg-surface-container font-heading text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                              u.isActive ? 'text-amber-400 hover:text-amber-300' : 'text-emerald-400 hover:text-emerald-300'
                            }`}
                          >
                            {u.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                            <span>{u.isActive ? 'Suspend' : 'Activate'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto rounded-xl border border-surface-container-high bg-surface-container-low">
                  <table className="w-full text-left font-sans text-xs">
                    <thead className="bg-surface-container font-heading uppercase text-[10px] tracking-wider text-on-surface-variant border-b border-surface-container-high">
                      <tr>
                        <th className="py-3 px-4">Athlete Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-high/60">
                      {users.map((u) => (
                        <tr key={u._id} className="hover:bg-surface-container/50 transition-colors">
                          <td className="py-3.5 px-4 font-heading font-semibold text-on-surface">
                            {u.name}
                          </td>
                          <td className="py-3.5 px-4 text-on-surface-variant">{u.email}</td>
                          <td className="py-3.5 px-4 text-on-surface-variant">{u.phone || '—'}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                                u.role === 'admin'
                                  ? 'bg-primary-container text-on-primary-container'
                                  : 'bg-surface-container-highest text-on-surface'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                                u.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-error/20 text-error'
                              }`}
                            >
                              {u.isActive ? 'Active' : 'Suspended'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleViewUserDetails(u._id)}
                              className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-on-surface"
                              title="View Athlete Dossier"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {u.role !== 'admin' && (
                              <button
                                type="button"
                                onClick={() => handleToggleUserStatus(u)}
                                className={`p-1.5 rounded hover:bg-surface-container transition-colors ${
                                  u.isActive ? 'text-amber-400 hover:text-amber-300' : 'text-emerald-400 hover:text-emerald-300'
                                }`}
                                title={u.isActive ? 'Suspend Athlete' : 'Activate Athlete'}
                              >
                                {u.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* =========================================================================
            SECTION 3: MEMBERSHIP PLANS MANAGEMENT
        ========================================================================= */}
        {activeSection === 'plans' && (
          <div className="flex flex-col gap-space-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading text-xl uppercase font-bold text-on-surface">
                Membership Plans &amp; Pricing
              </h3>
              <button
                type="button"
                onClick={() => handleOpenPlanModal()}
                className="px-4 py-2 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold hover:bg-[#ff343b] transition-all flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create New Plan</span>
              </button>
            </div>

            {plansLoading ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 text-primary-container animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
                {plans.map((p) => (
                  <div
                    key={p._id}
                    className={`p-space-lg rounded-2xl bg-surface-container-low border transition-all flex flex-col justify-between ${
                      p.isActive ? 'border-surface-container-high' : 'border-error/40 opacity-70'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                            p.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-error/20 text-error'
                          }`}
                        >
                          {p.isActive ? 'Active Plan' : 'Archived'}
                        </span>
                        <span className="font-heading text-xs uppercase text-on-surface-variant font-mono">
                          {p.slug}
                        </span>
                      </div>
                      <h4 className="font-heading text-2xl uppercase font-bold text-on-surface mt-1">
                        {p.name}
                      </h4>
                      <p className="font-sans text-xs text-on-surface-variant mt-1 leading-relaxed">
                        {p.description || 'Standard facility training protocol.'}
                      </p>

                      <div className="my-4 py-3 border-y border-surface-container-high flex items-baseline gap-1">
                        <span className="font-heading text-3xl font-bold text-on-surface">
                          ₹{p.price?.toLocaleString()}
                        </span>
                        <span className="font-sans text-xs text-on-surface-variant">
                          / {p.durationMonths} Month{p.durationMonths > 1 ? 's' : ''}
                        </span>
                      </div>

                      <ul className="space-y-1.5 font-sans text-xs text-on-surface-variant">
                        {p.features?.map((f, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-primary-container shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 mt-4 border-t border-surface-container-high flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => handleOpenPlanModal(p)}
                        className="px-3 py-1.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface font-heading text-xs uppercase tracking-wider flex items-center gap-1.5 font-semibold transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit Plan</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            SECTION 4: ORDER AUDIT MANAGEMENT
        ========================================================================= */}
        {activeSection === 'orders' && (
          <div className="flex flex-col gap-space-md">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-3.5" />
                  <input
                    type="text"
                    placeholder="Search by Order ID or Razorpay Ref..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && fetchOrders()}
                    className="w-full h-11 pl-9 pr-3 rounded bg-surface-container-low text-on-surface font-sans text-xs border border-surface-container-high focus:outline-none focus:border-primary-container"
                  />
                </div>
                <button
                  type="button"
                  onClick={fetchOrders}
                  className="px-3 h-11 rounded bg-surface-container text-on-surface font-heading text-xs uppercase tracking-wider border border-surface-container-highest hover:text-primary-container shrink-0"
                >
                  Search
                </button>
              </div>

              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="w-full sm:w-auto h-11 px-3 rounded bg-surface-container-low text-on-surface font-sans text-xs border border-surface-container-high focus:outline-none"
              >
                <option value="">All Payment Statuses</option>
                <option value="paid">Paid</option>
                <option value="created">Created (Pending)</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>

            {ordersLoading ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 text-primary-container animate-spin" />
              </div>
            ) : orders.length === 0 ? (
              <div className="p-8 sm:p-12 text-center rounded-2xl bg-surface-container-low border border-surface-container-high">
                <CreditCard className="w-10 h-10 text-on-surface-variant mx-auto mb-2 opacity-50" />
                <p className="font-heading text-sm uppercase font-semibold text-on-surface">No Orders Found</p>
                <p className="font-sans text-xs text-on-surface-variant mt-1">Try adjusting status filters.</p>
              </div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="md:hidden flex flex-col gap-3">
                  {orders.map((ord) => (
                    <div
                      key={ord._id}
                      className="p-4 rounded-xl border border-surface-container-high bg-surface-container-low flex flex-col gap-2.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono font-semibold text-on-surface block">
                            #{ord._id.slice(-8)} &bull; {ord.plan?.name || 'Membership'}
                          </span>
                          <span className="font-heading font-semibold text-on-surface block mt-0.5">
                            {ord.user?.name || 'Unknown Athlete'}
                          </span>
                          <span className="text-[11px] text-on-surface-variant break-all block">
                            {ord.user?.email}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-heading text-base font-bold text-on-surface block">
                            ₹{ord.amount?.toLocaleString()}
                          </span>
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                              ord.status === 'paid'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : ord.status === 'created'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-error/20 text-error'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-surface-container-high/50 font-mono text-[11px] text-on-surface-variant space-y-0.5 break-all">
                        <div>Order: {ord.razorpayOrderId || '—'}</div>
                        <div>Pay: {ord.razorpayPaymentId || '—'}</div>
                        <div className="font-sans text-right pt-1">
                          {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto rounded-xl border border-surface-container-high bg-surface-container-low">
                  <table className="w-full text-left font-sans text-xs">
                    <thead className="bg-surface-container font-heading uppercase text-[10px] tracking-wider text-on-surface-variant border-b border-surface-container-high">
                      <tr>
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Athlete</th>
                        <th className="py-3 px-4">Plan</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Razorpay Order / Pay ID</th>
                        <th className="py-3 px-4 text-right">Created At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-high/60">
                      {orders.map((ord) => (
                        <tr key={ord._id} className="hover:bg-surface-container/50 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-semibold text-on-surface">
                            #{ord._id.slice(-8)}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-heading font-semibold text-on-surface block">
                              {ord.user?.name || 'Unknown Athlete'}
                            </span>
                            <span className="text-[11px] text-on-surface-variant">{ord.user?.email}</span>
                          </td>
                          <td className="py-3.5 px-4 font-heading uppercase text-on-surface">
                            {ord.plan?.name || 'Membership'}
                          </td>
                          <td className="py-3.5 px-4 font-heading font-bold text-on-surface">
                            ₹{ord.amount?.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                                ord.status === 'paid'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : ord.status === 'created'
                                  ? 'bg-amber-500/20 text-amber-400'
                                  : 'bg-error/20 text-error'
                              }`}
                            >
                              {ord.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-on-surface-variant">
                            <div>Order: {ord.razorpayOrderId || '—'}</div>
                            <div>Pay: {ord.razorpayPaymentId || '—'}</div>
                          </td>
                          <td className="py-3.5 px-4 text-right text-on-surface-variant">
                            {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* =========================================================================
            SECTION 5: MEMBERSHIP LIFECYCLE MANAGEMENT
        ========================================================================= */}
        {activeSection === 'memberships' && (
          <div className="flex flex-col gap-space-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-heading text-xl uppercase font-bold text-on-surface">
                Membership Roster &amp; Expirations
              </h3>
              <select
                value={membershipStatusFilter}
                onChange={(e) => setMembershipStatusFilter(e.target.value)}
                className="w-full sm:w-auto h-11 px-3 rounded bg-surface-container-low text-on-surface font-sans text-xs border border-surface-container-high focus:outline-none"
              >
                <option value="">All Membership Statuses</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {membershipsLoading ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 text-primary-container animate-spin" />
              </div>
            ) : memberships.length === 0 ? (
              <div className="p-8 sm:p-12 text-center rounded-2xl bg-surface-container-low border border-surface-container-high">
                <Calendar className="w-10 h-10 text-on-surface-variant mx-auto mb-2 opacity-50" />
                <p className="font-heading text-sm uppercase font-semibold text-on-surface">No Memberships Found</p>
              </div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="md:hidden flex flex-col gap-3">
                  {memberships.map((m) => (
                    <div
                      key={m._id}
                      className="p-4 rounded-xl border border-surface-container-high bg-surface-container-low flex flex-col gap-2.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-heading font-semibold text-on-surface block">
                            {m.user?.name || 'Unknown Athlete'}
                          </span>
                          <span className="text-[11px] text-on-surface-variant break-all block">
                            {m.user?.email}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider shrink-0 ${
                            m.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : m.status === 'expired'
                              ? 'bg-amber-500/20 text-amber-400'
                              : m.status === 'cancelled'
                              ? 'bg-error/20 text-error'
                              : 'bg-surface-container-highest text-on-surface-variant'
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-on-surface-variant pt-2 border-t border-surface-container-high/50">
                        <div className="col-span-2">
                          <span className="text-[10px] font-heading uppercase opacity-75 mr-1">Tier:</span>
                          <span className="font-heading uppercase font-semibold text-on-surface">{m.plan?.name}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-heading uppercase opacity-75">Start</span>
                          <span>
                            {new Date(m.startDate).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-heading uppercase opacity-75">Expiry</span>
                          <span className="text-on-surface font-medium">
                            {new Date(m.endDate).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>
                      {m.status === 'active' && (
                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => handleCancelMembership(m._id)}
                            className="px-3 py-1.5 rounded bg-error/10 hover:bg-error/20 text-error font-heading text-[10px] uppercase font-bold tracking-wider transition-colors"
                          >
                            Cancel Tier
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto rounded-xl border border-surface-container-high bg-surface-container-low">
                  <table className="w-full text-left font-sans text-xs">
                    <thead className="bg-surface-container font-heading uppercase text-[10px] tracking-wider text-on-surface-variant border-b border-surface-container-high">
                      <tr>
                        <th className="py-3 px-4">Athlete</th>
                        <th className="py-3 px-4">Tier Plan</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Start Date</th>
                        <th className="py-3 px-4">Expiry Date</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-high/60">
                      {memberships.map((m) => (
                        <tr key={m._id} className="hover:bg-surface-container/50 transition-colors">
                          <td className="py-3.5 px-4">
                            <span className="font-heading font-semibold text-on-surface block">
                              {m.user?.name || 'Unknown Athlete'}
                            </span>
                            <span className="text-[11px] text-on-surface-variant">{m.user?.email}</span>
                          </td>
                          <td className="py-3.5 px-4 font-heading uppercase font-semibold text-on-surface">
                            {m.plan?.name}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                                m.status === 'active'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : m.status === 'expired'
                                  ? 'bg-amber-500/20 text-amber-400'
                                  : m.status === 'cancelled'
                                  ? 'bg-error/20 text-error'
                                  : 'bg-surface-container-highest text-on-surface-variant'
                              }`}
                            >
                              {m.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-on-surface-variant">
                            {new Date(m.startDate).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </td>
                          <td className="py-3.5 px-4 text-on-surface-variant font-medium">
                            {new Date(m.endDate).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {m.status === 'active' && (
                              <button
                                type="button"
                                onClick={() => handleCancelMembership(m._id)}
                                className="px-2.5 py-1 rounded bg-error/10 hover:bg-error/20 text-error font-heading text-[10px] uppercase font-bold tracking-wider transition-colors"
                              >
                                Cancel Tier
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* =========================================================================
            SECTION 6: REAL MONGODB ANALYTICS
        ========================================================================= */}
        {activeSection === 'analytics' && (
          <div className="flex flex-col gap-space-xl">
            {analyticsLoading ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 text-primary-container animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
                {/* 1. Monthly Revenue Trend Bar Chart */}
                <div className="p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-heading text-lg uppercase font-bold text-on-surface">
                      Confirmed Revenue Trend
                    </h3>
                    <span className="font-heading text-[10px] uppercase text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-500/10">
                      Paid Orders Only
                    </span>
                  </div>

                  {analytics?.revenueTrend && analytics.revenueTrend.length > 0 ? (
                    <div className="space-y-3 pt-2">
                      {analytics.revenueTrend.map((item, idx) => (
                        <div key={idx} className="flex flex-col gap-1 font-sans text-xs">
                          <div className="flex justify-between">
                            <span className="text-on-surface-variant font-heading uppercase text-[11px]">
                              Month {item._id.month}/{item._id.year}
                            </span>
                            <span className="text-on-surface font-heading font-bold">
                              ₹{item.totalRevenue?.toLocaleString()} ({item.count} orders)
                            </span>
                          </div>
                          <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden">
                            <div
                              className="h-full bg-primary-container rounded-full"
                              style={{
                                width: `${Math.min(100, Math.max(10, (item.totalRevenue / 50000) * 100))}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-on-surface-variant py-8 text-center">
                      Insufficient historical transaction data to chart trend line.
                    </p>
                  )}
                </div>

                {/* 2. Membership Distribution by Plan */}
                <div className="p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-heading text-lg uppercase font-bold text-on-surface">
                      Active Membership Distribution
                    </h3>
                    <span className="font-heading text-[10px] uppercase text-primary-container font-bold px-2 py-0.5 rounded bg-primary-container/10">
                      Active Tiers
                    </span>
                  </div>

                  {analytics?.planDistribution && analytics.planDistribution.length > 0 ? (
                    <div className="space-y-3 pt-2">
                      {analytics.planDistribution.map((item, idx) => (
                        <div key={idx} className="flex flex-col gap-1 font-sans text-xs">
                          <div className="flex justify-between">
                            <span className="text-on-surface font-heading font-bold uppercase">
                              {item.name}
                            </span>
                            <span className="text-primary-container font-bold">
                              {item.count} athletes
                            </span>
                          </div>
                          <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${Math.min(100, item.count * 25)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-on-surface-variant py-8 text-center">
                      No active memberships currently found in database.
                    </p>
                  )}
                </div>

                {/* 3. Order Outcomes Breakdown */}
                <div className="p-5 sm:p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high">
                  <h3 className="font-heading text-lg uppercase font-bold text-on-surface mb-4">
                    Transaction Outcome Ratio
                  </h3>
                  {analytics?.orderStatusBreakdown ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {analytics.orderStatusBreakdown.map((item, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-surface-container border border-surface-container-highest">
                          <span className="font-heading text-[10px] uppercase text-on-surface-variant block">
                            Status: {item._id}
                          </span>
                          <span className="font-heading text-2xl font-bold text-on-surface mt-1 block">
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* 4. Monthly Athlete Registrations */}
                <div className="p-space-lg rounded-2xl bg-surface-container-low border border-surface-container-high">
                  <h3 className="font-heading text-lg uppercase font-bold text-on-surface mb-4">
                    Athlete Onboarding Growth
                  </h3>
                  {analytics?.registrationTrend && analytics.registrationTrend.length > 0 ? (
                    <div className="space-y-3">
                      {analytics.registrationTrend.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center py-2 border-b border-surface-container-high font-sans text-xs">
                          <span className="text-on-surface-variant font-heading uppercase">
                            Month {item._id.month}/{item._id.year}
                          </span>
                          <span className="text-on-surface font-heading font-bold text-sm">
                            +{item.count} Athletes
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-on-surface-variant py-8 text-center">
                      Registration growth metrics will appear as new athletes enroll.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            SECTION: EMAIL NOTIFICATIONS & RESEND AUDIT
        ========================================================================= */}
        {activeSection === 'emails' && (
          <div className="flex flex-col gap-space-lg">
            {/* Active Provider Indicator Banner */}
            <div className="p-4 sm:p-space-md rounded-2xl bg-surface-container-low border border-surface-container-high/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3 min-w-0 w-full md:w-auto">
                <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-primary-container border border-surface-container-high shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading text-xs font-bold uppercase tracking-wider text-on-surface">
                      Active Email Provider:
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                        emailProvider.activeProvider === 'gmail'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : emailProvider.activeProvider === 'resend'
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {emailProvider.activeProvider === 'gmail'
                        ? 'Gmail SMTP'
                        : emailProvider.activeProvider === 'resend'
                        ? 'Resend API'
                        : 'Disabled'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-heading uppercase font-semibold ${
                        emailProvider.configured
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {emailProvider.configured ? 'Configured' : 'Credentials Missing'}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant font-sans mt-1 max-w-xl break-words">
                    <span className="text-on-surface font-semibold">Sender:</span> {emailProvider.sender || 'Not configured'} &bull; {emailProvider.details || 'Provider status initialized.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0">
                <button
                  type="button"
                  onClick={handleTestProviderConnection}
                  disabled={testingConnection}
                  className="w-full md:w-auto justify-center px-3 py-2 md:py-1.5 bg-surface-container hover:bg-surface-container-high text-on-surface border border-surface-container-high font-heading text-[10px] uppercase font-bold rounded-xl transition flex items-center gap-1.5 disabled:opacity-50"
                  title="Test SMTP Authentication or Provider API Readiness without sending an email"
                >
                  <RefreshCw className={`w-3 h-3 ${testingConnection ? 'animate-spin' : ''}`} />
                  <span>{testingConnection ? 'Testing...' : 'Test Connection'}</span>
                </button>
              </div>
            </div>

            {/* 4 Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
              <div className="p-space-md rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-1">
                  <span>Total Notifications</span>
                  <Mail className="w-4 h-4 text-primary-container" />
                </div>
                <div className="font-heading text-2xl font-bold text-on-surface">
                  {emailStats.total}
                </div>
                <span className="text-[10px] text-on-surface-variant mt-1 block">
                  All transactional email jobs
                </span>
              </div>

              <div className="p-space-md rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-1">
                  <span>Delivered / Sent</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="font-heading text-2xl font-bold text-emerald-400">
                  {emailStats.sent}
                </div>
                <span className="text-[10px] text-emerald-400/80 mt-1 block">
                  Confirmed provider transmissions
                </span>
              </div>

              <div className="p-space-md rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-1">
                  <span>Queued &amp; Processing</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div className="font-heading text-2xl font-bold text-amber-400">
                  {emailStats.queued + emailStats.processing}
                </div>
                <span className="text-[10px] text-amber-400/80 mt-1 block">
                  Pending asynchronous dispatch
                </span>
              </div>

              <div className="p-space-md rounded-2xl bg-surface-container-low border border-surface-container-high/60">
                <div className="flex items-center justify-between text-on-surface-variant text-xs font-heading uppercase tracking-wider mb-1">
                  <span>Failed Deliveries</span>
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                </div>
                <div className="font-heading text-2xl font-bold text-rose-400">
                  {emailStats.failed}
                </div>
                <span className="text-[10px] text-rose-400/80 mt-1 block">
                  Exceeded max retry backoff
                </span>
              </div>
            </div>

            {/* Filter & Action Bar */}
            <div className="p-space-md rounded-2xl bg-surface-container-low border border-surface-container-high flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex flex-1 flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                  <input
                    type="text"
                    placeholder="Search recipient email, name, or subject..."
                    value={emailSearch}
                    onChange={(e) => setEmailSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && fetchEmails(1)}
                    className="w-full pl-9 pr-3 py-2 bg-surface-container rounded-xl border border-surface-container-high font-sans text-xs text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary-container"
                  />
                </div>

                <select
                  value={emailStatusFilter}
                  onChange={(e) => {
                    setEmailStatusFilter(e.target.value);
                  }}
                  className="px-3 py-2 bg-surface-container rounded-xl border border-surface-container-high font-heading text-xs uppercase text-on-surface focus:outline-none focus:border-primary-container"
                >
                  <option value="">All Statuses</option>
                  <option value="sent">Sent</option>
                  <option value="queued">Queued</option>
                  <option value="processing">Processing</option>
                  <option value="failed">Failed</option>
                  <option value="skipped">Skipped</option>
                </select>

                <select
                  value={emailTypeFilter}
                  onChange={(e) => setEmailTypeFilter(e.target.value)}
                  className="px-3 py-2 bg-surface-container rounded-xl border border-surface-container-high font-heading text-xs uppercase text-on-surface focus:outline-none focus:border-primary-container"
                >
                  <option value="">All Types</option>
                  <option value="welcome">Welcome</option>
                  <option value="membership_purchase">Membership Purchase</option>
                  <option value="membership_expiry">Expiry Reminder</option>
                  <option value="admin_registration">Admin: New Athlete</option>
                  <option value="admin_purchase">Admin: Purchase Alert</option>
                </select>

                <button
                  type="button"
                  onClick={() => fetchEmails(1)}
                  className="px-3 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface font-heading text-xs uppercase font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filter</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    fetchEmailStats();
                    fetchEmails(emailPage);
                  }}
                  className="p-2 bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface rounded-xl transition"
                  title="Refresh Notifications"
                >
                  <RefreshCw className={`w-4 h-4 ${emailsLoading ? 'animate-spin' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={handleScanExpiries}
                  disabled={scanningExpiries}
                  className="px-3 py-2 bg-primary-container/10 border border-primary-container/30 hover:bg-primary-container/20 text-primary-container font-heading text-xs uppercase font-bold rounded-xl transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  {scanningExpiries ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  <span>Run Expiry Scan</span>
                </button>
              </div>
            </div>

            {/* Email Queue Table */}
            <div className="rounded-2xl bg-surface-container-low border border-surface-container-high overflow-hidden shadow-xl">
              {emailsLoading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-8 h-8 text-primary-container animate-spin" />
                  <span className="font-heading text-xs uppercase tracking-wider text-on-surface-variant">
                    Fetching Email Queue...
                  </span>
                </div>
              ) : emails.length === 0 ? (
                <div className="py-16 text-center text-on-surface-variant font-sans text-xs">
                  No email notifications match the selected criteria.
                </div>
              ) : (
                <>
                  {/* Mobile Card View */}
                  <div className="md:hidden divide-y divide-surface-container-high/50">
                    {emails.map((item) => (
                      <div key={item._id} className="p-4 flex flex-col gap-2 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-on-surface break-all">{item.recipient}</div>
                            {item.recipientName && (
                              <div className="text-[10px] text-on-surface-variant">{item.recipientName}</div>
                            )}
                          </div>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold shrink-0 ${
                              item.status === 'sent'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : item.status === 'queued'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : item.status === 'processing'
                                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30 animate-pulse'
                                : item.status === 'failed'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : 'bg-surface-container-highest text-on-surface-variant'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div className="font-medium text-on-surface">{item.subject}</div>

                        <div className="flex flex-wrap items-center gap-2 text-[10px]">
                          <span className="px-2 py-0.5 rounded font-heading uppercase font-bold bg-surface-container-high text-on-surface-variant">
                            {item.notificationType.replace('_', ' ')}
                          </span>
                          <span className="font-mono px-1.5 py-0.5 rounded bg-surface-container border border-surface-container-high text-on-surface-variant break-all">
                            {item.eventKey}
                          </span>
                        </div>

                        {item.lastError && (
                          <div className="text-[10px] text-rose-400 break-words">
                            {item.lastError}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-on-surface-variant">
                          <span>
                            Attempts: <strong className="font-mono text-on-surface">{item.attempts}/{item.maxAttempts}</strong> &bull;{' '}
                            {new Date(item.createdAt).toLocaleString('en-IN', {
                              timeZone: 'Asia/Kolkata',
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })}
                          </span>
                          {(item.status === 'failed' || item.status === 'skipped') && (
                            <button
                              type="button"
                              onClick={() => handleRetryEmail(item._id)}
                              disabled={retryingEmailId === item._id}
                              className="px-2.5 py-1 rounded bg-primary-container/20 hover:bg-primary-container/30 text-primary-container font-heading text-[10px] uppercase font-bold transition inline-flex items-center gap-1 disabled:opacity-50 shrink-0"
                            >
                              {retryingEmailId === item._id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <RefreshCw className="w-3 h-3" />
                              )}
                              <span>Retry</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left font-sans text-xs">
                      <thead>
                        <tr className="border-b border-surface-container-high bg-surface-container font-heading text-[10px] uppercase text-on-surface-variant tracking-wider">
                          <th className="py-3 px-4">Recipient</th>
                          <th className="py-3 px-4">Subject &amp; Type</th>
                          <th className="py-3 px-4">Event Key</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Attempts</th>
                          <th className="py-3 px-4">Timestamp</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-container-high/50">
                        {emails.map((item) => (
                          <tr key={item._id} className="hover:bg-surface-container/50 transition">
                            <td className="py-3 px-4">
                              <div className="font-bold text-on-surface">{item.recipient}</div>
                              {item.recipientName && (
                                <div className="text-[10px] text-on-surface-variant">{item.recipientName}</div>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-on-surface max-w-xs truncate" title={item.subject}>
                                {item.subject}
                              </div>
                              <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[9px] font-heading uppercase font-bold bg-surface-container-high text-on-surface-variant">
                                {item.notificationType.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-on-surface-variant">
                              <span className="px-1.5 py-0.5 rounded bg-surface-container border border-surface-container-high">
                                {item.eventKey}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold ${
                                  item.status === 'sent'
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                    : item.status === 'queued'
                                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                    : item.status === 'processing'
                                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30 animate-pulse'
                                    : item.status === 'failed'
                                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                    : 'bg-surface-container-highest text-on-surface-variant'
                                }`}
                              >
                                {item.status}
                              </span>
                              {item.lastError && (
                                <div className="text-[10px] text-rose-400 mt-1 max-w-[200px] truncate" title={item.lastError}>
                                  {item.lastError}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4 font-mono text-on-surface-variant">
                              {item.attempts}/{item.maxAttempts}
                            </td>
                            <td className="py-3 px-4 text-on-surface-variant text-[11px]">
                              {new Date(item.createdAt).toLocaleString('en-IN', {
                                timeZone: 'Asia/Kolkata',
                                dateStyle: 'short',
                                timeStyle: 'short',
                              })}
                            </td>
                            <td className="py-3 px-4 text-right">
                              {(item.status === 'failed' || item.status === 'skipped') && (
                                <button
                                  type="button"
                                  onClick={() => handleRetryEmail(item._id)}
                                  disabled={retryingEmailId === item._id}
                                  className="px-2.5 py-1 rounded bg-primary-container/20 hover:bg-primary-container/30 text-primary-container font-heading text-[10px] uppercase font-bold transition inline-flex items-center gap-1 disabled:opacity-50"
                                >
                                  {retryingEmailId === item._id ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <RefreshCw className="w-3 h-3" />
                                  )}
                                  <span>Retry</span>
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* Pagination Footer */}
              {emailTotalPages > 1 && (
                <div className="p-3 border-t border-surface-container-high bg-surface-container flex items-center justify-between text-xs font-sans text-on-surface-variant">
                  <span>
                    Page {emailPage} of {emailTotalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={emailPage <= 1}
                      onClick={() => fetchEmails(emailPage - 1)}
                      className="px-3 py-1 rounded bg-surface-container-low hover:bg-surface-container-high disabled:opacity-40 transition font-heading text-[10px] uppercase"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={emailPage >= emailTotalPages}
                      onClick={() => fetchEmails(emailPage + 1)}
                      className="px-3 py-1 rounded bg-surface-container-low hover:bg-surface-container-high disabled:opacity-40 transition font-heading text-[10px] uppercase"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            SECTION 7: SYSTEM SETTINGS & AUDIT
        ========================================================================= */}
        {activeSection === 'settings' && (
          <div className="p-5 sm:p-space-lg md:p-space-xl rounded-2xl bg-surface-container-low border border-surface-container-high max-w-2xl">
            <h3 className="font-heading text-xl uppercase font-bold text-on-surface mb-2">
              System Configuration &amp; Gateway Security
            </h3>
            <p className="font-sans text-xs text-on-surface-variant mb-6">
              Core platform settings verified via server environment variables.
            </p>

            <div className="space-y-4 font-sans text-xs">
              <div className="p-3.5 rounded-xl bg-surface-container border border-surface-container-high flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <span className="font-heading font-bold uppercase text-on-surface block">
                    Payment Gateway Mode
                  </span>
                  <span className="text-on-surface-variant text-[11px]">
                    Configured via Razorpay API Keys
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded bg-primary-container/20 text-primary-container font-heading text-[10px] uppercase font-bold shrink-0">
                  TEST MODE ACTIVE
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container border border-surface-container-high flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <span className="font-heading font-bold uppercase text-on-surface block">
                    Authentication Protocol
                  </span>
                  <span className="text-on-surface-variant text-[11px]">
                    JSON Web Tokens &bull; Secure HTTP-only Cookie
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-heading text-[10px] uppercase font-bold shrink-0">
                  ENFORCED
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container border border-surface-container-high flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <span className="font-heading font-bold uppercase text-on-surface block">
                    Database Host
                  </span>
                  <span className="text-on-surface-variant text-[11px]">
                    MongoDB Atlas Sharded Cluster
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-heading text-[10px] uppercase font-bold shrink-0">
                  CONNECTED
                </span>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            MODAL 1: PLAN CREATE / EDIT MODAL
        ========================================================================= */}
        {isPlanModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-surface-container-low border border-surface-container-high p-5 sm:p-space-lg shadow-2xl relative">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container-high mb-4">
                <h3 className="font-heading text-xl uppercase font-bold text-on-surface">
                  {editingPlan ? 'Edit Membership Plan' : 'Create New Membership Plan'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(false)}
                  className="p-1 hover:text-primary-container"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {planActionError && (
                <div className="mb-4 p-3 rounded bg-error/10 border border-error/30 text-error text-xs">
                  {planActionError}
                </div>
              )}

              <form onSubmit={handleSavePlan} className="space-y-3 font-sans text-xs">
                <div>
                  <label className="block text-on-surface-variant font-heading uppercase text-[10px] mb-1">
                    Plan Name
                  </label>
                  <input
                    type="text"
                    required
                    value={planFormData.name}
                    onChange={(e) => setPlanFormData({ ...planFormData, name: e.target.value })}
                    placeholder="e.g. Championship Camp"
                    className="w-full h-10 px-3 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary-container"
                  />
                </div>

                {!editingPlan && (
                  <div>
                    <label className="block text-on-surface-variant font-heading uppercase text-[10px] mb-1">
                      Plan Slug (Unique URL identifier)
                    </label>
                    <input
                      type="text"
                      required
                      value={planFormData.slug}
                      onChange={(e) => setPlanFormData({ ...planFormData, slug: e.target.value })}
                      placeholder="e.g. championship-camp"
                      className="w-full h-10 px-3 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary-container"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-on-surface-variant font-heading uppercase text-[10px] mb-1">
                      Price (INR Integer)
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={planFormData.price}
                      onChange={(e) => setPlanFormData({ ...planFormData, price: e.target.value })}
                      placeholder="999"
                      className="w-full h-10 px-3 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary-container"
                    />
                  </div>
                  <div>
                    <label className="block text-on-surface-variant font-heading uppercase text-[10px] mb-1">
                      Duration (Calendar Months)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={planFormData.durationMonths}
                      onChange={(e) => setPlanFormData({ ...planFormData, durationMonths: e.target.value })}
                      placeholder="1"
                      className="w-full h-10 px-3 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary-container"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-on-surface-variant font-heading uppercase text-[10px] mb-1">
                    Features (One per line)
                  </label>
                  <textarea
                    rows={4}
                    value={planFormData.features}
                    onChange={(e) => setPlanFormData({ ...planFormData, features: e.target.value })}
                    placeholder="Unlimited combat arena access&#10;Olympic power racks&#10;Cryo recovery chamber access"
                    className="w-full p-3 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary-container"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="planActiveCheck"
                    checked={planFormData.isActive}
                    onChange={(e) => setPlanFormData({ ...planFormData, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-primary-container bg-surface-container border-surface-container-high"
                  />
                  <label htmlFor="planActiveCheck" className="font-heading uppercase text-[11px] text-on-surface">
                    Make Plan Active for Public Membership Selection
                  </label>
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-surface-container-high mt-4">
                  <button
                    type="button"
                    onClick={() => setIsPlanModalOpen(false)}
                    className="px-4 py-2 rounded bg-surface-container text-on-surface-variant font-heading text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase font-bold hover:bg-[#ff343b]"
                  >
                    Save Plan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =========================================================================
            MODAL 2: USER DOSSIER MODAL
        ========================================================================= */}
        {selectedUserDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-2xl rounded-2xl bg-surface-container-low border border-surface-container-high p-5 sm:p-space-lg shadow-2xl relative max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container-high mb-4 gap-2">
                <h3 className="font-heading text-lg sm:text-xl uppercase font-bold text-on-surface truncate">
                  Athlete Dossier: {selectedUserDetail.user?.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedUserDetail(null)}
                  className="p-1 hover:text-primary-container shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User Bio */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-surface-container text-xs font-sans mb-4">
                <div className="min-w-0">
                  <span className="text-on-surface-variant text-[10px] font-heading uppercase block">Email</span>
                  <span className="text-on-surface font-semibold break-all">{selectedUserDetail.user?.email}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant text-[10px] font-heading uppercase block">Phone</span>
                  <span className="text-on-surface font-semibold">{selectedUserDetail.user?.phone || 'None'}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant text-[10px] font-heading uppercase block">Account Role</span>
                  <span className="text-primary-container font-heading font-bold uppercase">{selectedUserDetail.user?.role}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant text-[10px] font-heading uppercase block">Enrolled On</span>
                  <span className="text-on-surface">{new Date(selectedUserDetail.user?.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
              </div>

              {/* Memberships */}
              <div className="mb-4">
                <h4 className="font-heading text-xs uppercase font-bold text-on-surface mb-2 tracking-wider">
                  Membership Cycles ({selectedUserDetail.memberships?.length || 0})
                </h4>
                {selectedUserDetail.memberships?.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">No memberships attached to this athlete.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedUserDetail.memberships?.map((m) => (
                      <div key={m._id} className="p-2.5 rounded-lg bg-surface-container border border-surface-container-highest flex justify-between items-center text-xs">
                        <div>
                          <span className="font-heading font-bold uppercase text-on-surface">{m.plan?.name}</span>
                          <span className="text-[10px] text-on-surface-variant block">
                            {new Date(m.startDate).toLocaleDateString('en-IN')} &bull; {new Date(m.endDate).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-heading font-bold uppercase bg-surface-container-highest">
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Orders */}
              <div>
                <h4 className="font-heading text-xs uppercase font-bold text-on-surface mb-2 tracking-wider">
                  Order Invoices ({selectedUserDetail.orders?.length || 0})
                </h4>
                {selectedUserDetail.orders?.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">No orders placed by this athlete.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedUserDetail.orders?.map((o) => (
                      <div key={o._id} className="p-2.5 rounded-lg bg-surface-container border border-surface-container-highest flex justify-between items-center text-xs">
                        <div>
                          <span className="font-mono text-[11px] text-on-surface font-semibold">#{o._id.slice(-8)}</span>
                          <span className="text-[10px] text-on-surface-variant block">
                            ₹{o.amount} &bull; {new Date(o.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-heading font-bold uppercase ${o.status === 'paid' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>
                          {o.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
