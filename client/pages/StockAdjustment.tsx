import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Plus, Search, Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface AdjustmentRecord {
  _id: string;
  reference: string;
  productId: string;
  warehouseId: string;
  locationId: string;
  systemCount: number;
  physicalCount: number;
  adjustmentQty: number;
  reason: string;
  createdBy: string;
  createdAt: Date;
  status: "Pending" | "Approved" | "Applied";
}

export default function StockAdjustment() {
  const [adjustments, setAdjustments] = useState<AdjustmentRecord[]>([]);
  const [filteredAdjustments, setFilteredAdjustments] = useState<AdjustmentRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    productId: "",
    warehouseId: "",
    locationId: "",
    systemCount: 0,
    physicalCount: 0,
    reason: "",
  });

  useEffect(() => {
    fetchAdjustments();
  }, []);

  useEffect(() => {
    const filtered = adjustments.filter(
      (adj) =>
        adj.reference.toLowerCase().includes(search.toLowerCase()) ||
        adj.productId.toLowerCase().includes(search.toLowerCase()) ||
        adj.reason.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredAdjustments(filtered);
  }, [search, adjustments]);

  const fetchAdjustments = async () => {
    try {
      const response = await fetch("/api/adjustments");
      if (response.ok) {
        const data = await response.json();
        setAdjustments(data);
      }
    } catch (error) {
      console.error("Error fetching adjustments:", error);
      // Mock data for development
      setAdjustments([
        {
          _id: "1",
          reference: "ADJ-001",
          productId: "PROD-001",
          warehouseId: "WH-001",
          locationId: "RACK-A1",
          systemCount: 100,
          physicalCount: 98,
          adjustmentQty: -2,
          reason: "Damage during handling",
          createdBy: "staff1",
          createdAt: new Date("2025-01-10"),
          status: "Approved",
        },
        {
          _id: "2",
          reference: "ADJ-002",
          productId: "PROD-002",
          warehouseId: "WH-001",
          locationId: "RACK-A2",
          systemCount: 50,
          physicalCount: 52,
          adjustmentQty: 2,
          reason: "Found during recount",
          createdBy: "staff2",
          createdAt: new Date("2025-01-11"),
          status: "Pending",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdjustment = async () => {
    if (
      !formData.productId ||
      !formData.warehouseId ||
      !formData.locationId ||
      formData.systemCount < 0 ||
      formData.physicalCount < 0
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    const adjustmentQty = formData.physicalCount - formData.systemCount;

    try {
      const response = await fetch("/api/adjustments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          adjustmentQty,
          reason: formData.reason || "Manual adjustment",
        }),
      });

      if (response.ok) {
        const created = await response.json();
        setAdjustments([...adjustments, created]);
        setFormData({
          productId: "",
          warehouseId: "",
          locationId: "",
          systemCount: 0,
          physicalCount: 0,
          reason: "",
        });
        setShowForm(false);
        toast.success("Stock adjustment created successfully");
      } else {
        toast.error("Failed to create adjustment");
      }
    } catch (error) {
      toast.error("Error creating adjustment");
      console.error(error);
    }
  };

  const handleDeleteAdjustment = async (id: string) => {
    if (!confirm("Are you sure you want to delete this adjustment?")) {
      return;
    }

    try {
      const response = await fetch(`/api/adjustments/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setAdjustments(adjustments.filter((adj) => adj._id !== id));
        toast.success("Adjustment deleted successfully");
      } else {
        toast.error("Failed to delete adjustment");
      }
    } catch (error) {
      toast.error("Error deleting adjustment");
      console.error(error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-status-draft text-black";
      case "Approved":
        return "bg-status-ready text-white";
      case "Applied":
        return "bg-status-done text-white";
      default:
        return "bg-muted text-foreground";
    }
  };

  const getReasonColor = (reason: string) => {
    if (reason.toLowerCase().includes("damage")) return "bg-red-50 text-red-700";
    if (reason.toLowerCase().includes("missing")) return "bg-red-50 text-red-700";
    if (reason.toLowerCase().includes("found")) return "bg-green-50 text-green-700";
    return "bg-blue-50 text-blue-700";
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

  return (
    <Layout>
      <div className="max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-primary">Stock Adjustments</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Adjustment
          </button>
        </div>

        {/* Adjustment Form */}
        {showForm && (
          <div className="bg-card rounded-xl border-2 border-border p-6 mb-6 shadow-lg">
            <h2 className="text-xl font-bold text-primary mb-6">Create Stock Adjustment</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm text-muted-foreground">Product ID *</label>
                <input
                  type="text"
                  placeholder="e.g., PROD-001"
                  value={formData.productId}
                  onChange={(e) =>
                    setFormData({ ...formData, productId: e.target.value })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Warehouse ID *</label>
                <input
                  type="text"
                  placeholder="e.g., WH-001"
                  value={formData.warehouseId}
                  onChange={(e) =>
                    setFormData({ ...formData, warehouseId: e.target.value })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Location ID *</label>
                <input
                  type="text"
                  placeholder="e.g., RACK-A1"
                  value={formData.locationId}
                  onChange={(e) =>
                    setFormData({ ...formData, locationId: e.target.value })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Reason *</label>
                <select
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData({ ...formData, reason: e.target.value })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                >
                  <option value="">Select a reason</option>
                  <option value="Damage during handling">Damage during handling</option>
                  <option value="Found during recount">Found during recount</option>
                  <option value="Missing items">Missing items</option>
                  <option value="Expiry / Spoilage">Expiry / Spoilage</option>
                  <option value="Theft / Loss">Theft / Loss</option>
                  <option value="System error correction">System error correction</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">System Count *</label>
                <input
                  type="number"
                  value={formData.systemCount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      systemCount: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Physical Count *</label>
                <input
                  type="number"
                  value={formData.physicalCount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      physicalCount: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
            </div>

            {/* Adjustment Preview */}
            {formData.systemCount !== 0 || formData.physicalCount !== 0 ? (
              <div className="bg-white border-2 border-primary rounded-lg p-4 mb-4">
                <p className="text-sm text-muted-foreground">Adjustment Amount</p>
                <p
                  className={`text-2xl font-bold ${
                    formData.physicalCount - formData.systemCount >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {formData.physicalCount - formData.systemCount > 0 ? "+" : ""}
                  {formData.physicalCount - formData.systemCount}
                </p>
              </div>
            ) : null}

            <div className="flex gap-2">
              <button
                onClick={handleCreateAdjustment}
                className="flex-1 bg-primary text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Adjustment
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 bg-muted text-foreground font-bold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by reference, product, or reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary"
          />
        </div>

        {/* Adjustments Table */}
        <div className="bg-white rounded-xl border-2 border-primary overflow-hidden shadow-lg">
          {filteredAdjustments.length === 0 ? (
            <div className="px-6 py-8 text-center text-muted-foreground">
              No adjustments found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold">Reference</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Product</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Location</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">System</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Physical</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Adjustment</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Reason</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Status</th>
                    <th className="px-6 py-4 text-center text-sm font-bold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdjustments.map((adj) => (
                    <tr key={adj._id} className="border-t border-border hover:bg-card">
                      <td className="px-6 py-4 font-bold text-primary">{adj.reference}</td>
                      <td className="px-6 py-4">{adj.productId}</td>
                      <td className="px-6 py-4 text-sm">{adj.locationId}</td>
                      <td className="px-6 py-4 text-sm">{adj.systemCount}</td>
                      <td className="px-6 py-4 text-sm">{adj.physicalCount}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`font-bold ${
                            adj.adjustmentQty >= 0 ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {adj.adjustmentQty > 0 ? "+" : ""}
                          {adj.adjustmentQty}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold ${getReasonColor(
                            adj.reason
                          )}`}
                        >
                          {adj.reason}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(
                            adj.status
                          )}`}
                        >
                          {adj.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {adj.status === "Pending" && (
                          <button
                            onClick={() => handleDeleteAdjustment(adj._id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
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
