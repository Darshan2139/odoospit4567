import { useState, useEffect } from "react";
import { Bell, Mail, Send, Loader } from "lucide-react";
import { NotificationSettings, NotificationEventType } from "@shared/types";
import { toast } from "sonner";

const notificationCategories = {
  "Receipt Notifications": [
    { id: "receipt_assigned", label: "Receipt Assigned" },
    { id: "receipt_reminder", label: "Receipt Reminder" },
    { id: "receipt_late", label: "Receipt Late" },
    { id: "receipt_created", label: "Receipt Created by Staff" },
    { id: "receipt_ready", label: "Receipt Ready for Approval" },
    { id: "receipt_approval", label: "Receipt Approved" },
  ],
  "Delivery Notifications": [
    { id: "delivery_assigned", label: "Delivery Assigned" },
    { id: "delivery_waiting", label: "Delivery Waiting for Stock" },
    { id: "delivery_ready", label: "Delivery Ready" },
    { id: "delivery_done", label: "Delivery Done" },
    { id: "delivery_late", label: "Delivery Late" },
  ],
  "Stock Notifications": [
    { id: "stock_low", label: "Low Stock Alert" },
    { id: "stock_out", label: "Out of Stock Alert" },
    { id: "stock_adjustment", label: "Stock Adjustment Required" },
    { id: "reorder_level", label: "Reorder Level Reached" },
  ],
  "Transfer & Adjustment": [
    { id: "transfer_assigned", label: "Internal Transfer Assigned" },
  ],
  "Account & Security": [
    { id: "account_created", label: "Account Created" },
    { id: "password_reset", label: "Password Reset" },
    { id: "otp_sent", label: "OTP Sent" },
  ],
  "Summary & Reports": [
    { id: "daily_summary", label: "Daily Summary" },
    { id: "weekly_summary", label: "Weekly Summary" },
    { id: "movement_report", label: "Movement Report Ready" },
  ],
};

export default function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettings[]>([]);
  const [loading, setLoading] = useState(true);
  const [testEmail, setTestEmail] = useState("");
  const [selectedEventType, setSelectedEventType] = useState<NotificationEventType>("receipt_assigned");
  const [sendingTest, setSendingTest] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user._id || user.loginId;

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/notification-settings/${userId}`);
      const data = await response.json();
      setSettings(data);
    } catch (error) {
      console.error("Error fetching settings:", error);
      toast.error("Failed to fetch notification settings");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSetting = async (eventType: NotificationEventType, enabled: boolean) => {
    try {
      const response = await fetch(`/api/notification-settings/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType, enabled }),
      });

      if (!response.ok) {
        throw new Error("Failed to update setting");
      }

      const updated = await response.json();

      setSettings((prev) => {
        const index = prev.findIndex((s) => s.eventType === eventType);
        if (index >= 0) {
          const newSettings = [...prev];
          newSettings[index] = updated;
          return newSettings;
        }
        return [...prev, updated];
      });

      toast.success(`${eventType} notifications ${enabled ? "enabled" : "disabled"}`);
    } catch (error) {
      console.error("Error updating setting:", error);
      toast.error("Failed to update setting");
    }
  };

  const handleSendTestNotification = async () => {
    if (!testEmail.trim()) {
      toast.error("Please enter an email address");
      return;
    }

    try {
      setSendingTest(true);
      const response = await fetch("/api/notifications/send-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientEmail: testEmail,
          eventType: selectedEventType,
        }),
      });

      const data = await response.json();

      if (data.sent) {
        toast.success("Test notification sent successfully!");
        setTestEmail("");
      } else {
        toast.error("Failed to send test notification");
      }
    } catch (error) {
      console.error("Error sending test notification:", error);
      toast.error("Failed to send test notification");
    } finally {
      setSendingTest(false);
    }
  };

  const getSetting = (eventType: string): NotificationSettings | undefined => {
    return settings.find((s) => s.eventType === eventType);
  };

  const isEnabled = (eventType: string): boolean => {
    const setting = getSetting(eventType);
    return setting ? setting.enabled : true; // Default to enabled
  };

  if (loading) {
    return <div className="text-center py-12">Loading settings...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-primary mb-2 flex items-center gap-2">
          <Bell className="w-8 h-8" />
          Notification Settings
        </h1>
        <p className="text-muted-foreground">
          Manage which email notifications you receive and test your configuration
        </p>
      </div>

      {/* Test Notification Section */}
      <div className="bg-white rounded-lg border border-border p-6">
        <h2 className="text-lg font-semibold text-primary mb-4 flex items-center gap-2">
          <Send className="w-5 h-5" />
          Send Test Notification
        </h2>
        <p className="text-muted-foreground mb-4">
          Send a test notification to verify your email configuration is working correctly.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email Address</label>
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="test@example.com"
              className="w-full px-3 py-2 border border-border rounded-md text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Notification Type</label>
            <select
              value={selectedEventType}
              onChange={(e) => setSelectedEventType(e.target.value as NotificationEventType)}
              className="w-full px-3 py-2 border border-border rounded-md text-sm"
            >
              <option value="receipt_assigned">Receipt Assigned</option>
              <option value="delivery_assigned">Delivery Assigned</option>
              <option value="stock_low">Stock Low</option>
              <option value="account_created">Account Created</option>
              <option value="daily_summary">Daily Summary</option>
            </select>
          </div>

          <button
            onClick={handleSendTestNotification}
            disabled={sendingTest}
            className="w-full bg-primary text-white py-2 px-4 rounded-md font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {sendingTest ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Send Test Email
              </>
            )}
          </button>
        </div>
      </div>

      {/* Notification Categories */}
      <div className="space-y-4">
        {Object.entries(notificationCategories).map(([category, items]) => (
          <div key={category} className="bg-white rounded-lg border border-border p-6">
            <h2 className="text-lg font-semibold text-primary mb-4">{category}</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition"
                >
                  <label className="flex items-center gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={isEnabled(item.id)}
                      onChange={(e) =>
                        handleToggleSetting(item.id as NotificationEventType, e.target.checked)
                      }
                      className="w-4 h-4 rounded border-border cursor-pointer"
                    />
                    <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  </label>
                  <span className="text-xs px-2 py-1 rounded-full" style={{
                    backgroundColor: isEnabled(item.id) ? "#dcfce7" : "#fee2e2",
                    color: isEnabled(item.id) ? "#166534" : "#991b1b",
                  }}>
                    {isEnabled(item.id) ? "Enabled" : "Disabled"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Configuration Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">ℹ️ Email Configuration</h3>
        <p className="text-sm text-blue-800 mb-3">
          For email notifications to work, the system administrator must configure the following
          environment variables:
        </p>
        <ul className="text-sm text-blue-800 space-y-1 font-mono bg-blue-100 p-3 rounded">
          <li>MAIL_SERVICE (e.g., gmail)</li>
          <li>MAIL_HOST (e.g., smtp.gmail.com)</li>
          <li>MAIL_PORT (e.g., 587)</li>
          <li>MAIL_USER (your email)</li>
          <li>MAIL_PASSWORD (app password)</li>
          <li>MAIL_FROM_NAME (Display name)</li>
        </ul>
        <p className="text-sm text-blue-800 mt-3">
          See the <code className="bg-blue-100 px-2 py-1 rounded">.env.example</code> file for
          detailed configuration instructions.
        </p>
      </div>
    </div>
  );
}
