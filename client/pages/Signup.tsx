import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Check, X } from "lucide-react";

export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role") || "warehouse-staff";
  const [role, setRole] = useState(roleParam);
  const [formData, setFormData] = useState({
    loginId: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordRequirements = {
    minLength: formData.password.length >= 8,
    hasUppercase: /[A-Z]/.test(formData.password),
    hasLowercase: /[a-z]/.test(formData.password),
    hasSpecialChar: /[!@#$%^&*]/.test(formData.password),
  };

  const isPasswordValid = Object.values(passwordRequirements).every(Boolean);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.loginId.length < 6 || formData.loginId.length > 12) {
      newErrors.loginId = "Login ID must be between 6-12 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!isPasswordValid) {
      newErrors.password =
        "Password must be at least 8 characters with uppercase, lowercase, and special character";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loginId: formData.loginId,
          email: formData.email,
          password: formData.password,
          role,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setErrors({ submit: data.message || "Signup failed" });
        return;
      }

      const data = await response.json();
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setErrors({ submit: "An error occurred. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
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

        {/* Signup Form */}
        <div className="bg-white rounded-2xl border-2 border-primary p-8 shadow-lg">
          <h1 className="text-3xl font-bold text-primary mb-2">Sign Up</h1>
          <p className="text-muted-foreground text-sm mb-6">
            {role === "inventory-manager" ? "Inventory Manager" : "Warehouse Staff"}
          </p>

          {errors.submit && (
            <div className="mb-6 p-3 bg-status-out-of-stock/10 border border-status-out-of-stock text-status-out-of-stock rounded-lg text-sm">
              {errors.submit}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-primary font-semibold mb-2">
                Login ID
              </label>
              <input
                type="text"
                name="loginId"
                value={formData.loginId}
                onChange={handleChange}
                placeholder="6-12 characters"
                className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                  errors.loginId ? "border-status-out-of-stock" : "border-primary"
                }`}
              />
              {errors.loginId && (
                <p className="text-status-out-of-stock text-sm mt-1">
                  {errors.loginId}
                </p>
              )}
            </div>

            <div>
              <label className="block text-primary font-semibold mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                  errors.email ? "border-status-out-of-stock" : "border-primary"
                }`}
              />
              {errors.email && (
                <p className="text-status-out-of-stock text-sm mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label className="block text-primary font-semibold mb-2">
                Password
              </label>
              <div className="relative mb-3">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                    errors.password ? "border-status-out-of-stock" : "border-primary"
                  }`}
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

              {formData.password && (
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    {passwordRequirements.minLength ? (
                      <Check className="w-4 h-4 text-status-done" />
                    ) : (
                      <X className="w-4 h-4 text-status-out-of-stock" />
                    )}
                    <span>At least 8 characters</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {passwordRequirements.hasUppercase ? (
                      <Check className="w-4 h-4 text-status-done" />
                    ) : (
                      <X className="w-4 h-4 text-status-out-of-stock" />
                    )}
                    <span>Uppercase letter</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {passwordRequirements.hasLowercase ? (
                      <Check className="w-4 h-4 text-status-done" />
                    ) : (
                      <X className="w-4 h-4 text-status-out-of-stock" />
                    )}
                    <span>Lowercase letter</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {passwordRequirements.hasSpecialChar ? (
                      <Check className="w-4 h-4 text-status-done" />
                    ) : (
                      <X className="w-4 h-4 text-status-out-of-stock" />
                    )}
                    <span>Special character (!@#$%^&*)</span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-primary font-semibold mb-2">
                Re-Enter Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                    errors.confirmPassword
                      ? "border-status-out-of-stock"
                      : "border-primary"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-primary"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-status-out-of-stock text-sm mt-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !isPasswordValid}
              className="w-full bg-accent text-accent-foreground font-bold py-3 rounded-lg hover:bg-yellow-500 transition-colors disabled:opacity-50 mt-6"
            >
              {loading ? "Creating Account..." : "SIGN UP"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <div className="flex flex-col gap-3 text-center text-sm">
              <p className="text-muted-foreground">
                Already have an account?{" "}
                <Link
                  to={`/login?role=${role}`}
                  className="text-primary hover:underline font-medium"
                >
                  Sign In
                </Link>
              </p>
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
