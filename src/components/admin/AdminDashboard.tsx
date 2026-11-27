import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Edit3,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import { CLINIC_INFO } from '../../config/clinic';
import {
  fetchAdminDashboardData,
  signOutAdmin,
  updateAppointmentDetails,
  updateAppointmentStatus,
} from '../../services/adminRepository';
import type {
  AdminUserSession,
  AppointmentRecord,
  AppointmentStatus,
  AppointmentUpdatePayload,
  ContactInquiryRecord,
} from '../../types/clinic';
import { EditAppointmentModal } from './EditAppointmentModal';

interface AdminDashboardProps {
  adminUser: AdminUserSession;
  onBackToSite: () => void;
  onSignedOut: () => void;
}

type AdminTab = 'overview' | 'schedule' | 'inquiries';
type StatusFilter = 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled';
type DateRangeFilter = 'all' | 'today' | 'upcoming' | 'past' | 'custom';

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isPendingStatus(status: AppointmentStatus): boolean {
  return status === 'requested' || status === 'pending';
}

function getStatusMeta(status: AppointmentStatus): {
  label: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
} {
  if (isPendingStatus(status)) {
    return {
      label: 'Pending',
      textColor: 'text-amber-800',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
    };
  }
  if (status === 'confirmed') {
    return {
      label: 'Confirmed',
      textColor: 'text-teal-800',
      bgColor: 'bg-teal-50',
      borderColor: 'border-teal-200',
    };
  }
  if (status === 'completed') {
    return {
      label: 'Completed',
      textColor: 'text-emerald-800',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
    };
  }
  return {
    label: 'Cancelled',
    textColor: 'text-red-800',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
  };
}

