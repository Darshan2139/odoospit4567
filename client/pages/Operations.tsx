import PlaceholderPage from "@/components/PlaceholderPage";
import { Package } from "lucide-react";

export default function Operations() {
  return (
    <PlaceholderPage
      title="Operations"
      description="Manage receipts and deliveries. View, create, and track all incoming and outgoing inventory operations."
      icon={<Package className="w-16 h-16 text-primary mx-auto" />}
    />
  );
}
