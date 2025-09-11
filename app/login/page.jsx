"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [mode, setMode] = useState("admin"); // 'admin' or 'staff'
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [staffId, setStaffId] = useState("");
  const [staffPw, setStaffPw] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const ADMIN_MOBILE = "8688605760";
  const ADMIN_PW = "1835";
  const STAFF_ID = "staff"; // dummy
  const STAFF_PW = "1234"; // dummy

  const saveRoleCookie = (role) => {
    const maxAge = 60 * 60 * 24; // 1 day
    document.cookie = `dash_role=${role}; Max-Age=${maxAge}; Path=/`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (mode === "admin") {
      if (mobile === ADMIN_MOBILE && password === ADMIN_PW) {
        saveRoleCookie("admin");
        router.push("/dashboard");
      } else {
        setError("Invalid mobile or password");
      }
    } else {
      if (staffId === STAFF_ID && staffPw === STAFF_PW) {
        saveRoleCookie("staff");
        router.push("/dashboard");
      } else {
        setError("Invalid staff credentials");
      }
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-sm rounded bg-white p-6 shadow-md">
        <h1 className="mb-4 text-center text-2xl font-bold">Dashboard Login</h1>

        <div className="mb-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => setMode("admin")}
            className={`py-2 rounded ${mode === "admin" ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-800"}`}
          >
            Admin
          </button>
          <button
            onClick={() => setMode("staff")}
            className={`py-2 rounded ${mode === "staff" ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-800"}`}
          >
            Staff
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "admin" ? (
            <>
              <input
                type="tel"
                placeholder="Mobile"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full rounded border border-gray-300 p-2 focus:border-orange-500 focus:outline-none"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded border border-gray-300 p-2 focus:border-orange-500 focus:outline-none"
              />
            </>
          ) : (
            <>
              <input
                type="text"
                placeholder="Staff ID"
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className="w-full rounded border border-gray-300 p-2 focus:border-orange-500 focus:outline-none"
              />
              <input
                type="password"
                placeholder="Staff Password"
                value={staffPw}
                onChange={(e) => setStaffPw(e.target.value)}
                className="w-full rounded border border-gray-300 p-2 focus:border-orange-500 focus:outline-none"
              />
            </>
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            className="w-full rounded bg-orange-600 py-2 text-white hover:bg-orange-700"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
