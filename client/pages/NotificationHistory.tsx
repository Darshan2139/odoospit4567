import { useState, useEffect } from "react";
import { Calendar, Mail, CheckCircle, AlertCircle, Clock, Search, Filter } from "lucide-react";
import { NotificationLog } from "@shared/types";
import { toast } from "sonner";

export default function NotificationHistory() {
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(50);
  const [filters, setFilters] = useState({
    eventType: "",
    status: "",
    recipientEmail: "",
  });

  useEffect(() => {
    fetchNotifications();
  }, [page, filters]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append("limit", limit.toString());
      params.append("offset", ((page - 1) * limit).toString());

      if (filters.eventType) params.append("eventType", filters.eventType);
      if (filters.status) params.append("status", filters.status);
      if (filters.recipientEmail) params.append("recipientEmail", filters.recipientEmail);

      const response = await fetch(`/api/notifications?${params}`);
      const data = await response.json();

      setNotifications(data.logs || []);
      setTotalCount(data.total || 0);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      toast.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ eventType: "", status: "", recipientEmail: "" });
    setPage(1);
  };

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      sent: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
      pending: "bg-yellow-100 text-yellow-800",
    };
    return statusClasses[status as keyof typeof statusClasses] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="w-4 h-4 inline mr-1" />;
      case "failed":
        return <AlertCircle className="w-4 h-4 inline mr-1" />;
      case "pending":
        return <Clock className="w-4 h-4 inline mr-1" />;
      default:
        return null;
    }
  };

  const formatDate = (date: Date | undefined) => {
    if (!date) return "-";
    return new Date(date).toLocaleString();
  };

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-primary mb-2">Notification History</h1>
        <p className="text-muted-foreground">View all sent and pending email notifications</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-border p-4 space-y-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-primary flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filters
          </h2>
          {(filters.eventType || filters.status || filters.recipientEmail) && (
            <button
              onClick={clearFilters}
              className="text-sm text-primary hover:underline"
            >
              Clear All
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Event Type</label>
            <select
              value={filters.eventType}
              onChange={(e) => handleFilterChange("eventType", e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-md text-sm"
            >
              <option value="">All Events</option>
              <option value="receipt_assigned">Receipt Assigned</option>
              <option value="receipt_reminder">Receipt Reminder</option>
              <option value="receipt_late">Receipt Late</option>
              <option value="delivery_assigned">Delivery Assigned</option>
              <option value="delivery_waiting">Delivery Waiting</option>
              <option value="delivery_ready">Delivery Ready</option>
              <option value="delivery_done">Delivery Done</option>
              <option value="stock_low">Stock Low</option>
              <option value="stock_out">Stock Out</option>
              <option value="stock_adjustment">Stock Adjustment</option>
              <option value="account_created">Account Created</option>
              <option value="password_reset">Password Reset</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-md text-sm"
            >
              <option value="">All Statuses</option>
              <option value="sent">Sent</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search email..."
                value={filters.recipientEmail}
                onChange={(e) => handleFilterChange("recipientEmail", e.target.value)}
                className="w-full pl-8 pr-3 py-2 border border-border rounded-md text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Table */}
      <div className="bg-white rounded-lg border border-border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            No notifications found
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-border">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary">
                      Event Type
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary">
                      <Mail className="w-4 h-4 inline mr-2" />
                      Recipient Email
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary">
                      Subject
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary">
                      <Calendar className="w-4 h-4 inline mr-2" />
                      Sent At
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {notifications.map((notification) => (
                    <tr key={notification._id} className="border-b border-border hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                          {notification.eventType.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {notification.recipientEmail}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate">
                        {notification.subject}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded text-xs font-medium flex items-center w-fit ${getStatusBadge(notification.status)}`}>
                          {getStatusIcon(notification.status)}
                          {notification.status.charAt(0).toUpperCase() + notification.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDate(notification.sentAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-4 border-t border-border flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, totalCount)} of {totalCount} notifications
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 border border-border rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p >= page - 1 && p <= page + 1)
                    .map((p) => (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`px-3 py-1 rounded text-sm ${
                          p === page
                            ? "bg-primary text-white"
                            : "border border-border hover:bg-gray-50"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                </div>
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1 border border-border rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
