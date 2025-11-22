import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Plus, Search, Eye, Grid3x3, List } from "lucide-react";
import { Link } from "react-router-dom";

interface Delivery {
  _id: string;
  reference: string;
  from: string;
  to: string;
  contact: string;
  scheduleDate: string;
  status: "Draft" | "Waiting" | "Ready" | "Done";
}

export default function DeliveryList() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [filteredDeliveries, setFilteredDeliveries] = useState<Delivery[]>([]);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeliveries();
  }, []);

  useEffect(() => {
    const filtered = deliveries.filter(
      (delivery) =>
        delivery.reference.toLowerCase().includes(search.toLowerCase()) ||
        delivery.contact.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredDeliveries(filtered);
  }, [search, deliveries]);

  const fetchDeliveries = async () => {
    try {
      const response = await fetch("/api/deliveries");
      if (response.ok) {
        const data = await response.json();
        setDeliveries(data);
      }
    } catch (error) {
      console.error("Error fetching deliveries:", error);
      setDeliveries([
        {
          _id: "1",
          reference: "WH/OUT/0001",
          from: "WH/StockA1",
          to: "vendor",
          contact: "acme interior",
          scheduleDate: "2025-01-15",
          status: "Ready",
        },
        {
          _id: "2",
          reference: "WH/OUT/0002",
          from: "WH/StockA1",
          to: "vendor",
          contact: "acme interior",
          scheduleDate: "2025-01-16",
          status: "Waiting",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <Layout>
      <div className="max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-primary">Deliveries</h1>
          <Link
            to="/deliveries/new"
            className="flex items-center gap-2 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Delivery
          </Link>
        </div>

        {/* Search and View Toggle */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by reference or contact..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === "list"
                  ? "bg-primary text-white"
                  : "border-2 border-border text-muted-foreground hover:border-primary"
              }`}
            >
              <List className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === "kanban"
                  ? "bg-primary text-white"
                  : "border-2 border-border text-muted-foreground hover:border-primary"
              }`}
            >
              <Grid3x3 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading...</div>
        ) : viewMode === "list" ? (
          /* List View */
          <div className="bg-white rounded-xl border-2 border-primary overflow-hidden shadow-lg">
            <table className="w-full">
              <thead className="bg-primary text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold">Reference</th>
                  <th className="px-6 py-4 text-left text-sm font-bold">From</th>
                  <th className="px-6 py-4 text-left text-sm font-bold">To</th>
                  <th className="px-6 py-4 text-left text-sm font-bold">Contact</th>
                  <th className="px-6 py-4 text-left text-sm font-bold">Schedule Date</th>
                  <th className="px-6 py-4 text-left text-sm font-bold">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDeliveries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                      No deliveries found
                    </td>
                  </tr>
                ) : (
                  filteredDeliveries.map((delivery) => (
                    <tr
                      key={delivery._id}
                      className="border-t border-border hover:bg-card transition-colors"
                    >
                      <td className="px-6 py-4 font-bold text-primary">{delivery.reference}</td>
                      <td className="px-6 py-4 text-sm">{delivery.from}</td>
                      <td className="px-6 py-4 text-sm">{delivery.to}</td>
                      <td className="px-6 py-4 text-sm">{delivery.contact}</td>
                      <td className="px-6 py-4 text-sm">{delivery.scheduleDate}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(delivery.status)}`}>
                          {delivery.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          to={`/deliveries/${delivery._id}`}
                          className="text-primary hover:text-accent font-medium flex items-center gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Kanban View */
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {["Draft", "Waiting", "Ready", "Done"].map((status) => (
              <div key={status} className="bg-card rounded-xl border-2 border-border p-4 shadow-lg">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-bold text-primary text-sm">{status}</h3>
                  <span className="bg-muted text-muted-foreground text-xs font-bold px-2 py-1 rounded">
                    {filteredDeliveries.filter((d) => d.status === status).length}
                  </span>
                </div>
                <div className="space-y-3">
                  {filteredDeliveries
                    .filter((d) => d.status === status)
                    .map((delivery) => (
                      <Link
                        key={delivery._id}
                        to={`/deliveries/${delivery._id}`}
                        className="block bg-white border-2 border-primary rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <p className="font-bold text-primary text-sm">{delivery.reference}</p>
                        <p className="text-xs text-muted-foreground mt-2">{delivery.contact}</p>
                        <p className="text-xs text-muted-foreground">{delivery.scheduleDate}</p>
                      </Link>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
