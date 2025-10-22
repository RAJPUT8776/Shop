import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Upload, ShoppingCart } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { PaymentSettings } from "@shared/schema";

const checkoutFormSchema = z.object({
  email: z.string().email("Invalid email address"),
  discordUsername: z.string().min(2, "Discord username must be at least 2 characters"),
  paymentScreenshot: z.instanceof(File).optional(),
});

type CheckoutFormData = z.infer<typeof checkoutFormSchema>;

export default function Checkout() {
  const { items, getTotalPrice, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string>("");

  const { data: paymentSettings } = useQuery<PaymentSettings>({
    queryKey: ["/api/payment-settings"],
  });

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      email: "",
      discordUsername: "",
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: CheckoutFormData) => {
      const formData = new FormData();
      formData.append("email", data.email);
      formData.append("discordUsername", data.discordUsername);
      formData.append("totalAmount", getTotalPrice().toString());
      formData.append("items", JSON.stringify(items.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        productPrice: item.product.price,
        quantity: item.quantity,
      }))));
      
      if (screenshot) {
        formData.append("paymentScreenshot", screenshot);
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to create order");
      }

      return response.json();
    },
    onSuccess: (data) => {
      clearCart();
      setLocation(`/order-confirmation/${data.id}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshot(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: CheckoutFormData) => {
    if (!screenshot) {
      toast({
        title: "Screenshot required",
        description: "Please upload a payment screenshot before submitting.",
        variant: "destructive",
      });
      return;
    }
    createOrderMutation.mutate(data);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6 text-center">
              <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="font-semibold text-xl mb-2">Your cart is empty</h2>
              <p className="text-muted-foreground mb-6">
                Add some products before checking out.
              </p>
              <Button onClick={() => setLocation("/")} data-testid="button-back-to-shop">
                Back to Shop
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 py-12">
        <div className="container px-4 md:px-6 max-w-6xl mx-auto">
          <h1 className="font-display font-bold text-3xl md:text-4xl mb-8">Checkout</h1>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Checkout Form */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>
                    We'll send your products to this email
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email Address</FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                placeholder="your.email@example.com"
                                {...field}
                                data-testid="input-email"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="discordUsername"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Discord Username</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="YourUsername#0000"
                                {...field}
                                data-testid="input-discord-username"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </form>
                  </Form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Information</CardTitle>
                  <CardDescription>
                    Complete your payment using UPI
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {paymentSettings ? (
                    <>
                      <div className="flex flex-col items-center gap-4 p-6 bg-muted rounded-lg">
                        {paymentSettings.qrCodeUrl ? (
                          <img
                            src={paymentSettings.qrCodeUrl}
                            alt="UPI QR Code"
                            className="w-64 h-64 object-contain border rounded-md bg-white"
                            data-testid="img-qr-code"
                          />
                        ) : (
                          <div className="w-64 h-64 bg-muted-foreground/10 rounded-md flex items-center justify-center">
                            <p className="text-muted-foreground">QR Code not available</p>
                          </div>
                        )}
                        <div className="text-center space-y-2">
                          <Label>UPI ID</Label>
                          <div className="flex items-center gap-2">
                            <code className="px-3 py-2 bg-background rounded-md font-mono text-sm" data-testid="text-upi-id">
                              {paymentSettings.upiId}
                            </code>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                navigator.clipboard.writeText(paymentSettings.upiId);
                                toast({
                                  title: "Copied!",
                                  description: "UPI ID copied to clipboard",
                                });
                              }}
                              data-testid="button-copy-upi"
                            >
                              Copy
                            </Button>
                          </div>
                        </div>
                        {paymentSettings.instructions && (
                          <p className="text-sm text-muted-foreground text-center">
                            {paymentSettings.instructions}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="payment-screenshot">Upload Payment Screenshot *</Label>
                        <div className="border-2 border-dashed rounded-lg p-6 text-center hover-elevate transition-all cursor-pointer">
                          <input
                            id="payment-screenshot"
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                            data-testid="input-screenshot"
                          />
                          <label htmlFor="payment-screenshot" className="cursor-pointer">
                            {screenshotPreview ? (
                              <img
                                src={screenshotPreview}
                                alt="Payment screenshot preview"
                                className="max-h-48 mx-auto rounded-md"
                              />
                            ) : (
                              <div className="space-y-2">
                                <Upload className="h-12 w-12 text-muted-foreground mx-auto" />
                                <p className="text-sm font-medium">Click to upload screenshot</p>
                                <p className="text-xs text-muted-foreground">
                                  PNG, JPG up to 10MB
                                </p>
                              </div>
                            )}
                          </label>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-center text-muted-foreground">Loading payment information...</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="sticky top-20">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div key={item.product.id} className="flex justify-between text-sm">
                        <div className="flex-1">
                          <p className="font-medium line-clamp-1">{item.product.name}</p>
                          <p className="text-muted-foreground text-xs">
                            Qty: {item.quantity} × ₹{Number(item.product.price).toFixed(2)}
                          </p>
                        </div>
                        <p className="font-medium font-mono">
                          ₹{(Number(item.product.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-lg">Total</span>
                    <span className="text-2xl font-bold font-mono" data-testid="text-checkout-total">
                      ₹{getTotalPrice().toFixed(2)}
                    </span>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={form.handleSubmit(onSubmit)}
                    disabled={createOrderMutation.isPending}
                    data-testid="button-submit-order"
                  >
                    {createOrderMutation.isPending ? "Submitting..." : "Submit Order"}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    By placing your order, you agree to our terms and conditions
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
