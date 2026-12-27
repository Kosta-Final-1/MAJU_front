import { useState } from "react";
import GlassSheet from "../common/GlassSheet.jsx";
import styles from "./ThirdPartyConsentSheet.module.css";

// 회원이 약속하는 세 가지. 모두 필수라서 다 체크해야 버튼이 켜진다. >를 누르면 text 전문을 보여준다.
const PLEDGES = [
  {
    title: "개인적인 용도로만 쓸게요",
    text: "대화 상대의 정보는 개인적인 용도로만 쓸게요. 다른 사람에게 공유하거나 공개하지 않아요.",
  },
  {
    title: "자료를 이용할 권한이 있어요",
    text: "실제 인물의 정보와 자료를 이용할 권한이 있어요. 살아 있는 사람이라면 그 사람의 동의를 받았거나, 내가 직접 참여한 대화와 내가 찍은 사진만 올려요.",
  },
  {
    title: "생기는 책임은 나에게 있어요",
    text: "유명인이나 실존 인물을 흉내 낸 페르소나, 그리고 페르소나로 만든 대화를 이용해 생기는 법적 책임은 나에게 있음을 확인해요.",
  },
];
const NOTICE = "notice"; // 체크 없이 읽기만 하는 안내

function MoreIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

/** 올리는 자료의 쓰임과, 자기 정보가 올라간 사람의 권리 안내 */
function UsageNotice() {
  return (
    <div className={styles.detail}>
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
      <p>다른 사람의 명예를 훼손하거나, 사칭·광고·사기에 쓰는 것은 금지돼요.</p>
      <h3>자기 정보가 올라간 사람의 권리</h3>
      <p>
        내 정보가 동의 없이 올라갔다고 생각하는 사람은 [연락처]로 삭제를 요청할 수 있습니다. 운영자는
        확인 후 해당 자료와 페르소나를 지울 수 있습니다.
      </p>
    </div>
  );
}

/**
 * 제3자 정보 업로드 동의(T05) 아래 시트. 페르소나를 만들기 전에 한 번 받는다.
 * 회원가입 약관처럼 항목마다 >를 누르면 자세한 내용이 같은 시트 안에 열린다.
 * 동의를 저장하는 API가 아직 없어서, 여기서는 세 칸을 모두 체크했는지만 확인하고 onAgree를 부른다.
 */
export default function ThirdPartyConsentSheet({ isOpen, onAgree, onClose }) {
  const [checked, setChecked] = useState(() => PLEDGES.map(() => false));
  // 자세히 보는 항목. PLEDGES의 순서이거나 NOTICE이고, null이면 목록을 보여준다.
  const [detail, setDetail] = useState(null);
  const remaining = checked.filter((value) => !value).length;
  const isPledge = detail !== null && detail !== NOTICE;

  const setOne = (index, next) => setChecked((current) => current.map((value, i) => (i === index ? next : value)));
  const reset = () => {
    setChecked(PLEDGES.map(() => false));
    setDetail(null);
  };
  const handleDetailDone = () => {
    if (isPledge) setOne(detail, true);
    setDetail(null);
  };

  if (detail !== null) {
    return (
      <GlassSheet
        key="consent"
        isOpen={isOpen}
        title={isPledge ? PLEDGES[detail].title : "올리는 자료와 쓰임"}
        onBack={() => setDetail(null)}
        onClose={onClose}
        onClosed={reset}
        footer={
          <button type="button" className={styles.agreeButton} onClick={handleDetailDone}>
            {isPledge && !checked[detail] ? "동의하기" : "확인"}
          </button>
        }
      >
        {isPledge ? <p className={styles.pledgeText}>{PLEDGES[detail].text}</p> : <UsageNotice />}
      </GlassSheet>
    );
  }

  return (
    <GlassSheet
      key="consent"
      isOpen={isOpen}
      title="제3자 정보 업로드 동의"
      onClose={onClose}
      onClosed={reset}
      footer={
        <>
          <p className={styles.remaining} aria-live="polite">
            {remaining > 0 ? `필수 항목 ${remaining}개가 남았어요` : "누르면 페르소나 만들기로 가요"}
          </p>
          <button type="button" className={styles.agreeButton} disabled={remaining > 0} onClick={onAgree}>
            동의하고 만들기
          </button>
        </>
      }
    >
      <p className={styles.hint}>
        사진·카톡 대화·그 사람 이야기를 올리기 전에 한 번 받아요. 화살표를 누르면 자세한 내용을 볼 수 있어요.
      </p>
      <label className={styles.all}>
        <input
          type="checkbox"
          checked={remaining === 0}
          onChange={(event) => setChecked(PLEDGES.map(() => event.target.checked))}
        />
        <span>전체 동의</span>
      </label>
      <ul className={styles.items}>
        {PLEDGES.map(({ title }, index) => (
          <li key={title}>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={checked[index]}
                onChange={(event) => setOne(index, event.target.checked)}
              />
              <span>(필수) {title}</span>
            </label>
            <button type="button" className={styles.more} aria-label={`${title} 자세히 보기`} onClick={() => setDetail(index)}>
              <MoreIcon />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.notice} onClick={() => setDetail(NOTICE)}>
        <span>올리는 자료는 어떻게 쓰이나요?</span>
        <MoreIcon />
      </button>
    </GlassSheet>
  );
}
