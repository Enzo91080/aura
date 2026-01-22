/**
 * @file MenuPage.tsx
 * @description
 * Administrative menu management page for Aura.
 *
 * This page allows authenticated users to view restaurant categories
 * and products. CRUD operations are restricted to users with the
 * MANAGER role.
 *
 * Features:
 * - Category management (create, update, delete)
 * - Product management (create, update, delete)
 * - Image upload for products
 * - Responsive layout (mobile & desktop)
 * - Optimistic UI updates with React Query
 */

import React, { useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Divider,
  Empty,
  Form,
  Grid,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  Upload,
  Image,
  message
} from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, LoadingOutlined, PushpinOutlined, PushpinFilled, ClearOutlined } from '@ant-design/icons';
import type { UploadChangeParam, UploadFile, RcFile } from 'antd/es/upload';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnsType } from 'antd/es/table';
import type { Category, Product } from '../api/types';
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  fetchCategories,
  fetchProducts,
  updateCategory,
  updateProduct,
  uploadImage,
  togglePinProduct,
  unpinAllProducts
} from '../api/endpoints';
import { useAuth } from '../utils/auth';
import { useTheme } from '../contexts/ThemeContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const { useBreakpoint } = Grid;

function centsToEur(cents: number) {
  return (cents / 100).toFixed(2).replace('.', ',');
}

