import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input: React.FC<InputProps> = ({
  className = "",
  disabled = false,
  readOnly = false,
  ...rest
}) => {
  const isInteractive = !disabled && !readOnly;

  return (
    <input
      className={`w-full min-h-11 p-2 text-lg border outline-none border-gray-400 bg-white rounded-sm aria-invalid:border-red-700 aria-invalid:border-2 ${isInteractive ? "focus-visible:ring-2 focus-visible:ring-red-600" : "cursor-default"} ${className}`}
      disabled={disabled}
      readOnly={readOnly}
      {...rest}
    />
  );
};

export default Input;
