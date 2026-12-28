import { useId, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { slideToPage } from "../../components/common/pageSlide.js";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import Bubble from "../../components/persona/create/Bubble.jsx";
import CreateFooter from "../../components/persona/create/CreateFooter.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import PickRow from "../../components/persona/create/PickRow.jsx";
import PickSheet from "../../components/persona/create/PickSheet.jsx";
import usePersonaMoreInfo from "../../hooks/persona/usePersonaMoreInfo.js";
import { useHoldTonePopup } from "../../hooks/persona/useToneSearch.js";
import { countCharacters } from "../../utils/persona/countCharacters.js";
import { topicParticle } from "../../utils/persona/koreanParticle.js";
import { BACKGROUND_MAX_LENGTH } from "../../utils/persona/validateMoreInfo.js";
import styles from "./PersonaMoreInfo.module.css";

const CURRENT_STEP = 3;
// 서버에 목록이 없어서 화면에 고정해 둔 선택지다. key로 쓸 categoryId 자리에 이름을 넣는다.
const AVOID_TOPIC_OPTIONS = ["욕설", "죽음", "뒷담화", "잘난척", "돈"].map((name) => ({
  categoryId: `avoid-${name}`,
  name,
}));

/**
 * 페르소나 더 알려 주기 화면: 그 사람이 어떤 사람인지 적고, 먼저 꺼내지 않을 이야기를 고른다.
 * 꺼내지 않을 이야기는 저장할 API가 아직 없어서 화면에서만 고를 수 있다.
 */
export default function PersonaMoreInfo() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { formState, draft, savedDraft, saveState, handleSubmit } = usePersonaMoreInfo(personaId);
  const [isPickOpen, setIsPickOpen] = useState(false);
  useHoldTonePopup(isPickOpen);
  const titleId = useId();
  const errorId = useId();
  // 2단계로 주소를 바꿔 끼운다. 만들기 단계는 방문 기록 한 칸만 쓰기 때문이다.
  const handleBack = () =>
    slideToPage(() => navigate(`/personas/drafts/${personaId}/step/2`, { replace: true }), true);
  // 초안이 오기 전에는 이름을 몰라서 "그 사람"으로 보여준다.
  const name = savedDraft?.name ?? "그 사람";
  const { backgroundRules, avoidTopics } = formState.form;
  const error = formState.errors.backgroundRules;
  // 초안이 오기 전에는 폼을 보여주지 않는다. 다른 칸을 빈 값으로 덮어쓰지 않기 위해서다.
  const isFormReady = !draft.loadError && Boolean(savedDraft);

  return (
    <CreateScreen
      step={CURRENT_STEP}
      onBack={handleBack}
      onSubmit={handleSubmit}
      isSheetOpen={isPickOpen}
      footer={
        isFormReady && (
          <CreateFooter submitError={saveState.submitError} isSubmitting={saveState.isSubmitting} onBack={handleBack} />
        )
      }
      overlay={
        <PickSheet
          isOpen={isPickOpen}
          onClose={() => setIsPickOpen(false)}
          pick={{
            title: "먼저 꺼내지 않을 이야기",
            hint: "고른 이야기는 먼저 꺼내지 않아요",
            placeholder: "예: 성적, 전 애인",
            options: AVOID_TOPIC_OPTIONS,
            selected: avoidTopics,
            onToggle: formState.toggleAvoidTopic,
            onAdd: formState.addAvoidTopic,
          }}
        />
      }
    >
      <Bubble />
      <div className={styles.copy}>
        <h1 id={titleId}>
          {name}
          {topicParticle(name)} 어떤 사람인가요?
        </h1>
        <p>대화할 때 참고해요. 비워 둬도 괜찮아요.</p>
      </div>
      {draft.loadError ? (
        <div className={styles.notice}>
          <DraftLoadError draft={draft} />
        </div>
      ) : !savedDraft ? (
        <div className={styles.notice}>
          <StatusMessage message="저장한 내용을 불러오는 중이에요." />
        </div>
      ) : (
        <>
          <div className={styles.story}>
            <textarea
              rows={6}
              value={backgroundRules}
              onChange={formState.handleBackgroundChange}
              placeholder="예: 우리는 대학 동아리에서 처음 만났어. 아침마다 아이스 아메리카노를 마셨어."
              aria-labelledby={titleId}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
            />
            <p className={styles.count}>
              {countCharacters(backgroundRules.trim())} / {BACKGROUND_MAX_LENGTH}
            </p>
          </div>
          {error && (
            <p id={errorId} role="alert" className={styles.storyError}>
              {error}
            </p>
          )}
          <PickRow title="먼저 꺼내지 않을 이야기" names={avoidTopics} onOpen={() => setIsPickOpen(true)} />
          {avoidTopics.length > 0 && (
            <p className={styles.sentence}>{avoidTopics.join(", ")} 이야기는 먼저 꺼내지 않아요.</p>
          )}
        </>
      )}
    </CreateScreen>
  );
}
