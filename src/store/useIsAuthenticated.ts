import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
    isAuthenticated: boolean;
    setIsAuthenticated: (value: boolean) => void;
}

/**
 * Auth state
 * @returns {Object} - Auth state
 */
export const useIsAuthenticated = create<AuthState>()(
    persist(
        (set) => ({
            isAuthenticated: false,
            setIsAuthenticated: (value) => set({ isAuthenticated: value }),
        }),
        {
            name: "auth-storage",
        }
    )
);
