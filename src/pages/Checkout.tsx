import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Layout } from '@/components/layout/Layout';
import { useCart } from '@/contexts/CartContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const Checkout = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    deliveryMethod: 'pickup',
    paymentMethod: 'cash_on_delivery' as 'cash_on_delivery' | 'card' | 'swish',
    notes: '',
  });

  const deliveryFee = formData.deliveryMethod === 'delivery' ? 50 : formData.deliveryMethod === 'posted' ? 80 : 0;
  const finalTotal = totalPrice + deliveryFee;

  const getName = (item: typeof items[0]) => {
    switch (i18n.language) {
      case 'sv': return item.product.name_sv;
      case 'fr': return item.product.name_fr;
      default: return item.product.name_en;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setLoading(true);
    try {
      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          customer_name: formData.name,
          customer_email: formData.email,
          customer_phone: formData.phone,
          delivery_address: formData.address || null,
          delivery_method: formData.deliveryMethod,
          payment_method: formData.paymentMethod,
          total_amount: finalTotal,
          notes: formData.notes || null,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Create order items
      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        product_name: getName(item),
        quantity: item.quantity,
        unit_price: item.product.price,
        subtotal: item.product.price * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      clearCart();
      setOrderPlaced(true);
    } catch (error) {
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !orderPlaced) {
    navigate('/cart');
    return null;
  }

  if (orderPlaced) {
    return (
      <Layout>
        <section className="section-padding min-h-[60vh] flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md"
          >
            <div className="w-20 h-20 rounded-full bg-secondary/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-10 w-10 text-secondary" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-4">
              {t('checkout.orderSuccess')}
            </h1>
            <p className="text-muted-foreground mb-8">
              {t('checkout.orderConfirmation')}
            </p>
            <Link to="/">
              <Button className="btn-primary">{t('checkout.backToHome')}</Button>
            </Link>
          </motion.div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="section-padding">
        <div className="container-app">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-display font-bold mb-8"
          >
            {t('checkout.title')}
          </motion.h1>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Checkout Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Customer Info */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card-african p-6"
                >
                  <h2 className="font-display font-semibold text-xl mb-4">
                    {t('checkout.customerInfo')}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">{t('checkout.name')}</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">{t('checkout.email')}</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">{t('checkout.phone')}</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="address">{t('checkout.address')}</Label>
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      />
                    </div>
                  </div>
                </motion.div>

                {/* Delivery Method */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="card-african p-6"
                >
                  <h2 className="font-display font-semibold text-xl mb-4">
                    {t('checkout.deliveryMethod')}
                  </h2>
                  <RadioGroup
                    value={formData.deliveryMethod}
                    onValueChange={(value) => setFormData({ ...formData, deliveryMethod: value })}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="pickup" id="pickup" />
                      <Label htmlFor="pickup">{t('checkout.pickup')}</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="delivery" id="delivery" />
                      <Label htmlFor="delivery">{t('checkout.delivery')}</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="posted" id="posted" />
                      <Label htmlFor="posted">{t('checkout.posted')}</Label>
                    </div>
                  </RadioGroup>
                </motion.div>

                {/* Payment Method */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="card-african p-6"
                >
                  <h2 className="font-display font-semibold text-xl mb-4">
                    {t('checkout.paymentMethod')}
                  </h2>
                  <RadioGroup
                    value={formData.paymentMethod}
                    onValueChange={(value) => setFormData({ ...formData, paymentMethod: value as 'cash_on_delivery' | 'card' | 'swish' })}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="cash_on_delivery" id="cod" />
                      <Label htmlFor="cod">{t('checkout.cashOnDelivery')}</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="card" id="card" />
                      <Label htmlFor="card">{t('checkout.card')}</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="swish" id="swish" />
                      <Label htmlFor="swish">{t('checkout.swish')}</Label>
                    </div>
                  </RadioGroup>
                </motion.div>

                {/* Notes */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="card-african p-6"
                >
                  <Label htmlFor="notes">{t('checkout.notes')}</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                  />
                </motion.div>
              </div>

              {/* Order Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="card-african p-6 h-fit lg:sticky lg:top-24"
              >
                <h2 className="font-display font-semibold text-xl mb-4">
                  Order Summary
                </h2>
                <div className="space-y-3 mb-6">
                  {items.map((item) => (
                    <div key={item.product.id} className="flex justify-between text-sm">
                      <span>{getName(item)} x{item.quantity}</span>
                      <span>{(item.product.price * item.quantity).toFixed(2)} {t('common.sek')}</span>
                    </div>
                  ))}
                  <div className="border-t pt-3 flex justify-between">
                    <span className="text-muted-foreground">{t('cart.subtotal')}</span>
                    <span>{totalPrice.toFixed(2)} {t('common.sek')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('cart.delivery')}</span>
                    <span>{deliveryFee.toFixed(2)} {t('common.sek')}</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between">
                    <span className="font-semibold">{t('cart.total')}</span>
                    <span className="font-bold text-xl text-primary">
                      {finalTotal.toFixed(2)} {t('common.sek')}
                    </span>
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary"
                >
                  {loading ? '...' : t('checkout.placeOrder')}
                </Button>
              </motion.div>
            </div>
          </form>
        </div>
      </section>
    </Layout>
  );
};

export default Checkout;
