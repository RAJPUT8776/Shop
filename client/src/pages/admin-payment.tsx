import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { PaymentSettings } from "@shared/schema";

export default function AdminPayment() {
  const { toast } = useToast();
  const [upiId, setUpiId] = useState("");
  const [instructions, setInstructions] = useState("");
  const [qrCodeFile, setQrCodeFile] = useState<File | null>(null);
  const [qrCodePreview, setQrCodePreview] = useState("");

  const { data: paymentSettings, isLoading } = useQuery<PaymentSettings>({
    queryKey: ["/api/payment-settings"],
  });

  useEffect(() => {
    if (paymentSettings) {
      setUpiId(paymentSettings.upiId);
      setInstructions(paymentSettings.instructions || "");
      setQrCodePreview(paymentSettings.qrCodeUrl || "");
    }
  }, [paymentSettings]);

  const updateSettingsMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append("upiId", upiId);
      formData.append("instructions", instructions);
      if (qrCodeFile) {
        formData.append("qrCode", qrCodeFile);
      }

      const response = await fetch("/api/payment-settings", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to update settings");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payment-settings"] });
      toast({
        title: "Success",
        description: "Payment settings updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update payment settings",
        variant: "destructive",
      });
    },
  });

  const handleQrCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setQrCodeFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setQrCodePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettingsMutation.mutate();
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
            <div className="max-w-3xl mx-auto space-y-6">
              <div>
                <h1 className="font-display font-bold text-3xl mb-2">Payment Settings</h1>
                <p className="text-muted-foreground">
                  Configure UPI payment details for customers
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>UPI Payment Configuration</CardTitle>
                  <CardDescription>
                    Customers will see these details during checkout
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <p className="text-center py-8 text-muted-foreground">Loading...</p>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="upiId">UPI ID *</Label>
                        <Input
                          id="upiId"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@upi"
                          required
                          data-testid="input-upi-id"
                        />
                        <p className="text-xs text-muted-foreground">
                          Your UPI ID for receiving payments
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="qrCode">QR Code Image</Label>
                        <div className="space-y-4">
                          <Input
                            id="qrCode"
                            type="file"
                            accept="image/*"
                            onChange={handleQrCodeChange}
                            data-testid="input-qr-code"
                          />
                          {qrCodePreview && (
                            <div className="border rounded-lg p-4 bg-muted/50 flex justify-center">
                              <img
                                src={qrCodePreview}
                                alt="QR Code preview"
                                className="max-w-xs max-h-64 object-contain"
                                data-testid="img-qr-preview"
                              />
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Upload a QR code for UPI payments
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="instructions">Payment Instructions</Label>
                        <Textarea
                          id="instructions"
                          value={instructions}
                          onChange={(e) => setInstructions(e.target.value)}
                          placeholder="Enter payment instructions for customers..."
                          rows={4}
                          data-testid="textarea-instructions"
                        />
                        <p className="text-xs text-muted-foreground">
                          Additional instructions shown to customers during checkout
                        </p>
                      </div>

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={updateSettingsMutation.isPending}
                        data-testid="button-save-settings"
                      >
                        {updateSettingsMutation.isPending
                          ? "Saving..."
                          : "Save Payment Settings"}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
