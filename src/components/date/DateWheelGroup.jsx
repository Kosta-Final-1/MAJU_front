import styles from "./DateWheelGroup.module.css";
// wheel 상단에 shortcuts을 놓고 싶을 때 사용
// memoryDatePicker에서 사용할 때 shortcuts에는 먼 훗날, 오래전, 봄, 여름, 가을, 겨울, 언젠가 등이 들어간다.
// 사용하는 곳을 보려면 MemoryDatePicker.jsx에서 확인
export default function DateWheelGroup({ shortcuts, children }) {
  return (
    <div className={styles.panel}>
      {shortcuts}
      <div className={styles.columns}>{children}</div>
    </div>
  );
}
