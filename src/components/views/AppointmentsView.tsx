'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  User,
  Scissors,
  X,
  AlertCircle,
  CheckCircle2,
  Phone,
  Mail,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppStore } from '@/lib/store';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface StaffService {
  id: string;
  serviceId: string;
  staffId: string;
  service: {
    id: string;
    name: string;
    price: number;
    duration: number;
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
  status: string;
  totalPrice: number;
  notes: string | null;
  customer: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
  };
  staffServices: StaffService[];
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDateTime(dateStr: string, timeStr: string): string {
  const date = new Date(`${dateStr}T${timeStr}`);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(timeStr: string): string {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

/* ------------------------------------------------------------------ */
/*  Animation variants                                                 */
/* ------------------------------------------------------------------ */

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 24 },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: 0.2 },
  },
};

const headerVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 260, damping: 20 },
  },
};

/* ------------------------------------------------------------------ */
/*  Status badge helpers                                               */
/* ------------------------------------------------------------------ */

function statusBadge(status: string) {
  switch (status) {
    case 'confirmed':
      return (
        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300">
          <CheckCircle2 className="size-3.5 mr-1" />
          Confirmed
        </Badge>
      );
    case 'completed':
      return (
        <Badge className="bg-slate-100 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-400">
          <CheckCircle2 className="size-3.5 mr-1" />
          Completed
        </Badge>
      );
    case 'cancelled':
      return (
        <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 dark:bg-rose-900/40 dark:text-rose-300">
          <X className="size-3.5 mr-1" />
          Cancelled
        </Badge>
      );
    case 'no-show':
      return (
        <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300">
          <AlertCircle className="size-3.5 mr-1" />
          No Show
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

/* ------------------------------------------------------------------ */
/*  Skeleton loader                                                    */
/* ------------------------------------------------------------------ */

function AppointmentCardSkeleton() {
  return (
    <Card className="py-4">
      <CardContent className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Separator />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-5 w-28 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Separator />
        <div className="flex items-center justify-end">
          <Skeleton className="h-9 w-36" />
        </div>
      </CardContent>
    </Card>
  );
}

function SkeletonList() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <AppointmentCardSkeleton key={i} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty state                                                        */
/* ------------------------------------------------------------------ */

function EmptyState({
  title,
  description,
  onBook,
}: {
  title: string;
  description: string;
  onBook: () => void;
}) {
  return (
    <motion.div
      variants={itemVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      <div className="rounded-full bg-rose-50 p-6 mb-6 dark:bg-rose-950/30">
        <Calendar className="size-12 text-rose-400 dark:text-rose-500" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm mb-6 max-w-xs">{description}</p>
      <Button
        onClick={onBook}
        className="bg-rose-600 hover:bg-rose-700 text-white"
      >
        <Calendar className="size-4 mr-2" />
        Book an Appointment
      </Button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Appointment card (Upcoming)                                        */
/* ------------------------------------------------------------------ */

function AppointmentCard({
  appointment,
  onCancel,
}: {
  appointment: Appointment;
  onCancel: (apt: Appointment) => void;
}) {
  const serviceNames = appointment.staffServices.map(
    (ss) => ss.service.name
  );
  const staffNames = [
    ...new Set(appointment.staffServices.map((ss) => ss.staff.name)),
  ];

  return (
    <motion.div variants={itemVariants} layout>
      <Card className="py-4 transition-shadow hover:shadow-md">
        <CardContent className="space-y-3">
          {/* Top row: date/time + status */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-foreground font-medium">
                <Calendar className="size-4 text-rose-500" />
                <span>{formatDateTime(appointment.date, appointment.time)}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Clock className="size-3.5" />
                <span>at {formatTime(appointment.time)}</span>
              </div>
            </div>
            {statusBadge(appointment.status)}
          </div>

          <Separator />

          {/* Services */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Scissors className="size-4 text-rose-500" />
              <span>Services</span>
            </div>
            <div className="flex flex-wrap gap-2 ml-6">
              {serviceNames.map((name) => (
                <Badge
                  key={name}
                  variant="secondary"
                  className="text-xs font-normal"
                >
                  {name}
                </Badge>
              ))}
            </div>
          </div>

          {/* Staff */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="size-4 text-rose-500" />
            <span>
              {staffNames.length === 1
                ? `With ${staffNames[0]}`
                : `With ${staffNames.join(', ')}`}
            </span>
          </div>

          {/* Customer info (collapsible on mobile) */}
          <div className="space-y-1.5">
            <Separator />
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <User className="size-3.5" />
                <span>{appointment.customer.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="size-3.5" />
                <span>{appointment.customer.phone}</span>
              </div>
              {appointment.customer.email && (
                <div className="flex items-center gap-2">
                  <Mail className="size-3.5" />
                  <span className="truncate max-w-[200px]">
                    {appointment.customer.email}
                  </span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Bottom row: price + cancel button */}
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-foreground">
              {formatPrice(appointment.totalPrice)}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
              onClick={() => onCancel(appointment)}
            >
              <X className="size-4 mr-1.5" />
              Cancel Appointment
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Past appointment row (simpler format)                              */
/* ------------------------------------------------------------------ */

function PastAppointmentRow({ appointment }: { appointment: Appointment }) {
  const serviceNames = appointment.staffServices.map(
    (ss) => ss.service.name
  );
  const staffNames = [
    ...new Set(appointment.staffServices.map((ss) => ss.staff.name)),
  ];

  return (
    <motion.div variants={itemVariants} layout>
      <Card className="py-3 transition-shadow hover:shadow-sm">
        <CardContent className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-sm font-medium text-foreground">
                {formatDateTime(appointment.date, appointment.time)}
              </span>
              <span className="text-sm text-muted-foreground">
                at {formatTime(appointment.time)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="truncate">
                {serviceNames.join(', ')}
              </span>
              {staffNames.length > 0 && (
                <>
                  <span className="text-muted-foreground/40">·</span>
                  <span>With {staffNames.join(', ')}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 sm:ml-auto">
            <span className="text-sm font-medium text-foreground">
              {formatPrice(appointment.totalPrice)}
            </span>
            {statusBadge(appointment.status)}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Cancel dialog                                                      */
/* ------------------------------------------------------------------ */

function CancelDialog({
  appointment,
  open,
  onOpenChange,
  onConfirm,
  isCancelling,
}: {
  appointment: Appointment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isCancelling: boolean;
}) {
  if (!appointment) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertCircle className="size-5 text-rose-500" />
            Cancel Appointment?
          </DialogTitle>
          <DialogDescription>
            This action cannot be undone. Are you sure you want to cancel your
            appointment on{' '}
            <span className="font-medium text-foreground">
              {formatDateTime(appointment.date, appointment.time)}
            </span>{' '}
            at{' '}
            <span className="font-medium text-foreground">
              {formatTime(appointment.time)}
            </span>
            ?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isCancelling}
          >
            Keep Appointment
          </Button>
          <Button
            className="bg-rose-600 hover:bg-rose-700 text-white"
            onClick={onConfirm}
            disabled={isCancelling}
          >
            {isCancelling ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="size-4 border-2 border-white/30 border-t-white rounded-full mr-2"
              />
            ) : null}
            Yes, Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function AppointmentsView() {
  const { setCurrentView } = useAppStore();

  // Data state
  const [upcoming, setUpcoming] = useState<Appointment[]>([]);
  const [past, setPast] = useState<Appointment[]>([]);
  const [loadingUpcoming, setLoadingUpcoming] = useState(true);
  const [loadingPast, setLoadingPast] = useState(true);

  // Cancel dialog state
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  /* ---- Fetch helpers ---- */

  const fetchUpcoming = useCallback(async () => {
    setLoadingUpcoming(true);
    try {
      const res = await fetch('/api/appointments?status=confirmed');
      if (!res.ok) throw new Error('Failed to fetch upcoming appointments');
      const data = await res.json();
      setUpcoming(data as Appointment[]);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load upcoming appointments');
    } finally {
      setLoadingUpcoming(false);
    }
  }, []);

  const fetchPast = useCallback(async () => {
    setLoadingPast(true);
    try {
      const [completedRes, cancelledRes] = await Promise.all([
        fetch('/api/appointments?status=completed'),
        fetch('/api/appointments?status=cancelled'),
      ]);

      if (!completedRes.ok || !cancelledRes.ok) {
        throw new Error('Failed to fetch past appointments');
      }

      const [completed, cancelled] = await Promise.all([
        completedRes.json(),
        cancelledRes.json(),
      ]);

      const merged = [...(completed as Appointment[]), ...(cancelled as Appointment[])];
      // Sort by date desc, then time desc
      merged.sort((a, b) => {
        const dateComp = b.date.localeCompare(a.date);
        return dateComp !== 0 ? dateComp : b.time.localeCompare(a.time);
      });

      setPast(merged);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load past appointments');
    } finally {
      setLoadingPast(false);
    }
  }, []);

  useEffect(() => {
    fetchUpcoming();
    fetchPast();
  }, [fetchUpcoming, fetchPast]);

  /* ---- Cancel handler ---- */

  const handleCancelClick = (apt: Appointment) => {
    setCancelTarget(apt);
    setCancelDialogOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    setIsCancelling(true);
    try {
      const res = await fetch(`/api/appointments/${cancelTarget.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' }),
      });

      if (!res.ok) throw new Error('Failed to cancel appointment');

      // Remove from upcoming list
      setUpcoming((prev) => prev.filter((a) => a.id !== cancelTarget.id));

      toast.success('Appointment cancelled successfully');
      setCancelDialogOpen(false);
      setCancelTarget(null);

      // Refresh past appointments to include the newly cancelled one
      fetchPast();
    } catch (err) {
      console.error(err);
      toast.error('Failed to cancel appointment. Please try again.');
    } finally {
      setIsCancelling(false);
    }
  };

  /* ---- Render ---- */

  return (
    <section className="min-h-screen w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <motion.div
        variants={headerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            My Appointments
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base mt-1">
            Manage your upcoming and past bookings
          </p>
        </div>
        <Button
          onClick={() => setCurrentView('booking')}
          className="bg-rose-600 hover:bg-rose-700 text-white shrink-0"
        >
          <Calendar className="size-4 mr-2" />
          Book New Appointment
        </Button>
      </motion.div>

      {/* Tabs */}
      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="upcoming" className="flex-1 sm:flex-initial">
            Upcoming
            {!loadingUpcoming && upcoming.length > 0 && (
              <Badge
                variant="secondary"
                className="ml-2 text-xs bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
              >
                {upcoming.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="past" className="flex-1 sm:flex-initial">
            Past
            {!loadingPast && past.length > 0 && (
              <Badge
                variant="secondary"
                className="ml-2 text-xs"
              >
                {past.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Upcoming Tab */}
        <TabsContent value="upcoming">
          {loadingUpcoming ? (
            <SkeletonList />
          ) : upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming appointments"
              description="You don't have any upcoming appointments. Book a new one to get started."
              onBook={() => setCurrentView('booking')}
            />
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
              <AnimatePresence>
                {upcoming.map((apt) => (
                  <AppointmentCard
                    key={apt.id}
                    appointment={apt}
                    onCancel={handleCancelClick}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </TabsContent>

        {/* Past Tab */}
        <TabsContent value="past">
          {loadingPast ? (
            <SkeletonList />
          ) : past.length === 0 ? (
            <EmptyState
              title="No past appointments"
              description="Your completed and cancelled appointments will appear here."
              onBook={() => setCurrentView('booking')}
            />
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-3"
            >
              <AnimatePresence>
                {past.map((apt) => (
                  <PastAppointmentRow key={apt.id} appointment={apt} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </TabsContent>
      </Tabs>

      {/* Cancel Dialog */}
      <CancelDialog
        appointment={cancelTarget}
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        onConfirm={handleCancelConfirm}
        isCancelling={isCancelling}
      />
    </section>
  );
}
