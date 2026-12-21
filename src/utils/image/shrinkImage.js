// 서버는 가로·세로가 1024px를 넘는 사진을 받지 않는다. 휴대폰 사진은 보통 더 커서 올리기 전에 줄인다.
export const MAX_IMAGE_SIDE = 1024;
const JPEG_QUALITY = 0.9;

// 사진 파일을 그림으로 읽는다. createImageBitmap은 휴대폰 사진의 회전 정보(EXIF)를 반영해서 눕지 않게 읽는다.
const readImage = async (file) => {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file, { imageOrientation: "from-image" });
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
};

// 캔버스 그림을 파일 형식에 맞는 Blob으로 만든다.
const toBlob = (canvas, type) =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Image encode failed"))), type, JPEG_QUALITY);
  });

/**
 * 긴 쪽이 1024px 이하가 되도록 비율을 지켜 줄인 새 파일을 돌려준다.
 * 작은 사진도 한 번 다시 그려서 회전 정보를 반영한다(서버는 회전 정보를 읽지 않는다).
 * PNG는 투명한 부분을 지키려고 PNG로, 나머지는 JPEG로 만든다.
 */
export async function shrinkImage(file) {
  const image = await readImage(file);
  const width = image.width;
  const height = image.height;
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close?.();

  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  const blob = await toBlob(canvas, type);
  const extension = type === "image/png" ? "png" : "jpg";
  const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([blob], `${baseName}.${extension}`, { type });
}
