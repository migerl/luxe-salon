import { create } from 'zustand';

export type ViewType = 'home' | 'booking' | 'appointments' | 'dashboard';

interface BookingState {
  selectedServices: { id: string; name: string; price: number; duration: number }[];
  selectedStaffId: string | null;
  selectedStaffName: string | null;
  selectedDate: string | null;
  selectedTime: string | null;
  step: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerNotes: string;
}

interface AppStore {
  // Navigation
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;

  // Booking state
  booking: BookingState;
  addService: (service: { id: string; name: string; price: number; duration: number }) => void;
  removeService: (serviceId: string) => void;
  setStaff: (id: string, name: string) => void;
  setDate: (date: string) => void;
  setTime: (time: string) => void;
  setBookingStep: (step: number) => void;
  setCustomerInfo: (info: Partial<Pick<BookingState, 'customerName' | 'customerPhone' | 'customerEmail' | 'customerNotes'>>) => void;
  resetBooking: () => void;

  // Dashboard
  dashboardTab: string;
  setDashboardTab: (tab: string) => void;
}

const initialBooking: BookingState = {
  selectedServices: [],
  selectedStaffId: null,
  selectedStaffName: null,
  selectedDate: null,
  selectedTime: null,
  step: 1,
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  customerNotes: '',
};

export const useAppStore = create<AppStore>((set) => ({
  currentView: 'home',
  setCurrentView: (view) => set({ currentView: view }),

  booking: { ...initialBooking },
  addService: (service) =>
    set((state) => ({
      booking: {
        ...state.booking,
        selectedServices: [...state.booking.selectedServices, service],
      },
    })),
  removeService: (serviceId) =>
    set((state) => ({
      booking: {
        ...state.booking,
        selectedServices: state.booking.selectedServices.filter((s) => s.id !== serviceId),
      },
    })),
  setStaff: (id, name) =>
    set((state) => ({
      booking: { ...state.booking, selectedStaffId: id, selectedStaffName: name },
    })),
  setDate: (date) =>
    set((state) => ({
      booking: { ...state.booking, selectedDate: date },
    })),
  setTime: (time) =>
    set((state) => ({
      booking: { ...state.booking, selectedTime: time },
    })),
  setBookingStep: (step) =>
    set((state) => ({
      booking: { ...state.booking, step },
    })),
  setCustomerInfo: (info) =>
    set((state) => ({
      booking: { ...state.booking, ...info },
    })),
  resetBooking: () => set({ booking: { ...initialBooking } }),

  dashboardTab: 'overview',
  setDashboardTab: (tab) => set({ dashboardTab: tab }),
}));
