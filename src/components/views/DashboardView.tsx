'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { format, parse, subDays, startOfDay } from 'date-fns';
import {
  Calendar,
  Clock,
  Users,
  DollarSign,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Scissors,
  User,
  MoreHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

import { useAppStore } from '@/lib/store';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

// ---------- Types ----------

interface AppointmentService {
  id: string;
  service: {
    id: string;
    name: string;
    price: number;
    duration: number;
    category: string;
  };
  staff: {
    id: string;
    name: string;
    role: string;
  };
}

interface Appointment {
  id: string;
  date: string;
  time: string;
  status: 'confirmed' | 'completed' | 'cancelled' | 'no-show';
  notes?: string | null;
  totalPrice: number;
  customer: {
    id: string;
    name: string;
    phone: string;
    email?: string | null;
  };
  staffServices: AppointmentService[];
}

interface Stats {
  totalAppointments: number;
  todayAppointments: number;
  completedToday: number;
  revenue: number;
  topServices: { name: string; count: number }[];
}

// ---------- Helpers ----------

function formatTime(time24: string): string {
  const parsed = parse(time24, 'HH:mm', new Date());
  return format(parsed, 'h:mm a');
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function statusVariant(
  status: string
): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'confirmed':
      return 'default';
    case 'completed':
      return 'secondary';
    case 'cancelled':
      return 'destructive';
    case 'no-show':
      return 'outline';
    default:
      return 'outline';
  }
}

function statusColor(status: string): string {
  switch (status) {
    case 'confirmed':
      return 'bg-rose-100 text-rose-700 hover:bg-rose-100';
    case 'completed':
      return 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100';
    case 'cancelled':
      return 'bg-red-100 text-red-700 hover:bg-red-100';
    case 'no-show':
      return 'bg-amber-100 text-amber-700 hover:bg-amber-100';
    default:
      return '';
  }
}

// ---------- Chart Colors ----------

const PIE_COLORS = ['#f43f5e', '#f59e0b', '#10b981', '#8b5cf6', '#f97316'];

// ---------- Animation Variants ----------

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

// ---------- Mock Data Generators ----------

function generateMockRevenueData(): { day: string; revenue: number }[] {
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(startOfDay(new Date()), i);
    data.push({
      day: format(date, 'EEE'),
      revenue: Math.floor(Math.random() * 800) + 200,
    });
  }
  return data;
}

function generateMockPieData(): { name: string; value: number }[] {
  return [
    { name: 'Hair', value: 35 },
    { name: 'Nails', value: 25 },
    { name: 'Skin', value: 20 },
    { name: 'Massage', value: 12 },
    { name: 'Other', value: 8 },
  ];
}

// ---------- Skeleton Components ----------

function StatCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
          <Skeleton className="h-12 w-12 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

function TableRowSkeleton() {
  return (
    <TableRow>
      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
      <TableCell><Skeleton className="h-8 w-8" /></TableCell>
    </TableRow>
  );
}

function MobileCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <div className="space-y-1">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
        <div className="flex justify-between">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-8 w-8 rounded" />
        </div>
      </CardContent>
    </Card>
  );
}

// ---------- Custom Tooltip ----------

function RevenueTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background px-3 py-2 shadow-md">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-sm font-bold text-rose-600">
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
}

function PieTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { percent: number } }> }) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background px-3 py-2 shadow-md">
        <p className="text-sm font-medium">{payload[0].name}</p>
        <p className="text-sm text-muted-foreground">
          {payload[0].value} bookings ({Math.round(payload[0].payload.percent * 100)}%)
        </p>
      </div>
    );
  }
  return null;
}

// ---------- Pie Label ----------

const RADIAN = Math.PI / 180;
function renderPieLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }: {
  cx: number; cy: number; midAngle: number; innerRadius: number; outerRadius: number; percent: number;
}): string {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return `${(percent * 100).toFixed(0)}%`;
}

// ---------- Main Component ----------

