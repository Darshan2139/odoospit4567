import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import {
  Package,
  Truck,
  AlertCircle,
  TrendingUp,
  Clock,
  CheckCircle,
  Settings,
} from "lucide-react";
import { Link } from "react-router-dom";

interface DashboardStats {
  receipts: {
    toReceive: number;
    lateCount: number;
    totalOperations: number;
    doneCount: number;
  };
  deliveries: {
    toDeliver: number;
    late: number;
    waiting: number;
    totalOperations: number;
    doneCount: number;
  };
  stock?: {
    totalProducts: number;
    lowStockItems: number;
    outOfStockItems: number;
  };
  movements?: {
    totalMovements: number;
    inMovements: number;
    outMovements: number;
  };
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch("/api/dashboard/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        setDefaultStats();
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      setDefaultStats();
    } finally {
      setLoading(false);
    }
  };

  const setDefaultStats = () => {
    setStats({
      receipts: {
        toReceive: 5,
        lateCount: 2,
        totalOperations: 12,
        doneCount: 7,
      },
      deliveries: {
        toDeliver: 8,
        late: 1,
        waiting: 3,
        totalOperations: 20,
        doneCount: 11,
      },
      stock: {
        totalProducts: 45,
        lowStockItems: 8,
        outOfStockItems: 2,
      },
      movements: {
        totalMovements: 85,
        inMovements: 35,
        outMovements: 50,
      },
    });
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </Layout>
    );
  }

  const isManager = user?.role === "inventory-manager";
  const isStaff = user?.role === "warehouse-staff";

  return (
    <Layout>
      <div className="max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2">
            Welcome, {user?.loginId}!
          </h1>
          <p className="text-muted-foreground">
            {isManager
              ? "Inventory Manager Dashboard"
              : "Warehouse Staff Dashboard"}
          </p>
        </div>

        {/* Key Metrics */}
        {isManager && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl border-2 border-primary p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Receipts</p>
                  <p className="text-3xl font-bold text-primary">
                    {stats?.receipts.toReceive}
                  </p>
                </div>
                <Package className="w-12 h-12 text-blue-200" />
              </div>
            </div>

            <div className="bg-white rounded-xl border-2 border-primary p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Deliveries</p>
                  <p className="text-3xl font-bold text-primary">
                    {stats?.deliveries.toDeliver}
                  </p>
                </div>
                <Truck className="w-12 h-12 text-red-200" />
              </div>
            </div>

            <div className="bg-white rounded-xl border-2 border-primary p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Products</p>
                  <p className="text-3xl font-bold text-primary">
                    {stats?.stock?.totalProducts}
                  </p>
                </div>
                <Package className="w-12 h-12 text-green-200" />
              </div>
            </div>

            <div className="bg-white rounded-xl border-2 border-primary p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Low Stock Items</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {stats?.stock?.lowStockItems}
                  </p>
                </div>
                <AlertCircle className="w-12 h-12 text-orange-200" />
              </div>
            </div>
          </div>
        )}

        {/* Staff Dashboard */}
        {isStaff && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl border-2 border-primary p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Receipts to Process</p>
                  <p className="text-3xl font-bold text-primary">
                    {stats?.receipts.toReceive}
                  </p>
                </div>
                <Package className="w-12 h-12 text-blue-200" />
              </div>
            </div>

            <div className="bg-white rounded-xl border-2 border-primary p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Deliveries to Handle</p>
                  <p className="text-3xl font-bold text-primary">
                    {stats?.deliveries.toDeliver}
                  </p>
                </div>
                <Truck className="w-12 h-12 text-red-200" />
              </div>
            </div>

            <div className="bg-white rounded-xl border-2 border-primary p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Waiting Deliveries</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {stats?.deliveries.waiting}
                  </p>
                </div>
                <Clock className="w-12 h-12 text-orange-200" />
              </div>
            </div>
          </div>
        )}

        {/* Main Content Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Receipt Card */}
          <div className="bg-white border-2 border-primary rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-primary mb-2">Receipts</h2>
                <p className="text-muted-foreground text-sm">Incoming goods management</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Package className="w-8 h-8 text-primary" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-card rounded-lg border border-border">
                <div>
                  <p className="text-muted-foreground text-sm">Pending</p>
                  <p className="text-3xl font-bold text-primary">
                    {stats?.receipts.toReceive}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-card rounded-lg border border-border">
                  <p className="text-muted-foreground text-xs mb-1">Late</p>
                  <p className="text-2xl font-bold text-red-600">
                    {stats?.receipts.lateCount}
                  </p>
                </div>
                <div className="p-3 bg-card rounded-lg border border-border">
                  <p className="text-muted-foreground text-xs mb-1">Completed</p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats?.receipts.doneCount}
                  </p>
                </div>
              </div>

              <Link
                to="/receipts"
                className="w-full bg-accent text-accent-foreground font-semibold py-2 rounded-lg hover:bg-yellow-500 transition-colors text-center"
              >
                View Receipts
              </Link>
            </div>
          </div>

          {/* Delivery Card */}
          <div className="bg-white border-2 border-primary rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-primary mb-2">Deliveries</h2>
                <p className="text-muted-foreground text-sm">Outgoing goods management</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Truck className="w-8 h-8 text-primary" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-card rounded-lg border border-border">
                <div>
                  <p className="text-muted-foreground text-sm">Pending</p>
                  <p className="text-3xl font-bold text-primary">
                    {stats?.deliveries.toDeliver}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-card rounded-lg border border-border">
                  <p className="text-muted-foreground text-xs mb-1">Waiting</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {stats?.deliveries.waiting}
                  </p>
                </div>
                <div className="p-3 bg-card rounded-lg border border-border">
                  <p className="text-muted-foreground text-xs mb-1">Late</p>
                  <p className="text-2xl font-bold text-red-600">
                    {stats?.deliveries.late}
                  </p>
                </div>
                <div className="p-3 bg-card rounded-lg border border-border">
                  <p className="text-muted-foreground text-xs mb-1">Completed</p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats?.deliveries.doneCount}
                  </p>
                </div>
              </div>

              <Link
                to="/deliveries"
                className="w-full bg-accent text-accent-foreground font-semibold py-2 rounded-lg hover:bg-yellow-500 transition-colors text-center"
              >
                View Deliveries
              </Link>
            </div>
          </div>
        </div>

        {/* Additional Info Section */}
        <div className="bg-blue-50 border-2 border-primary rounded-xl p-6 mb-8">
          <div className="flex gap-3 items-start">
            <AlertCircle className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-primary mb-2">System Status</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                {stats?.receipts.lateCount! > 0 && (
                  <li>
                    • <strong>{stats?.receipts.lateCount} late receipts</strong> - Requires
                    immediate attention
                  </li>
                )}
                {stats?.deliveries.waiting! > 0 && (
                  <li>
                    • <strong>{stats?.deliveries.waiting} deliveries waiting</strong> - Stock
                    verification needed
                  </li>
                )}
                {stats?.stock?.outOfStockItems! > 0 && (
                  <li>
                    • <strong>{stats?.stock?.outOfStockItems} out of stock items</strong> -
                    Reorder required
                  </li>
                )}
                {stats?.stock?.lowStockItems! > 0 && (
                  <li>
                    • <strong>{stats?.stock?.lowStockItems} low stock items</strong> - Monitor
                    inventory levels
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {isStaff && (
            <>
              <Link
                to="/receipts"
                className="bg-primary text-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow"
              >
                <Package className="w-8 h-8 mx-auto mb-3" />
                <p className="font-bold">Process Receipts</p>
                <p className="text-sm text-blue-100 mt-1">Handle incoming goods</p>
              </Link>
              <Link
                to="/deliveries"
                className="bg-primary text-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow"
              >
                <Truck className="w-8 h-8 mx-auto mb-3" />
                <p className="font-bold">Process Deliveries</p>
                <p className="text-sm text-blue-100 mt-1">Handle outgoing goods</p>
              </Link>
              <Link
                to="/stock-adjustment"
                className="bg-primary text-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow"
              >
                <AlertCircle className="w-8 h-8 mx-auto mb-3" />
                <p className="font-bold">Stock Adjustments</p>
                <p className="text-sm text-blue-100 mt-1">Report discrepancies</p>
              </Link>
            </>
          )}

          {isManager && (
            <>
              <Link
                to="/stock"
                className="bg-primary text-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow"
              >
                <Package className="w-8 h-8 mx-auto mb-3" />
                <p className="font-bold">Stock Management</p>
                <p className="text-sm text-blue-100 mt-1">Monitor all warehouses</p>
              </Link>
              <Link
                to="/move-history"
                className="bg-primary text-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow"
              >
                <TrendingUp className="w-8 h-8 mx-auto mb-3" />
                <p className="font-bold">Movement History</p>
                <p className="text-sm text-blue-100 mt-1">View all transactions</p>
              </Link>
              <Link
                to="/settings"
                className="bg-primary text-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow"
              >
                <Settings className="w-8 h-8 mx-auto mb-3" />
                <p className="font-bold">System Settings</p>
                <p className="text-sm text-blue-100 mt-1">Configure warehouse</p>
              </Link>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
