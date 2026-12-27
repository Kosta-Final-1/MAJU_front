import MemoryCard from "../memory/MemoryCard.jsx";
import { topicParticle } from "../../utils/persona/koreanParticle.js";
import { splitSpeechStyle } from "../../utils/persona/speechStyleText.js";
import PersonaSummaryCard from "./PersonaSummaryCard.jsx";
import StatusMessage from "./StatusMessage.jsx";
import PersonaPortrait from "../image/PersonaPortrait.jsx";
import cardStyles from "./PersonaSummaryCard.module.css";
import memoryStyles from "../memory/MemoryDays.module.css";
import previewStyles from "../../pages/persona/PersonaProfilePreview.module.css";

const NOT_WRITTEN = "적지 않았어요";

/** 그 사람의 날 목록 자리다. 불러오는 중·실패·비었을 때·목록을 나눠 그린다. */
function DaysSection({ name, memoryState }) {
  const { memories, hasError, retry } = memoryState;
  let body;
  if (hasError) {
    body = (
      <StatusMessage message="기억일을 불러오지 못했어요." isError actionLabel="다시 시도" onAction={retry} />
    );
  } else if (!memories) {
    body = <StatusMessage message="기억일을 불러오는 중이에요." />;
  } else if (memories.length === 0) {
    body = <p className={previewStyles.emptyDays}>아직 등록한 {name}의 날이 없어요</p>;
  } else {
    body = (
      <ul className={memoryStyles.list}>
        {memories.map((memory) => (
          <MemoryCard key={memory.memoryId} memory={memory} />
        ))}
      </ul>
    );
  }
  return (
    <section className={previewStyles.section}>
      <h3 className={previewStyles.sectionTitle}>{name}의 날</h3>
      {body}
    </section>
  );
}

/**
 * 프로필 미리보기 본문이다. 만들기 5단계와 설정의 전체 미리보기에서 함께 쓴다. draft는 초안이나 완성된 페르소나 응답이다.
 * 사진 자리 → 프로필 카드 → 어떤 사람인지 → 그 사람의 날 순서다.
 */
export default function PersonaProfileBody({ draft, memoryState }) {
  const { speechStyles, memo } = splitSpeechStyle(draft.speechStyle);
  const background = draft.backgroundRules?.trim() ?? "";

  return (
    <>
      <div className={previewStyles.photo} role="img" aria-label={`${draft.name} 프로필 사진`}>
        <PersonaPortrait imageId={draft.imageId} name={draft.name} />
      </div>
      <PersonaSummaryCard draft={draft} speechStyles={speechStyles}>
        <p className={`${cardStyles.memoText} ${memo ? "" : cardStyles.emptyText}`}>
          {memo || NOT_WRITTEN}
        </p>
      </PersonaSummaryCard>
      <section className={previewStyles.section}>
        <h3 className={previewStyles.sectionTitle}>
          {draft.name}
          {topicParticle(draft.name)} 어떤 사람인가요
        </h3>
        <p className={`${previewStyles.textBox} ${background ? "" : previewStyles.empty}`}>
          {background || NOT_WRITTEN}
        </p>
      </section>
      <DaysSection name={draft.name} memoryState={memoryState} />
    </>
  );
}

