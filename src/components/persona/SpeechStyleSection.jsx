import { useState } from "react";
import CategoryChipGroup from "./CategoryChipGroup.jsx";
import StatusMessage from "./StatusMessage.jsx";

/**
 * 말투 칩 묶음을 그린다. 여러 개 고를 수 있고 "+ 직접 입력"으로 칩을 더할 수 있다.
 * 선택지를 불러오는 중이거나 실패했으면 칩 대신 안내를 보여준다.
 */
export default function SpeechStyleSection({ categories, hasError, onRetry, selected, actions }) {
  const [isOpen, setIsOpen] = useState(false);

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
    <CategoryChipGroup
      title="말투"
      options={categories.speechStyles}
      selected={selected}
      onToggle={actions.toggleSpeechStyle}
      onAddCustom={actions.addSpeechStyle}
      customPlaceholder="예: 부산 사투리, 영어 섞어 말함"
      isOpen={isOpen}
      onOpenChange={setIsOpen}
    />
  );
}
