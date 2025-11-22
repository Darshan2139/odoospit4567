import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { LogOut, Settings, Bell } from "lucide-react";

interface LayoutProps {
  children: ReactNode;
}

interface User {
  loginId: string;
  email: string;
  role: "warehouse-staff" | "inventory-manager";
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setUser(JSON.parse(userStr));
    } else {
      navigate("/");
    }
  }, [navigate]);

  const navigationItems = user?.role === "inventory-manager"
    ? [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/operations" },
        { label: "Stock", href: "/stock" },
        { label: "Products", href: "/products" },
        { label: "Move History", href: "/move-history" },
        { label: "Notifications", href: "/notification-history" },
        { label: "Settings", href: "/settings" },
      ]
    : [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Receipts", href: "/receipts" },
        { label: "Deliveries", href: "/deliveries" },
        { label: "Stock", href: "/stock" },
        { label: "Adjustments", href: "/stock-adjustment" },
        { label: "Move History", href: "/move-history" },
        { label: "Notifications", href: "/notification-history" },
      ];

  const isActive = (href: string) => location.pathname === href;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Bar */}
      <nav className="border-b-2 border-border bg-white">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              to="/dashboard"
              className="text-2xl font-bold text-primary flex items-center gap-2"
            >
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
                SM
              </div>
              <span>StockMaster</span>
            </Link>

            {/* Navigation Links */}
            <div className="flex gap-8">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "text-sm font-medium transition-colors pb-2 border-b-2",
                    isActive(item.href)
                      ? "text-primary border-primary"
                      : "text-foreground border-transparent hover:text-primary"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-4">
              {user && (
                <div className="flex items-center gap-3 mr-4 text-sm">
                  <div className="text-right">
                    <p className="font-medium text-foreground">{user.loginId}</p>
                    <p className="text-xs text-muted-foreground">
                      {user.role === "inventory-manager" ? "Manager" : "Staff"}
                    </p>
                  </div>
                </div>
              )}
              <Link
                to="/notification-settings"
                title="Notification Settings"
                className="p-2 hover:bg-card rounded-lg transition-colors"
              >
                <Bell className="w-5 h-5 text-foreground" />
              </Link>
              <Link
                to="/settings"
                title="Settings"
                className="p-2 hover:bg-card rounded-lg transition-colors"
              >
                <Settings className="w-5 h-5 text-foreground" />
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-card rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5 text-foreground" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="p-6">
        {children}
      </main>
    </div>
  );
}
