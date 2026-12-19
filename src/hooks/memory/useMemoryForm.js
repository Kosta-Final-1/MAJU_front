import { useState } from "react";
import { daysInMonth } from "../../utils/memory/memoryDate.js";
import { MEMORY_CATEGORY_MAX } from "../../utils/memory/memoryOptions.js";
import { toggleSelection } from "../../utils/persona/toggleSelection.js";
import { validateMemory } from "../../utils/memory/validateMemory.js";

// 처음 열면 오늘 날짜로 시작한다.
const createInitialForm = () => {
  const today = new Date();
  return {
    title: "",
    date: {
      year: today.getFullYear(),
      month: today.getMonth() + 1,
      day: today.getDate(),
      yearApprox: null,
      season: null,
      isSomeday: false,
    },
    categories: [],
    content: "",
  };
};

// 연·월이 바뀌어 그 달에 없는 날이 되면(예: 2월 31일) 마지막 날로 줄인다. 월 대신 계절이면 31일까지 둔다.
const clampDay = (date) => {
  const lastDay = date.season ? 31 : daysInMonth(date.yearApprox ? null : date.year, date.month);
  return { ...date, day: Math.min(date.day, lastDay) };
};

/**
 * 기억일 등록·수정 폼의 값과 에러를 관리한다. 에러는 "기억일 저장"을 한 번 누른 뒤부터 보여준다.
 * 수정 화면은 서버에서 받은 값으로 fillForm을 불러 폼을 채운다.
 */
export default function useMemoryForm() {
  const [form, setForm] = useState(createInitialForm);
  const [showErrors, setShowErrors] = useState(false);
  const errors = validateMemory(form);
  const isCategoryFull = form.categories.length >= MEMORY_CATEGORY_MAX;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };
  // 날짜 칸 하나(year·month·day 숫자, yearApprox·season 키, isSomeday)를 바꾼다.
  const changeDate = (field, value) => {
    setForm((prev) => ({ ...prev, date: clampDay({ ...prev.date, [field]: value }) }));
  };
  // 이미 고른 칩은 빼고, 3개를 다 골랐으면 더 넣지 않는다.
  const toggleCategory = (name) => {
    setForm((prev) => {
      const isSelected = prev.categories.includes(name);
      if (!isSelected && prev.categories.length >= MEMORY_CATEGORY_MAX) return prev;
      return { ...prev, categories: toggleSelection(prev.categories, name) };
    });
  };
  const addCategory = (name) => {
    setForm((prev) =>
      prev.categories.length >= MEMORY_CATEGORY_MAX
        ? prev
        : { ...prev, categories: [...prev.categories, name] },
    );
  };
  const fillForm = (nextForm) => setForm(nextForm);
  const validate = () => {
    setShowErrors(true);
    return Object.keys(errors).length === 0;
  };

  return {
    form,
    errors: showErrors ? errors : {},
    isCategoryFull,
    handleChange,
    changeDate,
    toggleCategory,
    addCategory,
    fillForm,
    validate,
  };
}
