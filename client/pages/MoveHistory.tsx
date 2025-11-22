import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Search, Filter, X } from "lucide-react";
import { toast } from "sonner";

interface MovementLog {
  _id: string;
  reference: string;
  type: "IN" | "OUT" | "TRANSFER" | "ADJUSTMENT";
  date: Date;
  productId: string;
  fromLocation: string;
  toLocation: string;
  quantity: number;
  status: string;
  contact: string;
  responsibility?: string;
}

export default function MoveHistory() {
  const [movements, setMovements] = useState<MovementLog[]>([]);
  const [filteredMovements, setFilteredMovements] = useState<MovementLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchMovements();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [search, typeFilter, statusFilter, dateFilter, movements]);

  const fetchMovements = async () => {
    try {
      const response = await fetch("/api/move-history");
      if (response.ok) {
        const data = await response.json();
        setMovements(data);
      }
    } catch (error) {
      console.error("Error fetching movements:", error);
      // Mock data for development
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      setMovements([
        {
          _id: "1",
          reference: "WH/IN/0001",
          type: "IN",
          date: yesterday,
          productId: "PROD-001",
          fromLocation: "Vendor",
          toLocation: "WH/RACK-A1",
          quantity: 100,
          status: "Done",
          contact: "Acme Interior",
        },
        {
          _id: "2",
          reference: "WH/OUT/0001",
          type: "OUT",
          date: today,
          productId: "PROD-001",
          fromLocation: "WH/RACK-A1",
          toLocation: "Customer",
          quantity: 50,
          status: "Done",
          contact: "XYZ Trading",
        },
        {
          _id: "3",
          reference: "TRF/0001",
          type: "TRANSFER",
          date: today,
          productId: "PROD-002",
          fromLocation: "WH/RACK-A2",
          toLocation: "WH/RACK-B1",
          quantity: 25,
          status: "Done",
          contact: "Internal",
        },
        {
          _id: "4",
          reference: "ADJ-001",
          type: "ADJUSTMENT",
          date: today,
          productId: "PROD-001",
          fromLocation: "WH/RACK-A1",
          toLocation: "WH/RACK-A1",
          quantity: -2,
          status: "Applied",
          contact: "Damage found",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = movements;

    // Search filter
    if (search) {
      filtered = filtered.filter(
        (m) =>
          m.reference.toLowerCase().includes(search.toLowerCase()) ||
          m.productId.toLowerCase().includes(search.toLowerCase()) ||
          m.contact.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Type filter
    if (typeFilter) {
      filtered = filtered.filter((m) => m.type === typeFilter);
    }

    // Status filter
    if (statusFilter) {
      filtered = filtered.filter((m) => m.status === statusFilter);
    }

    // Date filter
    if (dateFilter) {
      filtered = filtered.filter((m) => {
        const movementDate = new Date(m.date).toISOString().split("T")[0];
        return movementDate === dateFilter;
      });
    }

    // Sort by date descending
    filtered.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    setFilteredMovements(filtered);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "IN":
        return "bg-green-100 text-green-800 border-green-300";
      case "OUT":
        return "bg-red-100 text-red-800 border-red-300";
      case "TRANSFER":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "ADJUSTMENT":
        return "bg-orange-100 text-orange-800 border-orange-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Draft":
        return "bg-status-draft text-black";
      case "Ready":
        return "bg-status-ready text-white";
      case "Done":
      case "Applied":
        return "bg-status-done text-white";
      case "Waiting":
        return "bg-status-waiting text-white";
      default:
        return "bg-muted text-foreground";
    }
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter(null);
    setStatusFilter(null);
    setDateFilter(null);
  };

  const hasActiveFilters =
    search || typeFilter || statusFilter || dateFilter;

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-primary">Movement History</h1>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 font-bold px-4 py-2 rounded-lg transition-colors ${
              showFilters
                ? "bg-primary text-white"
                : "border-2 border-border text-foreground hover:border-primary"
            }`}
          >
            <Filter className="w-5 h-5" />
            Filters
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by reference, product, or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary"
          />
        </div>

        {/* Filters Section */}
        {showFilters && (
          <div className="bg-card rounded-xl border-2 border-border p-6 mb-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-primary">Filters</h2>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-red-600 hover:text-red-800 flex items-center gap-1"
                >
                  <X className="w-4 h-4" />
                  Clear All
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-muted-foreground">Movement Type</label>
                <select
                  value={typeFilter || ""}
                  onChange={(e) => setTypeFilter(e.target.value || null)}
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                >
                  <option value="">All Types</option>
                  <option value="IN">Incoming (IN)</option>
                  <option value="OUT">Outgoing (OUT)</option>
                  <option value="TRANSFER">Transfer</option>
                  <option value="ADJUSTMENT">Adjustment</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-muted-foreground">Status</label>
                <select
                  value={statusFilter || ""}
                  onChange={(e) => setStatusFilter(e.target.value || null)}
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                >
                  <option value="">All Statuses</option>
                  <option value="Draft">Draft</option>
                  <option value="Ready">Ready</option>
                  <option value="Done">Done</option>
                  <option value="Applied">Applied</option>
                  <option value="Waiting">Waiting</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-muted-foreground">Date</label>
                <input
                  type="date"
                  value={dateFilter || ""}
                  onChange={(e) => setDateFilter(e.target.value || null)}
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
            </div>
          </div>
        )}

        {/* Results Summary */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm text-muted-foreground">
            Showing {filteredMovements.length} of {movements.length} movements
          </span>
          {hasActiveFilters && (
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
              Filters active
            </span>
          )}
        </div>

        {/* Movements Table */}
        <div className="bg-white rounded-xl border-2 border-primary overflow-hidden shadow-lg">
          {filteredMovements.length === 0 ? (
            <div className="px-6 py-8 text-center text-muted-foreground">
              No movements found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold">Reference</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Date & Time</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Product</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">From</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">To</th>
                    <th className="px-6 py-4 text-center text-sm font-bold">Quantity</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Contact</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMovements.map((movement) => (
                    <tr key={movement._id} className="border-t border-border hover:bg-card">
                      <td className="px-6 py-4 font-bold text-primary">
                        {movement.reference}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border-2 ${getTypeColor(
                            movement.type
                          )}`}
                        >
                          {movement.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div>
                          <p>
                            {new Date(movement.date).toLocaleDateString()}
                          </p>
                          <p className="text-muted-foreground">
                            {new Date(movement.date).toLocaleTimeString()}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium">{movement.productId}</td>
                      <td className="px-6 py-4 text-sm">{movement.fromLocation}</td>
                      <td className="px-6 py-4 text-sm">{movement.toLocation}</td>
                      <td className="px-6 py-4 text-center font-bold">
                        <span
                          className={
                            movement.quantity >= 0
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {movement.quantity > 0 ? "+" : ""}
                          {movement.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">{movement.contact}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(
                            movement.status
                          )}`}
                        >
                          {movement.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
