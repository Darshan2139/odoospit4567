import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Plus, Search, Edit2, X, Check } from "lucide-react";
import { toast } from "sonner";

interface StockRecord {
  _id: string;
  productId: string;
  productName?: string;
  warehouseId: string;
  warehouseName?: string;
  locationId: string;
  locationName?: string;
  onHand: number;
  freeToUse: number;
}

interface Product {
  _id: string;
  name: string;
  sku: string;
  unitCost: number;
}

export default function Stock() {
  const [stocks, setStocks] = useState<StockRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredStocks, setFilteredStocks] = useState<StockRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({ onHand: 0, freeToUse: 0 });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStock, setNewStock] = useState({
    productId: "",
    warehouseId: "",
    locationId: "",
    onHand: 0,
    freeToUse: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const filtered = stocks.filter(
      (stock) =>
        stock.productId.toLowerCase().includes(search.toLowerCase()) ||
        stock.warehouseId.toLowerCase().includes(search.toLowerCase()) ||
        stock.locationId.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredStocks(filtered);
  }, [search, stocks]);

  const fetchData = async () => {
    try {
      const [stockResponse, productResponse] = await Promise.all([
        fetch("/api/stock"),
        fetch("/api/products"),
      ]);

      if (stockResponse.ok) {
        const stockData = await stockResponse.json();
        setStocks(stockData);
      }

      if (productResponse.ok) {
        const productData = await productResponse.json();
        setProducts(productData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      // Mock data for development
      setStocks([
        {
          _id: "1",
          productId: "PROD-001",
          warehouseId: "WH-001",
          locationId: "RACK-A1",
          onHand: 100,
          freeToUse: 95,
        },
        {
          _id: "2",
          productId: "PROD-002",
          warehouseId: "WH-001",
          locationId: "RACK-A2",
          onHand: 50,
          freeToUse: 45,
        },
        {
          _id: "3",
          productId: "PROD-001",
          warehouseId: "WH-002",
          locationId: "RACK-B1",
          onHand: 75,
          freeToUse: 70,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (stock: StockRecord) => {
    setEditingId(stock._id);
    setEditValues({ onHand: stock.onHand, freeToUse: stock.freeToUse });
  };

  const handleSaveEdit = async (stockId: string) => {
    if (editValues.freeToUse > editValues.onHand) {
      toast.error("Free to use cannot be greater than on hand");
      return;
    }

    try {
      const response = await fetch(`/api/stock/${stockId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          onHand: editValues.onHand,
          freeToUse: editValues.freeToUse,
        }),
      });

      if (response.ok) {
        const updated = await response.json();
        setStocks(
          stocks.map((s) => (s._id === stockId ? updated : s))
        );
        setEditingId(null);
        toast.success("Stock updated successfully");
      } else {
        toast.error("Failed to update stock");
      }
    } catch (error) {
      toast.error("Error updating stock");
      console.error(error);
    }
  };

  const handleAddStock = async () => {
    if (
      !newStock.productId ||
      !newStock.warehouseId ||
      !newStock.locationId ||
      newStock.onHand < 0
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (newStock.freeToUse > newStock.onHand) {
      toast.error("Free to use cannot be greater than on hand");
      return;
    }

    try {
      const response = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStock),
      });

      if (response.ok) {
        const created = await response.json();
        setStocks([...stocks, created]);
        setNewStock({
          productId: "",
          warehouseId: "",
          locationId: "",
          onHand: 0,
          freeToUse: 0,
        });
        setShowAddForm(false);
        toast.success("Stock record created successfully");
      } else {
        toast.error("Failed to create stock record");
      }
    } catch (error) {
      toast.error("Error creating stock record");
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

  return (
    <Layout>
      <div className="max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-primary">Stock Management</h1>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Stock
          </button>
        </div>

        {/* Add Stock Form */}
        {showAddForm && (
          <div className="bg-card rounded-xl border-2 border-border p-6 mb-6 shadow-lg">
            <h2 className="text-xl font-bold text-primary mb-6">Add New Stock Record</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-sm text-muted-foreground">Product ID</label>
                <input
                  type="text"
                  placeholder="e.g., PROD-001"
                  value={newStock.productId}
                  onChange={(e) =>
                    setNewStock({ ...newStock, productId: e.target.value })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Warehouse ID</label>
                <input
                  type="text"
                  placeholder="e.g., WH-001"
                  value={newStock.warehouseId}
                  onChange={(e) =>
                    setNewStock({ ...newStock, warehouseId: e.target.value })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Location ID</label>
                <input
                  type="text"
                  placeholder="e.g., RACK-A1"
                  value={newStock.locationId}
                  onChange={(e) =>
                    setNewStock({ ...newStock, locationId: e.target.value })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-muted-foreground">On Hand</label>
                <input
                  type="number"
                  value={newStock.onHand}
                  onChange={(e) =>
                    setNewStock({ ...newStock, onHand: parseInt(e.target.value) || 0 })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Free To Use</label>
                <input
                  type="number"
                  value={newStock.freeToUse}
                  onChange={(e) =>
                    setNewStock({ ...newStock, freeToUse: parseInt(e.target.value) || 0 })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  onClick={handleAddStock}
                  className="flex-1 bg-primary text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Create
                </button>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 bg-muted text-foreground font-bold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by product, warehouse, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary"
          />
        </div>

        {/* Stock Table */}
        <div className="bg-white rounded-xl border-2 border-primary overflow-hidden shadow-lg">
          {filteredStocks.length === 0 ? (
            <div className="px-6 py-8 text-center text-muted-foreground">
              No stock records found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold">Product</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Warehouse</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Location</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">On Hand</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Free To Use</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Reserved</th>
                    <th className="px-6 py-4 text-center text-sm font-bold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStocks.map((stock) => (
                    <tr key={stock._id} className="border-t border-border hover:bg-card">
                      <td className="px-6 py-4 font-bold text-primary">{stock.productId}</td>
                      <td className="px-6 py-4">{stock.warehouseId}</td>
                      <td className="px-6 py-4">{stock.locationId}</td>
                      <td className="px-6 py-4">
                        {editingId === stock._id ? (
                          <input
                            type="number"
                            value={editValues.onHand}
                            onChange={(e) =>
                              setEditValues({
                                ...editValues,
                                onHand: parseInt(e.target.value) || 0,
                              })
                            }
                            className="w-20 border-2 border-border rounded px-2 py-1"
                          />
                        ) : (
                          <span>{stock.onHand}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {editingId === stock._id ? (
                          <input
                            type="number"
                            value={editValues.freeToUse}
                            onChange={(e) =>
                              setEditValues({
                                ...editValues,
                                freeToUse: parseInt(e.target.value) || 0,
                              })
                            }
                            className="w-20 border-2 border-border rounded px-2 py-1"
                          />
                        ) : (
                          <span>{stock.freeToUse}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-orange-600">
                          {stock.onHand - stock.freeToUse}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {editingId === stock._id ? (
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleSaveEdit(stock._id)}
                              className="text-green-600 hover:text-green-800"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleEdit(stock)}
                            className="text-primary hover:text-blue-700"
                          >
                            <Edit2 className="w-4 h-4" />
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
