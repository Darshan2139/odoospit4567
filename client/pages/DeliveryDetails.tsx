import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { ChevronLeft, Plus, Trash2, Check, Edit2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface DeliveryItem {
  _id?: string;
  productId: string;
  quantity: number;
  productName?: string;
}

interface Delivery {
  _id: string;
  reference: string;
  fromWarehouse: string;
  fromLocation: string;
  toWarehouse: string;
  contact: string;
  scheduleDate: Date;
  responsible: string;
  status: "Draft" | "Waiting" | "Ready" | "Done";
  items: DeliveryItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

export default function DeliveryDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Delivery>>({});
  const [newItem, setNewItem] = useState({ productId: "", quantity: 0 });
  const [approvingManager, setApprovingManager] = useState(false);

  useEffect(() => {
    if (id) {
      fetchDelivery();
    }
  }, [id]);

  const fetchDelivery = async () => {
    try {
      const response = await fetch(`/api/deliveries/${id}`);
      if (response.ok) {
        const data = await response.json();
        setDelivery(data);
        setFormData(data);
      } else {
        toast.error("Failed to load delivery");
      }
    } catch (error) {
      toast.error("Error loading delivery");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: "Waiting" | "Ready" | "Done") => {
    if (!delivery) return;

    try {
      const response = await fetch(`/api/deliveries/${delivery._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const updated = await response.json();
        setDelivery(updated);
        toast.success(`Delivery status changed to ${newStatus}`);
      } else {
        toast.error("Failed to update delivery status");
      }
    } catch (error) {
      toast.error("Error updating delivery");
      console.error(error);
    }
  };

  const handleAddItem = () => {
    if (!newItem.productId || newItem.quantity <= 0) {
      toast.error("Please fill in all item fields");
      return;
    }

    const items = [...(formData.items || [])];
    items.push({
      _id: Date.now().toString(),
      productId: newItem.productId,
      quantity: newItem.quantity,
    });
    setFormData({ ...formData, items });
    setNewItem({ productId: "", quantity: 0 });
    toast.success("Item added");
  };

  const handleRemoveItem = (itemId: string | undefined) => {
    if (!itemId) return;
    const items = (formData.items || []).filter((i) => i._id !== itemId);
    setFormData({ ...formData, items });
    toast.success("Item removed");
  };

  const handleSave = async () => {
    if (!delivery) return;

    try {
      const response = await fetch(`/api/deliveries/${delivery._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updated = await response.json();
        setDelivery(updated);
        setEditing(false);
        toast.success("Delivery updated successfully");
      } else {
        toast.error("Failed to update delivery");
      }
    } catch (error) {
      toast.error("Error saving delivery");
      console.error(error);
    }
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

  if (!delivery) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Delivery not found</p>
            <Link to="/deliveries" className="text-primary hover:underline">
              Back to Deliveries
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Draft":
        return "bg-status-draft text-black";
      case "Waiting":
        return "bg-status-waiting text-white";
      case "Ready":
        return "bg-status-ready text-white";
      case "Done":
        return "bg-status-done text-white";
      default:
        return "bg-muted text-foreground";
    }
  };

  const getStatusDescription = (status: string) => {
    switch (status) {
      case "Draft":
        return "Ready for internal review";
      case "Waiting":
        return "Waiting for stock availability";
      case "Ready":
        return "Ready to deliver";
      case "Done":
        return "Delivery completed";
      default:
        return "";
    }
  };

  const canTransition = (currentStatus: string) => {
    return currentStatus !== "Done";
  };

  const getNextStatus = (currentStatus: string) => {
    if (currentStatus === "Draft") return "Waiting";
    if (currentStatus === "Waiting") return "Ready";
    if (currentStatus === "Ready") return "Done";
    return null;
  };

  const user = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user")!)
    : null;
  const isManager = user?.role === "inventory-manager";

  return (
    <Layout>
      <div className="max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate("/deliveries")}
            className="p-2 hover:bg-card rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-foreground" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-primary">{delivery.reference}</h1>
            <p className="text-muted-foreground text-sm">Delivery Order Details</p>
          </div>
        </div>

        {/* Status and Actions */}
        <div className="bg-white rounded-xl border-2 border-primary p-6 mb-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className={`px-4 py-2 rounded-full text-sm font-bold ${getStatusColor(delivery.status)}`}>
                {delivery.status}
              </span>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="text-sm font-medium">{getStatusDescription(delivery.status)}</p>
              </div>
            </div>

            {canTransition(delivery.status) && (
              <div className="flex gap-2">
                {isManager && delivery.status === "Waiting" && (
                  <button
                    onClick={() => {
                      setApprovingManager(true);
                      setTimeout(() => {
                        handleStatusChange("Ready");
                        setApprovingManager(false);
                      }, 500);
                    }}
                    disabled={approvingManager}
                    className="flex items-center gap-2 bg-green-600 text-white font-bold px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:bg-green-500"
                  >
                    <Check className="w-5 h-5" />
                    Approve
                  </button>
                )}
                <button
                  onClick={() => {
                    const nextStatus = getNextStatus(delivery.status);
                    if (nextStatus) {
                      handleStatusChange(nextStatus as any);
                    }
                  }}
                  className="flex items-center gap-2 bg-primary text-white font-bold px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Check className="w-5 h-5" />
                  Move to {getNextStatus(delivery.status)}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Warning for Waiting Status */}
        {delivery.status === "Waiting" && (
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mb-6 flex gap-3">
            <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0" />
            <div>
              <p className="font-bold text-yellow-900">Stock Verification Needed</p>
              <p className="text-sm text-yellow-800">
                This delivery is waiting for stock availability. {isManager && "Please verify stock levels before approving."}
              </p>
            </div>
          </div>
        )}

        {/* Delivery Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Left Column */}
          <div className="bg-white rounded-xl border-2 border-primary p-6 shadow-lg">
            <h2 className="text-xl font-bold text-primary mb-6">Delivery Information</h2>

            {!editing ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">From Location</p>
                  <p className="font-medium">{delivery.fromLocation}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">To Warehouse</p>
                  <p className="font-medium">{delivery.toWarehouse}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Contact</p>
                  <p className="font-medium">{delivery.contact}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Schedule Date</p>
                  <p className="font-medium">
                    {new Date(delivery.scheduleDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Responsible</p>
                  <p className="font-medium">{delivery.responsible}</p>
                </div>
                {delivery.status === "Draft" && (
                  <button
                    onClick={() => setEditing(true)}
                    className="w-full flex items-center justify-center gap-2 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition-colors mt-6"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit Delivery
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">From Location</label>
                  <input
                    type="text"
                    value={formData.fromLocation || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, fromLocation: e.target.value })
                    }
                    className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">To Warehouse</label>
                  <input
                    type="text"
                    value={formData.toWarehouse || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, toWarehouse: e.target.value })
                    }
                    className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Contact</label>
                  <input
                    type="text"
                    value={formData.contact || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, contact: e.target.value })
                    }
                    className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Schedule Date</label>
                  <input
                    type="date"
                    value={formData.scheduleDate
                      ? new Date(formData.scheduleDate).toISOString().split("T")[0]
                      : ""}
                    onChange={(e) =>
                      setFormData({ ...formData, scheduleDate: new Date(e.target.value) })
                    }
                    className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                  />
                </div>
                <div className="flex gap-2 mt-6">
                  <button
                    onClick={handleSave}
                    className="flex-1 bg-primary text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="flex-1 bg-muted text-foreground font-bold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Summary */}
          <div className="bg-blue-50 rounded-xl border-2 border-primary p-6 shadow-lg">
            <h2 className="text-xl font-bold text-primary mb-6">Summary</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-border">
                <span className="text-sm text-muted-foreground">Reference</span>
                <span className="font-bold text-primary">{delivery.reference}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-border">
                <span className="text-sm text-muted-foreground">Total Items</span>
                <span className="font-bold text-primary">{(formData.items || []).length}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-border">
                <span className="text-sm text-muted-foreground">Total Quantity</span>
                <span className="font-bold text-primary">
                  {(formData.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0)}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-border">
                <span className="text-sm text-muted-foreground">Created</span>
                <span className="font-bold">
                  {delivery.createdAt ? new Date(delivery.createdAt).toLocaleDateString() : "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div className="bg-white rounded-xl border-2 border-primary p-6 shadow-lg">
          <h2 className="text-xl font-bold text-primary mb-6">Items</h2>

          {/* Items Table */}
          {(formData.items && formData.items.length > 0) ? (
            <div className="overflow-x-auto mb-6">
              <table className="w-full">
                <thead className="bg-primary text-white">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-bold">Product ID</th>
                    <th className="px-4 py-3 text-left text-sm font-bold">Quantity</th>
                    <th className="px-4 py-3 text-center text-sm font-bold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.items.map((item) => (
                    <tr key={item._id} className="border-t border-border hover:bg-card">
                      <td className="px-4 py-3">{item.productId}</td>
                      <td className="px-4 py-3 font-medium">{item.quantity}</td>
                      <td className="px-4 py-3 text-center">
                        {editing && (
                          <button
                            onClick={() => handleRemoveItem(item._id)}
                            className="text-red-500 hover:text-red-700"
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
          ) : (
            <div className="text-center py-8 text-muted-foreground mb-6">No items added yet</div>
          )}

          {/* Add Item Form */}
          {editing && (
            <div className="bg-card rounded-lg border-2 border-border p-6 mt-6">
              <h3 className="font-bold text-primary mb-4">Add New Item</h3>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-sm text-muted-foreground">Product ID</label>
                  <input
                    type="text"
                    placeholder="e.g., PROD-001"
                    value={newItem.productId}
                    onChange={(e) =>
                      setNewItem({ ...newItem, productId: e.target.value })
                    }
                    className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-sm text-muted-foreground">Quantity</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={newItem.quantity}
                    onChange={(e) =>
                      setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 0 })
                    }
                    className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleAddItem}
                    className="flex items-center gap-2 bg-primary text-white font-bold px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Item
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
