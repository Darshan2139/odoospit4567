import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role") || "warehouse-staff";

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState(roleParam);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId, password, role }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.message || "Invalid Login ID or Password");
        return;
      }

      const data = await response.json();
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg">
              SM
            </div>
            <span className="text-2xl font-bold text-primary">StockMaster</span>
          </div>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl border-2 border-primary p-8 shadow-lg">
          <h1 className="text-3xl font-bold text-primary mb-2">Login</h1>
          <p className="text-muted-foreground text-sm mb-6">
            {role === "inventory-manager" ? "Inventory Manager" : "Warehouse Staff"}
          </p>

          {error && (
            <div className="mb-6 p-3 bg-status-out-of-stock/10 border border-status-out-of-stock text-status-out-of-stock rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-primary font-semibold mb-2">
                Login ID
              </label>
              <input
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Enter your login ID"
                className="w-full px-4 py-3 border-2 border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                required
              />
            </div>

            <div>
              <label className="block text-primary font-semibold mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 border-2 border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-primary"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent text-accent-foreground font-bold py-3 rounded-lg hover:bg-yellow-500 transition-colors disabled:opacity-50"
            >
              {loading ? "Signing in..." : "SIGN IN"}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border">
            <div className="flex flex-col gap-3 text-center text-sm">
              <Link
                to="/forgot-password"
                className="text-primary hover:underline font-medium"
              >
                Forgot Password ?
              </Link>
              <span className="text-muted-foreground">
                Don't have an account?{" "}
                <Link
                  to={`/signup?role=${role}`}
                  className="text-primary hover:underline font-medium"
                >
                  Sign Up
                </Link>
              </span>
              <hr className="my-2" />
              <Link
                to="/"
                className="text-muted-foreground hover:text-primary font-medium text-xs"
              >
                ← Back to Role Selection
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
