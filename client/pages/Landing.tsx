import { Link } from "react-router-dom";
import { Package, Users, Zap, Shield, TrendingUp, BarChart3 } from "lucide-react";
import { useState, useEffect } from "react";

export default function Landing() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 overflow-hidden relative">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Animated gradient orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-4000"></div>

        {/* Animated grid */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(0deg, transparent 24%, rgba(79, 172, 254, 0.05) 25%, rgba(79, 172, 254, 0.05) 26%, transparent 27%, transparent 74%, rgba(79, 172, 254, 0.05) 75%, rgba(79, 172, 254, 0.05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(79, 172, 254, 0.05) 25%, rgba(79, 172, 254, 0.05) 26%, transparent 27%, transparent 74%, rgba(79, 172, 254, 0.05) 75%, rgba(79, 172, 254, 0.05) 76%, transparent 77%, transparent)",
            backgroundSize: "50px 50px",
          }}
        ></div>

        {/* Floating elements */}
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-cyan-400 rounded-full opacity-50 animate-float"></div>
        <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-blue-400 rounded-full opacity-40 animate-float" style={{ animationDelay: "1s" }}></div>
        <div className="absolute bottom-1/4 left-1/3 w-2.5 h-2.5 bg-purple-400 rounded-full opacity-45 animate-float" style={{ animationDelay: "2s" }}></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <nav className="border-b border-blue-500/20 bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
          <div className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/50">
                SM
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                StockMaster
              </span>
            </div>
            <div className="flex gap-4 text-sm">
              <Link to="/login" className="text-blue-300 hover:text-blue-100 transition-colors">
                Login
              </Link>
              <Link to="/signup" className="text-blue-300 hover:text-blue-100 transition-colors">
                Sign Up
              </Link>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-6xl">
            {/* Hero Section */}
            <div className="text-center mb-16 animate-fade-in">
              <h1 className="text-6xl md:text-7xl font-bold mb-6 animate-slide-up">
                <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Inventory Management
                </span>
                <br />
                <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Made Simple
                </span>
              </h1>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-8 animate-slide-up" style={{ animationDelay: "0.1s" }}>
                StockMaster is your centralized platform for managing receipts, deliveries, stock transfers, and complete inventory visibility across all warehouses with real-time insights and instant notifications.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 animate-slide-up" style={{ animationDelay: "0.2s" }}>
                <Link
                  to="/signup"
                  className="group relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-lg transition-all duration-300 shadow-lg shadow-cyan-500/50 hover:shadow-xl hover:shadow-cyan-500/70 transform hover:scale-105"
                >
                  <span className="relative z-10">Get Started Free</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg opacity-0 group-hover:opacity-100 blur transition-opacity duration-300"></div>
                </Link>
                <Link
                  to="/login"
                  className="px-8 py-4 border-2 border-blue-400 text-blue-300 hover:text-white font-bold rounded-lg transition-all duration-300 hover:bg-blue-400/10 backdrop-blur"
                >
                  Login Here
                </Link>
              </div>
            </div>

            {/* Role Selection Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
              {/* Warehouse Staff Card */}
              <div className="group relative animate-slide-up" style={{ animationDelay: "0.3s" }}>
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"></div>
                <div className="relative bg-slate-800/80 backdrop-blur-xl border border-blue-400/30 rounded-2xl p-8 hover:border-blue-400/60 transition-all duration-300 transform group-hover:scale-105">
                  <div className="flex justify-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center shadow-lg shadow-cyan-500/50 group-hover:shadow-cyan-500/70 transition-all duration-300">
                      <Package className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-4">Warehouse Staff</h2>
                  <p className="text-blue-100 mb-8 text-sm">
                    Pick goods for delivery, receive from vendors, perform internal transfers, and manage daily inventory operations.
                  </p>
                  <div className="space-y-3 text-sm text-blue-100 mb-8">
                    <p className="flex items-start gap-3">
                      <span className="text-cyan-400 font-bold text-lg">✓</span>
                      <span>Process receipts and deliveries</span>
                    </p>
                    <p className="flex items-start gap-3">
                      <span className="text-cyan-400 font-bold text-lg">✓</span>
                      <span>Internal stock transfers</span>
                    </p>
                    <p className="flex items-start gap-3">
                      <span className="text-cyan-400 font-bold text-lg">✓</span>
                      <span>Stock adjustments & physical counts</span>
                    </p>
                    <p className="flex items-start gap-3">
                      <span className="text-cyan-400 font-bold text-lg">✓</span>
                      <span>View movement history</span>
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Link
                      to="/login?role=warehouse-staff"
                      className="block w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3 rounded-lg transition-all duration-300 text-center shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transform hover:scale-105"
                    >
                      Login as Staff
                    </Link>
                    <Link
                      to="/signup?role=warehouse-staff"
                      className="block w-full border-2 border-cyan-400 text-cyan-300 hover:text-white font-bold py-3 rounded-lg hover:bg-cyan-400/10 transition-all duration-300 text-center"
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>
              </div>

              {/* Inventory Manager Card */}
              <div className="group relative animate-slide-up" style={{ animationDelay: "0.4s" }}>
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"></div>
                <div className="relative bg-slate-800/80 backdrop-blur-xl border border-purple-400/30 rounded-2xl p-8 hover:border-purple-400/60 transition-all duration-300 transform group-hover:scale-105">
                  <div className="flex justify-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center shadow-lg shadow-purple-500/50 group-hover:shadow-purple-500/70 transition-all duration-300">
                      <Users className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-4">Inventory Manager</h2>
                  <p className="text-blue-100 mb-8 text-sm">
                    Approve operations, manage warehouses, monitor stock levels, and make strategic inventory decisions.
                  </p>
                  <div className="space-y-3 text-sm text-blue-100 mb-8">
                    <p className="flex items-start gap-3">
                      <span className="text-purple-400 font-bold text-lg">✓</span>
                      <span>Approve receipts & deliveries</span>
                    </p>
                    <p className="flex items-start gap-3">
                      <span className="text-purple-400 font-bold text-lg">✓</span>
                      <span>Manage warehouses & locations</span>
                    </p>
                    <p className="flex items-start gap-3">
                      <span className="text-purple-400 font-bold text-lg">✓</span>
                      <span>Monitor stock across locations</span>
                    </p>
                    <p className="flex items-start gap-3">
                      <span className="text-purple-400 font-bold text-lg">✓</span>
                      <span>View KPIs & insights</span>
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Link
                      to="/login?role=inventory-manager"
                      className="block w-full bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-400 hover:to-blue-500 text-white font-bold py-3 rounded-lg transition-all duration-300 text-center shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transform hover:scale-105"
                    >
                      Login as Manager
                    </Link>
                    <Link
                      to="/signup?role=inventory-manager"
                      className="block w-full border-2 border-purple-400 text-purple-300 hover:text-white font-bold py-3 rounded-lg hover:bg-purple-400/10 transition-all duration-300 text-center"
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Features Overview */}
            <div className="animate-slide-up" style={{ animationDelay: "0.5s" }}>
              <div className="bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-slate-900/60 backdrop-blur-xl border border-blue-500/20 rounded-2xl p-10 hover:border-blue-500/40 transition-all duration-300">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-8 text-center">
                  Platform Features
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Feature Card 1 */}
                  <div className="group bg-slate-700/40 hover:bg-slate-700/60 backdrop-blur border border-blue-400/20 hover:border-blue-400/50 rounded-xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center mb-4 shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-500/50">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <p className="font-bold text-white mb-2">Receipts</p>
                    <p className="text-blue-200 text-sm">Incoming goods management with complete tracking</p>
                  </div>

                  {/* Feature Card 2 */}
                  <div className="group bg-slate-700/40 hover:bg-slate-700/60 backdrop-blur border border-purple-400/20 hover:border-purple-400/50 rounded-xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-lg flex items-center justify-center mb-4 shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <p className="font-bold text-white mb-2">Deliveries</p>
                    <p className="text-blue-200 text-sm">Outgoing goods tracking and fulfillment</p>
                  </div>

                  {/* Feature Card 3 */}
                  <div className="group bg-slate-700/40 hover:bg-slate-700/60 backdrop-blur border border-cyan-400/20 hover:border-cyan-400/50 rounded-xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/20">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-lg flex items-center justify-center mb-4 shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-500/50">
                      <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                    <p className="font-bold text-white mb-2">Stock</p>
                    <p className="text-blue-200 text-sm">Real-time inventory levels across warehouses</p>
                  </div>

                  {/* Feature Card 4 */}
                  <div className="group bg-slate-700/40 hover:bg-slate-700/60 backdrop-blur border border-emerald-400/20 hover:border-emerald-400/50 rounded-xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/20">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-lg flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/30 group-hover:shadow-emerald-500/50">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <p className="font-bold text-white mb-2">History</p>
                    <p className="text-blue-200 text-sm">Complete movement ledger and audit trail</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 animate-slide-up" style={{ animationDelay: "0.6s" }}>
              <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-xl border border-blue-500/20 rounded-xl p-6 text-center hover:border-blue-500/40 transition-all duration-300">
                <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-2">
                  100%
                </div>
                <p className="text-blue-200">Inventory Visibility</p>
              </div>
              <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-xl border border-purple-500/20 rounded-xl p-6 text-center hover:border-purple-500/40 transition-all duration-300">
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
                  Real-Time
                </div>
                <p className="text-blue-200">Instant Notifications</p>
              </div>
              <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-xl border border-emerald-500/20 rounded-xl p-6 text-center hover:border-emerald-500/40 transition-all duration-300">
                <div className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent mb-2">
                  Multi
                </div>
                <p className="text-blue-200">Warehouse Support</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px) translateX(0px);
          }
          25% {
            transform: translateY(-20px) translateX(10px);
          }
          50% {
            transform: translateY(-30px) translateX(-10px);
          }
          75% {
            transform: translateY(-10px) translateX(5px);
          }
        }

        .animate-slide-up {
          animation: slide-up 0.8s ease-out forwards;
          opacity: 0;
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
