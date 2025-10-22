import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Order } from "@shared/schema";

export default function OrderConfirmation() {
  const [, params] = useRoute("/order-confirmation/:orderId");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const orderId = params?.orderId;

  const { data: order, isLoading } = useQuery<Order>({
    queryKey: ["/api/orders", orderId],
    enabled: !!orderId,
  });

  const submitFeedbackMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/feedback", {
        orderId,
        discordUsername: order?.discordUsername,
        rating,
        comment: comment.trim() || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
      setFeedbackSubmitted(true);
      toast({
        title: "Thank you!",
        description: "Your feedback has been submitted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6 text-center">
              <h2 className="font-semibold text-xl mb-2">Order not found</h2>
              <p className="text-muted-foreground mb-6">
                We couldn't find this order. Please check your email for order confirmation.
              </p>
              <Button onClick={() => setLocation("/")} data-testid="button-back-home">
                Back to Home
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
        <div className="container px-4 md:px-6 max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-chart-3/10 mb-6">
              <CheckCircle2 className="h-12 w-12 text-chart-3" />
            </div>
            <h1 className="font-display font-bold text-3xl md:text-4xl mb-4">
              Order Submitted Successfully!
            </h1>
            <p className="text-lg text-muted-foreground">
              Your order is being reviewed by our team
            </p>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
              <CardDescription>
                Order ID: <code className="font-mono" data-testid="text-order-id">{order.id}</code>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium" data-testid="text-order-email">{order.email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Discord Username</Label>
                  <p className="font-medium" data-testid="text-order-discord">{order.discordUsername}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Total Amount</Label>
                  <p className="font-medium font-mono" data-testid="text-order-amount">
                    ₹{Number(order.totalAmount).toFixed(2)}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p className="font-medium capitalize" data-testid="text-order-status">{order.status}</p>
                </div>
              </div>

              <Separator />

              <div className="bg-muted/50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">What happens next?</h3>
                <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                  <li>Our team will verify your payment screenshot</li>
                  <li>Once confirmed, your product codes will be sent to {order.email}</li>
                  <li>This usually takes a few minutes to a few hours</li>
                  <li>Check your email inbox (and spam folder) for the codes</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          {!feedbackSubmitted ? (
            <Card>
              <CardHeader>
                <CardTitle>Share Your Feedback</CardTitle>
                <CardDescription>
                  Help us improve by rating your experience
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Rating</Label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        onClick={() => setRating(value)}
                        className="transition-transform hover:scale-110"
                        data-testid={`button-rating-${value}`}
                      >
                        <Star
                          className={`h-8 w-8 ${
                            value <= rating
                              ? "fill-chart-4 text-chart-4"
                              : "text-muted-foreground/30"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comment">Comment (Optional)</Label>
                  <Textarea
                    id="comment"
                    placeholder="Tell us about your experience..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    data-testid="textarea-feedback-comment"
                  />
                </div>

                <Button
                  className="w-full"
                  onClick={() => submitFeedbackMutation.mutate()}
                  disabled={submitFeedbackMutation.isPending}
                  data-testid="button-submit-feedback"
                >
                  {submitFeedbackMutation.isPending ? "Submitting..." : "Submit Feedback"}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6 text-center">
                <CheckCircle2 className="h-12 w-12 text-chart-3 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">Thank you for your feedback!</h3>
                <p className="text-muted-foreground mb-6">
                  Your feedback helps us serve you better.
                </p>
                <Button onClick={() => setLocation("/")} data-testid="button-continue-shopping">
                  Continue Shopping
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
