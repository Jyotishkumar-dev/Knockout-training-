import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  User,
  Shield,
  CreditCard,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Lock,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Loader2,
  FileText,
  KeyRound,
  Sparkles,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, login } = useAuth();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'memberships' | 'orders' | 'profile'
  const [loading, setLoading] = useState(true);
  const [currentMembership, setCurrentMembership] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  // Profile Edit State
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileUpdating, setProfileUpdating] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordUpdating, setPasswordUpdating] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [currentRes, allMembershipsRes, ordersRes] = await Promise.allSettled([
        api.get('/memberships/me/current'),
        api.get('/memberships/me'),
        api.get('/orders/me'),
      ]);

      if (currentRes.status === 'fulfilled' && currentRes.value.data?.success) {
        setCurrentMembership(currentRes.value.data.data);
      } else {
        setCurrentMembership(null);
      }

      if (allMembershipsRes.status === 'fulfilled' && allMembershipsRes.value.data?.success) {
        setMemberships(allMembershipsRes.value.data.data || []);
      } else {
        setMemberships([]);
      }

      if (ordersRes.status === 'fulfilled' && ordersRes.value.data?.success) {
        setOrders(ordersRes.value.data.orders || []);
      } else {
        setOrders([]);
      }
    } catch (err) {
      setError('Unable to load full athlete metrics. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
    }
  }, [user]);

  // Days remaining calculation
  const getDaysRemaining = (endDate) => {
    if (!endDate) return 0;
    const end = new Date(endDate);
    const now = new Date();
    const diff = end - now;
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  // Handle Profile Update
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileUpdating(true);
    setProfileSuccess('');
    setProfileError('');
    try {
      const res = await api.put('/auth/profile', {
        name: profileName,
        phone: profilePhone,
      });
      if (res.data?.success) {
        setProfileSuccess('Profile credentials successfully updated.');
        // Refresh session
        window.location.reload();
      }
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setProfileUpdating(false);
    }
  };

  // Handle Password Change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordUpdating(true);
    setPasswordSuccess('');
    setPasswordError('');

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      setPasswordUpdating(false);
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      setPasswordUpdating(false);
      return;
    }

    try {
      const res = await api.put('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      if (res.data?.success) {
        setPasswordSuccess('Password securely updated.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to change password. Verify your current password.');
    } finally {
      setPasswordUpdating(false);
    }
  };

  const daysRemaining = currentMembership ? getDaysRemaining(currentMembership.endDate) : 0;

  return (
    <div className="w-full flex-1 py-space-xl md:py-space-2xl relative z-10">
      <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
        {/* Top Athlete Header */}
        <div className="mb-space-xl flex flex-col md:flex-row md:items-center justify-between gap-space-md p-5 sm:p-space-lg md:p-space-xl rounded-2xl bg-surface-container-low border border-surface-container-high/60 shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
          <div className="flex items-start sm:items-center gap-3 sm:gap-space-md min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container text-lg sm:text-xl font-heading font-bold shadow-[0_0_20px_rgba(227,27,35,0.4)] shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-heading text-xs uppercase tracking-wider text-primary-container font-bold">
                  {user?.role === 'admin' ? 'Arena Commander' : 'Registered Athlete'}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-heading uppercase font-semibold">
                  Member since {user?.createdAt ? new Date(user.createdAt).getFullYear() : '2026'}
                </span>
              </div>
              <h1 className="font-heading text-xl sm:text-2xl md:text-3xl uppercase font-bold text-on-surface mt-1 break-words">
                Welcome, {user?.name || 'Athlete'}
              </h1>
              <p className="font-sans text-xs text-on-surface-variant mt-0.5 break-all sm:break-normal">
                {user?.email} &bull; {user?.phone || 'No phone registered'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <Link
              to="/membership"
              className="w-full md:w-auto justify-center px-4 py-2.5 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold hover:bg-[#ff343b] transition-all flex items-center gap-1.5 shadow-[0_0_15px_rgba(227,27,35,0.3)]"
            >
              <span>{currentMembership ? 'Extend Membership' : 'Join Training Camp'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex border-b border-surface-container-high mb-space-xl gap-2 overflow-x-auto pb-1">
          {[
            { id: 'overview', label: 'Overview', icon: Sparkles },
            { id: 'memberships', label: 'Membership History', icon: Calendar },
            { id: 'orders', label: 'Orders & Receipts', icon: CreditCard },
            { id: 'profile', label: 'Profile & Security', icon: KeyRound },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 font-heading text-xs uppercase tracking-wider font-semibold border-b-2 transition-all whitespace-nowrap ${
                  isActive
                    ? 'border-primary-container text-primary-container bg-primary-container/5'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface hover:border-surface-container-highest'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-primary-container animate-spin" />
            <span className="font-heading text-xs uppercase tracking-wider text-on-surface-variant">
              Synchronizing Athlete Records...
            </span>
          </div>
        )}

        {!loading && (
          <>
            {/* =========================================================================
                TAB 1: OVERVIEW
            ========================================================================= */}
            {activeTab === 'overview' && (
              <div className="flex flex-col gap-space-xl">
                {/* Active Membership Banner Card */}
                {currentMembership ? (
                  <div className="p-5 sm:p-space-lg md:p-space-xl rounded-2xl bg-gradient-to-r from-surface-container-low to-surface-container border-2 border-primary-container/70 shadow-[0_0_35px_rgba(227,27,35,0.25)] relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-primary-container/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-lg">
                      <div className="w-full lg:w-auto">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-heading text-[10px] uppercase font-bold tracking-wider">
                            Active Membership
                          </span>
                          <span className="font-heading text-xs uppercase text-on-surface-variant tracking-wider">
                            Tier: {currentMembership.plan?.name}
                          </span>
                        </div>
                        <h2 className="font-heading text-2xl sm:text-3xl uppercase font-bold text-on-surface">
                          {currentMembership.plan?.name} Protocol
                        </h2>
                        <p className="font-sans text-xs text-on-surface-variant mt-1 max-w-xl">
                          Unlimited access to all heavy bag rows, sparring arena, Olympic power racks, and athlete cryo recovery facilities.
                        </p>

                        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs font-sans">
                          <div className="p-2.5 rounded-lg bg-surface-container-high/60 border border-surface-container-highest">
                            <span className="text-on-surface-variant block text-[10px] font-heading uppercase">Start Date</span>
                            <span className="text-on-surface font-semibold">
                              {new Date(currentMembership.startDate).toLocaleDateString('en-IN', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-surface-container-high/60 border border-surface-container-highest">
                            <span className="text-on-surface-variant block text-[10px] font-heading uppercase">Expiry Date</span>
                            <span className="text-on-surface font-semibold">
                              {new Date(currentMembership.endDate).toLocaleDateString('en-IN', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-surface-container-high/60 border border-surface-container-highest">
                            <span className="text-on-surface-variant block text-[10px] font-heading uppercase">Days Remaining</span>
                            <span className="text-primary-container font-heading font-bold text-sm">
                              {daysRemaining} Days
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-surface-container-high/60 border border-surface-container-highest">
                            <span className="text-on-surface-variant block text-[10px] font-heading uppercase">Duration</span>
                            <span className="text-on-surface font-semibold">
                              {currentMembership.plan?.durationMonths} Month{currentMembership.plan?.durationMonths > 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 shrink-0 w-full lg:w-auto">
                        <Link
                          to="/membership"
                          className="px-6 py-3 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold hover:bg-[#ff343b] transition-all text-center"
                        >
                          Renew or Upgrade Plan
                        </Link>
                        <button
                          type="button"
                          onClick={() => setActiveTab('memberships')}
                          className="px-6 py-2.5 rounded bg-surface-container font-heading text-xs uppercase tracking-wider text-on-surface-variant hover:text-on-surface border border-surface-container-highest transition-colors text-center"
                        >
                          View Membership History
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 sm:p-space-lg md:p-space-xl rounded-2xl bg-surface-container-low border border-surface-container-high flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-space-lg">
                    <div className="flex items-start sm:items-center gap-3 sm:gap-space-md">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant shrink-0">
                        <AlertCircle className="w-6 h-6 text-primary-container" />
                      </div>
                      <div>
                        <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface-variant font-heading text-[10px] uppercase font-bold tracking-wider">
                          No Active Membership
                        </span>
                        <h3 className="font-heading text-lg sm:text-xl uppercase font-bold text-on-surface mt-1">
                          You do not currently hold an active training tier
                        </h3>
                        <p className="font-sans text-xs text-on-surface-variant mt-0.5">
                          Select a training tier to unlock facility check-ins, sparring masterclasses, and Olympic equipment.
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/membership"
                      className="w-full sm:w-auto text-center px-6 py-3 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold hover:bg-[#ff343b] transition-all shrink-0"
                    >
                      Choose Membership Tier
                    </Link>
                  </div>
                )}

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md">
                  <div className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
                    <span className="font-heading text-xs uppercase text-on-surface-variant tracking-wider">
                      Total Orders Placed
                    </span>
                    <h3 className="font-heading text-3xl font-bold text-on-surface mt-1">
                      {orders.length}
                    </h3>
                    <p className="font-sans text-[11px] text-on-surface-variant mt-1">
                      {orders.filter((o) => o.status === 'paid').length} verified paid transactions
                    </p>
                  </div>
                  <div className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
                    <span className="font-heading text-xs uppercase text-on-surface-variant tracking-wider">
                      Membership Status
                    </span>
                    <h3 className="font-heading text-3xl font-bold text-on-surface mt-1 capitalize">
                      {currentMembership ? currentMembership.status : 'None'}
                    </h3>
                    <p className="font-sans text-[11px] text-on-surface-variant mt-1">
                      {currentMembership ? `${daysRemaining} days remaining` : 'No active cycle'}
                    </p>
                  </div>
                  <div className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
                    <span className="font-heading text-xs uppercase text-on-surface-variant tracking-wider">
                      Account Tier
                    </span>
                    <h3 className="font-heading text-3xl font-bold text-primary-container mt-1 uppercase">
                      {user?.role || 'User'}
                    </h3>
                    <p className="font-sans text-[11px] text-on-surface-variant mt-1">
                      Role verified in MongoDB
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* =========================================================================
                TAB 2: MEMBERSHIP HISTORY
            ========================================================================= */}
            {activeTab === 'memberships' && (
              <div className="flex flex-col gap-space-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-heading text-xl uppercase font-bold text-on-surface">
                    Membership History &amp; Records
                  </h3>
                  <Link
                    to="/membership"
                    className="font-heading text-xs uppercase text-primary-container font-semibold hover:underline"
                  >
                    + Purchase New Tier
                  </Link>
                </div>

                {memberships.length === 0 ? (
                  <div className="p-8 sm:p-12 text-center rounded-2xl bg-surface-container-low border border-surface-container-high">
                    <Calendar className="w-10 h-10 text-on-surface-variant mx-auto mb-2 opacity-50" />
                    <p className="font-heading text-sm uppercase font-semibold text-on-surface">No Membership Records</p>
                    <p className="font-sans text-xs text-on-surface-variant mt-1">
                      You haven&apos;t activated any membership cycles yet.
                    </p>
                    <Link
                      to="/membership"
                      className="mt-4 inline-block px-4 py-2 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase font-bold"
                    >
                      Browse Plans
                    </Link>
                  </div>
                ) : (
                  <>
                    {/* Mobile Card View */}
                    <div className="md:hidden flex flex-col gap-3">
                      {memberships.map((mem) => {
                        const isActive = mem.status === 'active';
                        return (
                          <div
                            key={mem._id}
                            className="p-4 rounded-xl border border-surface-container-high bg-surface-container-low flex flex-col gap-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-heading text-sm uppercase font-bold text-on-surface">
                                {mem.plan?.name || 'Membership Plan'}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider shrink-0 ${
                                  isActive
                                    ? 'bg-emerald-500/20 text-emerald-400'
                                    : mem.status === 'expired'
                                    ? 'bg-amber-500/20 text-amber-400'
                                    : 'bg-surface-container-highest text-on-surface-variant'
                                }`}
                              >
                                {mem.status}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[11px] text-on-surface-variant pt-2 border-t border-surface-container-high/50">
                              <div>
                                <span className="block text-[10px] font-heading uppercase opacity-75">Start</span>
                                <span className="text-on-surface font-medium">
                                  {new Date(mem.startDate).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] font-heading uppercase opacity-75">Expiry</span>
                                <span className="text-on-surface font-medium">
                                  {new Date(mem.endDate).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] font-heading uppercase opacity-75">Duration</span>
                                <span>
                                  {mem.plan?.durationMonths || 1} Month{mem.plan?.durationMonths > 1 ? 's' : ''}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] font-heading uppercase opacity-75">Order Ref</span>
                                <span className="font-mono">
                                  {mem.order ? mem.order.toString().slice(-8) : 'N/A'}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden md:block overflow-x-auto rounded-xl border border-surface-container-high bg-surface-container-low">
                      <table className="w-full text-left font-sans text-xs">
                        <thead className="bg-surface-container font-heading uppercase text-[10px] tracking-wider text-on-surface-variant border-b border-surface-container-high">
                          <tr>
                            <th className="py-3 px-4">Plan Name</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Start Date</th>
                            <th className="py-3 px-4">Expiry Date</th>
                            <th className="py-3 px-4">Duration</th>
                            <th className="py-3 px-4 text-right">Order Ref</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-container-high/60">
                          {memberships.map((mem) => {
                            const isActive = mem.status === 'active';
                            return (
                              <tr key={mem._id} className="hover:bg-surface-container/50 transition-colors">
                                <td className="py-3.5 px-4 font-heading text-xs uppercase font-bold text-on-surface">
                                  {mem.plan?.name || 'Membership Plan'}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                                      isActive
                                        ? 'bg-emerald-500/20 text-emerald-400'
                                        : mem.status === 'expired'
                                        ? 'bg-amber-500/20 text-amber-400'
                                        : 'bg-surface-container-highest text-on-surface-variant'
                                    }`}
                                  >
                                    {mem.status}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-on-surface-variant">
                                  {new Date(mem.startDate).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </td>
                                <td className="py-3.5 px-4 text-on-surface-variant font-medium">
                                  {new Date(mem.endDate).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </td>
                                <td className="py-3.5 px-4 text-on-surface-variant">
                                  {mem.plan?.durationMonths || 1} Month{mem.plan?.durationMonths > 1 ? 's' : ''}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono text-[11px] text-on-surface-variant">
                                  {mem.order ? mem.order.toString().slice(-8) : 'N/A'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* =========================================================================
                TAB 3: ORDERS & RECEIPTS
            ========================================================================= */}
            {activeTab === 'orders' && (
              <div className="flex flex-col gap-space-md">
                <h3 className="font-heading text-xl uppercase font-bold text-on-surface">
                  Order &amp; Payment Transactions
                </h3>

                {orders.length === 0 ? (
                  <div className="p-8 sm:p-12 text-center rounded-2xl bg-surface-container-low border border-surface-container-high">
                    <CreditCard className="w-10 h-10 text-on-surface-variant mx-auto mb-2 opacity-50" />
                    <p className="font-heading text-sm uppercase font-semibold text-on-surface">No Orders Found</p>
                    <p className="font-sans text-xs text-on-surface-variant mt-1">
                      You haven&apos;t initiated any membership purchases yet.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Card View */}
                    <div className="md:hidden flex flex-col gap-3">
                      {orders.map((ord) => {
                        const isPaid = ord.status === 'paid';
                        return (
                          <div
                            key={ord._id}
                            className="p-4 rounded-xl border border-surface-container-high bg-surface-container-low flex flex-col gap-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <span className="font-mono text-xs text-on-surface-variant block">
                                  #{ord._id.slice(-8)}
                                </span>
                                <span className="font-heading text-sm uppercase font-bold text-on-surface">
                                  {ord.plan?.name || 'Membership'}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="font-heading text-base font-bold text-on-surface block">
                                  ₹{ord.amount?.toLocaleString()}
                                </span>
                                <span
                                  className={`inline-block px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                                    isPaid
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
                            <div className="grid grid-cols-2 gap-2 text-[11px] text-on-surface-variant pt-2 border-t border-surface-container-high/50">
                              <div className="min-w-0">
                                <span className="block text-[10px] font-heading uppercase opacity-75">Payment Ref</span>
                                <span className="font-mono break-all">
                                  {ord.razorpayPaymentId || (isPaid ? 'Verified' : '—')}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="block text-[10px] font-heading uppercase opacity-75">Date</span>
                                <span>
                                  {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden md:block overflow-x-auto rounded-xl border border-surface-container-high bg-surface-container-low">
                      <table className="w-full text-left font-sans text-xs">
                        <thead className="bg-surface-container font-heading uppercase text-[10px] tracking-wider text-on-surface-variant border-b border-surface-container-high">
                          <tr>
                            <th className="py-3 px-4">Order ID</th>
                            <th className="py-3 px-4">Tier</th>
                            <th className="py-3 px-4">Amount</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Payment Ref</th>
                            <th className="py-3 px-4 text-right">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-container-high/60">
                          {orders.map((ord) => {
                            const isPaid = ord.status === 'paid';
                            return (
                              <tr key={ord._id} className="hover:bg-surface-container/50 transition-colors">
                                <td className="py-3.5 px-4 font-mono text-xs text-on-surface">
                                  #{ord._id.slice(-8)}
                                </td>
                                <td className="py-3.5 px-4 font-heading uppercase font-semibold text-on-surface">
                                  {ord.plan?.name || 'Membership'}
                                </td>
                                <td className="py-3.5 px-4 font-heading font-bold text-on-surface">
                                  ₹{ord.amount?.toLocaleString()}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase font-bold tracking-wider ${
                                      isPaid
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
                                  {ord.razorpayPaymentId || (isPaid ? 'Verified' : '—')}
                                </td>
                                <td className="py-3.5 px-4 text-right text-on-surface-variant">
                                  {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* =========================================================================
                TAB 4: PROFILE & SECURITY MANAGEMENT
            ========================================================================= */}
            {activeTab === 'profile' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-xl">
                {/* Profile Details Form */}
                <div className="p-5 sm:p-space-lg md:p-space-xl rounded-2xl bg-surface-container-low border border-surface-container-high">
                  <div className="flex items-center gap-2 mb-4">
                    <User className="w-5 h-5 text-primary-container" />
                    <h3 className="font-heading text-lg uppercase font-bold text-on-surface">
                      Athlete Profile
                    </h3>
                  </div>

                  {profileSuccess && (
                    <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{profileSuccess}</span>
                    </div>
                  )}

                  {profileError && (
                    <div className="mb-4 p-3 rounded-lg bg-error/10 border border-error/30 text-error text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{profileError}</span>
                    </div>
                  )}

                  <form onSubmit={handleProfileSubmit} className="flex flex-col gap-4 font-sans text-xs">
                    <div>
                      <label className="block text-on-surface-variant font-heading uppercase tracking-wider text-[10px] mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full h-11 px-3 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary-container transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-on-surface-variant font-heading uppercase tracking-wider text-[10px] mb-1">
                        Email Address (Immutable)
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user?.email || ''}
                        className="w-full h-11 px-3 rounded bg-surface-container-lowest text-on-surface-variant/70 border border-surface-container-high cursor-not-allowed"
                      />
                      <span className="text-[10px] text-on-surface-variant opacity-60 mt-1 block">
                        Account email is locked to prevent session hijacking.
                      </span>
                    </div>

                    <div>
                      <label className="block text-on-surface-variant font-heading uppercase tracking-wider text-[10px] mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        placeholder="e.g. 9876543210"
                        className="w-full h-11 px-3 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary-container transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-on-surface-variant font-heading uppercase tracking-wider text-[10px] mb-1">
                        Assigned Role (Server Authoritative)
                      </label>
                      <input
                        type="text"
                        disabled
                        value={user?.role || 'user'}
                        className="w-full h-11 px-3 rounded bg-surface-container-lowest text-on-surface-variant/70 border border-surface-container-high uppercase font-heading font-bold cursor-not-allowed"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={profileUpdating}
                      className="mt-2 py-3 px-4 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold hover:bg-[#ff343b] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {profileUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      <span>Save Profile Changes</span>
                    </button>
                  </form>
                </div>

                {/* Password Change Form */}
                <div className="p-5 sm:p-space-lg md:p-space-xl rounded-2xl bg-surface-container-low border border-surface-container-high">
                  <div className="flex items-center gap-2 mb-4">
                    <Lock className="w-5 h-5 text-primary-container" />
                    <h3 className="font-heading text-lg uppercase font-bold text-on-surface">
                      Security &amp; Password
                    </h3>
                  </div>

                  {passwordSuccess && (
                    <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{passwordSuccess}</span>
                    </div>
                  )}

                  {passwordError && (
                    <div className="mb-4 p-3 rounded-lg bg-error/10 border border-error/30 text-error text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{passwordError}</span>
                    </div>
                  )}

                  <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4 font-sans text-xs">
                    <div>
                      <label className="block text-on-surface-variant font-heading uppercase tracking-wider text-[10px] mb-1">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full h-11 px-3 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary-container transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-on-surface-variant font-heading uppercase tracking-wider text-[10px] mb-1">
                        New Password (Min 6 Characters)
                      </label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full h-11 px-3 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary-container transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-on-surface-variant font-heading uppercase tracking-wider text-[10px] mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full h-11 px-3 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary-container transition-colors"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={passwordUpdating}
                      className="mt-2 py-3 px-4 rounded bg-surface-container-high text-on-surface hover:bg-primary-container hover:text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {passwordUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      <span>Update Password</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
