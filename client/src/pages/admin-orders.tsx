import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Eye, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Order, OrderItem } from "@shared/schema";

type OrderWithItems = Order & { items: OrderItem[] };

export default function AdminOrders() {
  const { toast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: orders, isLoading } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders"],
  });

  const confirmOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return apiRequest("POST", `/api/orders/${orderId}/confirm`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Success",
        description: "Order confirmed and product codes sent via email",
      });
      setDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to confirm order",
        variant: "destructive",
      });
    },
  });

  const cancelOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return apiRequest("POST", `/api/orders/${orderId}/cancel`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Success",
        description: "Order has been cancelled",
      });
      setDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to cancel order",
        variant: "destructive",
      });
    },
  });

  const handleViewOrder = (order: OrderWithItems) => {
    setSelectedOrder(order);
    setDialogOpen(true);
  };

  const handleConfirmOrder = () => {
    if (selectedOrder) {
      confirmOrderMutation.mutate(selectedOrder.id);
    }
  };

  const handleCancelOrder = () => {
    if (selectedOrder) {
      cancelOrderMutation.mutate(selectedOrder.id);
    }
  };

  const style = {
    "--sidebar-width": "16rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties} defaultOpen>
      <div className="flex h-screen w-full">
        <AdminSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-4 border-b bg-background">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              <div>
                <h1 className="font-display font-bold text-3xl mb-2">Orders</h1>
                <p className="text-muted-foreground">
                  Review and confirm customer orders
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Order List</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <p className="text-center py-8 text-muted-foreground">Loading...</p>
                  ) : orders && orders.length > 0 ? (
                    <div className="space-y-3">
                      {orders.map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between p-4 rounded-lg border hover-elevate transition-all"
                          data-testid={`order-${order.id}`}
                        >
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-3">
                              <p className="font-medium">{order.email}</p>
                              <Badge
                                variant={
                                  order.status === "confirmed"
                                    ? "default"
                                    : order.status === "cancelled"
                                    ? "destructive"
                                    : "secondary"
                                }
                              >
                                {order.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Discord: {order.discordUsername} • Order ID: {order.id}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(order.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="font-semibold font-mono text-lg">
                                ₹{Number(order.totalAmount).toFixed(2)}
                              </p>
                            </div>
                            <Button
                              variant="outline"
                              onClick={() => handleViewOrder(order)}
                              data-testid={`button-view-order-${order.id}`}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No orders yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              Review order information and payment screenshot
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Customer Email</Label>
                  <p className="font-medium" data-testid="text-order-detail-email">
                    {selectedOrder.email}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Discord Username</Label>
                  <p className="font-medium">{selectedOrder.discordUsername}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Order ID</Label>
                  <p className="font-medium font-mono text-sm">{selectedOrder.id}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <Badge
                    variant={
                      selectedOrder.status === "confirmed"
                        ? "default"
                        : selectedOrder.status === "cancelled"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {selectedOrder.status}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Order Date</Label>
                  <p className="font-medium">
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Total Amount</Label>
                  <p className="font-medium font-mono text-lg">
                    ₹{Number(selectedOrder.totalAmount).toFixed(2)}
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-3">Order Items</h3>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center p-3 rounded-md bg-muted/50"
                    >
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <p className="font-mono">
                        ₹{(Number(item.productPrice) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-3">Payment Screenshot</h3>
                {selectedOrder.paymentScreenshotUrl ? (
                  <div className="border rounded-lg overflow-hidden">
                    <img
                      src={selectedOrder.paymentScreenshotUrl}
                      alt="Payment screenshot"
                      className="w-full h-auto"
                      data-testid="img-payment-screenshot"
                    />
                  </div>
                ) : (
                  <p className="text-muted-foreground">No screenshot uploaded</p>
                )}
              </div>

              {selectedOrder.status === "pending" && (
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    Close
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleCancelOrder}
                    disabled={cancelOrderMutation.isPending}
                    data-testid="button-cancel-order"
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    {cancelOrderMutation.isPending ? "Cancelling..." : "Cancel Order"}
                  </Button>
                  <Button
                    onClick={handleConfirmOrder}
                    disabled={confirmOrderMutation.isPending}
                    data-testid="button-confirm-order"
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    {confirmOrderMutation.isPending
                      ? "Confirming..."
                      : "Confirm & Send Codes"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
