import React from "react";

interface ListProps {
  content: readonly React.ReactNode[];
  listType?: "disc" | "decimal" | "none";
}

const LIST_TYPE_CLASSES = {
  disc: "list-disc",
  decimal: "list-decimal",
  none: "list-none",
} as const;

const List: React.FC<ListProps> = React.memo(
  ({ content, listType = "none" }) => {
    const ListElement = listType === "decimal" ? "ol" : "ul";

    return (
      <ListElement
        className={`${LIST_TYPE_CLASSES[listType]} list-inside grid gap-6 max-w-[100ch] marker:font-bold marker:text-red-700`}
      >
        {content.map((item, index) => (
          <li key={index} className="text-lg text-gray-800 max-w-5xl">
            {item}
          </li>
        ))}
      </ListElement>
    );
  },
);

export default List;
