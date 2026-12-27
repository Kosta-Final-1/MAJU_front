import { useLocation, useNavigate, useParams } from "react-router-dom";
import AvoidTopicSection from "../../../components/persona/AvoidTopicSection.jsx";
import BackgroundField from "../../../components/persona/BackgroundField.jsx";
import { slideToPage } from "../../../components/common/pageSlide.js";
import screenStyles from "../../../components/common/settingsScreen.module.css";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import StepFooter from "../../../components/persona/StepFooter.jsx";
import useMoreInfoForm from "../../../hooks/persona/useMoreInfoForm.js";
import usePersonaDetail from "../../../hooks/persona/usePersonaDetail.js";
import useSavePersonaSettings from "../../../hooks/persona/useSavePersonaSettings.js";
import { subjectParticle } from "../../../utils/persona/koreanParticle.js";
import styles from "../PersonaBasicInfo.module.css";
import moreStyles from "../../../components/persona/MoreInfo.module.css";

/** 페르소나 설정 › 더 알려 주기(P_Set_More). 만들기 3단계와 같은 칸으로 어떤 사람인지 고친다. */
export default function PersonaSettingsMore() {
  const navigate = useNavigate();
  const { state } = useLocation(); // 마이페이지에서 왔는지를 설정 홈에 그대로 돌려준다
  const { personaId } = useParams();
  const formState = useMoreInfoForm();
  const detail = usePersonaDetail(personaId, (data) => formState.fillBackground(data.backgroundRules ?? ""));
  const saveState = useSavePersonaSettings(personaId);
  const goBack = () => slideToPage(() => navigate(`/personas/${personaId}/settings`, { replace: true, state }), true);
  const name = detail.persona?.name ?? "그 사람";

  // 꺼내지 않을 이야기는 보낼 칸이 없어서 배경 글만 저장한다(만들기 3단계와 같다).
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.validate()) return;
    saveState.submit({ backgroundRules: formState.form.backgroundRules.trim() });
  };

  return (
    <main className={screenStyles.screen}>
      <SettingsHeader title="더 알려 주기" onBack={goBack} />
      <h2 className={styles.heading}>{name}에 대해 더 알려 주세요.</h2>
      {detail.loadError ? (
        <StatusMessage message={detail.loadError} isError actionLabel="다시 시도" onAction={detail.retry} />
      ) : !detail.persona ? (
        <StatusMessage message="저장한 내용을 불러오는 중이에요." />
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <p className={moreStyles.intro}>
            적어 준 내용은 {name}
            {subjectParticle(name)} 대화할 때 참고해요. 비워 둬도 괜찮아요.
          </p>
          <BackgroundField
            name={name}
            value={formState.form.backgroundRules}
            errorMessage={formState.errors.backgroundRules}
            onChange={formState.handleBackgroundChange}
          />
          <AvoidTopicSection
            selected={formState.form.avoidTopics}
            onToggle={formState.toggleAvoidTopic}
            onAdd={formState.addAvoidTopic}
          />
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
