"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ActionButtonStatus = "idle" | "loading" | "success" | "disabled";

export interface ActionButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Current button status */
  status?: ActionButtonStatus;
  /** Label in the idle state */
  idleText?: React.ReactNode;
  /** Label while loading */
  loadingText?: React.ReactNode;
  /** Label in the success state */
  successText?: React.ReactNode;
  /** Label in the disabled state */
  disabledText?: React.ReactNode;
  /** Icon in the idle state */
  idleIcon?: React.ReactNode;
  /** Icon in the success state */
  successIcon?: React.ReactNode;
  /** Whether to show the loading spinner */
  showSpinner?: boolean;
}

const ActionButton = React.forwardRef<HTMLButtonElement, ActionButtonProps>(
  (
    {
      className,
      status = "idle",
      idleText = "Submit",
      loadingText = "Processing...",
      successText = "Done",
      disabledText,
      idleIcon,
      successIcon,
      showSpinner = true,
      onClick,
      ...props
    },
    ref
  ) => {
    const isLoading = status === "loading";
    const isSuccess = status === "success";
    const isDisabled = status === "disabled" || isLoading;

    const renderContent = () => {
      if (isLoading) {
        return (
          <>
            {showSpinner && (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            {loadingText}
          </>
        );
      }

      if (isSuccess) {
        return (
          <>
            {successIcon} {successText}
          </>
        );
      }

      if (status === "disabled" && disabledText) {
        return disabledText;
      }

      return (
        <>
          {idleIcon} {idleText}
        </>
      );
    };

    return (
      <button
        ref={ref}
        onClick={onClick}
        disabled={isDisabled || isSuccess}
        className={cn(
          "w-full text-center py-4 rounded-full border-b-4 transition-all duration-200 font-sans tracking-wide transform active:scale-95 active:border-b-0 active:translate-y-1",
          isSuccess
            ? "bg-green-100 border-green-200 text-green-600 cursor-default"
            : isDisabled
            ? "bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed"
            : "bg-sky-400 border-sky-600 text-white hover:bg-sky-500 shadow-xl hover:shadow-2xl",
          className
        )}
        {...props}
      >
        <span className="text-lg font-black uppercase flex items-center justify-center gap-2">
          {renderContent()}
        </span>
      </button>
    );
  }
);

ActionButton.displayName = "ActionButton";

export { ActionButton };
