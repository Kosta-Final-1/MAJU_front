import { useState } from "react";
import CategoryChipGroup from "./CategoryChipGroup.jsx";
import RelationshipCustomField from "./RelationshipCustomField.jsx";
import StatusMessage from "./StatusMessage.jsx";

// 한 번에 하나만 펼치려고 어느 묶음이 열렸는지 이름으로 구분한다.
const CHIP_GROUP = { RELATIONSHIP: "relationship", PERSONALITY: "personality" };

/**
 * 관계·성격 칩 묶음 두 개를 그린다. PersonaBasicInfo의 이름·호칭 카드 아래에 들어간다.
 * 선택지를 불러오는 중이거나 실패했으면 칩 대신 안내를 보여준다.
 * actions에는 useBasicInfoForm의 칩·직접 입력 함수들이 들어 있다.
 */
export default function CategorySection({ categories, hasError, onRetry, form, errors, actions }) {
  const [openGroup, setOpenGroup] = useState(null);
  // 묶음 이름을 받아서 "열기/닫기 요청을 처리하는 함수"를 만든다.
  // 하나를 열면 openGroup이 그 이름으로 바뀌어서 다른 묶음은 저절로 닫힌다.
  const changeOpenGroup = (group) => (nextOpen) => {
    setOpenGroup(nextOpen ? group : null);
  };
  const isRelationshipOpen = openGroup === CHIP_GROUP.RELATIONSHIP;

  // 실패를 먼저 본다. 실패해도 categories는 null이라 순서를 바꾸면 "불러오는 중"이 계속 보인다.
  if (hasError) {
    return (
      <StatusMessage
        message="선택지를 불러오지 못했어요."
        isError
        actionLabel="다시 시도"
        onAction={onRetry}
      />
    );
  }
  if (!categories) return <StatusMessage message="선택지를 불러오는 중이에요." />;

  return (
    <>
      <CategoryChipGroup
        title="관계"
        isRequired
        options={categories.relationships}
        selected={form.relationships}
        onToggle={actions.toggleRelationship}
        // 접혀 있으면 입력칸이 안 보이므로, 직접 입력 에러도 묶음 아래에 보여준다.
        errorMessage={
          errors.relationships ?? (isRelationshipOpen ? undefined : errors.customRelationship)
        }
        isOpen={isRelationshipOpen}
        onOpenChange={changeOpenGroup(CHIP_GROUP.RELATIONSHIP)}
        customToggle={{
          isCustomOn: form.isCustomRelationship,
          customName: form.customRelationship,
          onCustomToggle: actions.toggleCustomRelationship,
        }}
      >
        <RelationshipCustomField
          value={form.customRelationship}
          onChange={actions.handleChange}
          errorMessage={errors.customRelationship}
        />
      </CategoryChipGroup>
      <CategoryChipGroup
        title="성격"
        options={categories.personalities}
        selected={form.personalities}
        onToggle={actions.togglePersonality}
        onAddCustom={actions.addPersonality}
        customPlaceholder="예: 책임감 강한, 눈물 많은"
        isOpen={openGroup === CHIP_GROUP.PERSONALITY}
        onOpenChange={changeOpenGroup(CHIP_GROUP.PERSONALITY)}
      />
    </>
  );
}
