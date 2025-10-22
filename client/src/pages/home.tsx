import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Star } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@shared/schema";
import type { Product, Feedback } from "@shared/schema";

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: feedbackList, isLoading: feedbackLoading } = useQuery<Feedback[]>({
    queryKey: ["/api/feedback"],
  });

  const filteredProducts = products?.filter(
    (product) => selectedCategory === "all" || product.category === selectedCategory
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-chart-2/10 py-20 md:py-32">
        <div className="container px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="font-display font-bold text-4xl md:text-6xl lg:text-7xl tracking-tight">
              Premium Discord Products
              <span className="block text-primary mt-2">at Your Fingertips</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Get Discord Nitro, exclusive decorations, VCCs, and premium accounts.
              Secure UPI payments. Instant delivery. Trusted by thousands.
            </p>
            <Button
              size="lg"
              className="text-lg px-8 py-6"
              onClick={() => {
                document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
              }}
              data-testid="button-browse-products"
            >
              Browse Products
            </Button>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-16 md:py-24">
        <div className="container px-4 md:px-6">
          <div className="mb-12">
            <h2 className="font-display font-semibold text-3xl md:text-4xl mb-4 text-center">
              Shop by Category
            </h2>
            <p className="text-center text-muted-foreground mb-8">
              Choose from our wide range of Discord products
            </p>

            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
              <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 h-auto gap-2">
                <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="tab-all">
                  All Products
                </TabsTrigger>
                {PRODUCT_CATEGORIES.map((category) => (
                  <TabsTrigger
                    key={category}
                    value={category}
                    className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    data-testid={`tab-${category.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {category}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i}>
                  <Skeleton className="aspect-square w-full" />
                  <CardContent className="p-6">
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-6 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4 mb-4" />
                    <Skeleton className="h-8 w-24" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredProducts && filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-lg text-muted-foreground">
                No products found in this category.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Feedback Section */}
      {feedbackList && feedbackList.length > 0 && (
        <section className="py-16 md:py-24 bg-muted/30">
          <div className="container px-4 md:px-6">
            <h2 className="font-display font-semibold text-3xl md:text-4xl mb-4 text-center">
              Customer Feedback
            </h2>
            <p className="text-center text-muted-foreground mb-12">
              See what our customers are saying
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {feedbackList.slice(0, 6).map((feedback) => (
                <Card key={feedback.id} className="hover-elevate transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-1 mb-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < feedback.rating
                              ? "fill-chart-4 text-chart-4"
                              : "text-muted-foreground/30"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm mb-4 line-clamp-4">{feedback.comment}</p>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                        {feedback.discordUsername.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{feedback.discordUsername}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(feedback.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t py-12 mt-auto">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-display font-semibold text-lg mb-4">Discord Store</h3>
              <p className="text-sm text-muted-foreground">
                Your trusted marketplace for premium Discord products.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-sm mb-4">Products</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {PRODUCT_CATEGORIES.map((category) => (
                  <li key={category}>
                    <button
                      onClick={() => {
                        setSelectedCategory(category);
                        document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="hover:text-foreground transition-colors"
                    >
                      {category}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-sm mb-4">Payment</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Secure UPI payments accepted
              </p>
              <p className="text-sm text-muted-foreground">
                Fast delivery via email
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Discord Store. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
