
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [role, setRole] = useState("employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // CHECK ALREADY LOGGED IN
  useEffect(() => {
    // ADMIN
    if (localStorage.getItem("OwnerAdminLoggedIn") === "true") {
      try {
        const admin = JSON.parse(
          localStorage.getItem("OwnerAdminData") || "null"
        );

        if (
          admin &&
          admin.id &&
          admin.id === localStorage.getItem("OwnerAdminId")
        ) {
          router.replace("/admin/dashboard");
          return;
        }
      } catch {
        localStorage.removeItem("OwnerAdminLoggedIn");
        localStorage.removeItem("OwnerAdminId");
        localStorage.removeItem("OwnerAdminData");
      }
    }

    // HR
    if (localStorage.getItem("HRLoggedIn") === "true") {
      router.replace("/dashboard");
      return;
    }

    // EMPLOYEE
    if (localStorage.getItem("employeeLoggedIn") === "true") {
      router.replace("/employee/dashboard");
    }
  }, [router]);

  // COMMON LOGIN HANDLER
  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      let response;
      let data;

      // =====================================
      // ADMIN LOGIN
      // =====================================
      if (role === "admin") {
        response = await fetch("/api/admin/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            adminEmail: email.trim().toLowerCase(),
            adminPassword: password,
          }),
        });

        data = await response.json();

        if (!response.ok || !data.success) {
          setError(data.message || "Admin login failed.");
          return;
        }

        localStorage.setItem("OwnerAdminLoggedIn", "true");
        localStorage.setItem("OwnerAdminId", data.admin.id);
        localStorage.setItem(
          "OwnerAdminData",
          JSON.stringify(data.admin)
        );

        router.replace("/admin/dashboard");
      }

      // =====================================
      // HR LOGIN
      // =====================================
      else if (role === "hr") {
        response = await fetch("/api/HR/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            HRLoginEmail: email.trim().toLowerCase(),
            HRLoginPassword: password,
          }),
        });

        data = await response.json();

        if (!response.ok || !data.success) {
          setError(data.message || "HR login failed.");
          return;
        }

        const account = data.employee || data.HR;

        if (!account || !(account.id || account._id)) {
          setError("Invalid HR login response.");
          return;
        }

        const hrId = account.id || account._id;

        localStorage.setItem("HRLoggedIn", "true");
        localStorage.setItem("HRId", hrId);
        localStorage.setItem(
          "employeeData",
          JSON.stringify(account)
        );

        router.replace("/dashboard");
      }

      // =====================================
      // EMPLOYEE LOGIN
      // =====================================
      else if (role === "employee") {
        response = await fetch("/api/employee/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            companyLoginEmail: email.trim().toLowerCase(),
            companyLoginPassword: password,
          }),
        });

        data = await response.json();

        if (!response.ok || !data.success) {
          setError(data.message || "Employee login failed.");
          return;
        }

        if (!data.employee || !data.employee.id) {
          setError("Invalid employee login response.");
          return;
        }

        localStorage.setItem("employeeLoggedIn", "true");
        localStorage.setItem(
          "employeeId",
          data.employee.id
        );
        localStorage.setItem(
          "employeeData",
          JSON.stringify(data.employee)
        );

        router.replace("/employee/dashboard");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 px-4">

      <div className="w-full max-w-md">

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

          {/* HEADER */}
          <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 px-8 py-10 text-white">

            <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-3xl mb-5">
              🔐
            </div>

            <h1 className="text-3xl font-bold">
              Welcome Back
            </h1>

            <p className="text-blue-100 mt-2">
              Sign in to access your dashboard
            </p>

          </div>

          {/* FORM */}
          <form onSubmit={handleLogin} className="p-8">

            {/* ROLE */}
            <div className="mb-5">

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Login As
              </label>

              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setError("");
                }}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-gray-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="admin">Admin</option>
                <option value="hr">HR</option>
                <option value="employee">Employee</option>
              </select>

            </div>

            {/* ERROR */}
            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* EMAIL */}
            <div className="mb-5">

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoComplete="username"
                required
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-gray-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />

            </div>

            {/* PASSWORD */}
            <div className="mb-7">

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 pr-16 py-3.5 text-gray-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-gray-800"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            {/* INFO */}
            <div className="mt-6 rounded-xl bg-blue-50 p-4 text-center">

              <p className="text-xs leading-5 text-blue-700">
                Sign in using the email and password registered
                with your account.
              </p>

            </div>

          </form>

        </div>

        <p className="mt-6 text-center text-sm text-gray-400">
          HR Management Portal
        </p>

      </div>

    </main>
  );
}
