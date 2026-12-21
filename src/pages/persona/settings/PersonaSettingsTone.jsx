import { useNavigate, useParams } from "react-router-dom";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import SpeechPreviewCard from "../../../components/persona/SpeechPreviewCard.jsx";
import SpeechStyleSection from "../../../components/persona/SpeechStyleSection.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import StepFooter from "../../../components/persona/StepFooter.jsx";
import usePersonaCategories from "../../../hooks/persona/usePersonaCategories.js";
import usePersonaDetail from "../../../hooks/persona/usePersonaDetail.js";
import useSavePersonaSettings from "../../../hooks/persona/useSavePersonaSettings.js";
import useSpeechStyleForm from "../../../hooks/persona/useSpeechStyleForm.js";
import { joinSpeechStyle, splitSpeechStyle } from "../../../utils/persona/speechStyleText.js";
import styles from "../PersonaBasicInfo.module.css";

/**
 * 페르소나 설정 › 말투(P_Set_Tone). 만들기 2단계와 같은 칩과 미리보기 카드로 말투만 고친다.
 * 와이어프레임의 카톡 파일 올리기 칸은 카톡 대화 첨부 화면으로 가는 버튼으로 대신한다.
 */
export default function PersonaSettingsTone() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const categoryState = usePersonaCategories();
  const formState = useSpeechStyleForm();
  const detail = usePersonaDetail(personaId, (data) => formState.fillForm(splitSpeechStyle(data.speechStyle)));
  const saveState = useSavePersonaSettings(personaId);
  const goBack = () => navigate(`/personas/${personaId}/settings`, { replace: true });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.validate()) return;
    saveState.submit({ speechStyle: joinSpeechStyle(formState.form) });
  };

  return (
    <main className={styles.page}>
      <SettingsHeader title="말투" onBack={goBack} />
      <h2 className={styles.heading}>익숙한 말투를 담아 주세요.</h2>
      {detail.loadError ? (
        <StatusMessage message={detail.loadError} isError actionLabel="다시 시도" onAction={detail.retry} />
      ) : !detail.persona ? (
        <StatusMessage message="저장한 내용을 불러오는 중이에요." />
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <SpeechStyleSection
            categories={categoryState.categories}
            hasError={categoryState.hasError}
            onRetry={categoryState.retry}
            selected={formState.form.speechStyles}
            actions={formState}
          />
          <SpeechPreviewCard
            draft={detail.persona}
            speechStyles={formState.form.speechStyles}
            memo={formState.form.memo}
            memoError={formState.errors.memo}
            onMemoChange={formState.handleMemoChange}
          />
          <button
            type="button"
            className={styles.kakaoLink}
            onClick={() => navigate(`/personas/${personaId}/settings/kakao`, { replace: true })}
          >
            + 카톡 대화로 말투 찾기 (.txt·.csv)
          </button>
          <StepFooter
            submitError={saveState.submitError}
            isSubmitting={saveState.isSubmitting}
            onBack={goBack}
            backLabel="취소"
            nextLabel="변경사항 저장"
          />
        </form>
      )}
    </main>
  );
}
