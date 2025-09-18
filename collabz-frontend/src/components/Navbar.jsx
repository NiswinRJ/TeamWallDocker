// src/components/Navbar.jsx
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toImg, onImgError } from "../lib/img";

export default function Navbar({ onAddPost }) {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const location = useLocation();
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const isActive = (path) =>
    location.pathname === path
      ? "text-black bg-white"
      : "text-white/80 hover:text-white hover:bg-white-700/40";

  //  Manager flag (supports a few common shapes)
  const isManager =
    user?.role === "Manager" ||
    (Array.isArray(user?.roles) && user.roles.includes("Manager")) ||
    user?.isManager === true;

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-black text-white shadow">

      <div className="max-w-6xl mx-auto px-4">
        <div className="h-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <div
            className="text-lg sm:text-xl font-bold tracking-wide cursor-pointer"
            onClick={() => navigate("/feed")}
            title="CollabZ"
          >
            CollabZ
          </div>

          {/* Nav */}
          <nav className="hidden sm:flex items-center gap-5">
            <Link
              to="/feed"
              className={`px-3 py-1.5 rounded-md text-sm ${isActive("/feed")}`}
            >
              <b>Feed</b>
            </Link>

            <Link
              to="/archived"
              className={`px-3 py-1.5 rounded-md text-sm ${isActive("/archived")}`}
            >
              <b>Archived</b>
            </Link>

            <Link
              to="/profile"
              className={`px-3 py-1.5 rounded-md text-sm ${isActive("/profile")}`}
            >
              <b>Profile</b>
            </Link>

            {/*  Managers-only link */}
            {/* {isManager && (
              <Link
                to="/manager/reports"
                className={`px-3 py-1.5 rounded-md text-sm ${isActive("/manager/reports")}`}
              >
                Weekly Reports
              </Link>
            )} */}
          </nav>

          {/* User */}
          <div className="flex items-center gap-3">
            {/* Add Post button only on feed */}
            {onAddPost && (
              <button
                onClick={onAddPost}
                className="text-sm px-3 py-1.5 mr-10 rounded bg-white text-gray-800 hover:bg-gray-100"

              >
                <b>Add Post</b>
              </button>
            )}

            <img
              src={toImg(user?.profilePictureUrl)}
              alt={user?.displayName || "user"}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-white"
              onError={onImgError}
            />
            <div className="hidden sm:block text-sm leading-tight">
              <div className="opacity-80">Signed in as</div>
              <div className="font-semibold -mt-0.5">
                {user?.displayName || "User"}
              </div>
            </div>

            <button
              onClick={logout}
              className="ml-2 px-3 py-1 rounded-md text-sm bg-red-500 hover:bg-red-600"
            >
              <span className="font-black text-lg">[</span>➜ 
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}