import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Cross,
  Mail,
  Lock,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import axiosInstance from "../../services/api";
import bgImage from "../../assets/medical-bg.png";

// Demo accounts for quick direct login
const DEMO_ACCOUNTS = [
  {
    role: "admin",
    label: "Admin",
    email: "admin@medimind.com",
    password: "admin123",
    icon: ShieldCheck,
    style: "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100",
  },
  {
    role: "pharmacist",
    label: "Pharmacist",
    email: "pharmacist@medimind.com",
    password: "pharmacist123",
    icon: Stethoscope,
    style: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100",
  },
  {
    role: "staff",
    label: "Staff",
    email: "staff@medimind.com",
    password: "staff123",
    icon: UserCheck,
    style: "bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200",
  },
];

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Common login function (used by both normal form and direct login buttons)
  const loginWithCredentials = async (email, password) => {
    setError("");

    try {
      setLoading(true);

      const response = await axiosInstance.post("/auth/login", {
        email,
        password,
      });

      // Save token and user info
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      // Redirect based on role
      const role = response.data.user.role;
      if (role === "admin") {
        navigate("/admin/dashboard");
      } else if (role === "pharmacist") {
        navigate("/pharmacist/dashboard");
      } else if (role === "staff") {
        navigate("/staff/dashboard");
      } else {
        setError("Invalid user role");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      setError("Please fill all details");
      return;
    }

    await loginWithCredentials(formData.email, formData.password);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat p-4"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.55), rgba(13, 148, 136, 0.45)), url(${bgImage})`,
      }}
    >
      <div className="bg-white/95 backdrop-blur-sm p-8 rounded-2xl shadow-2xl w-full max-w-md border border-white/60">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-teal-600 flex items-center justify-center shadow-md mb-3">
            <Cross size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome Back
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Sign in to your MediMind account
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className="w-full border border-slate-300 pl-10 pr-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                className="w-full border border-slate-300 pl-10 pr-10 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 text-white py-2.5 rounded-lg font-medium hover:bg-teal-700 disabled:opacity-60 transition shadow-sm mt-2"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        {/* Direct Login Buttons */}
        <div className="mt-6 pt-5 border-t border-slate-200">
          <p className="text-xs font-medium text-slate-500 text-center mb-3 uppercase tracking-wide">
            Direct Login (Demo Accounts)
          </p>

          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              return (
                <button
                  key={acc.role}
                  type="button"
                  disabled={loading}
                  onClick={() => loginWithCredentials(acc.email, acc.password)}
                  className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-lg border text-xs font-semibold transition disabled:opacity-50 ${acc.style}`}
                  title={`${acc.email} / ${acc.password}`}
                >
                  <Icon size={17} />
                  <span>{acc.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-5">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="text-teal-600 font-semibold hover:underline"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
