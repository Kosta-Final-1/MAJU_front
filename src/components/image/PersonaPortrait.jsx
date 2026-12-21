import useImageUrl from "../../hooks/image/useImageUrl.js";

/**
 * 페르소나 사진 한 장. 사진이 있으면 사진을, 없거나 받는 중이면 이름 첫 글자를 보여준다.
 * 감싸는 원 모양은 부르는 쪽이 정한다. src는 예시 화면처럼 이미 주소가 있을 때 쓴다.
 */
export default function PersonaPortrait({ imageId, src, name, letterClassName }) {
  const url = useImageUrl(imageId, src);
  if (url) return <img src={url} alt="" />;
  return <span className={letterClassName}>{Array.from(name ?? "")[0]}</span>;
}
