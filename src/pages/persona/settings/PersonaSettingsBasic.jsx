import { useLocation, useNavigate, useParams } from "react-router-dom";
import BasicInfoCard from "../../../components/persona/BasicInfoCard.jsx";
import CategorySection from "../../../components/persona/CategorySection.jsx";
import { movePhotoToPage } from "../../../components/common/pageSlide.js";
import screenStyles from "../../../components/common/settingsScreen.module.css";
import FindingDots from "../../../components/persona/FindingDots.jsx";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import SpeechStyleSection from "../../../components/persona/SpeechStyleSection.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import StepFooter from "../../../components/persona/StepFooter.jsx";
import useBasicInfoForm from "../../../hooks/persona/useBasicInfoForm.js";
import usePersonaCategories from "../../../hooks/persona/usePersonaCategories.js";
import usePersonaDetail from "../../../hooks/persona/usePersonaDetail.js";
import useSavePersonaSettings from "../../../hooks/persona/useSavePersonaSettings.js";
import useSpeechStyleForm from "../../../hooks/persona/useSpeechStyleForm.js";
import { useFoundTone } from "../../../hooks/persona/useToneSearch.js";
import { joinSpeechStyle, splitSpeechStyle } from "../../../utils/persona/speechStyleText.js";
import { toBasicInfoForm } from "../../../utils/persona/toBasicInfoForm.js";
import { toPersonaRequest } from "../../../utils/persona/toPersonaRequest.js";
import PhotoPicker from "../../../components/image/PhotoPicker.jsx";
import usePersonaPhoto from "../../../hooks/persona/usePersonaPhoto.js";
import styles from "../PersonaBasicInfo.module.css";

/**
 * 페르소나 설정 › 기본 정보(P_Set_Basic). 만들기 1·2단계와 같은 입력 칸으로 이름·호칭·관계·성격·말투를 한 번에 고친다.
 * 목록에 없는 관계를 직접 입력칸으로 옮기려면 관계 목록이 있어야 해서, 목록이 온 뒤에 페르소나를 불러온다.
 */
export default function PersonaSettingsBasic() {
  const navigate = useNavigate();
  const { state } = useLocation(); // 마이페이지에서 왔는지를 설정 홈에 그대로 돌려준다
  const { personaId } = useParams();
  const categoryState = usePersonaCategories();
  const { categories, hasError } = categoryState;
  const relationshipOptions = categories?.relationships ?? [];
  const formState = useBasicInfoForm(relationshipOptions.map((option) => option.name));
  const speechState = useSpeechStyleForm();
  const detail = usePersonaDetail(categories ? personaId : undefined, (data) => {
    formState.fillForm(toBasicInfoForm(data, relationshipOptions));
    speechState.fillForm(splitSpeechStyle(data.speechStyle));
  });
  const saveState = useSavePersonaSettings(personaId);
  // 카톡에서 찾은 말투를 적용하면 칸만 채운다. 저장은 사용자가 "변경사항 저장"으로 한다.
  const { isFinding, analysisJobId } = useFoundTone({
    personaId,
    isSettings: true,
    isReady: Boolean(detail.persona),
    onFound: (found) => {
      formState.addFoundTone(found);
      speechState.addFoundStyles(found.speechStyleKeywords);
    },
  });
  const photo = usePersonaPhoto(personaId, detail.persona?.imageId);
  const goBack = () => movePhotoToPage(() => navigate(`/personas/${personaId}/settings`, { replace: true, state }));

  // 이 화면 칸만 보낸다. 배경(어떤 사람인지)은 다른 화면에서 고친다.
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.validate()) return;
    const { name, userCallName, relationshipDescription, personalityDescription } = toPersonaRequest(
      formState.form,
    );
    saveState.submit({
      name,
      userCallName,
      relationshipDescription,
      personalityDescription,
      // 전에 적어 둔 말투 메모는 이 화면에 안 보여도 지워지지 않게 그대로 함께 보낸다.
      speechStyle: joinSpeechStyle(speechState.form),
      ...(analysisJobId && { analysisJobId }),
    });
  };

  return (
    <main className={screenStyles.screen}>
      <SettingsHeader title="기본 정보" onBack={goBack} />
      <h2 className={styles.heading}>기본 정보를 바꿔요.</h2>
      {isFinding && <FindingDots>성격과 말투를 찾는 중이에요. 먼저 골라도 돼요</FindingDots>}
      {/* 사진은 "변경사항 저장"과 따로, 고르거나 지우는 즉시 저장한다. */}
      <PhotoPicker
        imageId={photo.imageId}
        name={detail.persona?.name}
        label="사진 변경"
        onChange={photo.change}
        disabled={!detail.persona || photo.isSaving}
      />
      {photo.error && (
        <p role="alert" className={styles.photoError}>
          {photo.error}
        </p>
      )}
      {/* 불러오기 전에는 폼을 보여주지 않는다. 빈 폼으로 저장하면 값을 지우기 때문이다. */}
      {detail.loadError ? (
        <StatusMessage message={detail.loadError} isError actionLabel="다시 시도" onAction={detail.retry} />
      ) : hasError ? (
        // 관계 목록 없이는 저장된 관계를 나눌 수 없어서 폼 대신 다시 시도를 보여준다.
        <StatusMessage message="선택지를 불러오지 못했어요." isError actionLabel="다시 시도" onAction={categoryState.retry} />
      ) : !detail.persona ? (
        <StatusMessage message="저장한 내용을 불러오는 중이에요." />
      ) : (
        <form className={`${styles.form} ${styles.sections}`} onSubmit={handleSubmit} noValidate>
          <BasicInfoCard form={formState.form} errors={formState.errors} onChange={formState.handleChange} />
          <CategorySection
            categories={categories}
            hasError={hasError}
            onRetry={categoryState.retry}
            form={formState.form}
            errors={formState.errors}
            actions={formState}
          />
          <SpeechStyleSection
            categories={categories}
            hasError={hasError}
            onRetry={categoryState.retry}
            selected={speechState.form.speechStyles}
            actions={speechState}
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
