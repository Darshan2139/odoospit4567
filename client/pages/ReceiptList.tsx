import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Plus, Search, Eye, Grid3x3, List } from "lucide-react";
import { Link } from "react-router-dom";

interface Receipt {
  _id: string;
  reference: string;
  from: string;
  to: string;
  contact: string;
  scheduleDate: string;
  status: "Draft" | "Ready" | "Done";
}

export default function ReceiptList() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [filteredReceipts, setFilteredReceipts] = useState<Receipt[]>([]);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReceipts();
  }, []);

  useEffect(() => {
    const filtered = receipts.filter(
      (receipt) =>
        receipt.reference.toLowerCase().includes(search.toLowerCase()) ||
        receipt.contact.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredReceipts(filtered);
  }, [search, receipts]);

  const fetchReceipts = async () => {
    try {
      const response = await fetch("/api/receipts");
      if (response.ok) {
        const data = await response.json();
        setReceipts(data);
      }
    } catch (error) {
      console.error("Error fetching receipts:", error);
      setReceipts([
        {
          _id: "1",
          reference: "WH/IN/0001",
          from: "vendor",
          to: "WH/StockA1",
          contact: "acme interior",
          scheduleDate: "2025-01-15",
          status: "Ready",
        },
        {
          _id: "2",
          reference: "WH/IN/0002",
          from: "vendor",
          to: "WH/StockA1",
          contact: "acme interior",
          scheduleDate: "2025-01-16",
          status: "Draft",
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
          <h1 className="text-3xl font-bold text-primary">Receipts</h1>
          <Link
            to="/receipts/new"
            className="flex items-center gap-2 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Receipt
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
                {filteredReceipts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                      No receipts found
                    </td>
                  </tr>
                ) : (
                  filteredReceipts.map((receipt) => (
                    <tr
                      key={receipt._id}
                      className="border-t border-border hover:bg-card transition-colors"
                    >
                      <td className="px-6 py-4 font-bold text-primary">{receipt.reference}</td>
                      <td className="px-6 py-4 text-sm">{receipt.from}</td>
                      <td className="px-6 py-4 text-sm">{receipt.to}</td>
                      <td className="px-6 py-4 text-sm">{receipt.contact}</td>
                      <td className="px-6 py-4 text-sm">{receipt.scheduleDate}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(receipt.status)}`}>
                          {receipt.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          to={`/receipts/${receipt._id}`}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {["Draft", "Ready", "Done"].map((status) => (
              <div key={status} className="bg-card rounded-xl border-2 border-border p-4 shadow-lg">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-bold text-primary">{status}</h3>
                  <span className="bg-muted text-muted-foreground text-xs font-bold px-2 py-1 rounded">
                    {filteredReceipts.filter((r) => r.status === status).length}
                  </span>
                </div>
                <div className="space-y-3">
                  {filteredReceipts
                    .filter((r) => r.status === status)
                    .map((receipt) => (
                      <Link
                        key={receipt._id}
                        to={`/receipts/${receipt._id}`}
                        className="block bg-white border-2 border-primary rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <p className="font-bold text-primary text-sm">{receipt.reference}</p>
                        <p className="text-xs text-muted-foreground mt-2">{receipt.contact}</p>
                        <p className="text-xs text-muted-foreground">{receipt.scheduleDate}</p>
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
