import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Package, ShoppingBag, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Layout } from '@/components/layout/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Product, Order, NewsletterSubscriber } from '@/types';
import { toast } from 'sonner';

const categories = ['main_dishes', 'sides', 'drinks', 'snacks', 'spices', 'desserts'] as const;

const Admin = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAdmin, loading: authLoading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    name_en: '',
    name_sv: '',
    name_fr: '',
    description_en: '',
    description_sv: '',
    description_fr: '',
    price: '',
    image_url: '',
    category: 'main_dishes' as typeof categories[number],
    is_spicy: false,
    is_vegetarian: false,
    is_available: true,
  });

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/');
      return;
    }
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin, authLoading, navigate]);

  const fetchData = async () => {
    setLoading(true);
    const [productsRes, ordersRes, subscribersRes] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('newsletter_subscribers').select('*').order('subscribed_at', { ascending: false }),
    ]);

    if (productsRes.data) setProducts(productsRes.data as Product[]);
    if (ordersRes.data) setOrders(ordersRes.data as Order[]);
    if (subscribersRes.data) setSubscribers(subscribersRes.data as NewsletterSubscriber[]);
    setLoading(false);
  };

  const resetForm = () => {
    setFormData({
      name_en: '',
      name_sv: '',
      name_fr: '',
      description_en: '',
      description_sv: '',
      description_fr: '',
      price: '',
      image_url: '',
      category: 'main_dishes',
      is_spicy: false,
      is_vegetarian: false,
      is_available: true,
    });
    setEditingProduct(null);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name_en: product.name_en,
      name_sv: product.name_sv,
      name_fr: product.name_fr,
      description_en: product.description_en || '',
      description_sv: product.description_sv || '',
      description_fr: product.description_fr || '',
      price: product.price.toString(),
      image_url: product.image_url || '',
      category: product.category,
      is_spicy: product.is_spicy,
      is_vegetarian: product.is_vegetarian,
      is_available: product.is_available,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const productData = {
      name_en: formData.name_en,
      name_sv: formData.name_sv,
      name_fr: formData.name_fr,
      description_en: formData.description_en || null,
      description_sv: formData.description_sv || null,
      description_fr: formData.description_fr || null,
      price: parseFloat(formData.price),
      image_url: formData.image_url || null,
      category: formData.category,
      is_spicy: formData.is_spicy,
      is_vegetarian: formData.is_vegetarian,
      is_available: formData.is_available,
    };

    try {
      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);
        if (error) throw error;
        toast.success('Product updated successfully');
      } else {
        const { error } = await supabase
          .from('products')
          .insert(productData);
        if (error) throw error;
        toast.success('Product added successfully');
      }
      fetchData();
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Failed to save product');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('admin.confirmDelete'))) return;
    
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      toast.success('Product deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const updateOrderStatus = async (orderId: string, status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled') => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId);
      if (error) throw error;
      toast.success('Order status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update order');
    }
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <div className="section-padding flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </Layout>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <Layout>
      <section className="section-padding">
        <div className="container-app">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-between items-center mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-display font-bold">
              {t('admin.title')}
            </h1>
          </motion.div>

          <Tabs defaultValue="products" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="products" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                {t('admin.products')}
              </TabsTrigger>
              <TabsTrigger value="orders" className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" />
                {t('admin.orders')}
              </TabsTrigger>
              <TabsTrigger value="subscribers" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                {t('admin.subscribers')}
              </TabsTrigger>
            </TabsList>

            {/* Products Tab */}
            <TabsContent value="products">
              <div className="flex justify-end mb-4">
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                  setIsDialogOpen(open);
                  if (!open) resetForm();
                }}>
                  <DialogTrigger asChild>
                    <Button className="btn-primary">
                      <Plus className="h-4 w-4 mr-2" />
                      {t('admin.addProduct')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>
                        {editingProduct ? t('admin.editProduct') : t('admin.addProduct')}
                      </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label>Name (English)</Label>
                          <Input
                            value={formData.name_en}
                            onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                            required
                          />
                        </div>
                        <div>
                          <Label>Name (Swedish)</Label>
                          <Input
                            value={formData.name_sv}
                            onChange={(e) => setFormData({ ...formData, name_sv: e.target.value })}
                            required
                          />
                        </div>
                        <div>
                          <Label>Name (French)</Label>
                          <Input
                            value={formData.name_fr}
                            onChange={(e) => setFormData({ ...formData, name_fr: e.target.value })}
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label>Description (EN)</Label>
                          <Textarea
                            value={formData.description_en}
                            onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                            rows={2}
                          />
                        </div>
                        <div>
                          <Label>Description (SV)</Label>
                          <Textarea
                            value={formData.description_sv}
                            onChange={(e) => setFormData({ ...formData, description_sv: e.target.value })}
                            rows={2}
                          />
                        </div>
                        <div>
                          <Label>Description (FR)</Label>
                          <Textarea
                            value={formData.description_fr}
                            onChange={(e) => setFormData({ ...formData, description_fr: e.target.value })}
                            rows={2}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <Label>Price (SEK)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                            required
                          />
                        </div>
                        <div>
                          <Label>Category</Label>
                          <Select
                            value={formData.category}
                            onValueChange={(value) => setFormData({ ...formData, category: value as typeof categories[number] })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map((cat) => (
                                <SelectItem key={cat} value={cat}>
                                  {t(`products.categories.${cat}`)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={formData.is_spicy}
                            onCheckedChange={(checked) => setFormData({ ...formData, is_spicy: checked })}
                          />
                          <Label>Spicy</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={formData.is_vegetarian}
                            onCheckedChange={(checked) => setFormData({ ...formData, is_vegetarian: checked })}
                          />
                          <Label>Vegetarian</Label>
                        </div>
                      </div>
                      <div>
                        <Label>Image URL</Label>
                        <Input
                          value={formData.image_url}
                          onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                          placeholder="https://..."
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={formData.is_available}
                          onCheckedChange={(checked) => setFormData({ ...formData, is_available: checked })}
                        />
                        <Label>Available</Label>
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit" className="btn-primary">
                          {t('admin.save')}
                        </Button>
                        <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                          {t('admin.cancel')}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="space-y-4">
                {products.map((product) => (
                  <div key={product.id} className="card-african p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      <img
                        src={product.image_url || '/placeholder.svg'}
                        alt={product.name_en}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{product.name_en}</h3>
                      <p className="text-sm text-muted-foreground">
                        {product.price.toFixed(2)} SEK • {t(`products.categories.${product.category}`)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(product)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(product.id)} className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Orders Tab */}
            <TabsContent value="orders">
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="card-african p-4">
                    <div className="flex flex-col sm:flex-row justify-between gap-4 mb-2">
                      <div>
                        <h3 className="font-semibold">{order.customer_name}</h3>
                        <p className="text-sm text-muted-foreground">{order.customer_email}</p>
                        <p className="text-sm text-muted-foreground">{order.customer_phone}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{order.total_amount.toFixed(2)} SEK</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <span className="text-sm">
                        Payment: {order.payment_method} | Delivery: {order.delivery_method}
                      </span>
                      <Select
                        value={order.status}
                        onValueChange={(value: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled') => updateOrderStatus(order.id, value)}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="preparing">Preparing</SelectItem>
                          <SelectItem value="ready">Ready</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No orders yet</p>
                )}
              </div>
            </TabsContent>

            {/* Subscribers Tab */}
            <TabsContent value="subscribers">
              <div className="space-y-2">
                {subscribers.map((sub) => (
                  <div key={sub.id} className="card-african p-4 flex justify-between items-center">
                    <span>{sub.email}</span>
                    <span className="text-sm text-muted-foreground">
                      {new Date(sub.subscribed_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
                {subscribers.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No subscribers yet</p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </Layout>
  );
};

export default Admin;
