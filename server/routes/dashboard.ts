import { RequestHandler } from "express";

let operations: Array<any> = [];

export const handleDashboardStats: RequestHandler = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const receipts = operations.filter((op) => op.type === "IN");
    const deliveries = operations.filter((op) => op.type === "OUT");

    const recipientLate = receipts.filter(
      (op) => new Date(op.scheduleDate) < today && op.status !== "Done"
    ).length;

    const deliveryLate = deliveries.filter(
      (op) => new Date(op.scheduleDate) < today && op.status !== "Done"
    ).length;

    const deliveryWaiting = deliveries.filter(
      (op) => op.status === "Waiting"
    ).length;

    const stats = {
      receipts: {
        toReceive: receipts.filter((op) => op.status !== "Done").length,
        lateCount: recipientLate,
        totalOperations: receipts.length,
      },
      deliveries: {
        toDeliver: deliveries.filter((op) => op.status !== "Done").length,
        late: deliveryLate,
        waiting: deliveryWaiting,
        totalOperations: deliveries.length,
      },
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
};
