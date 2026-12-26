import { useEffect, useRef, useState } from "react";
import useImageUrl from "../../hooks/image/useImageUrl.js";
import SettingIcon from "../common/SettingIcon.jsx";
import styles from "./AlbumBook.module.css";

const NOTICE_MS = 2400;

const readPhoto = async (url) => (await fetch(url)).blob();
const fileName = (imageId, type) => `maju-${imageId}.${type.split("/")[1]?.replace("jpeg", "jpg") ?? "jpg"}`;

// 브라우저 복사는 PNG만 받아서, 다른 형식이면 PNG로 바꾼다.
async function readPng(url) {
  const blob = await readPhoto(url);
  if (blob.type === "image/png") return blob;
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d").drawImage(bitmap, 0, 0);
  return new Promise((resolve, reject) => {
    canvas.toBlob((png) => (png ? resolve(png) : reject(new Error("PNG로 바꾸지 못함"))), "image/png");
  });
}

/** 지금 보는 사진을 다른 앱으로 보내거나, 저장하거나, 복사하는 버튼 셋이다. */
export default function AlbumShare({ imageId }) {
  const url = useImageUrl(imageId);
  const [notice, setNotice] = useState("");
  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const showNotice = (message) => {
    setNotice(message);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(""), NOTICE_MS);
  };

  const handleSend = async () => {
    try {
      const blob = await readPhoto(url);
      const files = [new File([blob], fileName(imageId, blob.type), { type: blob.type })];
      if (!navigator.canShare?.({ files })) {
        showNotice("이 브라우저에서는 보낼 수 없어요. 사진을 저장해 주세요");
        return;
      }
      await navigator.share({ files });
    } catch (error) {
      // 공유 창을 그냥 닫은 것은 실패가 아니다.
      if (error?.name !== "AbortError") showNotice("사진을 보내지 못했어요");
    }
  };

  const handleSave = async () => {
    try {
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName(imageId, (await readPhoto(url)).type);
      link.click();
      showNotice("사진을 저장했어요");
    } catch {
      showNotice("사진을 저장하지 못했어요");
    }
  };

  const handleCopy = async () => {
    try {
      // 사파리는 누른 순간에 바로 불러야 해서, 다 읽기 전의 약속(Promise)을 그대로 넘긴다.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": readPng(url) })]);
      showNotice("사진을 복사했어요");
    } catch {
      showNotice("이 브라우저에서는 복사할 수 없어요");
    }
  };

  return (
    <div className={styles.share}>
      <p role="status" className={notice ? styles.noticeOn : styles.notice}>{notice}</p>
      <button type="button" disabled={!url} onClick={handleSend}>
        <span><SettingIcon name="share" size={24} /></span>
        보내기
      </button>
      <button type="button" disabled={!url} onClick={handleSave}>
        <span><SettingIcon name="save" size={24} /></span>
        사진 저장
      </button>
      <button type="button" disabled={!url} onClick={handleCopy}>
        <span><SettingIcon name="copy" size={24} /></span>
        복사
      </button>
    </div>
  );
}