export default function MenuPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const canEdit = user?.role === 'MANAGER';
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { colors, isDark } = useTheme();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const categoriesQ = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  const productsQ = useQuery({
    queryKey: ['products', selectedCategoryId],
    queryFn: () => fetchProducts(selectedCategoryId || undefined)
  });

  const categories = categoriesQ.data || [];
  const products = productsQ.data || [];

  const selectedCategory = useMemo(
    () => categories.find((c) => c._id === selectedCategoryId) || null,
    [categories, selectedCategoryId]
  );

  // Mutations
  const catCreate = useMutation({
    mutationFn: (payload: Partial<Category>) => createCategory(payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['categories'] });
    }
  });

  const catUpdate = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Category> }) => updateCategory(id, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['categories'] });
    }
  });

  const catDelete = useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: async () => {
      setSelectedCategoryId(null);
      await qc.invalidateQueries({ queryKey: ['categories'] });
      await qc.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const prodCreate = useMutation({
    mutationFn: (payload: Partial<Product>) => createProduct(payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const prodUpdate = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Product> }) => updateProduct(id, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const prodDelete = useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const prodTogglePin = useMutation({
    mutationFn: (id: string) => togglePinProduct(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || 'Erreur lors de l\'épinglage');
    }
  });

  const prodUnpinAll = useMutation({
    mutationFn: () => unpinAllProducts(),
    onSuccess: async (data) => {
      await qc.invalidateQueries({ queryKey: ['products'] });
      message.success(`${data.unpinnedCount} produit(s) désépinglé(s)`);
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || 'Erreur lors du désépinglage');
    }
  });

  // Category modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catMode, setCatMode] = useState<'create' | 'edit'>('create');
  const [catForm] = Form.useForm<{ name: string; sortOrder: number }>();

  const openCreateCategory = () => {
    setCatMode('create');
    catForm.setFieldsValue({ name: '', sortOrder: categories.length + 1 });
    setCatModalOpen(true);
  };

  const openEditCategory = (c: Category) => {
    setCatMode('edit');
    catForm.setFieldsValue({ name: c.name, sortOrder: c.sortOrder });
    setCatModalOpen(true);
  };

  const submitCategory = async () => {
    const v = await catForm.validateFields();
    const payload = { name: String(v.name).trim(), sortOrder: Number(v.sortOrder) };
    if (catMode === 'create') {
      await catCreate.mutateAsync(payload);
    } else if (selectedCategory?._id) {
      await catUpdate.mutateAsync({ id: selectedCategory._id, payload });
    }
    setCatModalOpen(false);
  };

  // Product modal
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [prodMode, setProdMode] = useState<'create' | 'edit'>('create');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productImageUrl, setProductImageUrl] = useState<string>('');
  const [imageUploading, setImageUploading] = useState(false);
  const [prodForm] = Form.useForm<{
    name: string;
    description: string;
    priceCents: number;
    categoryId: string;
    isAvailable: boolean;
  }>();

  const openCreateProduct = () => {
    const categoryId = selectedCategoryId || categories[0]?._id || '';
    setProdMode('create');
    setEditingProductId(null);
    setProductImageUrl('');
    prodForm.setFieldsValue({
      name: '',
      description: '',
      priceCents: 0,
      categoryId,
      isAvailable: true
    });
    setProdModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setProdMode('edit');
    setEditingProductId(p._id);
    setProductImageUrl(p.imageUrl || '');
    prodForm.setFieldsValue({
      name: p.name,
      description: p.description || '',
      priceCents: p.priceCents,
      categoryId: p.categoryId,
      isAvailable: p.isAvailable
    });
    setProdModalOpen(true);
  };

  const handleImageUpload = async (file: RcFile): Promise<boolean> => {
    // Validate file type
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('Seuls les fichiers image sont acceptés');
      return false;
    }
    // Validate file size (5MB)
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error('L\'image doit faire moins de 5MB');
      return false;
    }

    setImageUploading(true);
    try {
      const imageUrl = await uploadImage(file);
      setProductImageUrl(imageUrl);
      message.success('Image uploadée avec succès');
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Erreur lors de l\'upload');
    } finally {
      setImageUploading(false);
    }
    return false; // Prevent default upload behavior
  };

  const submitProduct = async () => {
    const v = await prodForm.validateFields();
    const payload: Partial<Product> = {
      name: String(v.name).trim(),
      description: String(v.description || ''),
      priceCents: Number(v.priceCents || 0),
      categoryId: String(v.categoryId || ''),
      isAvailable: Boolean(v.isAvailable),
      imageUrl: productImageUrl
    };

    if (prodMode === 'create') {
      await prodCreate.mutateAsync(payload);
    } else if (editingProductId) {
      await prodUpdate.mutateAsync({ id: editingProductId, payload });
    }

    setProdModalOpen(false);
  };

  const anyError =
    (categoriesQ.error as any)?.message ||
    (productsQ.error as any)?.message ||
    (catCreate.error as any)?.message ||
    (catUpdate.error as any)?.message ||
    (catDelete.error as any)?.message ||
    (prodCreate.error as any)?.message ||
    (prodUpdate.error as any)?.message ||
    (prodDelete.error as any)?.message ||
    (prodTogglePin.error as any)?.message ||
    (prodUnpinAll.error as any)?.message;

  const columns: ColumnsType<Product> = [
    {
      title: 'Nom',
      dataIndex: 'name',
      key: 'name',
      render: (v: string) => <Typography.Text strong style={{ color: colors.text }}>{v}</Typography.Text>
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      responsive: ['md'],
      render: (v?: string) => <Typography.Text style={{ color: colors.textSecondary }}>{v || '—'}</Typography.Text>
    },
    {
      title: 'Prix',
      dataIndex: 'priceCents',
      key: 'priceCents',
      width: 100,
      render: (v: number) => <Typography.Text strong style={{ color: colors.primary }}>{centsToEur(v)} €</Typography.Text>
    },
    {
      title: 'Dispo',
      dataIndex: 'isAvailable',
      key: 'isAvailable',
      width: 110,
      responsive: ['sm'],
      render: (v: boolean) => (
        v ? (
          <Tag style={{ 
            background: isDark ? 'rgba(34, 197, 94, 0.15)' : '#E8F5E9', 
            color: isDark ? '#4ade80' : colors.success, 
            border: isDark ? '1px solid rgba(34, 197, 94, 0.3)' : 'none', 
            fontWeight: 500 
          }}>Dispo</Tag>
        ) : (
          <Tag style={{ 
            background: isDark ? 'rgba(251, 146, 60, 0.15)' : '#FFF3E8', 
            color: isDark ? '#fb923c' : colors.accent, 
            border: isDark ? '1px solid rgba(251, 146, 60, 0.3)' : 'none', 
            fontWeight: 500 
          }}>Indispo</Tag>
        )
      )
    },
    {
      title: 'Vitrine',
      dataIndex: 'isPinned',
      key: 'isPinned',
      width: 90,
      responsive: ['sm'],
      render: (v: boolean, p: Product) => (
        <Button
          type="text"
          size="small"
          icon={v ? <PushpinFilled style={{ color: colors.primary }} /> : <PushpinOutlined style={{ color: colors.textLight }} />}
          onClick={() => prodTogglePin.mutate(p._id)}
          disabled={!canEdit}
          loading={prodTogglePin.isPending}
          title={v ? 'Retirer de la vitrine' : 'Épingler en vitrine (max 3)'}
        />
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_: any, p: Product) => (
        <Space size={4}>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEditProduct(p)}
            disabled={!canEdit}
            style={{ borderColor: colors.border }}
          />
          <Popconfirm
            title="Supprimer ce produit ?"
            okText="Supprimer"
            cancelText="Annuler"
            onConfirm={() => prodDelete.mutate(p._id)}
            disabled={!canEdit}
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<DeleteOutlined />} disabled={!canEdit} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  // Mobile product card component
  const ProductCard = ({ product }: { product: Product }) => (
    <Card 
      size="small" 
      style={{ 
        borderRadius: 14,
        border: `1px solid ${product.isPinned ? colors.primary : colors.border}`,
        background: isDark ? colors.background : '#FFFFFF',
        position: 'relative'
      }}
      styles={{ body: { padding: 14 } }}
    >
      {product.isPinned && (
        <div style={{
          position: 'absolute',
          top: 8,
          right: 8,
          background: colors.primary,
          color: '#1A1A1A',
          padding: '2px 8px',
          borderRadius: 12,
          fontSize: 11,
          fontWeight: 600
        }}>
          <PushpinFilled style={{ marginRight: 4 }} />
          Vitrine
        </div>
      )}
      <Space direction="vertical" style={{ width: '100%' }} size={10}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Typography.Text strong style={{ fontSize: 15, color: colors.text }}>
            {product.name}
          </Typography.Text>
          {product.isAvailable ? (
            <Tag style={{ 
              margin: 0, 
              background: isDark ? 'rgba(34, 197, 94, 0.15)' : '#E8F5E9', 
              color: isDark ? '#4ade80' : colors.success, 
              border: isDark ? '1px solid rgba(34, 197, 94, 0.3)' : 'none', 
              fontWeight: 500 
            }}>Dispo</Tag>
          ) : (
            <Tag style={{ 
              margin: 0, 
              background: isDark ? 'rgba(251, 146, 60, 0.15)' : '#FFF3E8', 
              color: isDark ? '#fb923c' : colors.accent, 
              border: isDark ? '1px solid rgba(251, 146, 60, 0.3)' : 'none', 
              fontWeight: 500 
            }}>Indispo</Tag>
          )}
        </Space>
        
        {product.description && (
          <Typography.Text style={{ fontSize: 13, color: colors.textSecondary }}>
            {product.description}
          </Typography.Text>
        )}
        
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Typography.Text strong style={{ color: colors.primary, fontSize: 17 }}>
            {centsToEur(product.priceCents)} €
          </Typography.Text>
          <Space size={8}>
            <Button
              size="small"
              type={product.isPinned ? 'primary' : 'default'}
              icon={product.isPinned ? <PushpinFilled /> : <PushpinOutlined />}
              onClick={() => prodTogglePin.mutate(product._id)}
              disabled={!canEdit}
              loading={prodTogglePin.isPending}
              style={product.isPinned ? { background: colors.primary, borderColor: colors.primary } : { borderColor: colors.border }}
            />
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => openEditProduct(product)}
              disabled={!canEdit}
              style={{ borderColor: colors.border }}
            >
              Modifier
            </Button>
            <Popconfirm
              title="Supprimer ce produit ?"
              okText="Supprimer"
              cancelText="Annuler"
              onConfirm={() => prodDelete.mutate(product._id)}
              disabled={!canEdit}
              okButtonProps={{ danger: true }}
            >
              <Button size="small" danger icon={<DeleteOutlined />} disabled={!canEdit} />
            </Popconfirm>
          </Space>
        </Space>
      </Space>
    </Card>
  );

  return (
    <Space direction="vertical" size={isMobile ? 14 : 20} style={{ width: '100%' }}>
      {!isMobile && (
        <div>
          <Typography.Title level={3} style={{ marginBottom: 4, color: colors.text }}>
            Menu
          </Typography.Title>
          <Typography.Text style={{ color: colors.textSecondary }}>
            Gérez vos catégories et produits. (CRUD réservé au Manager)
          </Typography.Text>
        </div>
      )}

      {anyError && <Alert type="error" showIcon message={String(anyError)} style={{ borderRadius: 10 }} />}

      <Card
        title={isMobile ? undefined : <span style={{ color: colors.text }}>Catégories</span>}
        extra={
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={openCreateCategory} 
            disabled={!canEdit}
            size={isMobile ? 'middle' : 'middle'}
            style={{ background: colors.gradient, border: 'none', fontWeight: 500 }}
          >
            {isMobile ? 'Catégorie' : 'Ajouter'}
          </Button>
        }
        style={{ 
          borderRadius: isMobile ? 14 : 18,
          border: `1px solid ${colors.border}`
        }}
        styles={{ 
          header: { borderBottom: `1px solid ${colors.border}` },
          body: { padding: isMobile ? 14 : 24 } 
        }}
      >
        <Space direction="vertical" size={14} style={{ width: '100%' }}>
          {isMobile && (
            <Typography.Text strong style={{ color: colors.text }}>Catégories</Typography.Text>
          )}
          
          {/* Categories - horizontal scroll on mobile */}
          <div 
            style={{ 
              display: 'flex',
              gap: 10,
              overflowX: isMobile ? 'auto' : 'visible',
              flexWrap: isMobile ? 'nowrap' : 'wrap',
              paddingBottom: isMobile ? 4 : 0,
              scrollbarWidth: 'none',
              msOverflowStyle: 'none'
            }}
          >
            {categories.map((c) => {
              const isSelected = selectedCategoryId === c._id;
              return (
                <Tag
                  key={c._id}
                  style={{
                    padding: isMobile ? '8px 16px' : '8px 14px',
                    cursor: 'pointer',
                    userSelect: 'none',
                    borderRadius: 100,
                    flexShrink: 0,
                    margin: 0,
                    background: isSelected ? colors.gradient : (isDark ? colors.background : '#FFFFFF'),
                    color: isSelected ? '#FFFFFF' : colors.text,
                    border: isSelected ? 'none' : `1px solid ${colors.border}`,
                    fontWeight: isSelected ? 600 : 500,
                    boxShadow: isSelected ? `0 4px 12px rgba(139, 69, 19, 0.2)` : 'none',
                    transition: 'all 0.2s ease'
                  }}
                  closable={canEdit && !isMobile}
                  onClose={(e) => {
                    e.preventDefault();
                    Modal.confirm({
                      title: `Supprimer la catégorie "${c.name}" ?`,
                      content: 'Les produits associés ne seront plus visibles dans ce filtre.',
                      okText: 'Supprimer',
                      cancelText: 'Annuler',
                      okButtonProps: { danger: true },
                      onOk: () => catDelete.mutateAsync(c._id)
                    });
                  }}
                  onClick={() => setSelectedCategoryId(c._id)}
                >
                  {c.name}
                </Tag>
              );
            })}
            {categories.length === 0 && (
              <Typography.Text style={{ color: colors.textSecondary }}>Aucune catégorie.</Typography.Text>
            )}
          </div>

          {selectedCategory && (
            <Space wrap size={10}>
              <Typography.Text style={{ fontSize: isMobile ? 13 : 14, color: colors.textSecondary }}>
                Sélection : <strong style={{ color: colors.text }}>{selectedCategory.name}</strong>
              </Typography.Text>
              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => openEditCategory(selectedCategory)}
                disabled={!canEdit}
                style={{ borderColor: colors.border }}
              >
                Modifier
              </Button>
              {isMobile && canEdit && (
                <Popconfirm
                  title={`Supprimer "${selectedCategory.name}" ?`}
                  okText="Supprimer"
                  cancelText="Annuler"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => catDelete.mutateAsync(selectedCategory._id)}
                >
                  <Button size="small" danger icon={<DeleteOutlined />}>
                    Supprimer
                  </Button>
                </Popconfirm>
              )}
            </Space>
          )}
        </Space>
      </Card>

      <Card
        title={isMobile ? undefined : <span style={{ color: colors.text }}>Produits</span>}
        extra={
          <Space size={8}>
            <Popconfirm
              title="Désépingler tous les produits ?"
              description="Cette action retirera tous les produits de la vitrine."
              okText="Confirmer"
              cancelText="Annuler"
              onConfirm={() => prodUnpinAll.mutate()}
              disabled={!canEdit}
            >
              <Button
                icon={<ClearOutlined />}
                disabled={!canEdit}
                loading={prodUnpinAll.isPending}
                size={isMobile ? 'middle' : 'middle'}
                style={{ borderColor: colors.border }}
                title="Vider la vitrine"
              >
                {!isMobile && 'Vider vitrine'}
              </Button>
            </Popconfirm>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openCreateProduct}
              disabled={!canEdit || categories.length === 0}
              size={isMobile ? 'middle' : 'middle'}
              style={{ background: colors.gradient, border: 'none', fontWeight: 500 }}
            >
              {isMobile ? 'Produit' : 'Ajouter'}
            </Button>
          </Space>
        }
        style={{ 
          borderRadius: isMobile ? 14 : 18,
          border: `1px solid ${colors.border}`
        }}
        styles={{ 
          header: { borderBottom: `1px solid ${colors.border}` },
          body: { padding: isMobile ? 14 : 24 } 
        }}
      >
        {isMobile && (
          <Typography.Text strong style={{ display: 'block', marginBottom: 12, color: colors.text }}>
            Produits
          </Typography.Text>
        )}
        
        {!isMobile && (
          <>
            <Typography.Text style={{ color: colors.textSecondary }}>
              Filtre par catégorie via les tags ci-dessus.
            </Typography.Text>
            <Divider style={{ borderColor: colors.border }} />
          </>
        )}

        {products.length === 0 ? (
          <Empty description={<span style={{ color: colors.textSecondary }}>Aucun produit</span>} />
        ) : isMobile ? (
          /* Mobile: List of cards */
          <Space direction="vertical" style={{ width: '100%' }} size={10}>
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </Space>
        ) : (
          /* Desktop: Table */
          <Table
            rowKey={(r) => r._id}
            columns={columns}
            dataSource={products}
            pagination={{ pageSize: 8 }}
            size="middle"
          />
        )}
      </Card>

      <Modal
        title={<span style={{ color: colors.text }}>{catMode === 'create' ? 'Ajouter une catégorie' : 'Modifier la catégorie'}</span>}
        open={catModalOpen}
        onCancel={() => setCatModalOpen(false)}
        onOk={submitCategory}
        okText="Enregistrer"
        cancelText="Annuler"
        okButtonProps={{ 
          disabled: !canEdit, 
          loading: catCreate.isPending || catUpdate.isPending,
          style: { background: colors.gradient, border: 'none' }
        }}
      >
        <Form form={catForm} layout="vertical" requiredMark={false}>
          <Form.Item label={<span style={{ color: colors.text }}>Nom</span>} name="name" rules={[{ required: true, message: 'Nom requis' }]}>
            <Input placeholder="Ex: Boissons chaudes" style={{ borderColor: colors.border }} />
          </Form.Item>
          <Form.Item label={<span style={{ color: colors.text }}>Ordre</span>} name="sortOrder" rules={[{ required: true, message: 'Ordre requis' }]}>
            <InputNumber min={0} style={{ width: '100%', borderColor: colors.border }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={<span style={{ color: colors.text }}>{prodMode === 'create' ? 'Ajouter un produit' : 'Modifier le produit'}</span>}
        open={prodModalOpen}
        onCancel={() => setProdModalOpen(false)}
        onOk={submitProduct}
        okText="Enregistrer"
        cancelText="Annuler"
        okButtonProps={{ 
          disabled: !canEdit, 
          loading: prodCreate.isPending || prodUpdate.isPending,
          style: { background: colors.gradient, border: 'none' }
        }}
      >
        <Form form={prodForm} layout="vertical" requiredMark={false}>
          <Form.Item label={<span style={{ color: colors.text }}>Nom</span>} name="name" rules={[{ required: true, message: 'Nom requis' }]}>
            <Input placeholder="Ex: Cappuccino" style={{ borderColor: colors.border }} />
          </Form.Item>

          <Form.Item label={<span style={{ color: colors.text }}>Description</span>} name="description">
            <Input.TextArea autoSize={{ minRows: 2, maxRows: 5 }} placeholder="Optionnel" style={{ borderColor: colors.border }} />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: colors.text }}>Prix (centimes)</span>}
            name="priceCents"
            rules={[{ required: true, message: 'Prix requis' }]}
          >
            <InputNumber min={0} style={{ width: '100%', borderColor: colors.border }} />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: colors.text }}>Catégorie</span>}
            name="categoryId"
            rules={[{ required: true, message: 'Catégorie requise' }]}
          >
            <Select
              options={categories.map((c) => ({ value: c._id, label: c.name }))}
              placeholder="Choisir une catégorie"
            />
          </Form.Item>

          <Form.Item label={<span style={{ color: colors.text }}>Disponible</span>} name="isAvailable" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Form.Item label={<span style={{ color: colors.text }}>Image <span style={{ color: colors.textLight }}>(optionnel)</span></span>}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {productImageUrl && (
                <div style={{ position: 'relative', width: 120, height: 120 }}>
                  <Image
                    src={`${API_BASE_URL}${productImageUrl}`}
                    alt="Aperçu"
                    width={120}
                    height={120}
                    style={{ objectFit: 'cover', borderRadius: 8, border: `1px solid ${colors.border}` }}
                  />
                  <Button
                    type="text"
                    danger
                    size="small"
                    icon={<DeleteOutlined />}
                    onClick={() => setProductImageUrl('')}
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      background: 'rgba(255,255,255,0.9)',
                      borderRadius: 4
                    }}
                  />
                </div>
              )}
              <Upload
                accept="image/*"
                showUploadList={false}
                beforeUpload={handleImageUpload}
                disabled={imageUploading}
              >
                <Button
                  icon={imageUploading ? <LoadingOutlined /> : <PlusOutlined />}
                  disabled={imageUploading}
                  style={{ borderColor: colors.border }}
                >
                  {imageUploading ? 'Upload en cours...' : productImageUrl ? 'Changer l\'image' : 'Ajouter une image'}
                </Button>
              </Upload>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
