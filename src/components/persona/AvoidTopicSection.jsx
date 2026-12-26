import { useState } from "react";
import { avoidTopicSentence } from "../../utils/persona/avoidTopicSentence.js";
import CategoryChipGroup from "./CategoryChipGroup.jsx";
import styles from "./MoreInfo.module.css";

// 서버에 목록이 없어서 화면에 고정해 둔 선택지다. key로 쓸 categoryId 자리에 이름을 넣는다.
const AVOID_TOPIC_OPTIONS = ["욕설", "죽음", "뒷담화", "잘난척", "돈"].map((name) => ({
  categoryId: `avoid-${name}`,
  name,
}));

/**
 * "먼저 꺼내지 않을 이야기" 칩 묶음과, 고른 것을 한 문장으로 보여주는 상자다.
 * 저장할 API가 아직 없어서 화면에서만 고를 수 있다(사용자 결정: 화면만 만든다).
 */
export default function AvoidTopicSection({ selected, onToggle, onAdd }) {
  const [isOpen, setIsOpen] = useState(false);
  const sentence = avoidTopicSentence(selected);

  return (
    <div className={styles.field}>
      <CategoryChipGroup
        title="먼저 꺼내지 않을 이야기"
        options={AVOID_TOPIC_OPTIONS}
        selected={selected}
        onToggle={onToggle}
        onAddCustom={onAdd}
        customPlaceholder="예: 전 애인, 성적, 돈 이야기"
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      />
      <div className={styles.well}>
        <p className={sentence ? styles.sentence : styles.sentenceEmpty}>
          {sentence || "고르면 여기에 한 문장으로 보여요"}
        </p>
        <p className={styles.notice}>이 항목은 아직 저장되지 않아요. 저장 기능은 준비 중이에요.</p>
      </div>
    </div>
  );
}
