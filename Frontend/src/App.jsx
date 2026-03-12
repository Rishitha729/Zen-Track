import { useState } from "react";
import Login     from "./pages/Login/Login";

function App() {
  const [user, setUser] = useState(null);

  if (user) {
    return <Dashboard user={user} onLogout={() => setUser(null)} />;
  }

  return <Login onLogin={(userData) => setUser(userData)} />;
}

export default App;
