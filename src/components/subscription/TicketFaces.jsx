import styles from "./Ticket.module.css";

/**
 * 구독 티켓의 안쪽이다. 왼쪽은 이름·설명, 오른쪽(side)은 뜯는 쪽이다.
 * 감싸는 버튼·label·div에는 Ticket.module.css의 paid나 free를 준다. 뜯어질 때는 torn을 더한다.
 */
export default function TicketFaces({ title, text, note, side }) {
  return (
    <>
      <span className={styles.stay}>
        <b>{title}</b>
        <span>{text}</span>
        <small>{note}</small>
      </span>
      <span className={styles.tear}>{side}</span>
    </>
  );
}
