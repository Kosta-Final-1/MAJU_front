import { Link } from "react-router-dom";
import styles from "./NotFound.module.css";

/** 없는 주소로 들어왔을 때 보여주는 화면이다. App.jsx 맨 끝의 "*" 라우트가 그린다. */
export default function NotFound() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>페이지를 찾을 수 없어요</h1>
      <p className={styles.text}>주소가 바뀌었거나 없는 페이지예요.</p>
      {/* 홈 화면이 아직 없어서 시작 화면으로 보낸다. 로그인 상태면 시작 화면에서 다시 들어갈 수 있다. */}
      <Link to="/start" replace className={styles.link}>
        처음으로
      </Link>
    </main>
  );
}
