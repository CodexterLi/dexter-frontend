import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
    isAuthenticated: boolean;
    setIsAuthenticated: (value: boolean) => void;
}

/**
 * 认证状态
 * @returns {Object} - 认证状态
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
