import { CHIP_SEPARATOR } from "./toPersonaRequest.js";
import { countCharacters } from "./countCharacters.js";

export const CUSTOM_CHIP_MAX_LENGTH = 30;

/**
 * 직접 입력한 칩 이름을 검사해서 틀리면 문구를, 맞으면 ""를 돌려준다. 성격 "추가"(CustomChipInput)와 관계 직접 입력 검사(validateBasicInfo)에서 쓴다.
 * existingNames는 목록 칩과 이미 고른 칩 이름이다. 같은 이름이 두 번 들어가면 저장할 때 겹쳐 보이기 때문에 막는다.
 */
export const validateCustomChip = (value, existingNames) => {
  const trimmed = value.trim();

  if (!trimmed) return "이름을 입력해 주세요.";
  // 저장할 때 콤마로 이어 붙여서, 이름 안에 콤마가 있으면 불러올 때 두 개로 쪼개진다.
  if (trimmed.includes(CHIP_SEPARATOR)) return "쉼표(,)는 쓸 수 없어요.";
  if (countCharacters(trimmed) > CUSTOM_CHIP_MAX_LENGTH) {
    return `${CUSTOM_CHIP_MAX_LENGTH}자 이내로 입력해 주세요.`;
  }
  if (existingNames.includes(trimmed)) return "이미 있는 항목이에요.";
  return "";
};
