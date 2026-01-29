import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ShoppingCart, Flame, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import { Product } from '@/types';
import { toast } from 'sonner';

// Local fallback product images (used when a product doesn't have an image_url)
import spices from '@/assets/ingredients/spices.svg';
import driedCatfish from '@/assets/ingredients/dried-catfish.svg';
import yam from '@/assets/ingredients/yam.svg';
import cassava from '@/assets/ingredients/cassava.svg';
import ugwu from '@/assets/ingredients/ugwu.svg';
import bitterleaf from '@/assets/ingredients/bitterleaf.svg';
import garriBucket from '@/assets/ingredients/garri-bucket.svg';
import yamPowder from '@/assets/ingredients/yam-powder.svg';

const productImages: Record<string, string> = {
  // If your Supabase products use different names, add them here.
  'Jollof Rice': spices,
  'Egusi Soup': ugwu,
  'Suya Skewers': driedCatfish,
  'Plantain Chips': garriBucket,

  // Generic grocery fallbacks
  'Spices': spices,
  'Dried Catfish': driedCatfish,
  'Yam Tubers': yam,
  'Cassava': cassava,
  'Pumpkin Leaves (Ugwu)': ugwu,
  'Bitterleaf': bitterleaf,
  'Garri': garriBucket,
  'Yam Powder': yamPowder,
};

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const { t, i18n } = useTranslation();
  const { addItem } = useCart();

  const getName = () => {
    switch (i18n.language) {
      case 'sv': return product.name_sv;
      case 'fr': return product.name_fr;
      default: return product.name_en;
    }
  };

  const getDescription = () => {
    switch (i18n.language) {
      case 'sv': return product.description_sv;
      case 'fr': return product.description_fr;
      default: return product.description_en;
    }
  };

  const handleAddToCart = () => {
    addItem(product);
    toast.success(`${getName()} ${t('products.addToCart')}`);
  };

  const imageUrl = product.image_url || productImages[product.name_en] || '/placeholder.svg';

  return (
    <Card className="card-african group">
      <div className="relative aspect-square overflow-hidden">
        <img
          src={imageUrl}
          alt={getName()}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {product.is_spicy && (
            <Badge className="bg-destructive text-destructive-foreground">
              <Flame className="h-3 w-3 mr-1" />
              {t('products.spicy')}
            </Badge>
          )}
          {product.is_vegetarian && (
            <Badge className="bg-secondary text-secondary-foreground">
              <Leaf className="h-3 w-3 mr-1" />
              {t('products.vegetarian')}
            </Badge>
          )}
        </div>
      </div>
      <CardContent className="p-4">
        <h3 className="font-display font-semibold text-lg mb-1">{getName()}</h3>
        <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
          {getDescription()}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-primary">
            {product.price.toFixed(2)} {t('common.sek')}
          </span>
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={!product.is_available}
              className="btn-primary"
            >
              <ShoppingCart className="h-4 w-4 mr-1" />
              {product.is_available ? t('products.addToCart') : t('products.outOfStock')}
            </Button>
          </motion.div>
        </div>
      </CardContent>
    </Card>
  );
};
