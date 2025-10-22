import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { CartProvider } from "@/lib/cart-context";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Checkout from "@/pages/checkout";
import OrderConfirmation from "@/pages/order-confirmation";
import AdminLogin from "@/pages/admin-login";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminProducts from "@/pages/admin-products";
import AdminOrders from "@/pages/admin-orders";
import AdminPayment from "@/pages/admin-payment";

function ProtectedAdminRoute({ component: Component }: { component: React.ComponentType }) {
  // Check if user has session from backend
  const { data: authCheck, isLoading } = useQuery({
    queryKey: ["/api/admin/check"],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Show nothing while checking authentication
  if (isLoading) {
    return null;
  }
  
  // Redirect to login if not authenticated
  if (!authCheck?.success) {
    return <Redirect to="/admin/login" />;
  }
  
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/order-confirmation/:orderId" component={OrderConfirmation} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin">
        {() => <ProtectedAdminRoute component={AdminDashboard} />}
      </Route>
      <Route path="/admin/products">
        {() => <ProtectedAdminRoute component={AdminProducts} />}
      </Route>
      <Route path="/admin/orders">
        {() => <ProtectedAdminRoute component={AdminOrders} />}
      </Route>
      <Route path="/admin/payment">
        {() => <ProtectedAdminRoute component={AdminPayment} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <CartProvider>
            <Toaster />
            <Router />
          </CartProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
