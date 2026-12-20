import ChatIcon from "../chat/ChatIcon.jsx";
import styles from "./PopupPreviewSurface.module.css";

const TITLES = {
  home: "마주하기",
  chat: "하루",
  persona: "페르소나 만들기",
  personaEdit: "기본 정보",
  tone: "페르소나 만들기",
  personaProfile: "페르소나 설정",
  profile: "마이 설정",
  withdrawal: "회원탈퇴",
  day: "나의 날",
  subscription: "구독 관리",
};
const DAY_TITLES = ["내 생일", "처음 혼자 떠난 여행", "언젠가 꼭 같이 갈 바다"];
const SUBSCRIPTION_CARDS = [
  "무료 · 페르소나 최대 3개",
  "유료 · 페르소나 최대 5개",
  "결제·구독 내역",
  "구독 해지·환불",
];
const PROFILE_CARDS = [
  "프로필 · 사진 · 비밀번호",
  "나의 날 · 기억일",
  "구독·결제",
  "계정",
];
const PERSONA_PROFILE_CARDS = [
  "기본 정보 · 사진 · 이름·호칭 · 관계",
  "성격·말투 · 다정한 · 담백한",
  "하루의 날·추억 · 기억일 · 추억 앨범",
  "더 알려 주기",
  "페르소나 삭제",
];
const WITHDRAWAL_CARDS = [
  "탈퇴하면 계정 접근이 종료돼요. " +
    "페르소나·채팅·기억·첨부자료와 예약 알림의 처리 범위를 확인해 주세요.",
  "구독 이용 중이라면 구독 종료와 결제 처리 안내도 함께 확인해 주세요.",
];
const TONE_CHIPS = ["존댓말", "반말", "반존대", "격식체", "다정한", "차분한", "서울·경기", "어르신"];

function PreviewCards({ items }) {
  return items.map((item) => (
    <div className={styles.card} key={item}>
      {item}
    </div>
  ));
}

function PreviewField({ label, value }) {
  return (
    <div className={styles.field}>
      <span>{label}</span>
      <div>{value}</div>
    </div>
  );
}

function PreviewChips({ items }) {
  return (
    <div className={styles.chips}>
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}

// 부모 페이지 미완성 상태에서도 팝업의 사용 맥락을 구분하는 개발 전용 예시다.
function PreviewScene({ scene }) {
  if (scene === "home") {
    return (
      <>
        <h1>오늘, 누구와 마주할까요?</h1>
        <p>무료 2 / 3 · 가운데를 누르면 바로 대화해요</p>
        <img className={styles.hero} src="/img/haru_profile.png" alt="" />
        <h2>하루</h2>
        <p>연인 · 오늘 꺼내볼 기억이 있어요</p>
      </>
    );
  }
  if (scene === "chat") {
    return (
      <div className={styles.messages}>
        <p>2026년 11월 27일 금요일</p>
        <div>1년 전 오늘, 우리 바다 갔었잖아. 기억나?</div>
        <div>당연하지! 그때 너 모래사장에서 넘어졌잖아 ㅋㅋ</div>
        <div>근데 그날 노을 진짜 예뻤어. 올해도 바다 보러 갈래?</div>
      </div>
    );
  }
  if (scene === "day") {
    return (
      <>
        <h1>내 생일과 의미 있는 날이에요.</h1>
        <p>페르소나들이 함께 챙겨줘요.</p>
        {DAY_TITLES.map((text) => (
          <div className={styles.card} key={text}>
            <h2>{text}</h2>
            <p>기억일 · 모든 페르소나</p>
          </div>
        ))}
      </>
    );
  }
  if (scene === "subscription") {
    return (
      <>
        <h1>나에게 맞는 MAJU</h1>
        <p>현재 무료 · 페르소나 3 / 3</p>
        <PreviewCards items={SUBSCRIPTION_CARDS} />
      </>
    );
  }
  if (scene === "profile") {
    return (
      <>
        <div className={styles.initial}>지</div>
        <h2>지우</h2>
        <p>jiwoo@example.com · 무료 회원</p>
        <PreviewCards items={PROFILE_CARDS} />
      </>
    );
  }
  if (scene === "personaProfile") {
    return (
      <>
        <img className={styles.profilePhoto} src="/img/haru_profile.png" alt="" />
        <h2>하루</h2>
        <p>연인 · 나를 지우야라고 불러요</p>
        <PreviewChips items={["D+12 함께한 날", "D-5 하루 생일", "4개 추억"]} />
        <PreviewCards items={PERSONA_PROFILE_CARDS} />
      </>
    );
  }
  if (scene === "withdrawal") {
    return (
      <>
        <h1>MAJU를 떠나시겠어요?</h1>
        <p>마이 › 회원탈퇴</p>
        <PreviewCards items={WITHDRAWAL_CARDS} />
        <p>☑ 데이터 및 구독 처리 안내를 확인했습니다</p>
        <PreviewField label="본인 확인 (비밀번호)" value="••••••••" />
      </>
    );
  }
  if (scene === "tone") {
    return (
      <>
        <p>그 사람 2 / 5 · 말투</p>
        <h1>익숙한 말투를 담아 주세요.</h1>
        <p>말투 (복수 선택 가능)</p>
        <PreviewChips items={TONE_CHIPS} />
        <div className={styles.card}>
          그 사람 미리보기
          <h2>하루</h2>
          <p>연인 · 나를 지우야라고 불러요</p>
        </div>
        <div className={styles.card}>
          카톡 대화로 말투 찾기 (선택)
          <p>+ 카톡 대화 파일 올리기 (.txt)</p>
        </div>
      </>
    );
  }

  const isEdit = scene === "personaEdit";
  return (
    <>
      <p>{isEdit ? "기본 정보" : "그 사람 1 / 5 · 기본 정보"}</p>
      <h1>{isEdit ? "기본 정보를 바꿔요." : "누구와 마주하고 싶나요?"}</h1>
      <PreviewField label="내가 부르는 이름 *" value="하루" />
      <PreviewField label="나를 부르는 이름 *" value="지우야" />
      <p>성격 · 말투</p>
      <PreviewChips items={["다정한", "담백한", "차분한"]} />
    </>
  );
}

export default function PopupPreviewSurface({ scene, children }) {
  return (
    <div className={`${styles.surface} ${scene === "chat" ? styles.chat : ""}`}>
      <header>
        <ChatIcon name="back" size={18} />
        <span>{TITLES[scene] ?? "마주하기"}</span>
      </header>
      <div className={styles.content}>
        <PreviewScene scene={scene} />
        {children}
      </div>
      <footer>미리보기 배경 · 실제 데이터와 무관해요</footer>
    </div>
  );
}
