/**
 * @file OrderPage.tsx
 * @description
 * Premium ordering experience for Aura.
 *
 * This page provides an elegant, restaurant-style interface for customers
 * to browse the menu and place orders. The design emphasizes product quality
 * and creates an immersive dining experience.
 *
 * Features:
 * - Full-width hero section with category navigation
 * - Large, elegant product cards with prominent imagery
 * - Smooth category filtering
 * - Minimalist cart experience
 * - Responsive design for all devices
 */

import React, { useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Badge,
  Button,
  Divider,
  Drawer,
  Empty,
  Grid,
  Input,
  List,
  Modal,
  Select,
  Space,
  Spin,
  Typography
} from 'antd';
import {
  ShoppingCartOutlined,
  PlusOutlined,
  MinusOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  UnorderedListOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { Product, Order } from '../api/types';
import { fetchCategories, fetchProducts, fetchTables, createOrder, type CreateOrderPayload } from '../api/endpoints';
import { useTheme } from '../contexts/ThemeContext';
import PublicNavbar from '../components/PublicNavbar';
import auraImage from '../assets/smartcafe.png';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
// Fixed dimensions for product cards
const PRODUCT_CARD_IMAGE_HEIGHT = 'auto';
const { useBreakpoint } = Grid;

function centsToEur(cents: number) {
  return (cents / 100).toFixed(2).replace('.', ',');
}

type CartItem = {
  product: Product;
  qty: number;
};

export default function OrderPage() {
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const menuSectionRef = useRef<HTMLDivElement>(null);
  const { colors, isDark } = useTheme();
  
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const categoriesQ = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  const productsQ = useQuery({
    queryKey: ['products', selectedCategoryId],
    queryFn: () => fetchProducts(selectedCategoryId || undefined)
  });
  const tablesQ = useQuery({ 
    queryKey: ['tables', 'active'], 
    queryFn: () => fetchTables(true) 
  });

  const categories = categoriesQ.data || [];
  const products = (productsQ.data || []).filter((p) => p.isAvailable);
  const tables = tablesQ.data || [];

  // Auto-select first category
  useMemo(() => {
    if (!selectedCategoryId && categories.length > 0) {
      setSelectedCategoryId(categories[0]._id);
    }
  }, [categories, selectedCategoryId]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c._id === selectedCategoryId),
    [categories, selectedCategoryId]
  );

  const orderMutation = useMutation({
    mutationFn: (payload: CreateOrderPayload) => createOrder(payload),
    onSuccess: (order) => {
      // Save to local tracking store
      import('../utils/trackingStore').then(({ addOrderToHistory }) => {
        addOrderToHistory({
          _id: order._id,
          tableName: order.tableName || '',
          totalCents: cartTotal,
          itemsCount: cartCount,
          status: order.status || 'NEW',
          createdAt: order.createdAt || new Date().toISOString()
        });
      });
      
      setCreatedOrder(order);
      setCart([]);
      setSelectedTableId(null);
      setNote('');
      setCartOpen(false);
    }
  });

  // Cart helpers
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.product._id !== productId));
    } else {
      setCart((prev) =>
        prev.map((item) => (item.product._id === productId ? { ...item, qty } : item))
      );
    }
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  };

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.priceCents * item.qty, 0),
    [cart]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);

  const handleSubmitOrder = () => {
    if (!selectedTableId) {
      Modal.warning({ 
        title: 'Table requise', 
        content: 'Veuillez sélectionner votre table.',
        okButtonProps: { style: { background: colors.primary } }
      });
      return;
    }
    if (cart.length === 0) {
      return;
    }

    orderMutation.mutate({
      tableId: selectedTableId,
      note: note.trim() || undefined,
      items: cart.map((item) => ({ productId: item.product._id, qty: item.qty }))
    });
  };

  const scrollToMenu = () => {
    menuSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const isLoading = categoriesQ.isLoading || productsQ.isLoading || tablesQ.isLoading;
  const error = categoriesQ.error || productsQ.error || tablesQ.error;

  // Order confirmation screen
  if (createdOrder) {
    return (
      <div style={{ background: isDark ? colors.background : colors.white, minHeight: '100dvh' }}>
        {/* Hero background */}
        <section
          style={{
            height: '40dvh',
            backgroundImage: `url(${auraImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <PublicNavbar variant="transparent" />
          
          {/* Gradient overlay */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '100%',
              background: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 100%)'
            }}
          />
        </section>

        {/* Success card overlapping hero */}
        <div 
          style={{ 
            maxWidth: 560, 
            margin: '0 auto',
            padding: isMobile ? '0 20px' : '0 24px',
            marginTop: isMobile ? -120 : -160,
            position: 'relative',
            zIndex: 10,
            paddingBottom: 60
          }}
        >
          <div
            style={{
              background: colors.white,
              borderRadius: 24,
              boxShadow: '0 16px 48px rgba(0,0,0,0.12)',
              overflow: 'hidden'
            }}
          >
            {/* Success header */}
            <div 
              style={{ 
                padding: isMobile ? '40px 24px' : '56px 40px',
                textAlign: 'center',
                background: colors.background
              }}
            >
              <div 
                style={{ 
                  width: isMobile ? 80 : 96,
                  height: isMobile ? 80 : 96,
                  borderRadius: '50%',
                  background: colors.success,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 24px',
                  boxShadow: '0 8px 24px rgba(45, 106, 79, 0.25)'
                }}
              >
                <CheckCircleOutlined style={{ fontSize: isMobile ? 40 : 48, color: '#FFFFFF' }} />
              </div>
              <Typography.Title 
                level={isMobile ? 3 : 2} 
                style={{ 
                  margin: 0, 
                  marginBottom: 8, 
                  color: colors.text,
                  fontWeight: 300
                }}
              >
                Commande <span style={{ fontWeight: 600 }}>confirmée</span>
              </Typography.Title>
              <Typography.Text style={{ color: colors.textSecondary, fontSize: 16 }}>
                {createdOrder.tableName}
              </Typography.Text>
            </div>

            {/* Order details */}
            <div style={{ padding: isMobile ? '24px' : '32px 40px' }}>
              <Typography.Text 
                style={{ 
                  display: 'block', 
                  marginBottom: 20, 
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  color: colors.primary
                }}
              >
                Récapitulatif
              </Typography.Text>
              
              <List
                dataSource={createdOrder.items}
                split={false}
                renderItem={(item) => (
                  <List.Item style={{ padding: '12px 0', border: 'none' }}>
                    <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Space size={12}>
                        <span 
                          style={{ 
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            background: colors.background,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 13,
                            fontWeight: 600,
                            color: colors.text
                          }}
                        >
                          {item.qty}
                        </span>
                        <Typography.Text style={{ color: colors.text, fontSize: 15 }}>
                          {item.name}
                        </Typography.Text>
                      </Space>
                      <Typography.Text style={{ color: colors.textSecondary }}>
                        {centsToEur(item.unitPriceCents * item.qty)} €
                      </Typography.Text>
                    </div>
                  </List.Item>
                )}
              />
              
              <Divider style={{ margin: '20px 0', borderColor: colors.border }} />
              
              <div 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center'
                }}
              >
                <Typography.Text style={{ fontSize: 16, color: colors.textSecondary }}>
                  Total
                </Typography.Text>
                <Typography.Text 
                  style={{ 
                    fontSize: 28, 
                    fontWeight: 300,
                    color: colors.text
                  }}
                >
                  {centsToEur(createdOrder.totalCents)} <span style={{ fontSize: 18 }}>€</span>
                </Typography.Text>
              </div>

              {createdOrder.note && (
                <div 
                  style={{ 
                    marginTop: 20,
                    padding: 16,
                    background: colors.background,
                    borderRadius: 12
                  }}
                >
                  <Typography.Text style={{ color: colors.textSecondary, fontSize: 14 }}>
                    {createdOrder.note}
                  </Typography.Text>
                </div>
              )}

              <div style={{ marginTop: 32 }}>
                <Button
                  type="primary"
                  size="large"
                  block
                  icon={<UnorderedListOutlined />}
                  onClick={() => navigate(`/my-tracking?tab=orders&orderId=${createdOrder._id}`)}
                  style={{ 
                    height: 56,
                    fontWeight: 600,
                    fontSize: 15,
                    background: isDark ? '#FFFFFF' : colors.text,
                    color: isDark ? colors.background : '#FFFFFF',
                    border: 'none',
                    borderRadius: 12
                  }}
                >
                  Suivre ma commande
                </Button>
                <Button 
                  type="text"
                  size="large"
                  block
                  onClick={() => setCreatedOrder(null)}
                  style={{ 
                    marginTop: 12,
                    height: 48,
                    fontWeight: 500,
                    fontSize: 15,
                    color: colors.textSecondary
                  }}
                >
                  Nouvelle commande
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Cart content component
  const CartContent = () => (
    cart.length === 0 ? (
      <div style={{ padding: isMobile ? 40 : 56, textAlign: 'center' }}>
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: colors.background,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px'
          }}
        >
          <ShoppingCartOutlined style={{ fontSize: 32, color: colors.textLight }} />
        </div>
        <Typography.Title level={4} style={{ margin: 0, marginBottom: 8, fontWeight: 400, color: colors.text }}>
          Votre sélection est vide
        </Typography.Title>
        <Typography.Text style={{ color: colors.textSecondary }}>
          Parcourez notre carte et ajoutez vos coups de cœur
        </Typography.Text>
      </div>
    ) : (
      <>
        {/* Scrollable items */}
        <div style={{ 
          flex: 1, 
          overflowY: 'auto', 
          padding: isMobile ? '0 20px' : '0 32px'
        }}>
          <List
            dataSource={cart}
            split={false}
            renderItem={(item) => (
              <List.Item style={{ padding: '20px 0', borderBottom: `1px solid ${colors.border}` }}>
                <div style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ flex: 1 }}>
                      <Typography.Text strong style={{ fontSize: 16, color: colors.text, display: 'block', marginBottom: 4 }}>
                        {item.product.name}
                      </Typography.Text>
                      <Typography.Text style={{ color: colors.textSecondary, fontSize: 14 }}>
                        {centsToEur(item.product.priceCents)} € l'unité
                      </Typography.Text>
                    </div>
                    <Typography.Text strong style={{ fontSize: 18, color: colors.text }}>
                      {centsToEur(item.product.priceCents * item.qty)} €
                    </Typography.Text>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 0,
                        background: colors.background,
                        borderRadius: 10,
                        padding: 4
                      }}
                    >
                      <Button
                        type="text"
                        icon={<MinusOutlined />}
                        onClick={() => updateQty(item.product._id, item.qty - 1)}
                        style={{ color: colors.text }}
                      />
                      <Typography.Text 
                        strong 
                        style={{ 
                          minWidth: 40, 
                          textAlign: 'center',
                          fontSize: 16,
                          color: colors.text
                        }}
                      >
                        {item.qty}
                      </Typography.Text>
                      <Button
                        type="text"
                        icon={<PlusOutlined />}
                        onClick={() => updateQty(item.product._id, item.qty + 1)}
                        style={{ color: colors.text }}
                      />
                    </div>
                    <Button
                      type="text"
                      icon={<DeleteOutlined />}
                      onClick={() => removeFromCart(item.product._id)}
                      style={{ color: colors.textLight }}
                    />
                  </div>
                </div>
              </List.Item>
            )}
          />
        </div>

        {/* Fixed bottom section */}
        <div style={{ 
          padding: isMobile ? '24px 20px' : '32px', 
          borderTop: `1px solid ${colors.border}`,
          background: isDark ? colors.backgroundWarm : '#FFFFFF'
        }}>
          {/* Total */}
          <div 
            style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 24
            }}
          >
            <Typography.Text style={{ fontSize: 16, color: colors.textSecondary }}>
              Total
            </Typography.Text>
            <Typography.Text 
              style={{ 
                fontSize: 32, 
                fontWeight: 300,
                color: colors.text
              }}
            >
              {centsToEur(cartTotal)} <span style={{ fontSize: 20 }}>€</span>
            </Typography.Text>
          </div>

          <Space direction="vertical" style={{ width: '100%' }} size={16}>
            <div>
              <Typography.Text style={{ color: colors.textSecondary, fontSize: 13, marginBottom: 8, display: 'block' }}>
                Votre table
              </Typography.Text>
              <Select
                placeholder="Sélectionnez votre table"
                value={selectedTableId}
                onChange={(value) => setSelectedTableId(value)}
                options={tables.map((t) => ({ 
                  value: t._id, 
                  label: `${t.name} · ${t.capacity} places` 
                }))}
                style={{ width: '100%' }}
                size="large"
                showSearch
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
              />
            </div>

            <div>
              <Typography.Text style={{ color: colors.textSecondary, fontSize: 13, marginBottom: 8, display: 'block' }}>
                Instructions particulières
              </Typography.Text>
              <Input.TextArea
                placeholder="Allergies, préférences..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                autoSize={{ minRows: 2, maxRows: 3 }}
                style={{ borderColor: colors.border, borderRadius: 10 }}
              />
            </div>

            {orderMutation.error && (
              <Alert
                type="error"
                showIcon
                message={String((orderMutation.error as any)?.message || 'Erreur lors de la commande')}
                style={{ borderRadius: 10 }}
              />
            )}

            <Button
              type="primary"
              size="large"
              block
              onClick={handleSubmitOrder}
              loading={orderMutation.isPending}
              disabled={cart.length === 0 || !selectedTableId}
              style={{ 
                height: 56, 
                fontSize: 16,
                fontWeight: 600,
                background: isDark ? '#FFFFFF' : colors.text,
                color: isDark ? colors.background : '#FFFFFF',
                border: 'none',
                borderRadius: 12,
                marginTop: 8
              }}
            >
              Confirmer la commande
            </Button>
          </Space>
        </div>
      </>
    )
  );

  return (
    <div style={{ background: isDark ? colors.background : colors.white, minHeight: '100dvh' }}>
      {/* ═══════════════════════════════════════════════════════════════
          HERO SECTION - Premium header with categories
      ═══════════════════════════════════════════════════════════════ */}
      <section
        style={{
          height: isMobile ? '35dvh' : '40dvh',
          backgroundImage: `url(${auraImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <PublicNavbar variant="transparent" />

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Bottom gradient with title */}
        <div
          style={{
            background: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.85) 100%)',
            padding: isMobile ? '60px 24px 32px' : '80px 60px 40px'
          }}
        >
          <div style={{ maxWidth: 1400, margin: '0 auto' }}>
            <Typography.Text
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.7)',
                marginBottom: 12
              }}
            >
              Notre carte
            </Typography.Text>
            <Typography.Title
              style={{
                fontSize: isMobile ? 36 : 56,
                fontWeight: 300,
                color: '#FFFFFF',
                margin: 0,
                lineHeight: 1.1
              }}
            >
              {selectedCategory?.name || 'Découvrez nos créations'}
            </Typography.Title>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CATEGORIES NAVIGATION - Sticky bar
      ═══════════════════════════════════════════════════════════════ */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: isDark ? colors.backgroundWarm : colors.white,
          borderBottom: `1px solid ${colors.border}`,
          padding: isMobile ? '16px 0' : '20px 0'
        }}
      >
        <div style={{ maxWidth: 1400, margin: '0 auto', padding: isMobile ? '0 20px' : '0 60px' }}>
          <div 
            style={{ 
              display: 'flex',
              gap: isMobile ? 12 : 24,
              overflowX: 'auto',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              paddingBottom: 4
            }}
          >
            {categories.map((cat) => {
              const isSelected = selectedCategoryId === cat._id;
              return (
                <button
                  key={cat._id}
                  onClick={() => setSelectedCategoryId(cat._id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: isMobile ? '8px 0' : '12px 0',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    fontSize: isMobile ? 15 : 16,
                    fontWeight: isSelected ? 600 : 400,
                    color: isSelected ? colors.text : colors.textSecondary,
                    borderBottom: isSelected ? `2px solid ${colors.text}` : '2px solid transparent',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* ═══════════════════════════════════════════════════════════════
          PRODUCTS SECTION - Elegant grid
      ═══════════════════════════════════════════════════════════════ */}
      <section
        ref={menuSectionRef}
        style={{
          padding: isMobile ? '40px 20px' : '64px 60px',
          minHeight: '50vh'
        }}
      >
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          {error && (
            <Alert
              type="error"
              showIcon
              message={String((error as any)?.message || 'Erreur lors du chargement')}
              style={{ marginBottom: 32, borderRadius: 12 }}
            />
          )}

          {isLoading ? (
            <div style={{ textAlign: 'center', padding: 80 }}>
              <Spin size="large" />
              <Typography.Text 
                style={{ 
                  display: 'block', 
                  marginTop: 20, 
                  color: colors.textSecondary,
                  fontSize: 16
                }}
              >
                Chargement de la carte...
              </Typography.Text>
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 80 }}>
              <Empty 
                description={
                  <Typography.Text style={{ color: colors.textSecondary, fontSize: 16 }}>
                    Aucun produit disponible dans cette catégorie
                  </Typography.Text>
                }
              />
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(400px, 1fr))',
                gap: isMobile ? 24 : 40
              }}
            >
              {products.map((product) => {
                const cartItem = cart.find((item) => item.product._id === product._id);
                const hasImage = product.imageUrl && product.imageUrl.trim() !== '';
                
                return (
                  <article
                    key={product._id}
                    style={{
                      display: 'flex',
                      gap: isMobile ? 16 : 24,
                      padding: isMobile ? 16 : 24,
                      background: cartItem ? colors.background : colors.white,
                      borderRadius: 20,
                      border: `1px solid ${cartItem ? colors.primary : colors.border}`,
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {/* Product image */}
                    <div
                      style={{
                        width: isMobile ? 100 : 160,
                        height: isMobile ? 100 : 160,
                        borderRadius: 16,
                        background: colors.background,
                        flexShrink: 0,
                        backgroundImage: hasImage 
                          ? `url(${product.imageUrl?.startsWith('http') ? product.imageUrl : `${API_BASE_URL}${product.imageUrl}`})`
                          : 'none',
                        backgroundSize: 'contain',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {!hasImage && (
                        <Typography.Text style={{ color: colors.textLight, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                          Photo
                        </Typography.Text>
                      )}
                    </div>

                    {/* Product details */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: isMobile ? 100 : 160 }}>
                      <div>
                        <Typography.Title 
                          level={4} 
                          style={{ 
                            margin: 0, 
                            marginBottom: 8,
                            fontSize: isMobile ? 18 : 22,
                            fontWeight: 600,
                            color: colors.text,
                            lineHeight: 1.3
                          }}
                        >
                          {product.name}
                        </Typography.Title>
                        
                        {product.description && (
                          <Typography.Paragraph
                            ellipsis={{ rows: 2 }}
                            style={{ 
                              margin: 0,
                              marginBottom: 12,
                              fontSize: isMobile ? 13 : 14,
                              color: colors.textSecondary,
                              lineHeight: 1.6
                            }}
                          >
                            {product.description}
                          </Typography.Paragraph>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                        <Typography.Text 
                          style={{ 
                            fontSize: isMobile ? 20 : 24, 
                            fontWeight: 300,
                            color: colors.text
                          }}
                        >
                          {centsToEur(product.priceCents)} <span style={{ fontSize: isMobile ? 14 : 16 }}>€</span>
                        </Typography.Text>

                        {cartItem ? (
                          <div 
                            style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: 0,
                              background: colors.white,
                              borderRadius: 10,
                              padding: 4,
                              border: `1px solid ${colors.border}`
                            }}
                          >
                            <Button
                              type="text"
                              size={isMobile ? 'small' : 'middle'}
                              icon={<MinusOutlined />}
                              onClick={() => updateQty(product._id, cartItem.qty - 1)}
                              style={{ color: colors.text }}
                            />
                            <Typography.Text 
                              strong 
                              style={{ 
                                minWidth: 32, 
                                textAlign: 'center',
                                fontSize: 16,
                                color: colors.text
                              }}
                            >
                              {cartItem.qty}
                            </Typography.Text>
                            <Button
                              type="text"
                              size={isMobile ? 'small' : 'middle'}
                              icon={<PlusOutlined />}
                              onClick={() => updateQty(product._id, cartItem.qty + 1)}
                              style={{ color: colors.text }}
                            />
                          </div>
                        ) : (
                          <Button
                            type="text"
                            onClick={() => addToCart(product)}
                            style={{
                              height: isMobile ? 40 : 44,
                              paddingInline: isMobile ? 16 : 20,
                              fontWeight: 500,
                              fontSize: isMobile ? 14 : 15,
                              color: colors.text,
                              border: `1px solid ${colors.text}`,
                              borderRadius: 10
                            }}
                          >
                            Ajouter
                          </Button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FLOATING CART BUTTON
      ═══════════════════════════════════════════════════════════════ */}
      {cartCount > 0 && (
        <div
          style={{
            position: 'fixed',
            bottom: isMobile ? 0 : 32,
            left: isMobile ? 0 : '50%',
            right: isMobile ? 0 : 'auto',
            transform: isMobile ? 'none' : 'translateX(-50%)',
            zIndex: 100,
            padding: isMobile ? '16px 20px' : 0,
            paddingBottom: isMobile ? 'max(16px, env(safe-area-inset-bottom))' : 0,
            background: isMobile ? (isDark ? colors.backgroundWarm : '#FFFFFF') : 'transparent',
            borderTop: isMobile ? `1px solid ${colors.border}` : 'none',
            boxShadow: isMobile ? '0 -8px 32px rgba(0,0,0,0.08)' : 'none'
          }}
        >
          <Button
            type="primary"
            size="large"
            onClick={() => setCartOpen(true)}
            style={{
              height: 56,
              paddingInline: isMobile ? 24 : 32,
              fontSize: 16,
              fontWeight: 600,
              background: isDark ? '#FFFFFF' : colors.text,
              color: isDark ? colors.background : '#FFFFFF',
              border: 'none',
              borderRadius: 14,
              boxShadow: isMobile ? 'none' : '0 8px 32px rgba(0,0,0,0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              width: isMobile ? '100%' : 'auto',
              justifyContent: 'center'
            }}
          >
            <Badge count={cartCount} style={{ backgroundColor: colors.primary }}>
              <ShoppingCartOutlined style={{ fontSize: 20, color: isDark ? colors.background : '#FFFFFF' }} />
            </Badge>
            <span>Voir ma sélection</span>
            <span style={{ opacity: 0.7 }}>·</span>
            <span>{centsToEur(cartTotal)} €</span>
          </Button>
        </div>
      )}

      {/* Spacer for mobile floating button */}
      {isMobile && cartCount > 0 && <div style={{ height: 100 }} />}

      {/* ═══════════════════════════════════════════════════════════════
          CART DRAWER/MODAL
      ═══════════════════════════════════════════════════════════════ */}
      {isMobile ? (
        <Drawer
          title={null}
          placement="bottom"
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          height="92vh"
          closable={false}
          styles={{
            body: {
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              background: isDark ? colors.background : '#FFFFFF'
            },
            content: {
              background: isDark ? colors.background : '#FFFFFF'
            }
          }}
        >
          {/* Custom header */}
          <div style={{ 
            padding: '20px 20px 16px',
            borderBottom: `1px solid ${colors.border}`,
            background: isDark ? colors.background : '#FFFFFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <Typography.Text 
                style={{ 
                  fontSize: 12, 
                  color: colors.textSecondary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  display: 'block',
                  marginBottom: 4
                }}
              >
                Votre sélection
              </Typography.Text>
              <Typography.Title level={4} style={{ margin: 0, fontWeight: 600, color: colors.text }}>
                {cartCount} article{cartCount > 1 ? 's' : ''}
              </Typography.Title>
            </div>
            <Button
              type="text"
              onClick={() => setCartOpen(false)}
              style={{ fontSize: 14, color: colors.textSecondary }}
            >
              Fermer
            </Button>
          </div>
          <CartContent />
        </Drawer>
      ) : (
        <Modal
          title={null}
          open={cartOpen}
          onCancel={() => setCartOpen(false)}
          footer={null}
          width={560}
          centered
          closable={false}
          styles={{
            body: {
              maxHeight: 'calc(85vh - 48px)',
              display: 'flex',
              flexDirection: 'column',
              padding: 0,
              background: isDark ? colors.background : '#FFFFFF'
            },
            content: {
              background: isDark ? colors.background : '#FFFFFF'
            }
          }}
        >
          {/* Custom header */}
          <div style={{ 
            padding: '28px 32px 20px',
            borderBottom: `1px solid ${colors.border}`,
            background: isDark ? colors.background : '#FFFFFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <Typography.Text 
                style={{ 
                  fontSize: 12, 
                  color: colors.textSecondary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  display: 'block',
                  marginBottom: 4
                }}
              >
                Votre sélection
              </Typography.Text>
              <Typography.Title level={3} style={{ margin: 0, fontWeight: 400, color: colors.text }}>
                {cartCount} article{cartCount > 1 ? 's' : ''}
              </Typography.Title>
            </div>
            <Button
              type="text"
              onClick={() => setCartOpen(false)}
              style={{ fontSize: 14, color: colors.textSecondary }}
            >
              Fermer
            </Button>
          </div>
          <CartContent />
        </Modal>
      )}

      {/* Hide scrollbar CSS */}
      <style>{`
        nav > div > div::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
