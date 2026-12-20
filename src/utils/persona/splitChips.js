import { CHIP_SEPARATOR } from "./toPersonaRequest.js";

// "연인,친구"를 ["연인", "친구"]로 나눈다. 비었거나 null이면 고른 칩이 없는 것이라 빈 배열이다.
export const splitChips = (text) =>
  text ? text.split(CHIP_SEPARATOR).map((item) => item.trim()).filter(Boolean) : [];
