import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Plus, Search, Edit2, Trash2, X, Check } from "lucide-react";
import { toast } from "sonner";

interface Product {
  _id: string;
  name: string;
  sku: string;
  unitCost: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export default function ProductMaster() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newProduct, setNewProduct] = useState({
    name: "",
    sku: "",
    unitCost: 0,
  });

  const [editProduct, setEditProduct] = useState({
    name: "",
    sku: "",
    unitCost: 0,
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const filtered = products.filter(
      (product) =>
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.sku.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredProducts(filtered);
  }, [search, products]);

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/products");
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      // Mock data for development
      setProducts([
        {
          _id: "1",
          name: "Product A",
          sku: "PROD-001",
          unitCost: 50,
        },
        {
          _id: "2",
          name: "Product B",
          sku: "PROD-002",
          unitCost: 75,
        },
        {
          _id: "3",
          name: "Product C",
          sku: "PROD-003",
          unitCost: 100,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.sku || newProduct.unitCost <= 0) {
      toast.error("Please fill in all product fields with valid values");
      return;
    }

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });

      if (response.ok) {
        const created = await response.json();
        setProducts([...products, created]);
        setNewProduct({ name: "", sku: "", unitCost: 0 });
        setShowAddForm(false);
        toast.success("Product created successfully");
      } else {
        toast.error("Failed to create product");
      }
    } catch (error) {
      toast.error("Error creating product");
      console.error(error);
    }
  };

  const handleUpdateProduct = async (id: string) => {
    if (!editProduct.name || !editProduct.sku || editProduct.unitCost <= 0) {
      toast.error("Please fill in all product fields with valid values");
      return;
    }

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editProduct),
      });

      if (response.ok) {
        const updated = await response.json();
        setProducts(products.map((p) => (p._id === id ? updated : p)));
        setEditingId(null);
        toast.success("Product updated successfully");
      } else {
        toast.error("Failed to update product");
      }
    } catch (error) {
      toast.error("Error updating product");
      console.error(error);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setProducts(products.filter((p) => p._id !== id));
        toast.success("Product deleted successfully");
      } else {
        toast.error("Failed to delete product");
      }
    } catch (error) {
      toast.error("Error deleting product");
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
          <h1 className="text-3xl font-bold text-primary">Product Master</h1>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Product
          </button>
        </div>

        {/* Add Product Form */}
        {showAddForm && (
          <div className="bg-card rounded-xl border-2 border-border p-6 mb-6 shadow-lg">
            <h2 className="text-xl font-bold text-primary mb-6">Create New Product</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-sm text-muted-foreground">Product Name *</label>
                <input
                  type="text"
                  placeholder="e.g., Product A"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">SKU *</label>
                <input
                  type="text"
                  placeholder="e.g., PROD-001"
                  value={newProduct.sku}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, sku: e.target.value })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Unit Cost *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={newProduct.unitCost}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      unitCost: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAddProduct}
                className="flex-1 bg-primary text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Product
              </button>
              <button
                onClick={() => setShowAddForm(false)}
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
            placeholder="Search by product name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary"
          />
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-xl border-2 border-primary overflow-hidden shadow-lg">
          {filteredProducts.length === 0 ? (
            <div className="px-6 py-8 text-center text-muted-foreground">
              No products found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold">Product Name</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">SKU</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Unit Cost</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">Created</th>
                    <th className="px-6 py-4 text-center text-sm font-bold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product._id} className="border-t border-border hover:bg-card">
                      {editingId === product._id ? (
                        <>
                          <td className="px-6 py-4">
                            <input
                              type="text"
                              value={editProduct.name}
                              onChange={(e) =>
                                setEditProduct({
                                  ...editProduct,
                                  name: e.target.value,
                                })
                              }
                              className="w-full border-2 border-border rounded px-2 py-1"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <input
                              type="text"
                              value={editProduct.sku}
                              onChange={(e) =>
                                setEditProduct({
                                  ...editProduct,
                                  sku: e.target.value,
                                })
                              }
                              className="w-full border-2 border-border rounded px-2 py-1"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <input
                              type="number"
                              step="0.01"
                              value={editProduct.unitCost}
                              onChange={(e) =>
                                setEditProduct({
                                  ...editProduct,
                                  unitCost: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full border-2 border-border rounded px-2 py-1"
                            />
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {product.createdAt
                              ? new Date(product.createdAt).toLocaleDateString()
                              : "N/A"}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex justify-center gap-2">
                              <button
                                onClick={() => handleUpdateProduct(product._id)}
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
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-6 py-4 font-bold text-primary">
                            {product.name}
                          </td>
                          <td className="px-6 py-4 font-medium">{product.sku}</td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-primary">
                              ৳{product.unitCost.toFixed(2)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {product.createdAt
                              ? new Date(product.createdAt).toLocaleDateString()
                              : "N/A"}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex justify-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingId(product._id);
                                  setEditProduct({
                                    name: product.name,
                                    sku: product.sku,
                                    unitCost: product.unitCost,
                                  });
                                }}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product._id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-xl border-2 border-primary p-6 shadow-lg">
            <p className="text-sm text-muted-foreground mb-2">Total Products</p>
            <p className="text-3xl font-bold text-primary">{products.length}</p>
          </div>
          <div className="bg-white rounded-xl border-2 border-primary p-6 shadow-lg">
            <p className="text-sm text-muted-foreground mb-2">Avg Unit Cost</p>
            <p className="text-3xl font-bold text-primary">
              ৳{
                products.length > 0
                  ? (
                      products.reduce((sum, p) => sum + p.unitCost, 0) /
                      products.length
                    ).toFixed(2)
                  : "0.00"
              }
            </p>
          </div>
          <div className="bg-white rounded-xl border-2 border-primary p-6 shadow-lg">
            <p className="text-sm text-muted-foreground mb-2">Total Value</p>
            <p className="text-3xl font-bold text-primary">
              ৳{products.reduce((sum, p) => sum + p.unitCost, 0).toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
