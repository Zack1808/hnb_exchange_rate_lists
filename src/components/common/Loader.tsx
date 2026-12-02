import React from "react";

interface LoaderProps {
  label?: string;
}

const Loader: React.FC<LoaderProps> = ({ label = "Učitavanje…" }) => {
  return (
    <div
      className="w-full h-full flex justify-center items-center py-6"
      role="status"
    >
      <span className="sr-only">{label}</span>
      <div
        className="motion-safe:animate-spin bg-conic-180 from-transparent from-20% via-red-500 to-transparent rounded-full p-2.5"
        aria-hidden="true"
      >
        <div className="bg-white rounded-full p-10"></div>
      </div>
    </div>
  );
};

export default Loader;
