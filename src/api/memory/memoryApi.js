import apiClient from "../apiClient.js";

//async: 비동기 함수 선언
//서버에 데이터를 요청하면 응답이 올때까지 기다리지 않고 비동기 방식으로 동작
export async function getMyMemories(signal) {
  //서버에 get 요청을 보내는 코드
  //await: Promise의 결과가 나올 때까지 해당 함수의 다음 실행을 잠시 멈춤
  const { data } = await apiClient.get("/memories/me", { signal });

  //배열이 아니면 화면에서 목록을 그릴 수 없으므로 실패로 처리한다
  if (!Array.isArray(data)) throw new Error("Invalid memories response");

  return data;
}
