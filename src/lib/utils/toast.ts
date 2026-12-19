export type ToastType = "success" | "error" | "info";

/**
 * Show a toast
 * @param message Message
 * @param type Type
 */
export const showToast = (message: string, type: ToastType = "info") => {
    if (typeof window !== "undefined") {
        const event = new CustomEvent("app:toast", {
            detail: { message, type },
        });
        window.dispatchEvent(event);
    }
};
