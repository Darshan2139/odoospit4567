import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { ChevronLeft, Plus, Trash2, Check, Edit2 } from "lucide-react";
import { toast } from "sonner";

interface ReceiptItem {
  _id?: string;
  productId: string;
  quantity: number;
  productName?: string;
}

interface Receipt {
  _id: string;
  reference: string;
  fromWarehouse: string;
  toWarehouse: string;
  toLocation: string;
  contact: string;
  scheduleDate: Date;
  responsible: string;
  status: "Draft" | "Ready" | "Done";
  items: ReceiptItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

export default function ReceiptDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Receipt>>({});
  const [newItem, setNewItem] = useState({ productId: "", quantity: 0 });

  useEffect(() => {
    if (id) {
      fetchReceipt();
    }
  }, [id]);

  const fetchReceipt = async () => {
    try {
      const response = await fetch(`/api/receipts/${id}`);
      if (response.ok) {
        const data = await response.json();
        setReceipt(data);
        setFormData(data);
      } else {
        toast.error("Failed to load receipt");
      }
    } catch (error) {
      toast.error("Error loading receipt");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: "Ready" | "Done") => {
    if (!receipt) return;

    try {
      const response = await fetch(`/api/receipts/${receipt._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const updated = await response.json();
        setReceipt(updated);
        toast.success(`Receipt status changed to ${newStatus}`);
      } else {
        toast.error("Failed to update receipt status");
      }
    } catch (error) {
      toast.error("Error updating receipt");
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
    if (!receipt) return;

    try {
      const response = await fetch(`/api/receipts/${receipt._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updated = await response.json();
        setReceipt(updated);
        setEditing(false);
        toast.success("Receipt updated successfully");
      } else {
        toast.error("Failed to update receipt");
      }
    } catch (error) {
      toast.error("Error saving receipt");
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

  if (!receipt) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Receipt not found</p>
            <Link to="/receipts" className="text-primary hover:underline">
              Back to Receipts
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
      case "Ready":
        return "bg-status-ready text-white";
      case "Done":
        return "bg-status-done text-white";
      default:
        return "bg-muted text-foreground";
    }
  };

  const canTransition = (currentStatus: string) => {
    if (currentStatus === "Draft") return true;
    if (currentStatus === "Ready") return true;
    return false;
  };

  const getNextStatus = (currentStatus: string) => {
    if (currentStatus === "Draft") return "Ready";
    if (currentStatus === "Ready") return "Done";
    return null;
  };

  return (
    <Layout>
      <div className="max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate("/receipts")}
            className="p-2 hover:bg-card rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-foreground" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-primary">{receipt.reference}</h1>
            <p className="text-muted-foreground text-sm">Receipt Details</p>
          </div>
        </div>

        {/* Status and Actions */}
        <div className="bg-white rounded-xl border-2 border-primary p-6 mb-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className={`px-4 py-2 rounded-full text-sm font-bold ${getStatusColor(receipt.status)}`}>
                {receipt.status}
              </span>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="text-sm font-medium">
                  {receipt.status === "Draft" && "Ready to be reviewed"}
                  {receipt.status === "Ready" && "Waiting for delivery"}
                  {receipt.status === "Done" && "Completed"}
                </p>
              </div>
            </div>

            {canTransition(receipt.status) && (
              <button
                onClick={() => {
                  const nextStatus = getNextStatus(receipt.status);
                  if (nextStatus) {
                    handleStatusChange(nextStatus as "Ready" | "Done");
                  }
                }}
                className="flex items-center gap-2 bg-primary text-white font-bold px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Check className="w-5 h-5" />
                Move to {getNextStatus(receipt.status)}
              </button>
            )}
          </div>
        </div>

        {/* Receipt Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Left Column */}
          <div className="bg-white rounded-xl border-2 border-primary p-6 shadow-lg">
            <h2 className="text-xl font-bold text-primary mb-6">Receipt Information</h2>

            {!editing ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">From Warehouse</p>
                  <p className="font-medium">{receipt.fromWarehouse}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">To Location</p>
                  <p className="font-medium">{receipt.toLocation}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Contact</p>
                  <p className="font-medium">{receipt.contact}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Schedule Date</p>
                  <p className="font-medium">
                    {new Date(receipt.scheduleDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Responsible</p>
                  <p className="font-medium">{receipt.responsible}</p>
                </div>
                {receipt.status === "Draft" && (
                  <button
                    onClick={() => setEditing(true)}
                    className="w-full flex items-center justify-center gap-2 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition-colors mt-6"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit Receipt
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">From Warehouse</label>
                  <input
                    type="text"
                    value={formData.fromWarehouse || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, fromWarehouse: e.target.value })
                    }
                    className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">To Location</label>
                  <input
                    type="text"
                    value={formData.toLocation || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, toLocation: e.target.value })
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
                <span className="font-bold text-primary">{receipt.reference}</span>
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
                  {receipt.createdAt ? new Date(receipt.createdAt).toLocaleDateString() : "N/A"}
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
