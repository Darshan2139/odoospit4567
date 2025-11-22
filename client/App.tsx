import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Operations from "./pages/Operations";
import ReceiptList from "./pages/ReceiptList";
import ReceiptDetails from "./pages/ReceiptDetails";
import DeliveryList from "./pages/DeliveryList";
import DeliveryDetails from "./pages/DeliveryDetails";
import Stock from "./pages/Stock";
import StockAdjustment from "./pages/StockAdjustment";
import ProductMaster from "./pages/ProductMaster";
import MoveHistory from "./pages/MoveHistory";
import Settings from "./pages/Settings";
import NotificationHistory from "./pages/NotificationHistory";
import NotificationSettings from "./pages/NotificationSettings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/operations" element={<Operations />} />
          <Route path="/receipts" element={<ReceiptList />} />
          <Route path="/receipts/:id" element={<ReceiptDetails />} />
          <Route path="/deliveries" element={<DeliveryList />} />
          <Route path="/deliveries/:id" element={<DeliveryDetails />} />
          <Route path="/stock" element={<Stock />} />
          <Route path="/stock-adjustment" element={<StockAdjustment />} />
          <Route path="/products" element={<ProductMaster />} />
          <Route path="/move-history" element={<MoveHistory />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/notification-history" element={<NotificationHistory />} />
          <Route path="/notification-settings" element={<NotificationSettings />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

createRoot(document.getElementById("root")!).render(<App />);
