'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import {
  Scissors,
  Sparkles,
  Clock,
  Star,
  ChevronRight,
  MapPin,
  Phone,
  Calendar,
  Users,
  Award,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppStore } from '@/lib/store';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Service {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  price: number;
  category: string;
}

interface StaffMember {
  id: string;
  name: string;
  role: string;
  bio: string | null;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const categoryColorMap: Record<string, string> = {
  Hair: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  Nails: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  Skin: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Massage: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  Package: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
};

function getCategoryClasses(category: string) {
  return categoryColorMap[category] ?? 'bg-secondary text-secondary-foreground';
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/* ------------------------------------------------------------------ */
/*  Animation Variants                                                 */
/* ------------------------------------------------------------------ */

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

/* ------------------------------------------------------------------ */
/*  Skeleton loaders                                                   */
/* ------------------------------------------------------------------ */

function ServiceCardSkeleton() {
  return (
    <Card className="py-0 gap-0 overflow-hidden">
      <CardHeader className="pb-3">
        <Skeleton className="h-5 w-16 rounded-md" />
        <Skeleton className="h-6 w-3/4 mt-1" />
      </CardHeader>
      <CardContent className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-14" />
        </div>
        <Skeleton className="h-9 w-full rounded-md mt-2" />
      </CardContent>
    </Card>
  );
}

function StaffCardSkeleton() {
  return (
    <div className="min-w-[260px] max-w-[280px] flex-shrink-0">
      <Card className="py-0 gap-0">
        <CardContent className="flex flex-col items-center gap-3 pt-6 pb-6">
          <Skeleton className="h-16 w-16 rounded-full" />
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-4 w-20 rounded-md" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </CardContent>
      </Card>
    </div>
  );
}

/* ================================================================== */
/*  HomeView                                                           */
/* ================================================================== */

export default function HomeView() {
  const { setCurrentView, addService, setBookingStep } = useAppStore();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Data states
  const [services, setServices] = useState<Service[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingStaff, setLoadingStaff] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch services
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/services');
        if (res.ok) setServices(await res.json());
      } catch {
        /* silent */
      } finally {
        setLoadingServices(false);
      }
    }
    load();
  }, []);

  // Fetch staff
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/staff');
        if (res.ok) setStaff(await res.json());
      } catch {
        /* silent */
      } finally {
        setLoadingStaff(false);
      }
    }
    load();
  }, []);

  // Navigation helpers
  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const goToBooking = () => {
    setBookingStep(1);
    setCurrentView('booking');
  };

  const handleBookService = (service: Service) => {
    addService({
      id: service.id,
      name: service.name,
      price: service.price,
      duration: service.duration,
    });
    setBookingStep(2);
    setCurrentView('booking');
  };

  // Today's date string for the availability card
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen flex flex-col">
      {/* ============================================================ */}
      {/*  NAVIGATION BAR                                                */}
      {/* ============================================================ */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2 focus:outline-none"
            >
              <Scissors className="h-6 w-6 text-rose-600" />
              <span className="text-xl font-bold tracking-tight gradient-text">
                VICTORIA BEAUTY SALON
              </span>
            </button>

            {/* Desktop nav links */}
            <div className="hidden md:flex items-center gap-8">
              <button
                onClick={() => scrollToSection('services')}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Services
              </button>
              <button
                onClick={() => scrollToSection('team')}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Our Team
              </button>
              <Button
                onClick={goToBooking}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                Book Now
              </Button>
            </div>

            {/* Right side: theme toggle + mobile menu */}
            <div className="flex items-center gap-2">
              {mounted && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-5 w-5" />
                  ) : (
                    <Moon className="h-5 w-5" />
                  )}
                </Button>
              )}

              {/* Mobile hamburger */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t glass"
          >
            <div className="flex flex-col gap-2 px-4 py-4">
              <button
                onClick={() => scrollToSection('services')}
                className="text-sm font-medium text-muted-foreground hover:text-foreground py-2 text-left"
              >
                Services
              </button>
              <button
                onClick={() => scrollToSection('team')}
                className="text-sm font-medium text-muted-foreground hover:text-foreground py-2 text-left"
              >
                Our Team
              </button>
              <Button
                onClick={goToBooking}
                className="bg-rose-600 hover:bg-rose-700 text-white w-full mt-1"
              >
                Book Now
              </Button>
            </div>
          </motion.div>
        )}
      </nav>

      {/* ============================================================ */}
      {/*  HERO SECTION                                                  */}
      {/* ============================================================ */}
      <section className="min-h-screen flex items-center pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left content */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="space-y-6"
            >
              <motion.div variants={fadeInUp}>
                <Badge
                  variant="outline"
                  className="text-rose-600 border-rose-300 dark:border-rose-700 dark:text-rose-400 px-3 py-1 text-sm"
                >
                  <Sparkles className="h-3.5 w-3.5 mr-1" />
                  Premium Salon Experience
                </Badge>
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight"
              >
                Where Beauty
                <br />
                Meets{' '}
                <span className="gradient-text">Elegance</span>
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="text-lg text-muted-foreground max-w-lg leading-relaxed"
              >
                Indulge in our curated collection of beauty services delivered by
                world-class stylists. Your transformation begins here.
              </motion.p>

              <motion.div
                variants={fadeInUp}
                className="flex flex-col sm:flex-row gap-3 pt-2"
              >
                <Button
                  size="lg"
                  onClick={goToBooking}
                  className="bg-rose-600 hover:bg-rose-700 text-white pulse-glow text-base px-8"
                >
                  Book Appointment
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => scrollToSection('services')}
                  className="text-base px-8"
                >
                  View Services
                </Button>
              </motion.div>

              {/* Social proof */}
              <motion.div
                variants={fadeInUp}
                className="flex items-center gap-4 pt-4"
              >
                <div className="flex -space-x-2">
                  {['SA', 'JK', 'LM', 'RP'].map((initials, i) => (
                    <Avatar key={i} className="h-9 w-9 border-2 border-background">
                      <AvatarFallback className="text-xs bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                </div>
                <div className="text-sm">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-muted-foreground">
                    Loved by 2,000+ clients
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right side — Today's availability card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' }}
              className="flex justify-center lg:justify-end"
            >
              <Card className="w-full max-w-sm border-rose-200/60 dark:border-rose-800/30 bg-gradient-to-br from-white to-rose-50/50 dark:from-card dark:to-rose-950/10 shadow-lg shadow-rose-200/30 dark:shadow-rose-900/10">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2 text-rose-600">
                    <Calendar className="h-5 w-5" />
                    <CardTitle className="text-base font-semibold">
                      {"Today's Availability"}
                    </CardTitle>
                  </div>
                  <p className="text-sm text-muted-foreground">{todayStr}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg bg-rose-50 dark:bg-rose-950/30 p-3">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-rose-500" />
                      <span className="text-sm font-medium">
                        Available Slots
                      </span>
                    </div>
                    <Badge className="bg-rose-600 text-white hover:bg-rose-700 border-0">
                      3 left
                    </Badge>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">10:00 AM</span>
                      <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">2:00 PM</span>
                      <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">4:30 PM</span>
                      <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
                    </div>
                  </div>

                  <Button
                    onClick={goToBooking}
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    Book a Slot
                    <ChevronRight className="h-4 w-4" />
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    <Users className="h-3 w-3 inline mr-1" />
                    12 appointments booked today
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  SERVICES SECTION                                              */}
      {/* ============================================================ */}
      <section id="services" className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="text-center mb-14"
          >
            <motion.div variants={fadeInUp}>
              <Badge
                variant="outline"
                className="text-rose-600 border-rose-300 dark:border-rose-700 dark:text-rose-400 mb-4"
              >
                What We Offer
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl font-bold tracking-tight"
            >
              Our <span className="gradient-text">Services</span>
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="text-muted-foreground mt-3 max-w-2xl mx-auto"
            >
              From precision haircuts to relaxing spa treatments, we offer a
              comprehensive range of services tailored to your needs.
            </motion.p>
          </motion.div>

          {loadingServices ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <ServiceCardSkeleton key={i} />
              ))}
            </div>
          ) : services.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {services.map((service) => (
                <motion.div
                  key={service.id}
                  variants={fadeInUp}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                >
                  <Card className="py-0 gap-0 overflow-hidden h-full flex flex-col hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <Badge
                        className={`${getCategoryClasses(
                          service.category
                        )} border-0 self-start`}
                      >
                        {service.category}
                      </Badge>
                      <CardTitle className="text-lg pt-1">
                        {service.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col flex-1 gap-3">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {service.description ??
                          'Professional treatment delivered with care and expertise.'}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground pt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {service.duration} min
                        </span>
                        <span className="font-semibold text-foreground">
                          ${service.price.toFixed(2)}
                        </span>
                      </div>
                      <div className="mt-auto pt-2">
                        <Button
                          onClick={() => handleBookService(service)}
                          className="w-full bg-rose-600 hover:bg-rose-700 text-white"
                        >
                          Book Now
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <p className="text-center text-muted-foreground py-12">
              No services available at the moment.
            </p>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/*  TEAM SECTION                                                  */}
      {/* ============================================================ */}
      <section id="team" className="py-20 md:py-28 bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="text-center mb-14"
          >
            <motion.div variants={fadeInUp}>
              <Badge
                variant="outline"
                className="text-rose-600 border-rose-300 dark:border-rose-700 dark:text-rose-400 mb-4"
              >
                Our Team
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl font-bold tracking-tight"
            >
              Meet Our <span className="gradient-text">Experts</span>
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="text-muted-foreground mt-3 max-w-2xl mx-auto"
            >
              Our talented team of professionals brings years of experience and
              passion to every appointment.
            </motion.p>
          </motion.div>

          {loadingStaff ? (
            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
              {Array.from({ length: 4 }).map((_, i) => (
                <StaffCardSkeleton key={i} />
              ))}
            </div>
          ) : staff.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={staggerContainer}
              className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar"
            >
              {staff.map((member) => (
                <motion.div
                  key={member.id}
                  variants={fadeInUp}
                  className="min-w-[260px] max-w-[280px] flex-shrink-0"
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                >
                  <Card className="py-0 gap-0 h-full">
                    <CardContent className="flex flex-col items-center gap-3 pt-6 pb-6 text-center">
                      <Avatar className="h-16 w-16">
                        <AvatarFallback className="text-lg bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                          {getInitials(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-base">
                          {member.name}
                        </h3>
                        <Badge
                          variant="secondary"
                          className="mt-1 text-xs"
                        >
                          {member.role}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {member.bio ??
                          'Experienced professional dedicated to making you look and feel your best.'}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <p className="text-center text-muted-foreground py-12">
              No team members to display.
            </p>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/*  WHY CHOOSE US SECTION                                         */}
      {/* ============================================================ */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="text-center mb-14"
          >
            <motion.div variants={fadeInUp}>
              <Badge
                variant="outline"
                className="text-rose-600 border-rose-300 dark:border-rose-700 dark:text-rose-400 mb-4"
              >
                Why Victoria
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl font-bold tracking-tight"
            >
              Why Choose <span className="gradient-text">Us</span>
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Expert Stylists */}
            <motion.div variants={fadeInUp}>
              <Card className="py-0 gap-0 text-center h-full hover:shadow-md transition-shadow">
                <CardContent className="flex flex-col items-center gap-4 pt-8 pb-8">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30">
                    <Award className="h-7 w-7 text-rose-600 dark:text-rose-400" />
                  </div>
                  <CardTitle className="text-lg">Expert Stylists</CardTitle>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    Our team of certified professionals brings decades of
                    combined experience and ongoing training in the latest
                    techniques.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Premium Products */}
            <motion.div variants={fadeInUp}>
              <Card className="py-0 gap-0 text-center h-full hover:shadow-md transition-shadow">
                <CardContent className="flex flex-col items-center gap-4 pt-8 pb-8">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
                    <Sparkles className="h-7 w-7 text-amber-600 dark:text-amber-400" />
                  </div>
                  <CardTitle className="text-lg">Premium Products</CardTitle>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    We exclusively use top-tier, salon-grade products from
                    leading brands to ensure the best results for your hair,
                    skin, and nails.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Easy Booking */}
            <motion.div variants={fadeInUp}>
              <Card className="py-0 gap-0 text-center h-full hover:shadow-md transition-shadow">
                <CardContent className="flex flex-col items-center gap-4 pt-8 pb-8">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                    <Calendar className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <CardTitle className="text-lg">Easy Booking</CardTitle>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    Book your appointment in seconds with our seamless online
                    system. Choose your service, stylist, and time — all in
                    one place.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  CTA SECTION                                                   */}
      {/* ============================================================ */}
      <section className="py-20 md:py-28 bg-rose-600 dark:bg-rose-800">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={staggerContainer}
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            Ready for a Transformation?
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="text-rose-100 dark:text-rose-200 mt-4 max-w-xl mx-auto text-lg"
          >
            Treat yourself to the luxury you deserve. Book your appointment
            today and let our experts bring out your best.
          </motion.p>
          <motion.div variants={fadeInUp} className="mt-8">
            <Button
              size="lg"
              onClick={goToBooking}
              className="bg-white text-rose-600 hover:bg-rose-50 dark:bg-rose-950 dark:text-rose-300 dark:hover:bg-rose-900 text-base px-8 shadow-lg"
            >
              Book Your Appointment
              <ChevronRight className="h-4 w-4" />
            </Button>
          </motion.div>
        </motion.div>
      </section>

      {/* ============================================================ */}
      {/*  FOOTER                                                        */}
      {/* ============================================================ */}
      <footer className="bg-card border-t py-12 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Scissors className="h-5 w-5 text-rose-600" />
                <span className="text-lg font-bold gradient-text">VICTORIA</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Where beauty meets elegance. Premium salon services tailored
                to make you look and feel extraordinary.
              </p>
            </div>

            {/* Quick Links */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold">Quick Links</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <button
                    onClick={() => scrollToSection('services')}
                    className="hover:text-foreground transition-colors"
                  >
                    Services
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection('team')}
                    className="hover:text-foreground transition-colors"
                  >
                    Our Team
                  </button>
                </li>
                <li>
                  <button
                    onClick={goToBooking}
                    className="hover:text-foreground transition-colors"
                  >
                    Book Appointment
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold">Contact</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 text-rose-500 flex-shrink-0" />
                  <span>123 Elegance Avenue, Beauty District, NY 10001</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-rose-500 flex-shrink-0" />
                  <span>+1 (555) 123-4567</span>
                </li>
              </ul>
            </div>

            {/* Hours */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold">Hours</h4>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li className="flex justify-between">
                  <span>Mon – Fri</span>
                  <span>9:00 AM – 8:00 PM</span>
                </li>
                <li className="flex justify-between">
                  <span>Saturday</span>
                  <span>9:00 AM – 6:00 PM</span>
                </li>
                <li className="flex justify-between">
                  <span>Sunday</span>
                  <span>10:00 AM – 4:00 PM</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-10 pt-6 border-t text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} VICTORIA BEAUTY SALON. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
