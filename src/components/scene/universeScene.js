import modelUrl from "../../assets/universe/character.glb?url";
import splashUrl from "../../assets/universe/splash.png";
import { getImageBlob, getThumbnailBlob } from "../../api/image/imageApi.js";
import { getAlbumPhotos } from "../../api/persona/albumApi.js";

const FACE_SIZE = 256;
const PHOTO_SIZE = 512;
// 3D 화면은 아주 밝은 색을 빛나게 번지므로, 사진의 밝기 150~255를 150~205로 눌러 담는다.
const SOFT_FROM = 150;
const MAX_LIGHT = 205;
const FACE_COLORS = ["#E7A9C8", "#8FB7E8", "#E8C79A", "#B9A8E6", "#9FD3C0"];

const MAX_MEMORIES = 30; // 페르소나 한 명 둘레에 놓이는 작은 칸 수
const NEAR_CELLS = 7; // 그중 행성에 붙은 안쪽 줄의 칸 수. 3D 엔진이 0~6번으로 매긴다.
const EMPTY_PHOTO = "data:,"; // 사진이 없는 칸. 그림으로 읽히지 않아 빈 칸으로 남는다.
const THUMBNAIL_REQUESTS = 6; // 한 번에 받는 추억 사진 수
const MEMORY_WAIT = 8000; // 추억 사진을 기다리는 가장 긴 시간

// 받은 추억 사진(사진 번호 → Blob). 화면에 다시 들어올 때 또 받지 않는다. 사진 번호가 같으면 내용도 같다.
const thumbnails = new Map();

let assets = null;

/** 3D 코드와 모델(약 2.7MB)을 미리 받아 둔다. 여러 번 불러도 한 번만 받고, 실패하면 다음에 다시 받는다. */
export function preloadUniverse() {
  assets ??= Promise.all([
    import("./universe3d.js"),
    fetch(modelUrl).then((response) => {
      if (!response.ok) throw new Error("3D 모델을 받지 못했어요.");
      return response.arrayBuffer();
    }),
  ]).catch((error) => {
    assets = null;
    throw error;
  });
  return assets;
}

// 밤하늘 배경. 별은 드문드문 38개만, 늘 같은 자리에 찍는다.
function drawNight() {
  const canvas = document.createElement("canvas");
  canvas.width = 780;
  canvas.height = 1688;
  const pen = canvas.getContext("2d");
  pen.scale(2, 2);
  pen.fillStyle = "#000d24";
  pen.fillRect(0, 0, 390, 844);
  const glow = (x, y, width, height, color, strength) => {
    pen.save();
    pen.translate(x, y);
    pen.scale(width, height);
    const light = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, `rgba(${color}, ${strength})`);
    light.addColorStop(1, `rgba(${color}, 0)`);
    pen.fillStyle = light;
    pen.fillRect(-1, -1, 2, 2);
    pen.restore();
  };
  glow(195, 330, 420, 470, "6, 42, 104", 0.95);
  glow(395, 470, 250, 320, "58, 48, 122", 0.5);
  glow(10, 600, 280, 300, "20, 74, 160", 0.5);

  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  random();
  for (let i = 0; i < 38; i += 1) {
    const x = random() * 390;
    const y = random() * 844;
    const isBig = i % 9 === 0;
    pen.fillStyle = `rgba(205, 224, 255, ${isBig ? 0.8 : 0.25 + random() * 0.3})`;
    pen.beginPath();
    pen.arc(x, y, isBig ? 0.95 : 0.4 + random() * 0.3, 0, 7);
    pen.fill();
  }
  return canvas.toDataURL();
}

