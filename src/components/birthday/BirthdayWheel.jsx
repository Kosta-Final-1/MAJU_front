import { useId, useLayoutEffect, useRef } from "react";
import styles from "./BirthdayWheel.module.css";

export default function BirthdayWheel({ label, unit, values, value, onChange, allowEmpty, disabled }) {
  const wheelRef = useRef(null);
  const id = useId();
  const options = allowEmpty ? ["", ...values] : values;
  const selectedIndex = options.indexOf(value);

  useLayoutEffect(() => {
    const wheel = wheelRef.current;
    const rowHeight = wheel.firstElementChild?.offsetHeight;
    if (rowHeight && Math.round(wheel.scrollTop / rowHeight) !== selectedIndex) {
      wheel.scrollTop = selectedIndex * rowHeight;
    }
  }, [selectedIndex, options.length]);

  const lastIndex = options.length - 1;
  const selectIndex = (index) => onChange(options[index]);

  const handleScroll = (event) => {
    const wheel = event.currentTarget;
    const rowHeight = wheel.firstElementChild?.offsetHeight;
    if (disabled || !rowHeight) return;
    const index = Math.max(0, Math.min(lastIndex, Math.round(wheel.scrollTop / rowHeight)));
    if (index !== selectedIndex) selectIndex(index);
  };

  const handleKeyDown = (event) => {
    const targets = {
      ArrowUp: Math.max(0, selectedIndex - 1),
      ArrowDown: Math.min(lastIndex, selectedIndex + 1),
      Home: 0,
      End: lastIndex,
    };
    const index = targets[event.key];
    if (disabled || index === undefined) return;
    event.preventDefault();
    selectIndex(index);
  };

  return (
    <div
      ref={wheelRef}
      className={styles.wheel}
      role="listbox"
      aria-label={label}
      aria-disabled={disabled}
      aria-activedescendant={selectedIndex >= 0 ? `${id}-${selectedIndex}` : undefined}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKeyDown}
      onScroll={handleScroll}
    >
      {options.map((option, index) => (
        <div
          key={option}
          id={`${id}-${index}`}
          className={styles.option}
          role="option"
          aria-selected={index === selectedIndex}
          onClick={() => {
            if (!disabled) selectIndex(index);
          }}
        >
          {option ? `${option}${unit}` : "미선택"}
        </div>
      ))}
    </div>
  );
}