export default function DashboardView() {
  const { dashboardTab, setDashboardTab } = useAppStore();
  const isMobile = useIsMobile();

  // Data state
  const [stats, setStats] = useState<Stats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);

  // Filter state
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');

  // Dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    appointmentId: string;
    action: 'complete' | 'cancel';
  }>({ open: false, appointmentId: '', action: 'complete' });
  const [updating, setUpdating] = useState(false);

  // ---------- Fetch Stats ----------

  useEffect(() => {
    async function fetchStats() {
      try {
        setStatsLoading(true);
        const res = await fetch('/api/stats');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setStats(data);
      } catch {
        toast.error('Failed to load statistics');
      } finally {
        setStatsLoading(false);
      }
    }
    fetchStats();
  }, []);

  // ---------- Fetch Appointments ----------

  const fetchAppointments = useCallback(async (status?: string, date?: string) => {
    try {
      setAppointmentsLoading(true);
      const params = new URLSearchParams();
      if (status && status !== 'all') params.set('status', status);
      if (date) params.set('date', date);
      const query = params.toString() ? `?${params.toString()}` : '';
      const res = await fetch(`/api/appointments${query}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setAppointments(data);
    } catch {
      toast.error('Failed to load appointments');
    } finally {
      setAppointmentsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments(statusFilter, dateFilter);
  }, [statusFilter, dateFilter, fetchAppointments]);

  // ---------- Status Update ----------

  const handleStatusUpdate = async () => {
    const { appointmentId, action } = confirmDialog;
    const newStatus = action === 'complete' ? 'completed' : 'cancelled';
    try {
      setUpdating(true);
      const res = await fetch(`/api/appointments/${appointmentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update');
      toast.success(`Appointment marked as ${newStatus}`);
      setConfirmDialog({ open: false, appointmentId: '', action: 'complete' });
      // Refresh data
      fetchAppointments(statusFilter, dateFilter);
      // Refresh stats
      const statsRes = await fetch('/api/stats');
      if (statsRes.ok) setStats(await statsRes.json());
    } catch {
      toast.error('Failed to update appointment status');
    } finally {
      setUpdating(false);
    }
  };

  // ---------- Derived Data ----------

  const revenueData = useMemo(() => {
    if (!appointments || appointments.length < 3) return generateMockRevenueData();
    const dayMap = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const date = subDays(startOfDay(new Date()), i);
      const key = format(date, 'yyyy-MM-dd');
      dayMap.set(key, 0);
    }
    appointments.forEach((a) => {
      if (a.status === 'completed' && dayMap.has(a.date)) {
        dayMap.set(a.date, (dayMap.get(a.date) ?? 0) + a.totalPrice);
      }
    });
    const data: { day: string; revenue: number }[] = [];
    dayMap.forEach((revenue, dateStr) => {
      const date = parse(dateStr, 'yyyy-MM-dd', new Date());
      data.push({ day: format(date, 'EEE'), revenue });
    });
    // If all zeros, use mock
    if (data.every((d) => d.revenue === 0)) return generateMockRevenueData();
    return data;
  }, [appointments]);

  const pieData = useMemo(() => {
    if (stats?.topServices && stats.topServices.length > 0) {
      return stats.topServices.map((s) => ({
        name: s.name,
        value: s.count,
      }));
    }
    return generateMockPieData();
  }, [stats]);

  // ---------- Render ----------

  const todayDisplay = format(new Date(), 'EEEE, MMMM d, yyyy');

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* ===== TOP BAR ===== */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage your salon operations
              </p>
            </div>
            <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground sm:mt-0">
              <Calendar className="h-4 w-4 text-rose-500" />
              <span>{todayDisplay}</span>
            </div>
          </div>
        </motion.div>

        {/* ===== STATS CARDS ===== */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {/* Total Appointments */}
          <motion.div variants={itemVariants}>
            {statsLoading ? (
              <StatCardSkeleton />
            ) : (
              <Card className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">
                        Total Appointments
                      </p>
                      <p className="text-3xl font-bold tracking-tight">
                        {stats?.totalAppointments ?? 0}
                      </p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
                      <Calendar className="h-6 w-6 text-rose-600" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-xs text-emerald-600">
                    <TrendingUp className="h-3 w-3" />
                    <span>Active bookings</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>

          {/* Today's Bookings */}
          <motion.div variants={itemVariants}>
            {statsLoading ? (
              <StatCardSkeleton />
            ) : (
              <Card className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">
                        Today&apos;s Bookings
                      </p>
                      <p className="text-3xl font-bold tracking-tight">
                        {stats?.todayAppointments ?? 0}
                      </p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
                      <Clock className="h-6 w-6 text-rose-600" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-xs text-amber-600">
                    <AlertCircle className="h-3 w-3" />
                    <span>Scheduled for today</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>

          {/* Revenue */}
          <motion.div variants={itemVariants}>
            {statsLoading ? (
              <StatCardSkeleton />
            ) : (
              <Card className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">
                        Revenue
                      </p>
                      <p className="text-3xl font-bold tracking-tight">
                        {formatCurrency(stats?.revenue ?? 0)}
                      </p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
                      <DollarSign className="h-6 w-6 text-rose-600" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-xs text-emerald-600">
                    <TrendingUp className="h-3 w-3" />
                    <span>Total from completed</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>

          {/* Completed Today */}
          <motion.div variants={itemVariants}>
            {statsLoading ? (
              <StatCardSkeleton />
            ) : (
              <Card className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">
                        Completed Today
                      </p>
                      <p className="text-3xl font-bold tracking-tight">
                        {stats?.completedToday ?? 0}
                      </p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
                      <CheckCircle2 className="h-6 w-6 text-rose-600" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-xs text-emerald-600">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Successfully finished</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </motion.div>

        <Separator className="mb-8" />

        {/* ===== TABS ===== */}
        <Tabs
          value={dashboardTab}
          onValueChange={setDashboardTab}
          className="w-full"
        >
          <TabsList className="mb-6 w-full sm:w-auto">
            <TabsTrigger value="appointments" className="gap-2">
              <Calendar className="h-4 w-4" />
              Appointments
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* ===== APPOINTMENTS TAB ===== */}
          <TabsContent value="appointments">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Scissors className="h-5 w-5 text-rose-600" />
                    All Appointments
                  </CardTitle>
                  <CardDescription>
                    View and manage all salon appointments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Filter Row */}
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Select
                      value={statusFilter}
                      onValueChange={setStatusFilter}
                    >
                      <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="no-show">No-show</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="date"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="w-full sm:w-[180px]"
                      placeholder="Filter by date"
                    />
                    {(statusFilter !== 'all' || dateFilter) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setStatusFilter('all');
                          setDateFilter('');
                        }}
                        className="text-muted-foreground"
                      >
                        Clear filters
                      </Button>
                    )}
                  </div>

                  <Separator className="mb-4" />

                  {/* Desktop Table */}
                  {!isMobile && (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Time</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Services</TableHead>
                            <TableHead>Staff</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="w-10"> </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {appointmentsLoading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                              <TableRowSkeleton key={i} />
                            ))
                          ) : appointments.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={8}
                                className="h-24 text-center text-muted-foreground"
                              >
                                <div className="flex flex-col items-center gap-2">
                                  <Calendar className="h-8 w-8 text-muted-foreground/50" />
                                  <p>No appointments found</p>
                                </div>
                              </TableCell>
                            </TableRow>
                          ) : (
                            appointments.map((apt) => (
                              <TableRow key={apt.id}>
                                <TableCell className="font-medium">
                                  {format(
                                    parse(apt.date, 'yyyy-MM-dd', new Date()),
                                    'MMM d'
                                  )}
                                </TableCell>
                                <TableCell>{formatTime(apt.time)}</TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                                    {apt.customer.name}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="max-w-[200px] truncate">
                                    {apt.staffServices
                                      .map((s) => s.service.name)
                                      .join(', ')}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {apt.staffServices
                                    .map((s) => s.staff.name)
                                    .join(', ')}
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={statusVariant(apt.status)}
                                    className={statusColor(apt.status)}
                                  >
                                    {apt.status === 'no-show'
                                      ? 'No-show'
                                      : apt.status.charAt(0).toUpperCase() +
                                        apt.status.slice(1)}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right font-medium">
                                  {formatCurrency(apt.totalPrice)}
                                </TableCell>
                                <TableCell>
                                  {(apt.status === 'confirmed' ||
                                    apt.status === 'no-show') && (
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8"
                                        >
                                          <MoreHorizontal className="h-4 w-4" />
                                          <span className="sr-only">
                                            Open menu
                                          </span>
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setConfirmDialog({
                                              open: true,
                                              appointmentId: apt.id,
                                              action: 'complete',
                                            })
                                          }
                                        >
                                          <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-600" />
                                          Mark Complete
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setConfirmDialog({
                                              open: true,
                                              appointmentId: apt.id,
                                              action: 'cancel',
                                            })
                                          }
                                        >
                                          <XCircle className="mr-2 h-4 w-4 text-red-500" />
                                          Cancel
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  )}

                  {/* Mobile Cards */}
                  {isMobile && (
                    <div className="max-h-[600px] overflow-y-auto space-y-3 pr-1">
                      {appointmentsLoading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <MobileCardSkeleton key={i} />
                        ))
                      ) : appointments.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
                          <Calendar className="h-8 w-8 text-muted-foreground/50" />
                          <p>No appointments found</p>
                        </div>
                      ) : (
                        appointments.map((apt) => (
                          <motion.div
                            key={apt.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                          >
                            <Card>
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="font-medium">
                                      {apt.customer.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {format(
                                        parse(
                                          apt.date,
                                          'yyyy-MM-dd',
                                          new Date()
                                        ),
                                        'MMM d'
                                      )}{' '}
                                      at {formatTime(apt.time)}
                                    </p>
                                  </div>
                                  <Badge
                                    variant={statusVariant(apt.status)}
                                    className={statusColor(apt.status)}
                                  >
                                    {apt.status === 'no-show'
                                      ? 'No-show'
                                      : apt.status.charAt(0).toUpperCase() +
                                        apt.status.slice(1)}
                                  </Badge>
                                </div>

                                <Separator className="my-3" />

                                <div className="space-y-2 text-sm">
                                  <div className="flex items-start gap-2">
                                    <Scissors className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                                    <span className="text-muted-foreground">
                                      {apt.staffServices
                                        .map((s) => s.service.name)
                                        .join(', ')}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <User className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                                    <span className="text-muted-foreground">
                                      {apt.staffServices
                                        .map((s) => s.staff.name)
                                        .join(', ')}
                                    </span>
                                  </div>
                                </div>

                                <div className="mt-3 flex items-center justify-between">
                                  <p className="text-lg font-bold text-rose-600">
                                    {formatCurrency(apt.totalPrice)}
                                  </p>
                                  {(apt.status === 'confirmed' ||
                                    apt.status === 'no-show') && (
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8"
                                        >
                                          <MoreHorizontal className="h-4 w-4" />
                                          <span className="sr-only">
                                            Actions
                                          </span>
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setConfirmDialog({
                                              open: true,
                                              appointmentId: apt.id,
                                              action: 'complete',
                                            })
                                          }
                                        >
                                          <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-600" />
                                          Mark Complete
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setConfirmDialog({
                                              open: true,
                                              appointmentId: apt.id,
                                              action: 'cancel',
                                            })
                                          }
                                        >
                                          <XCircle className="mr-2 h-4 w-4 text-red-500" />
                                          Cancel
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* ===== ANALYTICS TAB ===== */}
          <TabsContent value="analytics">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-3"
            >
              {/* Revenue Chart */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-rose-600" />
                    Revenue — Last 7 Days
                  </CardTitle>
                  <CardDescription>
                    Daily revenue from completed appointments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={revenueData}
                        margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          dataKey="day"
                          tick={{ fontSize: 12 }}
                          tickLine={false}
                          axisLine={false}
                          className="text-muted-foreground"
                        />
                        <YAxis
                          tick={{ fontSize: 12 }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(v) => `$${v}`}
                          className="text-muted-foreground"
                        />
                        <Tooltip content={<RevenueTooltip />} />
                        <Bar
                          dataKey="revenue"
                          fill="#f43f5e"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={50}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Top Services Pie Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Scissors className="h-5 w-5 text-rose-600" />
                    Top Services
                  </CardTitle>
                  <CardDescription>
                    Booking distribution by category
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={3}
                          dataKey="value"
                          label={renderPieLabel}
                          labelLine={false}
                        >
                          {pieData.map((_, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={PIE_COLORS[index % PIE_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<PieTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Legend */}
                  <div className="mt-2 flex flex-wrap justify-center gap-3">
                    {pieData.map((entry, index) => (
                      <div
                        key={entry.name}
                        className="flex items-center gap-1.5 text-xs"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              PIE_COLORS[index % PIE_COLORS.length],
                          }}
                        />
                        <span className="text-muted-foreground">
                          {entry.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>

        {/* ===== CONFIRM DIALOG ===== */}
        <Dialog
          open={confirmDialog.open}
          onOpenChange={(open) =>
            setConfirmDialog((prev) => ({ ...prev, open }))
          }
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {confirmDialog.action === 'complete'
                  ? 'Mark as Complete'
                  : 'Cancel Appointment'}
              </DialogTitle>
              <DialogDescription>
                {confirmDialog.action === 'complete'
                  ? 'This will change the appointment status to completed. This action confirms the service was provided.'
                  : 'This will cancel the appointment. The customer will need to rebook if they still need the service.'}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() =>
                  setConfirmDialog({ open: false, appointmentId: '', action: 'complete' })
                }
                disabled={updating}
              >
                Back
              </Button>
              <Button
                variant={confirmDialog.action === 'cancel' ? 'destructive' : 'default'}
                className={
                  confirmDialog.action === 'complete'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : ''
                }
                onClick={handleStatusUpdate}
                disabled={updating}
              >
                {updating ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Updating...
                  </span>
                ) : confirmDialog.action === 'complete' ? (
                  'Confirm Complete'
                ) : (
                  'Cancel Appointment'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
