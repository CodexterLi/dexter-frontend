"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ActionButtonStatus = "idle" | "loading" | "success" | "disabled";

export interface ActionButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  status?: ActionButtonStatus;
  idleText?: React.ReactNode;
  loadingText?: React.ReactNode;
  successText?: React.ReactNode;
  disabledText?: React.ReactNode;
  idleIcon?: React.ReactNode;
  successIcon?: React.ReactNode;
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
              <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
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
            ? "bg-success/15 border-success/30 text-success cursor-default"
            : isDisabled
            ? "bg-muted border-border text-muted-foreground cursor-not-allowed"
            : "bg-primary border-primary/70 text-primary-foreground hover:bg-primary/90 shadow-xl hover:shadow-2xl",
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