function parseSlotSortMinutes(slot: string): number {
  const match = slot.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 9999;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3].toUpperCase();
  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function formatIsoTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminDashboard({
  adminUser,
  onBackToSite,
  onSignedOut,
}: AdminDashboardProps) {
  const todayIso = getTodayIsoDate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');
  const [customDate, setCustomDate] = useState(todayIso);

  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryDateFilter, setInquiryDateFilter] = useState('');

  // Row mutations & modals
  const [busyRowId, setBusyRowId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [editingAppointment, setEditingAppointment] =
    useState<AppointmentRecord | null>(null);

  const loadData = useCallback(async (isInitial = false) => {
    if (isInitial) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setLoadError(null);

    try {
      const data = await fetchAdminDashboardData();
      setAppointments(data.appointments);
      setInquiries(data.inquiries);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Failed to load clinic records from Supabase.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(true);
  }, [loadData]);

  const metrics = useMemo(() => {
    const total = appointments.length;
    const pending = appointments.filter((a) => isPendingStatus(a.status)).length;
    const confirmed = appointments.filter((a) => a.status === 'confirmed').length;
    const completed = appointments.filter((a) => a.status === 'completed').length;
    const cancelled = appointments.filter((a) => a.status === 'cancelled').length;
    return { total, pending, confirmed, completed, cancelled };
  }, [appointments]);

  const todaysAppointments = useMemo(() => {
    return appointments
      .filter((a) => a.appointmentDate === todayIso)
      .sort(
        (a, b) =>
          parseSlotSortMinutes(a.timeSlot) - parseSlotSortMinutes(b.timeSlot)
      );
  }, [appointments, todayIso]);

  const upcomingAppointments = useMemo(() => {
    return appointments
      .filter((a) => a.appointmentDate > todayIso && a.status !== 'cancelled')
      .sort((a, b) => {
        if (a.appointmentDate !== b.appointmentDate) {
          return a.appointmentDate.localeCompare(b.appointmentDate);
        }
        return parseSlotSortMinutes(a.timeSlot) - parseSlotSortMinutes(b.timeSlot);
      });
  }, [appointments, todayIso]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return appointments.filter((apt) => {
      if (statusFilter === 'pending' && !isPendingStatus(apt.status)) return false;
      if (
        statusFilter !== 'all' &&
        statusFilter !== 'pending' &&
        apt.status !== statusFilter
      ) {
        return false;
      }

      if (dateFilter === 'today' && apt.appointmentDate !== todayIso) return false;
      if (dateFilter === 'upcoming' && apt.appointmentDate <= todayIso) return false;
      if (dateFilter === 'past' && apt.appointmentDate >= todayIso) return false;
      if (dateFilter === 'custom' && customDate && apt.appointmentDate !== customDate) {
        return false;
      }

      if (q) {
        const haystack = [
          apt.patientName,
          apt.mobileNumber,
          apt.referenceCode,
          apt.serviceTitle,
          apt.email ?? '',
          apt.message ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [appointments, searchQuery, statusFilter, dateFilter, customDate, todayIso]);

  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (inquiryDateFilter) {
        const createdDate = inq.createdAt.slice(0, 10);
        if (createdDate !== inquiryDateFilter) return false;
      }
      if (q) {
        const haystack = [
          inq.fullName,
          inq.phoneOrEmail,
          inq.subject,
          inq.message,
          inq.referenceCode,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [inquiries, inquirySearch, inquiryDateFilter]);

  const handleQuickStatusUpdate = async (
    apt: AppointmentRecord,
    nextStatus: AppointmentStatus
  ) => {
    setBusyRowId(apt.id);
    setActionFeedback(null);
    try {
      await updateAppointmentStatus(apt.id, nextStatus);
      await loadData(false);
      setConfirmCancelId(null);
      setActionFeedback({
        type: 'success',
        text: `Appointment ${apt.referenceCode} updated to ${getStatusMeta(nextStatus).label}.`,
      });
    } catch (err) {
      setActionFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to update appointment status.',
      });
    } finally {
      setBusyRowId(null);
    }
  };

  const handleEditSave = async (
    appointmentId: string,
    payload: AppointmentUpdatePayload
  ) => {
    await updateAppointmentDetails(appointmentId, payload);
    await loadData(false);
    setActionFeedback({
      type: 'success',
      text: 'Appointment details saved and refreshed from Supabase.',
    });
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    onSignedOut();
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== 'all' || dateFilter !== 'all';

  const breadcrumbLabel =
    activeTab === 'overview'
      ? 'Appointments Overview'
      : activeTab === 'schedule'
        ? "Today's & Upcoming Schedule"
        : 'Contact Inquiries';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-64 bg-slate-900 text-slate-200 shrink-0 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        <div>
          <div className="px-5 py-5 border-b border-slate-800">
            <p className="text-xs font-medium text-teal-400">Clinic Admin Portal</p>
            <h1 className="font-display text-base font-bold text-white mt-0.5 leading-snug">
              {CLINIC_INFO.brandShort}
            </h1>
          </div>

          <nav aria-label="Admin Navigation" className="p-3 space-y-1">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Appointments</span>
              </span>
              <span className="text-xs tabular-nums opacity-80">
                {appointments.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'schedule'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Today &amp; Upcoming</span>
              </span>
              <span className="text-xs tabular-nums opacity-80">
                {todaysAppointments.length + upcomingAppointments.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('inquiries')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'inquiries'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Inbox className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Contact Inquiries</span>
              </span>
              <span className="text-xs tabular-nums opacity-80">
                {inquiries.length}
              </span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="text-xs">
            <p className="text-slate-400">Signed in as</p>
            <p className="font-medium text-white truncate mt-0.5">{adminUser.email}</p>
            <p className="text-teal-400 capitalize mt-0.5">{adminUser.role}</p>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View Public Website</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-500 whitespace-nowrap">Clinic Admin</span>
            <span aria-hidden="true" className="text-slate-300">/</span>
            <span className="font-semibold text-slate-900 truncate">
              {breadcrumbLabel}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => loadData(false)}
              disabled={isRefreshing || isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-teal-700' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {actionFeedback && (
            <div
              role={actionFeedback.type === 'error' ? 'alert' : 'status'}
              className={`flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm ${
                actionFeedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-900'
                  : 'border-teal-200 bg-teal-50 text-teal-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {actionFeedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                )}
                <span>{actionFeedback.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setActionFeedback(null)}
                className="text-xs font-medium underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {loadError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-sm font-semibold text-red-950">
                    Unable to Load Clinic Records
                  </h2>
                  <p className="text-sm text-red-800 mt-1">{loadError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => loadData(true)}
                className="px-4 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {/* 5 Summary Metrics */}
          <section aria-label="Appointment summary counts">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('overview');
                  setStatusFilter('all');
                }}
                className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 transition-colors cursor-pointer"
              >
                <p className="text-xs font-medium text-slate-500">Total Appointments</p>
                <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                  {isLoading ? '—' : metrics.total}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('overview');
                  setStatusFilter('pending');
                }}
                className="text-left bg-white border border-slate-200 hover:border-amber-300 rounded-xl p-4 transition-colors cursor-pointer"
              >
                <p className="text-xs font-medium text-amber-800">Pending</p>
                <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                  {isLoading ? '—' : metrics.pending}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('overview');
                  setStatusFilter('confirmed');
                }}
                className="text-left bg-white border border-slate-200 hover:border-teal-300 rounded-xl p-4 transition-colors cursor-pointer"
              >
                <p className="text-xs font-medium text-teal-800">Confirmed</p>
                <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                  {isLoading ? '—' : metrics.confirmed}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('overview');
                  setStatusFilter('completed');
                }}
                className="text-left bg-white border border-slate-200 hover:border-emerald-300 rounded-xl p-4 transition-colors cursor-pointer"
              >
                <p className="text-xs font-medium text-emerald-800">Completed</p>
                <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                  {isLoading ? '—' : metrics.completed}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('overview');
                  setStatusFilter('cancelled');
                }}
                className="text-left bg-white border border-slate-200 hover:border-red-300 rounded-xl p-4 transition-colors cursor-pointer col-span-2 sm:col-span-1"
              >
                <p className="text-xs font-medium text-red-800">Cancelled</p>
                <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                  {isLoading ? '—' : metrics.cancelled}
                </p>
              </button>
            </div>
          </section>

          {/* Today's & Upcoming Appointments Sections */}
          {(activeTab === 'overview' || activeTab === 'schedule') && (
            <section
              aria-label="Today's and Upcoming Appointments"
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {/* Today's Appointments */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      Today&apos;s Appointments
                    </h2>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                      {todayIso}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-md tabular-nums">
                    {todaysAppointments.length} scheduled
                  </span>
                </div>

                <div className="divide-y divide-slate-100 flex-1">
                  {isLoading ? (
                    <div className="p-5 space-y-3">
                      <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                      <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                    </div>
                  ) : todaysAppointments.length === 0 ? (
                    <div className="p-6 text-sm text-slate-500 text-center">
                      No appointments scheduled for today ({todayIso}).
                    </div>
                  ) : (
                    todaysAppointments.map((apt) => {
                      const statusMeta = getStatusMeta(apt.status);
                      return (
                        <div
                          key={apt.id}
                          className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-slate-900 tabular-nums">
                                {apt.timeSlot}
                              </span>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="text-sm font-medium text-slate-900 truncate">
                                {apt.patientName}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 truncate mt-0.5">
                              {apt.serviceTitle} · +91 {apt.mobileNumber}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`text-xs font-medium px-2 py-0.5 rounded border ${statusMeta.bgColor} ${statusMeta.textColor} ${statusMeta.borderColor}`}
                            >
                              {statusMeta.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingAppointment(apt)}
                              aria-label={`Edit ${apt.patientName} appointment`}
                              className="p-1.5 text-slate-500 hover:text-slate-900 rounded border border-slate-200 hover:bg-white cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Upcoming Appointments */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      Upcoming Appointments
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Active future bookings sorted chronologically
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-700 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-md tabular-nums">
                    {upcomingAppointments.length} upcoming
                  </span>
                </div>

                <div className="divide-y divide-slate-100 flex-1">
                  {isLoading ? (
                    <div className="p-5 space-y-3">
                      <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                      <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                    </div>
                  ) : upcomingAppointments.length === 0 ? (
                    <div className="p-6 text-sm text-slate-500 text-center">
                      No upcoming active appointments found.
                    </div>
                  ) : (
                    upcomingAppointments
                      .slice(0, activeTab === 'schedule' ? 25 : 5)
                      .map((apt) => {
                        const statusMeta = getStatusMeta(apt.status);
                        return (
                          <div
                            key={apt.id}
                            className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-teal-800 tabular-nums">
                                  {apt.appointmentDate} · {apt.timeSlot}
                                </span>
                                <span aria-hidden="true" className="text-slate-300">·</span>
                                <span className="text-sm font-medium text-slate-900 truncate">
                                  {apt.patientName}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 truncate mt-0.5">
                                {apt.serviceTitle} · +91 {apt.mobileNumber}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`text-xs font-medium px-2 py-0.5 rounded border ${statusMeta.bgColor} ${statusMeta.textColor} ${statusMeta.borderColor}`}
                              >
                                {statusMeta.label}
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditingAppointment(apt)}
                                aria-label={`Edit ${apt.patientName} appointment`}
                                className="p-1.5 text-slate-500 hover:text-slate-900 rounded border border-slate-200 hover:bg-white cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Full Appointments Table with Search, Date & Status Filters */}
          {activeTab === 'overview' && (
            <section
              aria-label="All Appointments Management"
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="p-5 border-b border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      All Appointment Records
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Showing <span className="tabular-nums font-medium">{filteredAppointments.length}</span> of{' '}
                      <span className="tabular-nums font-medium">{appointments.length}</span> records from Supabase
                    </p>
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('all');
                        setDateFilter('all');
                      }}
                      className="text-xs font-medium text-teal-700 hover:text-teal-800 underline cursor-pointer self-start sm:self-auto"
                    >
                      Clear All Filters
                    </button>
                  )}
                </div>

                {/* Filter Controls */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5 relative">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Search appointments"
                      placeholder="Search patient name, phone, reference code, service..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <select
                      aria-label="Filter by status"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="md:col-span-4 flex items-center gap-2">
                    <select
                      aria-label="Filter by date range"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value as DateRangeFilter)}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      <option value="all">All Dates</option>
                      <option value="today">Today ({todayIso})</option>
                      <option value="upcoming">Upcoming</option>
                      <option value="past">Past Dates</option>
                      <option value="custom">Specific Date</option>
                    </select>

                    {dateFilter === 'custom' && (
                      <input
                        type="date"
                        aria-label="Select specific date"
                        value={customDate}
                        onChange={(e) => setCustomDate(e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Appointments Data Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4 whitespace-nowrap">Reference</th>
                      <th className="py-3 px-4 whitespace-nowrap">Patient</th>
                      <th className="py-3 px-4 whitespace-nowrap">Phone</th>
                      <th className="py-3 px-4 whitespace-nowrap">Dental Service</th>
                      <th className="py-3 px-4 whitespace-nowrap">Date &amp; Time</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-4 whitespace-nowrap text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {isLoading ? (
                      Array.from({ length: 4 }).map((_, i) => (
                        <tr key={i}>
                          <td colSpan={7} className="p-4">
                            <div className="h-9 bg-slate-100 rounded animate-pulse" />
                          </td>
                        </tr>
                      ))
                    ) : filteredAppointments.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 px-4 text-center">
                          <Calendar
                            className="w-8 h-8 text-slate-300 mx-auto mb-2"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-medium text-slate-700">
                            No appointments match your current view
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {appointments.length === 0
                              ? 'New patient appointment requests submitted on the clinic website will appear here.'
                              : 'Try clearing or adjusting your search, date, or status filters.'}
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredAppointments.map((apt) => {
                        const statusMeta = getStatusMeta(apt.status);
                        const isBusy = busyRowId === apt.id;
                        const whatsappUrl = `${CLINIC_INFO.whatsappBaseUrl}?text=${encodeURIComponent(
                          `Hello ${apt.patientName}, this is ${CLINIC_INFO.fullName} regarding your appointment (${apt.referenceCode}) for ${apt.serviceTitle} on ${apt.appointmentDate} at ${apt.timeSlot}.`
                        )}`;

                        return (
                          <tr
                            key={apt.id}
                            className="hover:bg-slate-50/70 transition-colors align-top"
                          >
                            <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                              {apt.referenceCode}
                            </td>

                            <td className="py-3.5 px-4 min-w-[180px]">
                              <p className="font-medium text-slate-900">
                                {apt.patientName}
                              </p>
                              {apt.email && (
                                <p className="text-xs text-slate-500">{apt.email}</p>
                              )}
                              {apt.message && (
                                <p className="text-xs text-slate-600 mt-1 line-clamp-2 max-w-xs">
                                  Note: {apt.message}
                                </p>
                              )}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <a
                                  href={`tel:+91${apt.mobileNumber}`}
                                  className="inline-flex items-center gap-1 text-slate-900 hover:text-teal-700 font-medium tabular-nums"
                                >
                                  <Phone className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                                  <span>+91 {apt.mobileNumber}</span>
                                </a>
                                <a
                                  href={whatsappUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Message patient on WhatsApp"
                                  aria-label={`Message ${apt.patientName} on WhatsApp`}
                                  className="p-1 text-teal-700 hover:bg-teal-50 rounded"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-slate-700 min-w-[170px]">
                              {apt.serviceTitle}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                              <div className="text-slate-900 font-medium">
                                {apt.appointmentDate}
                              </div>
                              <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                <Clock className="w-3 h-3" aria-hidden="true" />
                                <span>{apt.timeSlot}</span>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center text-xs font-medium px-2.5 py-1 rounded border ${statusMeta.bgColor} ${statusMeta.textColor} ${statusMeta.borderColor}`}
                              >
                                {statusMeta.label}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap text-right">
                              {isBusy ? (
                                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                  Updating...
                                </span>
                              ) : confirmCancelId === apt.id ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuickStatusUpdate(apt, 'cancelled')
                                    }
                                    className="px-2.5 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded cursor-pointer"
                                  >
                                    Confirm Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmCancelId(null)}
                                    className="px-2 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                                  >
                                    Keep
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1.5">
                                  {isPendingStatus(apt.status) && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleQuickStatusUpdate(apt, 'confirmed')
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Confirm</span>
                                    </button>
                                  )}

                                  {apt.status === 'confirmed' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleQuickStatusUpdate(apt, 'completed')
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded cursor-pointer"
                                    >
                                      <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Complete</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => setEditingAppointment(apt)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Edit</span>
                                  </button>

                                  {apt.status !== 'cancelled' && (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmCancelId(apt.id)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-700 bg-white hover:bg-red-50 border border-red-200 rounded cursor-pointer"
                                    >
                                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Cancel</span>
                                    </button>
                                  )}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Contact Inquiries Section (Separate View) */}
          {activeTab === 'inquiries' && (
            <section
              aria-label="Contact Inquiries"
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="p-5 border-b border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Patient Contact Inquiries
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Showing <span className="tabular-nums font-medium">{filteredInquiries.length}</span> of{' '}
                      <span className="tabular-nums font-medium">{inquiries.length}</span> inquiries from Supabase
                    </p>
                  </div>

                  {(inquirySearch || inquiryDateFilter) && (
                    <button
                      type="button"
                      onClick={() => {
                        setInquirySearch('');
                        setInquiryDateFilter('');
                      }}
                      className="text-xs font-medium text-teal-700 hover:text-teal-800 underline cursor-pointer self-start sm:self-auto"
                    >
                      Clear Inquiry Filters
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-8 relative">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Search contact inquiries"
                      placeholder="Search sender name, phone or email, subject, message..."
                      value={inquirySearch}
                      onChange={(e) => setInquirySearch(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="date"
                      aria-label="Filter inquiries by date"
                      value={inquiryDateFilter}
                      onChange={(e) => setInquiryDateFilter(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4 whitespace-nowrap">Reference</th>
                      <th className="py-3 px-4 whitespace-nowrap">Sender</th>
                      <th className="py-3 px-4 whitespace-nowrap">Contact</th>
                      <th className="py-3 px-4 whitespace-nowrap">Subject</th>
                      <th className="py-3 px-4">Message</th>
                      <th className="py-3 px-4 whitespace-nowrap">Received</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {isLoading ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <tr key={i}>
                          <td colSpan={6} className="p-4">
                            <div className="h-9 bg-slate-100 rounded animate-pulse" />
                          </td>
                        </tr>
                      ))
                    ) : filteredInquiries.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 px-4 text-center">
                          <Inbox
                            className="w-8 h-8 text-slate-300 mx-auto mb-2"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-medium text-slate-700">
                            No contact inquiries found
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Messages submitted through the Contact Us form will appear here.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredInquiries.map((inq) => (
                        <tr
                          key={inq.id}
                          className="hover:bg-slate-50/70 transition-colors align-top"
                        >
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                            {inq.referenceCode}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                            {inq.fullName}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap tabular-nums">
                            {inq.phoneOrEmail}
                          </td>
                          <td className="py-3.5 px-4 text-slate-800 whitespace-nowrap">
                            {inq.subject}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 min-w-[240px] max-w-md leading-relaxed">
                            {inq.message}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                            {formatIsoTimestamp(inq.createdAt)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>

      <EditAppointmentModal
        appointment={editingAppointment}
        onClose={() => setEditingAppointment(null)}
        onSave={handleEditSave}
      />
    </div>
  );
}
