import React from "react";
import "./App.css";
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Home from "./pages/Home";
import OAuth2RedirectHandler from "./pages/OAuth2RedirectHandler";
import NavBar from "./components/NavBar";

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <NavBar />
        <main style={{ padding: 20 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            {/* OAuth redirects from the backend land here */}
            <Route
              path="/oauth2/redirect"
              element={<OAuth2RedirectHandler />}
            />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;
