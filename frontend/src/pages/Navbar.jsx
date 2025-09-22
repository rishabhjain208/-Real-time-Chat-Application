// components/Navbar.jsx
import { useEffect, useState } from "react";
import api from "../utils/api";

export default function Navbar() {
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const loggedInUserId = localStorage.getItem("userId");
    console.log("Logged-in User ID in Navbar:", loggedInUserId);
    if (!loggedInUserId) return;

    // Call the correct backend route
    api.get(`/auth/${loggedInUserId}/user`)
      .then(res => {
        setUserName(res.data.user.fullName);
      })
      .catch(err => {
        console.error("Failed to fetch user:", err);
        setUserName("Unknown User");
      });
  }, []);

  return (
    <div className="w-full bg-gray-800 text-white p-4 font-bold">
      {userName ? `Logged in as: ${userName}` : "Loading..."}
    </div>
  );
}
