import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function NavBar() {
  const { user, signOut } = useAuth();

  return (
    <nav style={{ padding: 12, borderBottom: "1px solid #ddd" }}>
      <Link to="/" style={{ marginRight: 12 }}>
        Home
      </Link>
      {user ? (
        <>
          <span style={{ marginRight: 12 }}>
            Hi, {user.username || user.name}
          </span>
          <button onClick={signOut}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/signin" style={{ marginRight: 8 }}>
            Sign In
          </Link>
          <Link to="/signup">Sign Up</Link>
        </>
      )}
    </nav>
  );
}