// 사진이 없는 칸의 그림: 이름 첫 글자, "+", 자물쇠
function drawFace(slot, index) {
  const canvas = document.createElement("canvas");
  canvas.width = FACE_SIZE;
  canvas.height = FACE_SIZE;
  const pen = canvas.getContext("2d");
  const isPersona = slot.kind === "persona";
  pen.fillStyle = isPersona ? FACE_COLORS[index] : "#08214d";
  pen.fillRect(0, 0, FACE_SIZE, FACE_SIZE);
  if (isPersona) {
    pen.fillStyle = "#06163a";
    pen.font = "700 112px TmoneyRoundWind, sans-serif";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(Array.from(slot.name)[0] ?? "", 128, 134);
    return canvas.toDataURL();
  }
  pen.strokeStyle = slot.kind === "create" ? "#a9c8f0" : "#86a3d0";
  pen.lineWidth = slot.kind === "create" ? 20 : 14;
  pen.lineCap = "round";
  pen.lineJoin = "round";
  pen.stroke(new Path2D(slot.kind === "create"
    ? "M128 78v100M78 128h100"
    : "M96 122h64v46H96zM108 122v-14a20 20 0 0 1 40 0v14"));
  return canvas.toDataURL();
}

// 흰 배경 사진이 눈부시지 않게 밝은 부분만 낮춘 그림을 만든다. 색감과 어두운 부분은 그대로다.
async function softenPhoto(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const { naturalWidth: width, naturalHeight: height } = image;
  const scale = Math.min(1, PHOTO_SIZE / Math.min(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const pen = canvas.getContext("2d");
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = pen.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = pixels;
  for (let i = 0; i < data.length; i += 4) {
    const light = Math.max(data[i], data[i + 1], data[i + 2]);
    if (light > SOFT_FROM) {
      const ratio = (SOFT_FROM + ((light - SOFT_FROM) * (MAX_LIGHT - SOFT_FROM)) / (255 - SOFT_FROM)) / light;
      data[i] *= ratio;
      data[i + 1] *= ratio;
      data[i + 2] *= ratio;
    }
  }
  pen.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
}

async function loadFace(slot, index, blobUrls) {
  if (slot.image) return softenPhoto(slot.image).catch(() => slot.image);
  if (slot.imageId != null) {
    try {
      const url = URL.createObjectURL(await getImageBlob(String(slot.imageId)));
      blobUrls.push(url);
      return await softenPhoto(url);
    } catch {
      // 사진을 못 받으면 이름 첫 글자를 그린다.
    }
  }
  return drawFace(slot, index);
}

/**
 * 칸마다 둘레에 놓을 추억 앨범 사진(최근 30장)의 Blob 목록을 받는다.
 * 못 받은 사진은 빼고, 너무 오래 걸리면 그때까지 받은 것만 돌려준다. 나머지는 계속 받아 두었다가 다음에 보여준다.
 * 미리보기(/dev/maju) 칸은 image가 있고 진짜 페르소나가 아니라서 API를 부르지 않는다.
 */
async function loadMemories(slots, signal) {
  const albums = slots.map(() => []);
  const loadAll = async () => {
    await Promise.all(slots.map(async (slot, index) => {
      if (slot.kind !== "persona" || slot.image) return;
      try {
        const photos = await getAlbumPhotos(slot.personaId, signal);
        albums[index] = photos.slice(0, MAX_MEMORIES).map((photo) => photo.imageId);
      } catch {
        // 앨범을 못 받으면 둘레 칸을 비워 둔다.
      }
    }));
    const waiting = albums.flat().filter((imageId) => !thumbnails.has(imageId));
    const loadNext = async () => {
      while (waiting.length > 0 && !signal.aborted) {
        const imageId = waiting.shift();
        try {
          thumbnails.set(imageId, await getThumbnailBlob(imageId, signal));
        } catch {
          // 못 받은 사진은 건너뛴다.
        }
      }
    };
    await Promise.all(Array.from({ length: THUMBNAIL_REQUESTS }, loadNext));
  };

  let timer;
  await Promise.race([loadAll(), new Promise((resolve) => { timer = setTimeout(resolve, MEMORY_WAIT); })]);
  clearTimeout(timer);
  return albums.map((imageIds) => imageIds.map((imageId) => thumbnails.get(imageId)).filter(Boolean));
}

// 0부터 count개의 번호를 섞는다.
function shuffledNumbers(count) {
  const numbers = Array.from({ length: count }, (_, index) => index);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }
  return numbers;
}

/**
 * 사진을 페르소나 둘레 칸에 흩어 놓는다. 앞 번호부터 채우면 안쪽 한 줄에만 늘어서서,
 * 절반은 안쪽 줄에, 나머지는 바깥 칸에 무작위로 놓는다. 안쪽이 더 밝아서 최근 사진을 안쪽에 둔다.
 */
function scatterPhotos(urls) {
  const nearCount = Math.min(NEAR_CELLS, Math.ceil(urls.length / 2));
  const nearCells = shuffledNumbers(NEAR_CELLS).slice(0, nearCount);
  const farCells = shuffledNumbers(MAX_MEMORIES - NEAR_CELLS).map((number) => number + NEAR_CELLS);
  const cells = [...nearCells, ...farCells];
  const photos = Array(MAX_MEMORIES).fill(EMPTY_PHOTO);
  urls.forEach((url, index) => { photos[cells[index]] = url; });
  return photos;
}

/**
 * host 안에 우주 화면을 그린다. slots는 { kind, name, deg, image, imageId } 다섯 칸이다.
 * onFrame(scene, seconds, info)은 매 프레임 불리고, info는 다가간 화면에서만 { idx, near, moving }이다.
 * 준비되면 조작 함수를 돌려준다. 그 전에 signal이 끊기면 null이다.
 */
export async function startUniverse(host, { slots, onFrame, signal }) {
  const blobUrls = [];
  try {
    const [[{ start }, glb], photos, memories] = await Promise.all([
      preloadUniverse(),
      document.fonts.load("700 112px TmoneyRoundWind", "가").catch(() => {})
        .then(() => Promise.all(slots.map((slot, index) => loadFace(slot, index, blobUrls)))),
      loadMemories(slots, signal),
    ]);
    if (signal.aborted) return null;

    const canvas = document.createElement("canvas");
    host.append(canvas);
    const options = {
      glb,
      photos,
      memories: memories.map((blobs) => scatterPhotos(blobs.map((blob) => {
        const url = URL.createObjectURL(blob);
        blobUrls.push(url);
        return url;
      }))),
      keepMat: true,
      plainWhite: "#F4F4F2",
      splashSheet: splashUrl,
      mirror: "polySurface35",
      reflA: 0.07,
      reflB: 0.16,
      bg: { w: 390, h: 844, base: "#000d24", dim: 1, layers: [{ src: drawNight(), x: 0, y: 0, w: 390, h: 844 }] },
      scene: 0,
      width: host.clientWidth,
      height: host.clientHeight,
      regions: slots.map(({ kind, deg }) => ({ deg, lock: kind !== "persona" })),
      onFrame,
    };
    let engine;
    try {
      engine = await start(canvas, options);
    } catch (error) {
      canvas.remove();
      throw error;
    }
    const watcher = new ResizeObserver(() => {
      if (host.clientWidth && host.clientHeight) engine.resize(host.clientWidth, host.clientHeight);
    });
    const stop = () => {
      watcher.disconnect();
      engine.dispose();
      canvas.remove();
    };
    if (signal.aborted) {
      stop();
      return null;
    }
    watcher.observe(host);
    engine.setScene(0, true);
    return {
      walk: engine.walk,
      hold: engine.hold,
      run: engine.run,
      halt: engine.stop,
      isRunning: engine.isRunning,
      stop,
      /** 우주인에게 다가간다. isGreeting이면 이쪽을 보며 손을 흔든다. */
      approach({ isGreeting, isCalm }) {
        options.greet = isGreeting;
        engine.setScene(6, false, isCalm);
      },
      /** position번째 칸 앞까지 걸어간다. 첫 번째 칸이 처음 서 있는 자리다. isCalm이면 걷는 모습 없이 바로 옮긴다. */
      goTo: (position, isCalm) => engine.go(position, isCalm),
      leave: (isCalm) => engine.setScene(0, true, isCalm),
      /** 행성이 시계 방향으로 한 바퀴 돌고 제자리에 멈춘다. 0.5초 뒤부터 2.4초 동안. */
      spinOnce() {
        const from = performance.now();
        options.spin = () => {
          const t = Math.min(1, Math.max(0, (performance.now() - from - 500) / 2400));
          if (t === 1) options.spin = null;
          return Math.PI * 2 * (t < 0.5 ? 1 - 4 * t ** 3 : 4 * (1 - t) ** 3);
        };
      },
    };
  } finally {
    blobUrls.forEach((url) => URL.revokeObjectURL(url));
  }
}
