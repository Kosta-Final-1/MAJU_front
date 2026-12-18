/**
 * 목록 칩 뒤에, 고른 이름 중 목록에 없는 것(직접 추가했거나 초안에서 불러온 것)을 칩으로 붙인다. CategoryChipGroup에서 쓴다.
 * 직접 추가한 이름도 고른 배열에 그대로 들어 있어서, 따로 저장하지 않고 여기서 골라내 그린다.
 * key는 목록 칩이면 categoryId, 직접 칩이면 이름으로 만든다. 같은 이름은 검사에서 막아서 겹치지 않는다.
 */
export const buildChips = (options, selected) => {
  const optionNames = options.map((option) => option.name);
  const customChips = selected
    .filter((name) => !optionNames.includes(name))
    .map((name) => ({ key: `custom-${name}`, name }));
  return [...options.map((option) => ({ key: option.categoryId, name: option.name })), ...customChips];
};
