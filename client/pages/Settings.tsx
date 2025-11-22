import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Plus, Edit2, Trash2, X, Check } from "lucide-react";
import { toast } from "sonner";

interface Warehouse {
  _id: string;
  name: string;
  shortCode: string;
  address: string;
  createdAt?: Date;
}

interface Location {
  _id: string;
  name: string;
  shortCode: string;
  warehouseId: string;
  warehouseName?: string;
  createdAt?: Date;
}

export default function Settings() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"warehouses" | "locations">("warehouses");
  const [showAddWarehouse, setShowAddWarehouse] = useState(false);
  const [showAddLocation, setShowAddLocation] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<string | null>(null);
  const [editingLocation, setEditingLocation] = useState<string | null>(null);

  const [newWarehouse, setNewWarehouse] = useState({
    name: "",
    shortCode: "",
    address: "",
  });

  const [newLocation, setNewLocation] = useState({
    name: "",
    shortCode: "",
    warehouseId: "",
  });

  const [editWarehouse, setEditWarehouse] = useState({
    name: "",
    shortCode: "",
    address: "",
  });

  const [editLocation, setEditLocation] = useState({
    name: "",
    shortCode: "",
    warehouseId: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [warehouseResponse, locationResponse] = await Promise.all([
        fetch("/api/warehouses"),
        fetch("/api/locations"),
      ]);

      if (warehouseResponse.ok) {
        const data = await warehouseResponse.json();
        setWarehouses(data);
      }

      if (locationResponse.ok) {
        const data = await locationResponse.json();
        setLocations(data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      // Mock data for development
      setWarehouses([
        {
          _id: "1",
          name: "Main Warehouse",
          shortCode: "WH-001",
          address: "123 Industrial St, Business City",
        },
        {
          _id: "2",
          name: "Secondary Warehouse",
          shortCode: "WH-002",
          address: "456 Storage Ave, Warehouse District",
        },
      ]);

      setLocations([
        {
          _id: "1",
          name: "Rack A1",
          shortCode: "RACK-A1",
          warehouseId: "1",
          warehouseName: "Main Warehouse",
        },
        {
          _id: "2",
          name: "Rack A2",
          shortCode: "RACK-A2",
          warehouseId: "1",
          warehouseName: "Main Warehouse",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Warehouse Operations
  const handleAddWarehouse = async () => {
    if (!newWarehouse.name || !newWarehouse.shortCode || !newWarehouse.address) {
      toast.error("Please fill in all warehouse fields");
      return;
    }

    try {
      const response = await fetch("/api/warehouses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newWarehouse),
      });

      if (response.ok) {
        const created = await response.json();
        setWarehouses([...warehouses, created]);
        setNewWarehouse({ name: "", shortCode: "", address: "" });
        setShowAddWarehouse(false);
        toast.success("Warehouse created successfully");
      } else {
        toast.error("Failed to create warehouse");
      }
    } catch (error) {
      toast.error("Error creating warehouse");
      console.error(error);
    }
  };

  const handleUpdateWarehouse = async (id: string) => {
    if (!editWarehouse.name || !editWarehouse.shortCode || !editWarehouse.address) {
      toast.error("Please fill in all warehouse fields");
      return;
    }

    try {
      const response = await fetch(`/api/warehouses/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editWarehouse),
      });

      if (response.ok) {
        const updated = await response.json();
        setWarehouses(warehouses.map((w) => (w._id === id ? updated : w)));
        setEditingWarehouse(null);
        toast.success("Warehouse updated successfully");
      } else {
        toast.error("Failed to update warehouse");
      }
    } catch (error) {
      toast.error("Error updating warehouse");
      console.error(error);
    }
  };

  const handleDeleteWarehouse = async (id: string) => {
    if (!confirm("Are you sure you want to delete this warehouse?")) {
      return;
    }

    try {
      const response = await fetch(`/api/warehouses/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setWarehouses(warehouses.filter((w) => w._id !== id));
        toast.success("Warehouse deleted successfully");
      } else {
        toast.error("Failed to delete warehouse");
      }
    } catch (error) {
      toast.error("Error deleting warehouse");
      console.error(error);
    }
  };

  // Location Operations
  const handleAddLocation = async () => {
    if (
      !newLocation.name ||
      !newLocation.shortCode ||
      !newLocation.warehouseId
    ) {
      toast.error("Please fill in all location fields");
      return;
    }

    try {
      const response = await fetch("/api/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLocation),
      });

      if (response.ok) {
        const created = await response.json();
        setLocations([...locations, created]);
        setNewLocation({ name: "", shortCode: "", warehouseId: "" });
        setShowAddLocation(false);
        toast.success("Location created successfully");
      } else {
        toast.error("Failed to create location");
      }
    } catch (error) {
      toast.error("Error creating location");
      console.error(error);
    }
  };

  const handleUpdateLocation = async (id: string) => {
    if (
      !editLocation.name ||
      !editLocation.shortCode ||
      !editLocation.warehouseId
    ) {
      toast.error("Please fill in all location fields");
      return;
    }

    try {
      const response = await fetch(`/api/locations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editLocation),
      });

      if (response.ok) {
        const updated = await response.json();
        setLocations(locations.map((l) => (l._id === id ? updated : l)));
        setEditingLocation(null);
        toast.success("Location updated successfully");
      } else {
        toast.error("Failed to update location");
      }
    } catch (error) {
      toast.error("Error updating location");
      console.error(error);
    }
  };

  const handleDeleteLocation = async (id: string) => {
    if (!confirm("Are you sure you want to delete this location?")) {
      return;
    }

    try {
      const response = await fetch(`/api/locations/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setLocations(locations.filter((l) => l._id !== id));
        toast.success("Location deleted successfully");
      } else {
        toast.error("Failed to delete location");
      }
    } catch (error) {
      toast.error("Error deleting location");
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
        <h1 className="text-3xl font-bold text-primary mb-8">System Settings</h1>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b-2 border-border">
          <button
            onClick={() => setActiveTab("warehouses")}
            className={`pb-3 px-4 font-bold transition-colors ${
              activeTab === "warehouses"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Warehouse Master
          </button>
          <button
            onClick={() => setActiveTab("locations")}
            className={`pb-3 px-4 font-bold transition-colors ${
              activeTab === "locations"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Location Master
          </button>
        </div>

        {/* Warehouses Tab */}
        {activeTab === "warehouses" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-primary">Warehouse Management</h2>
              <button
                onClick={() => setShowAddWarehouse(!showAddWarehouse)}
                className="flex items-center gap-2 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition-colors"
              >
                <Plus className="w-5 h-5" />
                New Warehouse
              </button>
            </div>

            {/* Add Warehouse Form */}
            {showAddWarehouse && (
              <div className="bg-card rounded-xl border-2 border-border p-6 mb-6 shadow-lg">
                <h3 className="text-xl font-bold text-primary mb-4">Create New Warehouse</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Warehouse Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Main Warehouse"
                      value={newWarehouse.name}
                      onChange={(e) =>
                        setNewWarehouse({ ...newWarehouse, name: e.target.value })
                      }
                      className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Short Code</label>
                    <input
                      type="text"
                      placeholder="e.g., WH-001"
                      value={newWarehouse.shortCode}
                      onChange={(e) =>
                        setNewWarehouse({ ...newWarehouse, shortCode: e.target.value })
                      }
                      className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Address</label>
                    <input
                      type="text"
                      placeholder="e.g., 123 Industrial St"
                      value={newWarehouse.address}
                      onChange={(e) =>
                        setNewWarehouse({ ...newWarehouse, address: e.target.value })
                      }
                      className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleAddWarehouse}
                    className="flex-1 bg-primary text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Create Warehouse
                  </button>
                  <button
                    onClick={() => setShowAddWarehouse(false)}
                    className="flex-1 bg-muted text-foreground font-bold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Warehouses List */}
            <div className="space-y-4">
              {warehouses.length === 0 ? (
                <div className="bg-card rounded-xl border-2 border-border p-6 text-center text-muted-foreground">
                  No warehouses found
                </div>
              ) : (
                warehouses.map((warehouse) => (
                  <div key={warehouse._id} className="bg-white rounded-xl border-2 border-primary p-6 shadow-lg">
                    {editingWarehouse === warehouse._id ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="text-sm text-muted-foreground">
                              Warehouse Name
                            </label>
                            <input
                              type="text"
                              value={editWarehouse.name}
                              onChange={(e) =>
                                setEditWarehouse({
                                  ...editWarehouse,
                                  name: e.target.value,
                                })
                              }
                              className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-sm text-muted-foreground">
                              Short Code
                            </label>
                            <input
                              type="text"
                              value={editWarehouse.shortCode}
                              onChange={(e) =>
                                setEditWarehouse({
                                  ...editWarehouse,
                                  shortCode: e.target.value,
                                })
                              }
                              className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-sm text-muted-foreground">
                              Address
                            </label>
                            <input
                              type="text"
                              value={editWarehouse.address}
                              onChange={(e) =>
                                setEditWarehouse({
                                  ...editWarehouse,
                                  address: e.target.value,
                                })
                              }
                              className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                            />
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateWarehouse(warehouse._id)}
                            className="flex-1 bg-primary text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                          >
                            <Check className="w-4 h-4" />
                            Save
                          </button>
                          <button
                            onClick={() => setEditingWarehouse(null)}
                            className="flex-1 bg-muted text-foreground font-bold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center gap-2"
                          >
                            <X className="w-4 h-4" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-primary">
                            {warehouse.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Code: {warehouse.shortCode}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {warehouse.address}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingWarehouse(warehouse._id);
                              setEditWarehouse({
                                name: warehouse.name,
                                shortCode: warehouse.shortCode,
                                address: warehouse.address,
                              });
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteWarehouse(warehouse._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Locations Tab */}
        {activeTab === "locations" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-primary">Location Management</h2>
              <button
                onClick={() => setShowAddLocation(!showAddLocation)}
                className="flex items-center gap-2 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition-colors"
              >
                <Plus className="w-5 h-5" />
                New Location
              </button>
            </div>

            {/* Add Location Form */}
            {showAddLocation && (
              <div className="bg-card rounded-xl border-2 border-border p-6 mb-6 shadow-lg">
                <h3 className="text-xl font-bold text-primary mb-4">Create New Location</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Location Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Rack A1"
                      value={newLocation.name}
                      onChange={(e) =>
                        setNewLocation({ ...newLocation, name: e.target.value })
                      }
                      className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Short Code</label>
                    <input
                      type="text"
                      placeholder="e.g., RACK-A1"
                      value={newLocation.shortCode}
                      onChange={(e) =>
                        setNewLocation({ ...newLocation, shortCode: e.target.value })
                      }
                      className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Warehouse</label>
                    <select
                      value={newLocation.warehouseId}
                      onChange={(e) =>
                        setNewLocation({
                          ...newLocation,
                          warehouseId: e.target.value,
                        })
                      }
                      className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                    >
                      <option value="">Select Warehouse</option>
                      {warehouses.map((warehouse) => (
                        <option key={warehouse._id} value={warehouse._id}>
                          {warehouse.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleAddLocation}
                    className="flex-1 bg-primary text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Create Location
                  </button>
                  <button
                    onClick={() => setShowAddLocation(false)}
                    className="flex-1 bg-muted text-foreground font-bold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Locations List */}
            <div className="space-y-4">
              {locations.length === 0 ? (
                <div className="bg-card rounded-xl border-2 border-border p-6 text-center text-muted-foreground">
                  No locations found
                </div>
              ) : (
                locations.map((location) => (
                  <div key={location._id} className="bg-white rounded-xl border-2 border-primary p-6 shadow-lg">
                    {editingLocation === location._id ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="text-sm text-muted-foreground">
                              Location Name
                            </label>
                            <input
                              type="text"
                              value={editLocation.name}
                              onChange={(e) =>
                                setEditLocation({
                                  ...editLocation,
                                  name: e.target.value,
                                })
                              }
                              className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-sm text-muted-foreground">
                              Short Code
                            </label>
                            <input
                              type="text"
                              value={editLocation.shortCode}
                              onChange={(e) =>
                                setEditLocation({
                                  ...editLocation,
                                  shortCode: e.target.value,
                                })
                              }
                              className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-sm text-muted-foreground">
                              Warehouse
                            </label>
                            <select
                              value={editLocation.warehouseId}
                              onChange={(e) =>
                                setEditLocation({
                                  ...editLocation,
                                  warehouseId: e.target.value,
                                })
                              }
                              className="w-full border-2 border-border rounded-lg px-3 py-2 mt-1"
                            >
                              <option value="">Select Warehouse</option>
                              {warehouses.map((warehouse) => (
                                <option key={warehouse._id} value={warehouse._id}>
                                  {warehouse.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateLocation(location._id)}
                            className="flex-1 bg-primary text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                          >
                            <Check className="w-4 h-4" />
                            Save
                          </button>
                          <button
                            onClick={() => setEditingLocation(null)}
                            className="flex-1 bg-muted text-foreground font-bold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center gap-2"
                          >
                            <X className="w-4 h-4" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-primary">
                            {location.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Code: {location.shortCode}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Warehouse: {location.warehouseName}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingLocation(location._id);
                              setEditLocation({
                                name: location.name,
                                shortCode: location.shortCode,
                                warehouseId: location.warehouseId,
                              });
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteLocation(location._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
