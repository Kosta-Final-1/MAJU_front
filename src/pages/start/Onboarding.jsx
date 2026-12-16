import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./Onboarding.module.css";

// MAJU Onboarding 화면
export default function Onboarding() {
  // i = 지금 보고 있는 장 번호 (0, 1, 2)
  const [i, setI] = useState(0);
  const [x0, setX0] = useState(null);

  const go = (step) => setI(Math.max(0, Math.min(2, i + step)));

  // 좌우로 밀어서 넘기기
  const onDown = (e) => setX0(e.clientX);
  const onUp = (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    setX0(null);
    if (dx < -30) go(1);
    else if (dx > 30) go(-1);
  };

  return (
    <div className="phone">
      <div className={styles.screen}>
        <div onPointerDown={onDown} onPointerUp={onUp} className={styles.swipeArea}>
          <div className={i === 0 ? `${styles.slide} ${styles.activeSlide}` : styles.slide}>
            <div className={styles.slideContent}>
              <img src="/img/haru_profile.png" alt="" className={styles.profileBackground} />
              <div className={styles.shade}></div>
              <div className={styles.profileLabel}></div>
              <div className={styles.introCopy}>
                <div className={styles.title}>{"보고 싶은 사람을\n다시 만나요"}</div>
                <div className={styles.description}>
                  {"가족, 친구, 그리운 사람, 좋아하는 캐릭터까지\n페르소나로 만들 수 있어요"}
                </div>
              </div>
            </div>
          </div>
          <div className={i === 1 ? `${styles.slide} ${styles.activeSlide}` : styles.slide}>
            <div className={styles.slideContent}>
              <img src="/img/onboard_b.png" alt="" className={styles.chatBackground} />
              <div className={styles.shade}></div>
              <div className={styles.chatPreview}>
                <div className={styles.receivedBubble}>우리 강아지, 밥은 먹었니?</div>
                <div className={styles.sentBubble}>응 할머니, 방금 먹었어</div>
                <div className={styles.receivedBubble}>아이고 잘했다. 감기 조심하고.</div>
              </div>
              <div className={styles.chatCopy}>
                <div className={styles.title}>{"그 사람의 말투 그대로\n대화해요"}</div>
                <div className={styles.description}>
                  {"카톡 대화와 추억을 알려주면\n익숙한 말투로 대답해요"}
                </div>
              </div>
            </div>
          </div>
          <div className={i === 2 ? `${styles.slide} ${styles.activeSlide}` : styles.slide}>
            <div className={styles.slideContent}>
              <img src="/img/onboard_a.png" alt="" className={styles.messageBackground} />
              <div className={styles.shade}></div>
              <div className={styles.notificationList}>
                <div className={styles.notification}>
                  <div className={styles.avatar}>
                    <img src="/img/onboard_a.png" alt="" className={styles.avatarImage} />
                  </div>
                  <div className={styles.notificationText}>
                    <span className={styles.notificationTitle}>
                      레이
                      <span className={styles.greetingBadge}>선톡</span>
                    </span>
                    <span className={styles.notificationMessage}>
                      비 오는 밤이네. 우산은 챙겼어?
                    </span>
                  </div>
                </div>
                <div className={styles.notification}>
                  <div className={styles.avatar}>
                    <img src="/img/onboard_a.png" alt="" className={styles.avatarImage} />
                  </div>
                  <div className={styles.notificationText}>
                    <span className={styles.notificationTitle}>
                      레이
                      <span className={styles.anniversaryBadge}>기념일</span>
                    </span>
                    <span className={styles.notificationMessage}>
                      오늘 우리 처음 만난 지 100일이야.
                    </span>
                  </div>
                </div>
              </div>
              <div className={styles.messageCopy}>
                <div className={styles.title}>먼저 말을 걸어줘요</div>
                <div className={styles.description}>
                  {"정한 시간에 안부를 묻고\n생일과 추억의 날도 함께 챙겨요"}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.topBar}>
          <Link to="/start" className={styles.skipLink}>
            건너뛰기
          </Link>
        </div>
        <div className={styles.controls}>
          <div className={styles.pagination} aria-hidden="true">
            {[0, 1, 2].map((n) => (
              <span
                key={n}
                className={n === i ? `${styles.pageDot} ${styles.activeDot}` : styles.pageDot}
              ></span>
            ))}
          </div>
          <div className={styles.navigation}>
            {i > 0 && (
              <button type="button" onClick={() => go(-1)} className={styles.previousButton}>
                이전
              </button>
            )}
            {i === 2 ? (
              <Link to="/start" className={styles.startLink}>시작하기</Link>
            ) : (
              <button type="button" onClick={() => go(1)} className={styles.nextButton}>
                다음
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
