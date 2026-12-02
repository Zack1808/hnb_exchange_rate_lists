import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  useId,
} from "react";
import { FaCaretUp, FaCaretDown, FaX } from "react-icons/fa6";

import { useOutsideClick } from "../../hooks/useOutsideClick";

type Option = { value: string; label: string };

interface SingleSelectProps {
  value: string | null;
  multiple?: false;
}

interface MultiSelectProps {
  value: string[] | null;
  multiple: true;
}

type BaseSelectProps = {
  options: readonly Option[];
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  labelId?: string;
  errorId?: string;
  ref?: React.Ref<HTMLDivElement>;
};

type SelectProps = BaseSelectProps & (SingleSelectProps | MultiSelectProps);

const assignRef = <T,>(ref: React.Ref<T> | undefined, value: T | null) => {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
};

const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  placeholder = "Odaberi…",
  disabled = false,
  multiple = false,
  id,
  labelId,
  errorId,
  ref,
}) => {
  const generatedId = useId();
  const selectId = id ?? `select-${generatedId}`;
  const listboxId = `${selectId}-listbox`;
  const getOptionId = (index: number) => `${listboxId}-option-${index}`;

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [hasSpaceBelow, setHasSpaceBelow] = useState<boolean>(true);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(0);

  const selectRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const optionsContainerRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<(HTMLDivElement | null)[]>([]);

  const setTriggerRef = useCallback(
    (element: HTMLDivElement | null) => {
      triggerRef.current = element;
      assignRef(ref, element);
    },
    [ref],
  );

  const selectedValues = useMemo<string[]>(() => {
    if (Array.isArray(value)) return value;

    return value ? [value] : [];
  }, [value]);

  const selectedOptions = useMemo(
    () =>
      selectedValues
        .map((selectedValue) =>
          options.find((option) => option.value === selectedValue),
        )
        .filter((option): option is Option => Boolean(option)),
    [selectedValues, options],
  );

  const closeSelect = useCallback(() => {
    setIsOpen(false);
  }, []);

  const openSelect = useCallback(() => {
    if (disabled || !options.length) return;

    const selectedIndex = options.findIndex((option) =>
      selectedValues.includes(option.value),
    );

    setHighlightedIndex(Math.max(selectedIndex, 0));
    setIsOpen(true);
  }, [disabled, options, selectedValues]);

  const checkSpace = useCallback(() => {
    if (!triggerRef.current || !optionsContainerRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const optionsHeight = optionsContainerRef.current.offsetHeight;

    const availableSpace = window.innerHeight - triggerRect.bottom;

    setHasSpaceBelow(optionsHeight < availableSpace);
  }, []);

  const toggleSelect = useCallback(() => {
    if (isOpen) closeSelect();
    else openSelect();
  }, [isOpen, closeSelect, openSelect]);

  const selectItem = useCallback(
    (item: string) => {
      onChange?.(item);
      if (!multiple) {
        closeSelect();
        triggerRef.current?.focus();
      }
    },
    [onChange, multiple, closeSelect],
  );

  const moveHighlight = useCallback(
    (index: number) => {
      setHighlightedIndex(Math.min(Math.max(index, 0), options.length - 1));
    },
    [options.length],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>): void => {
      if (disabled || !options.length) return;

      switch (event.key) {
        case "Enter":
        case " ":
          event.preventDefault();

          if (!isOpen) openSelect();
          else selectItem(options[highlightedIndex].value);

          break;
        case "ArrowDown":
        case "ArrowUp":
          event.preventDefault();

          if (!isOpen) openSelect();
          else
            moveHighlight(
              highlightedIndex + (event.key === "ArrowDown" ? 1 : -1),
            );

          break;
        case "Home":
          if (isOpen) {
            event.preventDefault();
            moveHighlight(0);
          }
          break;
        case "End":
          if (isOpen) {
            event.preventDefault();
            moveHighlight(options.length - 1);
          }
          break;
        case "Backspace":
          // Quick way to remove the last chip in a multi-select.
          if (multiple && !isOpen && selectedValues.length) {
            event.preventDefault();
            onChange?.(selectedValues[selectedValues.length - 1]);
          }
          break;
        case "Tab":
          closeSelect();
          break;
        case "Escape":
          if (isOpen) {
            event.preventDefault();
            closeSelect();
          }
          break;
        default:
          // Type-ahead: jump to the first option starting with the letter.
          if (event.key.length === 1 && /\S/.test(event.key)) {
            const letter = event.key.toLocaleLowerCase("hr");
            const matchIndex = options.findIndex((option) =>
              option.label.toLocaleLowerCase("hr").startsWith(letter),
            );

            if (matchIndex >= 0) {
              if (!isOpen) setIsOpen(true);
              setHighlightedIndex(matchIndex);
            }
          }
      }
    },
    [
      disabled,
      isOpen,
      openSelect,
      closeSelect,
      highlightedIndex,
      moveHighlight,
      multiple,
      onChange,
      options,
      selectItem,
      selectedValues,
    ],
  );

  useOutsideClick(selectRef, closeSelect);

  useEffect(() => {
    if (!isOpen) return;

    checkSpace();

    window.addEventListener("scroll", checkSpace, true);
    window.addEventListener("resize", checkSpace);

    return () => {
      window.removeEventListener("scroll", checkSpace, true);
      window.removeEventListener("resize", checkSpace);
    };
  }, [isOpen, checkSpace]);

  useEffect(() => {
    if (!isOpen) return;

    optionsRef.current[highlightedIndex]?.scrollIntoView({
      block: "nearest",
    });
  }, [isOpen, highlightedIndex]);

  const isInvalid = Boolean(errorId);

  return (
    <div ref={selectRef} className="w-full relative">
      <div
        ref={setTriggerRef}
        id={selectId}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={labelId}
        aria-describedby={errorId}
        aria-invalid={isInvalid || undefined}
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-disabled={disabled || undefined}
        aria-activedescendant={
          isOpen ? getOptionId(highlightedIndex) : undefined
        }
        onClick={toggleSelect}
        onKeyDown={handleKeyDown}
        className={`flex gap-4 items-center justify-between w-full min-h-11 p-2 border rounded-sm bg-white outline-none ${
          isInvalid ? "border-red-700 border-2" : "border-gray-400"
        } ${
          !disabled
            ? "focus-visible:ring-2 focus-visible:ring-red-600 cursor-pointer"
            : "cursor-default bg-gray-100 text-gray-500"
        }`}
      >
        <span className="w-full flex border-r items-center border-gray-400 gap-1 flex-wrap pr-2">
          {selectedOptions.length > 0 ? (
            selectedOptions.map((option) =>
              multiple ? (
                <span
                  key={option.value}
                  className="flex items-center gap-1 rounded-sm bg-red-600 px-2 py-0.5 text-sm text-white"
                >
                  <span className="sr-only">{option.label}</span>
                  <span aria-hidden="true">{option.value}</span>

                  <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    title={`Ukloni ${option.label}`}
                    disabled={disabled}
                    onClick={(event) => {
                      event.stopPropagation();
                      onChange?.(option.value);
                    }}
                    className="cursor-pointer rounded-sm p-1 hover:bg-red-700"
                  >
                    <FaX aria-hidden="true" className="text-xs" />
                  </button>
                </span>
              ) : (
                <span key={option.value}>{option.label}</span>
              ),
            )
          ) : (
            <span className="text-gray-600">{placeholder}</span>
          )}
        </span>
        {!isOpen ? (
          <FaCaretDown aria-hidden="true" />
        ) : (
          <FaCaretUp aria-hidden="true" />
        )}
      </div>

      <div
        className={`fixed inset-x-0 top-0 bottom-0 z-50 flex items-center justify-center bg-black/40
            md:absolute md:inset-x-auto md:px-0 px-3 md:left-0 md:right-0 md:bg-transparent ${hasSpaceBelow ? "md:top-full md:bottom-auto md:mt-1" : "md:top-auto md:bottom-full md:mb-1"} ${isOpen ? "" : "hidden"}`}
        onClick={closeSelect}
      >
        <div
          ref={optionsContainerRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          aria-multiselectable={multiple || undefined}
          className="max-h-7/12 w-sm max-w-full overflow-y-auto rounded-md bg-white shadow-md md:max-h-64 md:w-full"
          onClick={(event) => event.stopPropagation()}
        >
          {options.map((option, index) => {
            const isSelected = selectedValues.includes(option.value);
            const isHighlighted = isOpen && highlightedIndex === index;

            return (
              <div
                key={option.value}
                id={getOptionId(index)}
                ref={(element) => {
                  optionsRef.current[index] = element;
                }}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setHighlightedIndex(index);
                  selectItem(option.value);
                }}
                onMouseMove={() => setHighlightedIndex(index)}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 p-3 text-left ${
                  isHighlighted
                    ? "bg-red-500 text-white"
                    : isSelected
                      ? "bg-red-50 text-red-800"
                      : ""
                }`}
              >
                {option.label}
                {isSelected && <span aria-hidden="true">✓</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Select;
