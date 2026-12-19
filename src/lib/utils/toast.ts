export type ToastType = "success" | "error" | "info";

/**
 * 显示 toast
 * @param message 消息
 * @param type 类型
 */
export const showToast = (message: string, type: ToastType = "info") => {
    if (typeof window !== "undefined") {
        const event = new CustomEvent("app:toast", {
            detail: { message, type },
        });
        window.dispatchEvent(event);
    }
};
