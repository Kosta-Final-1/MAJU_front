/** 이미 고른 값이면 빼고, 아니면 맨 뒤에 넣은 새 배열을 돌려준다. */
export const toggleSelection = (list, value) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
