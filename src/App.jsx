import { useEffect, useState } from "react";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import "./App.css";
import { Loader } from "./components/Loader";
import { Detail } from "./pages/Detail";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { api } from "./services/api";
import { useUser } from "./states/userState";

function App() {
  const setUser = useUser((state) => state.setUser);
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .refresh()
      .then((session) => {
        if (active && session?.access_token) {
          setUser({ email: session.email ?? "" });
        }
      })
      .finally(() => {
        if (active) setBootstrapping(false);
      });
    return () => {
      active = false;
    };
  }, [setUser]);

  if (bootstrapping) return <Loader />;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/detail" element={<Detail />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;
