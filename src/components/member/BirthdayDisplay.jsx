export default function BirthdayDisplay({ birthday }) {
  if (!birthday) return "미 등록";

  const [year, month, day] = birthday.split("-").map(Number);
  return (
    <time dateTime={birthday}>
      {month}월 {day}일
    </time>
  );
}
