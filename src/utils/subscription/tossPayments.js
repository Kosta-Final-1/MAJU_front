// 토스페이먼츠 결제창 SDK(v2)를 결제 버튼을 누를 때만 불러온다. 다른 화면에서는 토스 스크립트를 받지 않는다.
// 클라이언트 키는 공개용 "API 개별 연동 키"(test_ck_/live_ck_)다. 시크릿 키는 프론트에 넣지 않는다.
import { BILLING_FAIL_PATH, BILLING_SUCCESS_PATH } from "./subscriptionPlans.js";

const SDK_URL = "https://js.tosspayments.com/v2/standard";
const CLIENT_KEY = import.meta.env.VITE_TOSS_CLIENT_KEY;

let sdkPromise = null;

/** SDK 스크립트를 한 번만 넣고, 로드되면 전역 TossPayments 함수를 돌려준다. */
function loadTossPayments() {
  if (window.TossPayments) return Promise.resolve(window.TossPayments);
  if (!sdkPromise) {
    sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SDK_URL;
      script.async = true;
      script.onload = () => (window.TossPayments ? resolve(window.TossPayments) : reject(new Error("TossPayments not found")));
      script.onerror = () => {
        // 실패한 스크립트는 지워서 다음에 다시 시도할 수 있게 한다.
        script.remove();
        sdkPromise = null;
        reject(new Error("TossPayments SDK load failed"));
      };
      document.head.appendChild(script);
    });
  }
  return sdkPromise;
}

/** 클라이언트 키가 빌드에 들어 있는지. 없으면 결제 버튼을 누르기 전에 안내한다. */
export const hasTossClientKey = Boolean(CLIENT_KEY);

/**
 * 토스 카드 등록창을 띄운다. 등록이 끝나면 토스가 성공/실패 주소로 페이지를 옮긴다.
 * 토스는 productId를 돌려주지 않아서 성공 주소에 직접 붙인다. 이 단계에서는 돈이 빠지지 않는다.
 */
export async function requestCardRegistration({ customerKey, productId }) {
  const TossPayments = await loadTossPayments();
  const payment = TossPayments(CLIENT_KEY).payment({ customerKey });
  const origin = window.location.origin;
  await payment.requestBillingAuth({
    method: "CARD",
    successUrl: `${origin}${BILLING_SUCCESS_PATH}?productId=${encodeURIComponent(productId)}`,
    failUrl: `${origin}${BILLING_FAIL_PATH}`,
  });
}
