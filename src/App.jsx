import Login from "./pages/Login.jsx";

const handleLogin = () => "로그인 서버가 아직 연결되지 않았습니다.";

function App() {
  return <Login onLogin={handleLogin} />;
}

export default App;
