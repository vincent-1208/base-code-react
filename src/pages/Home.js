import React from "react";
import { useAuth } from "../contexts/AuthContext";

export default function Home() {
  const { user } = useAuth();
  return (
    <div>
      <h2>Home</h2>
      {user ? (
        <div>Welcome, {user.username || user.name || "user"}!</div>
      ) : (
        <div>Please sign in to access more features.</div>
      )}
    </div>
  );
}
