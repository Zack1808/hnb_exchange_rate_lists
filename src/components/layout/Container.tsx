import React from "react";

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  hasBackground?: boolean;
  spacing?: "big" | "small" | "medium" | "none";
  ref?: React.Ref<HTMLElement>;
}

const SPACING_CLASSES = {
  big: "py-28 md:py-40",
  medium: "py-16 md:py-28",
  small: "py-5",
  none: "",
} as const;

const Container: React.FC<ContainerProps> = ({
  children,
  hasBackground,
  spacing = "none",
  className = "",
  ref,
  ...rest
}) => {
  const sectionClassNames =
    `w-full px-5 flex justify-center ${SPACING_CLASSES[spacing]} ${hasBackground ? "bg-gray-100" : ""} ${className}`.trim();

  return (
    <section ref={ref} className={sectionClassNames} {...rest}>
      <div className="w-full md:max-w-screen-2xl flex flex-col gap-5 items-start">
        {children}
      </div>
    </section>
  );
};

export default Container;
