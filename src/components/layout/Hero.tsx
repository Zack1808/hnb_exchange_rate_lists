import React from "react";

const Hero: React.FC<React.HTMLAttributes<HTMLElement>> = ({
  children,
  className = "",
  ...rest
}) => {
  const sectionClasses =
    `w-full min-h-svh flex justify-center items-center ${className}`.trim();

  return (
    <section className={sectionClasses} {...rest}>
      <div className="w-full max-w-screen-2xl flex items-center justify-between gap-5 p-5">
        {children}
      </div>
    </section>
  );
};

export default Hero;
