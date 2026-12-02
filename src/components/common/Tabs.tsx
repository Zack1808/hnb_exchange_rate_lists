import React, { useId, useRef } from "react";

interface TabView {
  value: string;
  label: string;
  content: React.ReactNode;
}

interface TabsProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  actionButton?: React.ReactNode;
  tabs: TabView[];
}

const Tabs: React.FC<TabsProps> = ({
  value,
  onChange,
  label,
  actionButton,
  tabs,
}) => {
  const id = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeIndex = Math.max(
    tabs.findIndex((tab) => tab.value === value),
    0,
  );
  const activeTab = tabs[activeIndex];

  const getTabId = (index: number) => `${id}-tab-${index}`;
  const panelId = `${id}-panel`;

  const selectTab = (index: number) => {
    const nextIndex = (index + tabs.length) % tabs.length;

    tabRefs.current[nextIndex]?.focus();
    onChange(tabs[nextIndex].value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const keyActions: Record<string, number> = {
      ArrowRight: activeIndex + 1,
      ArrowLeft: activeIndex - 1,
      Home: 0,
      End: tabs.length - 1,
    };

    if (!(event.key in keyActions)) return;

    event.preventDefault();
    selectTab(keyActions[event.key]);
  };

  return (
    <>
      <div className="flex md:flex-row flex-col gap-3 md:items-center items-stretch justify-between w-full mb-6 rounded-sm">
        <div
          role="tablist"
          aria-label={label}
          className="flex rounded-sm bg-gray-100 flex-wrap"
        >
          {tabs.map((tab, index) => {
            const isSelected = index === activeIndex;

            return (
              <button
                key={tab.value}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                id={getTabId(index)}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={panelId}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onChange(tab.value)}
                onKeyDown={handleKeyDown}
                className={`flex w-full cursor-pointer items-center justify-center rounded-sm border-b-4 px-10 py-4 text-lg outline-none transition-colors focus-visible:inset-ring-2 focus-visible:inset-ring-red-600 md:w-auto ${
                  isSelected
                    ? "border-red-600 bg-white text-red-700 font-semibold"
                    : "border-transparent text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        {actionButton}
      </div>
      <div
        role="tabpanel"
        id={panelId}
        aria-labelledby={getTabId(activeIndex)}
        className="w-full"
      >
        {activeTab?.content}
      </div>
    </>
  );
};

export default Tabs;
