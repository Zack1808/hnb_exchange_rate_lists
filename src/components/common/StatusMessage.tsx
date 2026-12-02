import React from "react";
import { FaCircleExclamation, FaCircleInfo } from "react-icons/fa6";

import Button from "./Button";

interface StatusMessageProps {
  variant?: "error" | "info";
  children: React.ReactNode;
  onRetry?: () => void;
}

const VARIANT_CLASSES = {
  error: "border-red-600 bg-red-50 text-red-800",
  info: "border-gray-400 bg-gray-50 text-gray-800",
} as const;

const StatusMessage: React.FC<StatusMessageProps> = ({
  variant = "info",
  children,
  onRetry,
}) => {
  const Icon = variant === "error" ? FaCircleExclamation : FaCircleInfo;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex w-full flex-col items-start gap-3 rounded-sm border-l-4 p-4 text-lg sm:flex-row sm:items-center ${VARIANT_CLASSES[variant]}`}
    >
      <Icon aria-hidden="true" className="shrink-0" />
      <p className="flex-1">{children}</p>
      {onRetry && (
        <Button type="button" variant="secondary" onClick={onRetry}>
          Pokušaj ponovno
        </Button>
      )}
    </div>
  );
};

export default StatusMessage;
