import { useState } from "react";
import PopupDialog from "../common/PopupDialog.jsx";
import styles from "./ThirdPartyConsentSheet.module.css";

// 회원이 약속하는 세 가지. 모두 필수라서 다 체크해야 버튼이 켜진다.
const PLEDGES = [
  "대화 상대의 정보는 개인적인 용도로만 쓸게요. 다른 사람에게 공유하거나 공개하지 않아요.",
  "실제 인물의 정보와 자료를 이용할 권한이 있어요. 살아 있는 사람이라면 그 사람의 동의를 받았거나, 내가 직접 참여한 대화와 내가 찍은 사진만 올려요.",
  "유명인이나 실존 인물을 흉내 낸 페르소나, 그리고 페르소나로 만든 대화를 이용해 생기는 법적 책임은 나에게 있음을 확인해요.",
];

/**
 * 제3자 정보 업로드 동의(T05) 아래 시트. 페르소나를 만들기 전에 한 번 받는다.
 * 동의를 저장하는 API가 아직 없어서, 여기서는 세 칸을 모두 체크했는지만 확인하고 onAgree를 부른다.
 */
export default function ThirdPartyConsentSheet({ onAgree, onClose }) {
  const [checked, setChecked] = useState(() => PLEDGES.map(() => false));
  const remaining = checked.filter((value) => !value).length;

  const toggle = (index) =>
    setChecked((current) => current.map((value, i) => (i === index ? !value : value)));

  const footer = (
    <div className={styles.footer}>
      <p className={styles.footerTitle}>회원이 약속하는 것</p>
      {PLEDGES.map((pledge, index) => (
        <label key={pledge} className={styles.pledge}>
          <input type="checkbox" checked={checked[index]} onChange={() => toggle(index)} />
          <span>
            <span className={styles.required}>[필수]</span> {pledge}
          </span>
        </label>
      ))}
      <button type="button" className={styles.agreeButton} disabled={remaining > 0} onClick={onAgree}>
        동의하고 만들기
      </button>
      <p className={styles.hint}>
        {remaining > 0 ? `체크 ${remaining}개가 남았어요` : "누르면 페르소나 만들기로 가요"}
      </p>
    </div>
  );

  return (
    <PopupDialog
      variant="sheet"
      title="제3자 정보 업로드 동의"
      description="페르소나를 만들기 전에 확인해 주세요. 사진·카톡 대화·그 사람 이야기를 올리기 전에 한 번 받아요."
      dismissOnBackdrop
      onClose={onClose}
      footer={footer}
    >
      <div className={styles.body}>
        <p>
          페르소나를 만들 때 올리는 카톡 대화, 사진, 그 사람 이야기에는 회원이 아닌 다른 사람(제3자)의
          정보가 들어 있습니다. 올리기 전에 아래 내용을 확인해 주세요.
        </p>
        <h3>올리는 자료와 쓰임</h3>
        <ul>
          <li>
            카톡 대화 파일: 말투와 자주 쓰는 표현만 뽑아내고, 원본 파일은 분석이 끝나면 바로 지웁니다.
            대화 속 다른 참여자의 말은 분석에 쓰지 않습니다.
          </li>
          <li>추억·프로필 사진: 페르소나 대화와 추억 앨범에만 씁니다. 얼굴 인식이나 다른 사진에서 찾기는 하지 않습니다.</li>
          <li>그 사람 이야기: 페르소나가 대화할 때 참고합니다.</li>
          <li>이 자료는 올린 회원 한 명만 볼 수 있고, 다른 회원에게 공개되지 않습니다.</li>
        </ul>
        <p className={styles.notice}>다른 사람의 명예를 훼손하거나, 사칭·광고·사기에 쓰는 것은 금지돼요.</p>
        <h3>자기 정보가 올라간 사람의 권리</h3>
        <p>
          내 정보가 동의 없이 올라갔다고 생각하는 사람은 [연락처]로 삭제를 요청할 수 있습니다. 운영자는
          확인 후 해당 자료와 페르소나를 지울 수 있습니다.
        </p>
      </div>
    </PopupDialog>
  );
}
