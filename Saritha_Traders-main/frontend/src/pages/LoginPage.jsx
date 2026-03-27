import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { defaultRoute } from "../utils/defaultRoute";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  if (user) navigate(defaultRoute(user.role));

  const demoCredentials = [
    { role: "Admin", email: "admin@saritha.com", password: "admin123", description: "Full access to dashboard" },
    { role: "User", email: "user@saritha.com", password: "user123", description: "Create and manage orders" }
  ];

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      const role = JSON.parse(localStorage.getItem("user"))?.role;
      navigate(defaultRoute(role));
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2">SARITHA TRADERS</h1>
          <p className="text-slate-400 text-sm font-medium">Smart Inventory & Sales Management</p>
        </div>

        {/* Form Card */}
        <form onSubmit={onSubmit} className="bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl shadow-2xl rounded-2xl p-8 space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-lg p-4 flex items-start gap-3">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Email Input */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Email Address</label>
            <input
              className="w-full bg-slate-900/50 border border-slate-600/50 text-white rounded-xl py-3 px-4 placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition duration-200"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Password</label>
            <input
              className="w-full bg-slate-900/50 border border-slate-600/50 text-white rounded-xl py-3 px-4 placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition duration-200"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Demo Credentials Toggle */}
          <button
            type="button"
            onClick={() => setShowDemoCredentials(!showDemoCredentials)}
            className="w-full text-sm text-blue-400 hover:text-blue-300 font-medium transition duration-200 py-2 px-3 rounded-lg hover:bg-blue-500/10"
          >
            {showDemoCredentials ? "Hide Demo Credentials" : "Show Demo Credentials"}
          </button>

          {/* Demo Credentials Display */}
          {showDemoCredentials && (
            <div className="space-y-3 bg-blue-500/5 border border-blue-500/20 rounded-xl p-4">
              {demoCredentials.map((cred, idx) => (
                <div key={idx} className="bg-slate-900/50 border border-slate-600/30 rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-blue-400 text-sm">{cred.role}</p>
                      <p className="text-xs text-slate-400">{cred.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fillDemo(cred.email, cred.password)}
                      className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition duration-200 font-medium"
                    >
                      Use
                    </button>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1">
                    <div><span className="text-slate-500">Email:</span> {cred.email}</div>
                    <div><span className="text-slate-500">Password:</span> {cred.password}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold rounded-xl py-3 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2a10 10 0 100 20 10 10 0 000-20z" />
                </svg>
                Signing in...
              </span>
            ) : (
              "Sign In"
            )}
          </button>

          {/* Switch to Register */}
          <p className="text-center text-slate-400 text-sm">
            Don't have an account?{" "}
            <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold transition">
              Create one
            </Link>
          </p>
        </form>

        {/* Footer */}
        <div className="text-center mt-8 text-slate-500 text-xs">
          <p>© 2026 SARITHA TRADERS. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
