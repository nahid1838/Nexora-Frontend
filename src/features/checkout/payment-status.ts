export type Receipt = {
  orderId: string;
  status: "Pending" | "Completed" | "Failed" | "Cancelled" | "On hold";
  paymentStatus: "Pending" | "Paid" | "Failed" | "Cancelled" | "Review";
  canResume: boolean;
  paidAt: string | null;
  total: number;
  items: { productId: string; title: string; amount: number }[];
};

// A return URL is only a navigation hint. Require matching server states.
export function paymentView(order: Pick<Receipt, "status" | "paymentStatus" | "paidAt"> & { canResume?: boolean }) {
  const { status, paymentStatus } = order;
  if (status === "Completed" && paymentStatus === "Paid" && order.paidAt) return "success";
  if (status === "Failed" && paymentStatus === "Failed") return "failed";
  if (status === "Cancelled" && paymentStatus === "Cancelled") return "cancelled";
  if (status === "Pending" && paymentStatus === "Pending") return order.canResume ? "open" : "pending";
  return "review";
}
