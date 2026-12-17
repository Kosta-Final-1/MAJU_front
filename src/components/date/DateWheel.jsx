import { useId, useLayoutEffect, useRef } from "react";
import styles from "./DateWheel.module.css";

/**
 * prop | 타입 | 설명
 * label | string | 휠의 접근성 이름
 * options | [{value: number or string, label: string}] | value는 선택을 구분하는 값, label은 휠에 표시할 글자
 * value | number or string | 현재 저장된 선택 값 options중에 value와 일치해야한다.
 * onChange | (nextValue: number or string) => void | 값이 변경시 value를 전달하는 함수
 * disabled | boolean | true면 선택 불가 기본값 false
 */
export default function DateWheel({ label, options, value, onChange, disabled = false }) {
  const wheelRef = useRef(null);
  const dragStart = useRef(null);
  const ignoreClick = useRef(false);
  const id = useId();
  const selectedIndex = options.findIndex((option) => option.value === value);

  useLayoutEffect(() => {
    const wheel = wheelRef.current;
    const rowHeight = wheel.firstElementChild?.getBoundingClientRect().height;
    if (
      rowHeight &&
      selectedIndex >= 0 &&
      Math.round(wheel.scrollTop / rowHeight) !== selectedIndex
    ) {
      wheel.scrollTop = selectedIndex * rowHeight;
    }
  }, [selectedIndex, options.length]);

  const lastIndex = options.length - 1;
  const selectIndex = (index) => {
    if (index !== selectedIndex && options[index]) onChange(options[index].value);
  };

  //스크롤 핸들러
  const handleScroll = (event) => {
    const wheel = event.currentTarget;
    const rowHeight = wheel.firstElementChild?.getBoundingClientRect().height;
    if (disabled || dragStart.current || !rowHeight) return;
    const index = Math.max(0, Math.min(lastIndex, Math.round(wheel.scrollTop / rowHeight)));
    if (index !== selectedIndex) selectIndex(index);
  };

  //왼클릭 꾹 눌렀을 때 이벤트 발생
  const handlePointerDown = (event) => {
    ignoreClick.current = false;
    if (disabled || event.pointerType !== "mouse" || event.button !== 0 || lastIndex < 1) return;
    dragStart.current = { y: event.clientY, scrollTop: event.currentTarget.scrollTop };
  };
  //움직인 값에 따라 4픽셀 이상움직이면 드래그로 판단 움직인 거리만큼 scrollTop바꿈
  const handlePointerMove = (event) => {
    const start = dragStart.current;
    if (!start || disabled) return;
    const wheel = event.currentTarget;
    const distance = start.y - event.clientY;
    if (!ignoreClick.current) {
      if (Math.abs(distance) < 4) return;
      ignoreClick.current = true;
      wheel.dataset.dragging = "true";
      //setPointerCapture wheel영역을 벗어나도 적용되게끔 하는거
      wheel.setPointerCapture(event.pointerId);
    }
    wheel.scrollTop = start.scrollTop + distance;
  };

  //클릭 종료시 시작정보지우기
  const finishDrag = (event) => {
    dragStart.current = null;
    const wheel = event.currentTarget;
    if (wheel.dataset.dragging) {
      delete wheel.dataset.dragging;
      handleScroll(event);
    }
  };

  //화살표 위, 아래키 이동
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
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) finishDrag(event);
      }}
    >
      {options.map((option, index) => (
        <div
          key={option.value}
          id={`${id}-${index}`}
          className={styles.option}
          role="option"
          aria-selected={index === selectedIndex}
          onClick={() => {
            if (!disabled && !ignoreClick.current) selectIndex(index);
          }}
        >
          {option.label}
        </div>
      ))}
    </div>
  );
}
