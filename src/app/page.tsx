'use client';

import { useAppStore } from '@/lib/store';
import { AnimatePresence, motion } from 'framer-motion';
import HomeView from '@/components/views/HomeView';
import BookingView from '@/components/views/BookingView';
import AppointmentsView from '@/components/views/AppointmentsView';
import DashboardView from '@/components/views/DashboardView';

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

const views = {
  home: HomeView,
  booking: BookingView,
  appointments: AppointmentsView,
  dashboard: DashboardView,
} as const;

export default function Page() {
  const { currentView } = useAppStore();
  const ViewComponent = views[currentView];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentView}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex-1"
      >
        <ViewComponent />
      </motion.div>
    </AnimatePresence>
  );
}
