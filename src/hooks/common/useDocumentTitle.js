import { useEffect } from "react";
import { matchPath, useLocation } from "react-router-dom";
import { PAGE_TITLES, toDocumentTitle } from "../../utils/common/pageTitles.js";

// 지금 주소와 맞는 화면 이름을 찾는다. 없으면 undefined라서 "찾을 수 없어요" 제목이 된다.
const findPageName = (pathname) =>
  PAGE_TITLES.find(([path]) => matchPath({ path, end: true }, pathname))?.[1];

/** 주소가 바뀔 때마다 브라우저 탭 제목을 "MAJU | 화면 이름"으로 바꾼다. App에서 한 번만 쓴다. */
export default function useDocumentTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = toDocumentTitle(findPageName(pathname));
  }, [pathname]);
}
