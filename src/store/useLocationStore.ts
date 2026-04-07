import { create } from 'zustand';

// +++ أضيف بناءً على طلبك +++
interface LocationState {
  latitude: number | null;
  longitude: number | null;
  city: string;
  error: string | null;
  isLoading: boolean;
  fetchUserLocation: () => void;
}

const FALLBACK_LAT = 31.2001;
const FALLBACK_LNG = 29.9187;
const FALLBACK_CITY = 'Alexandria, Egypt';

export const useLocationStore = create<LocationState>((set) => ({
  latitude: null,
  longitude: null,
  city: '',
  error: null,
  isLoading: false,
  fetchUserLocation: () => {
    set({ isLoading: true, error: null });
    
    if (!navigator.geolocation) {
      set({
        latitude: FALLBACK_LAT,
        longitude: FALLBACK_LNG,
        city: FALLBACK_CITY,
        error: 'Geolocation is not supported by your browser',
        isLoading: false,
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        set({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          city: 'Current Location',
          error: null,
          isLoading: false,
        });
      },
      (error) => {
        set({
          latitude: FALLBACK_LAT,
          longitude: FALLBACK_LNG,
          city: FALLBACK_CITY,
          error: error.message,
          isLoading: false,
        });
      }
    );
  },
}));
