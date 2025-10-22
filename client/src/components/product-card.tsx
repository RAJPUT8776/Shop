import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import type { Product } from "@shared/schema";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/hooks/use-toast";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const { toast } = useToast();

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    
    const maxQuantity = Math.min(quantity, product.stock);
    addItem(product, maxQuantity);
    
    toast({
      title: "Added to cart",
      description: `${maxQuantity}x ${product.name} added to your cart.`,
    });
    
    setQuantity(1);
  };

  return (
    <Card className="overflow-hidden hover-elevate transition-all duration-200 flex flex-col h-full">
      <div className="relative aspect-square overflow-hidden bg-muted">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <ShoppingCart className="w-16 h-16" />
          </div>
        )}
        <div className="absolute top-3 right-3">
          {isOutOfStock ? (
            <Badge variant="destructive" data-testid={`badge-stock-${product.id}`}>
              Out of Stock
            </Badge>
          ) : isLowStock ? (
            <Badge variant="secondary" className="bg-chart-4 text-white" data-testid={`badge-stock-${product.id}`}>
              Low Stock
            </Badge>
          ) : (
            <Badge variant="secondary" className="bg-chart-3 text-white" data-testid={`badge-stock-${product.id}`}>
              In Stock
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="p-6 flex-1 flex flex-col">
        <div className="mb-2">
          <Badge variant="outline" className="text-xs" data-testid={`badge-category-${product.id}`}>
            {product.category}
          </Badge>
        </div>
        <h3 className="font-semibold text-xl mb-2 line-clamp-2" data-testid={`text-product-name-${product.id}`}>
          {product.name}
        </h3>
        {product.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {product.description}
          </p>
        )}
        <div className="mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono" data-testid={`text-price-${product.id}`}>
              ₹{Number(product.price).toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1" data-testid={`text-stock-${product.id}`}>
            {product.stock} available
          </p>
        </div>
      </CardContent>

      <CardFooter className="p-6 pt-0 flex gap-2">
        <div className="flex items-center border rounded-md">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-r-none"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={isOutOfStock}
            data-testid={`button-decrease-${product.id}`}
          >
            <Minus className="h-4 w-4" />
          </Button>
          <input
            type="number"
            min="1"
            max={product.stock}
            value={quantity}
            onChange={(e) => {
              const val = parseInt(e.target.value) || 1;
              setQuantity(Math.min(Math.max(1, val), product.stock));
            }}
            className="w-12 text-center border-x bg-transparent text-sm focus:outline-none"
            disabled={isOutOfStock}
            data-testid={`input-quantity-${product.id}`}
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-l-none"
            onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
            disabled={isOutOfStock}
            data-testid={`button-increase-${product.id}`}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <Button
          className="flex-1"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          data-testid={`button-add-to-cart-${product.id}`}
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
