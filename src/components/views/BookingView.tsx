'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { format, parse } from 'date-fns';
import { isSunday } from 'date-fns';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  User,
  Scissors,
  Calendar as CalendarIcon,
  CreditCard,
  Sparkles,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';

// ---------- Types ----------

interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
  description?: string;
}

interface StaffMember {
  id: string;
  name: string;
  role: string;
}

// ---------- Helpers ----------

function formatTime(time24: string): string {
  const parsed = parse(time24, 'HH:mm', new Date());
  return format(parsed, 'h:mm a');
}

const today = new Date();
today.setHours(0, 0, 0, 0);

// ---------- Animation Variants ----------

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
  }),
};

// ---------- Step Indicator ----------

const stepLabels = ['Services', 'Stylist', 'Date & Time', 'Confirm'];

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 mb-6 sm:mb-8">
      {stepLabels.map((label, i) => {
        const stepNum = i + 1;
        const isCompleted = stepNum < currentStep;
        const isCurrent = stepNum === currentStep;
        return (
          <div key={stepNum} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`flex items-center justify-center size-8 sm:size-9 rounded-full text-sm font-semibold transition-colors duration-300 ${
                  isCompleted
                    ? 'bg-rose-600 text-white'
                    : isCurrent
                    ? 'bg-rose-600 text-white ring-4 ring-rose-600/20'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {isCompleted ? (
                  <Check className="size-4" />
                ) : (
                  stepNum
                )}
              </div>
              <span
                className={`text-[10px] sm:text-xs font-medium hidden sm:block ${
                  isCurrent ? 'text-rose-600' : 'text-muted-foreground'
                }`}
              >
                {label}
              </span>
            </div>
            {i < stepLabels.length - 1 && (
              <div
                className={`w-6 sm:w-12 h-0.5 mx-1 sm:mx-2 rounded-full transition-colors duration-300 ${
                  stepNum < currentStep ? 'bg-rose-600' : 'bg-muted'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---------- STEP 1: Select Services ----------

function StepSelectServices({
  onContinue,
}: {
  onContinue: () => void;
}) {
  const { booking, addService, removeService } = useAppStore();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchServices() {
      try {
        const res = await fetch('/api/services');
        if (res.ok) {
          const data = await res.json();
          setServices(Array.isArray(data) ? data : data.services ?? []);
        }
      } catch {
        toast.error('Failed to load services');
      } finally {
        setLoading(false);
      }
    }
    fetchServices();
  }, []);

  const isSelected = useCallback(
    (id: string) => booking.selectedServices.some((s) => s.id === id),
    [booking.selectedServices]
  );

  const toggleService = useCallback(
    (service: Service) => {
      if (isSelected(service.id)) {
        removeService(service.id);
      } else {
        addService(service);
      }
    },
    [isSelected, addService, removeService]
  );

  const totalPrice = useMemo(
    () => booking.selectedServices.reduce((sum, s) => sum + s.price, 0),
    [booking.selectedServices]
  );

  const totalDuration = useMemo(
    () => booking.selectedServices.reduce((sum, s) => sum + s.duration, 0),
    [booking.selectedServices]
  );

  return (
    <motion.div
      key="step1"
      custom={1}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className="text-center mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">
          <Sparkles className="inline-block size-5 sm:size-6 text-amber-500 mr-2 -mt-1" />
          Select Your Services
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Choose one or more services for your appointment
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-xl bg-muted animate-pulse"
            />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Scissors className="size-10 mx-auto mb-3 opacity-40" />
          <p>No services available at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[480px] overflow-y-auto pr-1 scrollbar-thin">
          {services.map((service) => {
            const selected = isSelected(service.id);
            return (
              <Card
                key={service.id}
                className={`relative cursor-pointer transition-all duration-200 hover:shadow-md py-0 gap-0 ${
                  selected
                    ? 'border-rose-600 border-2 shadow-md ring-2 ring-rose-600/20'
                    : 'border-border hover:border-rose-300'
                }`}
                onClick={() => toggleService(service)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate">
                        {service.name}
                      </h3>
                      {service.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {service.description}
                        </p>
                      )}
                    </div>
                    {selected && (
                      <div className="flex-shrink-0 ml-2">
                        <div className="size-6 rounded-full bg-rose-600 flex items-center justify-center">
                          <Check className="size-3.5 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <Badge
                      variant="secondary"
                      className="bg-amber-100 text-amber-800 hover:bg-amber-100 text-xs font-medium"
                    >
                      <Clock className="size-3 mr-1" />
                      {service.duration} min
                    </Badge>
                    <span className="text-sm font-bold text-rose-600">
                      ${service.price.toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Bottom bar */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-muted/50 border">
        <div className="text-sm text-muted-foreground">
          {booking.selectedServices.length > 0 ? (
            <>
              <span className="font-semibold text-foreground">
                {booking.selectedServices.length}{' '}
                {booking.selectedServices.length === 1 ? 'service' : 'services'}
              </span>
              {' · '}
              <span>{totalDuration} min</span>
              {' · '}
              <span className="font-semibold text-rose-600">
                ${totalPrice.toFixed(2)}
              </span>
            </>
          ) : (
            'No services selected'
          )}
        </div>
        <Button
          onClick={onContinue}
          disabled={booking.selectedServices.length === 0}
          className="bg-rose-600 hover:bg-rose-700 text-white min-w-[140px]"
        >
          Next
          <ArrowRight className="size-4 ml-1" />
        </Button>
      </div>
    </motion.div>
  );
}

// ---------- STEP 2: Select Stylist ----------

function StepSelectStylist({
  onBack,
  onContinue,
}: {
  onBack: () => void;
  onContinue: () => void;
}) {
  const { booking, setStaff } = useAppStore();
  const [staff, setStaffList] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStaff() {
      try {
        const res = await fetch('/api/staff');
        if (res.ok) {
          const data = await res.json();
          setStaffList(Array.isArray(data) ? data : data.staff ?? []);
        }
      } catch {
        toast.error('Failed to load stylists');
      } finally {
        setLoading(false);
      }
    }
    fetchStaff();
  }, []);

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  return (
    <motion.div
      key="step2"
      custom={1}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className="text-center mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">
          <User className="inline-block size-5 sm:size-6 text-amber-500 mr-2 -mt-1" />
          Choose Your Stylist
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Select your preferred stylist for the best experience
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-xl bg-muted animate-pulse"
            />
          ))}
        </div>
      ) : staff.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <User className="size-10 mx-auto mb-3 opacity-40" />
          <p>No stylists available.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin">
          {staff.map((member) => {
            const selected = booking.selectedStaffId === member.id;
            return (
              <Card
                key={member.id}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md py-0 gap-0 ${
                  selected
                    ? 'border-rose-600 border-2 shadow-md ring-2 ring-rose-600/20'
                    : 'border-border hover:border-rose-300'
                }`}
                onClick={() => setStaff(member.id, member.name)}
              >
                <CardContent className="p-4 flex flex-col items-center text-center gap-3">
                  <div
                    className={`size-14 rounded-full flex items-center justify-center text-white font-bold text-lg ${
                      selected
                        ? 'bg-rose-600'
                        : 'bg-gradient-to-br from-rose-400 to-amber-400'
                    }`}
                  >
                    {getInitials(member.name)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{member.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {member.role}
                    </p>
                  </div>
                  {selected && (
                    <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 text-xs font-medium">
                      <Check className="size-3 mr-1" />
                      Selected
                    </Badge>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        <Button
          variant="outline"
          onClick={onBack}
          className="min-w-[120px]"
        >
          <ArrowLeft className="size-4 mr-1" />
          Back
        </Button>
        <Button
          onClick={onContinue}
          disabled={!booking.selectedStaffId}
          className="bg-rose-600 hover:bg-rose-700 text-white min-w-[140px]"
        >
          Next
          <ArrowRight className="size-4 ml-1" />
        </Button>
      </div>
    </motion.div>
  );
}

// ---------- STEP 3: Select Date & Time ----------

function StepSelectDateTime({
  onBack,
  onContinue,
}: {
  onBack: () => void;
  onContinue: () => void;
}) {
  const { booking, setDate, setTime } = useAppStore();
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  useEffect(() => {
    if (booking.selectedStaffId && booking.selectedDate) {
      async function fetchAvailability() {
        setSlotsLoading(true);
        try {
          const res = await fetch(
            `/api/availability?staffId=${booking.selectedStaffId}&date=${booking.selectedDate}`
          );
          if (res.ok) {
            const data = await res.json();
            setTimeSlots(
              Array.isArray(data) ? data : data.slots ?? []
            );
          } else {
            setTimeSlots([]);
          }
        } catch {
          setTimeSlots([]);
        } finally {
          setSlotsLoading(false);
        }
      }
      fetchAvailability();
    } else {
      setTimeSlots([]);
    }
  }, [booking.selectedStaffId, booking.selectedDate]);

  const handleDateSelect = useCallback(
    (date: Date | undefined) => {
 if (date) {
        setDate(format(date, 'yyyy-MM-dd'));
        setTime(null);
      }
    },
    [setDate, setTime]
  );

  const isDayDisabled = useCallback((date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d < today || isSunday(date);
  }, []);

  const calendarSelected = booking.selectedDate
    ? new Date(booking.selectedDate)
    : undefined;

  // If no staff or date selected, show a message to go back
  if (!booking.selectedStaffId) {
    return (
      <motion.div
        key="step3"
        custom={1}
        variants={slideVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        <div className="text-center mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">
            <CalendarIcon className="inline-block size-5 sm:size-6 text-amber-500 mr-2 -mt-1" />
            Select Date & Time
          </h2>
        </div>
        <div className="text-center py-16 text-muted-foreground">
          <User className="size-10 mx-auto mb-3 opacity-40" />
          <p className="mb-4">Please select a stylist first.</p>
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="size-4 mr-1" />
            Back to Stylist Selection
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      key="step3"
      custom={1}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className="text-center mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">
          <CalendarIcon className="inline-block size-5 sm:size-6 text-amber-500 mr-2 -mt-1" />
          Select Date & Time
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Pick your preferred date and time slot
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar */}
        <Card className="py-0 gap-0">
          <CardContent className="p-4 flex justify-center">
            <Calendar
              mode="single"
              selected={calendarSelected}
              onSelect={handleDateSelect}
              disabled={isDayDisabled}
              classNames={{
                day: 'relative w-full h-full p-0 text-center [&:first-child[data-selected=true]_button]:rounded-l-md [&:last-child[data-selected=true]_button]:rounded-r-md group/day aspect-square select-none',
              }}
            />
          </CardContent>
        </Card>

        {/* Time Slots */}
        <Card className="py-0 gap-0">
          <CardContent className="p-4">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Clock className="size-4 text-rose-600" />
              Available Time Slots
            </h3>

            {!booking.selectedDate ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <CalendarIcon className="size-8 mb-2 opacity-40" />
                <p className="text-sm">Select a date to view available times</p>
              </div>
            ) : slotsLoading ? (
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-10 rounded-lg bg-muted animate-pulse"
                  />
                ))}
              </div>
            ) : timeSlots.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <X className="size-8 mb-2 opacity-40" />
                <p className="text-sm">No available time slots for this date</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 max-h-[320px] overflow-y-auto pr-1 scrollbar-thin">
                {timeSlots.map((slot) => {
                  const selected = booking.selectedTime === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() =>
                        setTime(selected ? null : slot)
                      }
                      className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 border ${
                        selected
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                          : 'bg-background border-border hover:border-rose-400 hover:text-rose-600'
                      }`}
                    >
                      {formatTime(slot)}
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button
          variant="outline"
          onClick={onBack}
          className="min-w-[120px]"
        >
          <ArrowLeft className="size-4 mr-1" />
          Back
        </Button>
        <Button
          onClick={onContinue}
          disabled={!booking.selectedDate || !booking.selectedTime}
          className="bg-rose-600 hover:bg-rose-700 text-white min-w-[140px]"
        >
          Next
          <ArrowRight className="size-4 ml-1" />
        </Button>
      </div>
    </motion.div>
  );
}

// ---------- STEP 4: Customer Info & Confirmation ----------

function StepConfirmation({
  onBack,
}: {
  onBack: () => void;
}) {
  const {
    booking,
    setCustomerInfo,
    resetBooking,
    setCurrentView,
  } = useAppStore();
  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const totalPrice = useMemo(
    () => booking.selectedServices.reduce((sum, s) => sum + s.price, 0),
    [booking.selectedServices]
  );

  const totalDuration = useMemo(
    () => booking.selectedServices.reduce((sum, s) => sum + s.duration, 0),
    [booking.selectedServices]
  );

  const formattedDate = booking.selectedDate
    ? format(new Date(booking.selectedDate + 'T00:00:00'), 'EEEE, MMMM d, yyyy')
    : '';

  const formattedTime = booking.selectedTime
    ? formatTime(booking.selectedTime)
    : '';

  const handleConfirm = async () => {
    if (!booking.customerName.trim() || !booking.customerPhone.trim()) {
      toast.error('Please fill in your name and phone number');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: booking.customerName,
          customerPhone: booking.customerPhone,
          customerEmail: booking.customerEmail || undefined,
          date: booking.selectedDate,
          time: booking.selectedTime,
          notes: booking.customerNotes || undefined,
          items: booking.selectedServices.map((s) => ({
            serviceId: s.id,
            staffId: booking.selectedStaffId!,
          })),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to create appointment');
      }

      setIsSuccess(true);
      toast.success('Booking confirmed! We look forward to seeing you.');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookAnother = () => {
    resetBooking();
  };

  const handleViewAppointments = () => {
    resetBooking();
    setCurrentView('appointments');
  };

  // Success state
  if (isSuccess) {
    return (
      <motion.div
        key="step4-success"
        custom={1}
        variants={slideVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="flex flex-col items-center justify-center py-12 text-center"
      >
        <div className="size-16 rounded-full bg-rose-100 flex items-center justify-center mb-4">
          <Check className="size-8 text-rose-600" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Booking Confirmed!
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md">
          Your appointment has been successfully booked. We&apos;ll send you a
          confirmation shortly.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleBookAnother}
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            <Sparkles className="size-4 mr-1" />
            Book Another
          </Button>
          <Button variant="outline" onClick={handleViewAppointments}>
            <CalendarIcon className="size-4 mr-1" />
            View Appointments
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      key="step4"
      custom={1}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className="text-center mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">
          <CreditCard className="inline-block size-5 sm:size-6 text-amber-500 mr-2 -mt-1" />
          Confirm Your Booking
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Review your selection and fill in your details
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Info Form */}
        <Card className="py-0 gap-0">
          <CardContent className="p-4 sm:p-6">
            <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <User className="size-4 text-rose-600" />
              Your Information
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">
                  Full Name <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="customerName"
                  placeholder="Jane Doe"
                  value={booking.customerName}
                  onChange={(e) =>
                    setCustomerInfo({ customerName: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerPhone">
                  Phone Number <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="customerPhone"
                  placeholder="(555) 123-4567"
                  type="tel"
                  value={booking.customerPhone}
                  onChange={(e) =>
                    setCustomerInfo({ customerPhone: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerEmail">
                  Email <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Input
                  id="customerEmail"
                  placeholder="jane@example.com"
                  type="email"
                  value={booking.customerEmail}
                  onChange={(e) =>
                    setCustomerInfo({ customerEmail: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerNotes">
                  Notes <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Textarea
                  id="customerNotes"
                  placeholder="Any special requests or preferences..."
                  value={booking.customerNotes}
                  onChange={(e) =>
                    setCustomerInfo({ customerNotes: e.target.value })
                  }
                  rows={3}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Card */}
        <Card className="py-0 gap-0">
          <CardContent className="p-4 sm:p-6">
            <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <Sparkles className="size-4 text-amber-500" />
              Booking Summary
            </h3>

            {/* Services */}
            <div className="mb-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Services
              </p>
              <div className="space-y-2">
                {booking.selectedServices.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <Scissors className="size-3.5 text-rose-500" />
                      <span>{service.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">
                        {service.duration}m
                      </span>
                      <span className="font-medium">
                        ${service.price.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stylist */}
            <div className="mb-4 py-3 border-t border-b">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Stylist
              </p>
              <div className="flex items-center gap-2 text-sm">
                <User className="size-3.5 text-rose-500" />
                <span>{booking.selectedStaffName || 'Not selected'}</span>
              </div>
            </div>

            {/* Date & Time */}
            <div className="mb-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Date & Time
              </p>
              <div className="flex items-center gap-2 text-sm">
                <CalendarIcon className="size-3.5 text-rose-500" />
                <span>
                  {formattedDate}
                  {formattedTime && (
                    <span className="text-rose-600 font-medium">
                      {' '}at {formattedTime}
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Total */}
            <div className="mt-6 p-4 rounded-xl bg-rose-50 border border-rose-100">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-rose-900">
                  Total ({totalDuration} min)
                </span>
                <span className="text-xl font-bold text-rose-600">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button
          variant="outline"
          onClick={onBack}
          className="min-w-[120px]"
          disabled={submitting}
        >
          <ArrowLeft className="size-4 mr-1" />
          Back
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={submitting}
          className="bg-rose-600 hover:bg-rose-700 text-white min-w-[180px]"
        >
          {submitting ? (
            <>
              <span className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Confirming...
            </>
          ) : (
            <>
              <Check className="size-4 mr-1" />
              Confirm Booking
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
}

// ---------- MAIN COMPONENT ----------

export default function BookingView() {
  const { booking, setBookingStep, resetBooking, setCurrentView } =
    useAppStore();
  const [direction, setDirection] = useState(1);

  const goNext = useCallback(() => {
    setDirection(1);
    setBookingStep(booking.step + 1);
  }, [booking.step, setBookingStep]);

  const goBack = useCallback(() => {
    if (booking.step <= 1) {
      resetBooking();
      setCurrentView('home');
      return;
    }
    setDirection(-1);
    setBookingStep(booking.step - 1);
  }, [booking.step, setBookingStep, resetBooking, setCurrentView]);

  // Reset to step 1 if someone navigates to booking without any context
  useEffect(() => {
    if (
      booking.step > 1 &&
      booking.selectedServices.length === 0 &&
      !booking.selectedStaffId
    ) {
      setBookingStep(1);
    }
  }, [booking.step, booking.selectedServices.length, booking.selectedStaffId, setBookingStep]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => {
              resetBooking();
              setCurrentView('home');
            }}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="size-4" />
            <span className="hidden sm:inline">Close</span>
          </button>
          <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-rose-600 to-amber-500 bg-clip-text text-transparent">
            VICTORIA BEAUTY SALON
          </h1>
          <div className="w-16" /> {/* Spacer for centering */}
        </div>

        {/* Step Indicator */}
        <StepIndicator currentStep={booking.step} />

        {/* Step Content */}
        <AnimatePresence mode="wait" custom={direction}>
          {booking.step === 1 && (
            <StepSelectServices key="step1" onContinue={goNext} />
          )}
          {booking.step === 2 && (
            <StepSelectStylist key="step2" onBack={goBack} onContinue={goNext} />
          )}
          {booking.step === 3 && (
            <StepSelectDateTime
              key="step3"
              onBack={goBack}
              onContinue={goNext}
            />
          )}
          {booking.step === 4 && <StepConfirmation key="step4" onBack={goBack} />}
        </AnimatePresence>
      </div>
    </div>
  );
}
