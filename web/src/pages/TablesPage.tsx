/**
* @file TablesPage.tsx
* @description
* Table management page for Aura.
* This page allows authenticated users to view, create,
* modify, and delete the establishment's tables.
* CRUD operations are reserved for users with the MANAGER role. *
* Features:
* - Table list with pagination (desktop) or maps (mobile)
* - Table creation, modification, and deletion
* - Capacity management, active/inactive status, and display order
* - Responsive modal for creation and editing
* - Error and alert message display
* Technical:
* - Data retrieval and mutations via React Query
* - Responsive UI with Ant Design
* - Mobile/desktop optimization with useBreakpoint
* Access:
* - MANAGER: Full CRUD access
* - STAFF: Read-only (UI disabled for editing/deleting)
*/

import React, { useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Empty,
  Form,
  Grid,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Space,
  Switch,
  Table,
  Tag,
  Typography
} from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnsType } from 'antd/es/table';
import type { Table as TableType } from '../api/types';
import {
  createTable,
  deleteTable,
  fetchTables,
  updateTable
} from '../api/endpoints';
import { useAuth } from '../utils/auth';
import { useTheme } from '../contexts/ThemeContext';

const { useBreakpoint } = Grid;

export default function TablesPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const canEdit = user?.role === 'MANAGER';
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { colors, isDark } = useTheme();

  const tablesQ = useQuery({ queryKey: ['tables'], queryFn: () => fetchTables() });
  const tables = tablesQ.data || [];

  // Mutations
  const tableCreate = useMutation({
    mutationFn: (payload: Partial<TableType>) => createTable(payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['tables'] });
    }
  });

  const tableUpdate = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<TableType> }) => updateTable(id, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['tables'] });
    }
  });

  const tableDelete = useMutation({
    mutationFn: (id: string) => deleteTable(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['tables'] });
    }
  });

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<'create' | 'edit'>('create');
  const [editingTableId, setEditingTableId] = useState<string | null>(null);
  const [form] = Form.useForm<{ name: string; capacity: number; isActive: boolean; sortOrder: number }>();

  const openCreateTable = () => {
    setMode('create');
    setEditingTableId(null);
    form.setFieldsValue({ name: '', capacity: 4, isActive: true, sortOrder: tables.length + 1 });
    setModalOpen(true);
  };

  const openEditTable = (t: TableType) => {
    setMode('edit');
    setEditingTableId(t._id);
    form.setFieldsValue({
      name: t.name,
      capacity: t.capacity,
      isActive: t.isActive,
      sortOrder: t.sortOrder
    });
    setModalOpen(true);
  };

  const submitTable = async () => {
    const v = await form.validateFields();
    const payload = {
      name: String(v.name).trim(),
      capacity: Number(v.capacity),
      isActive: Boolean(v.isActive),
      sortOrder: Number(v.sortOrder)
    };

    if (mode === 'create') {
      await tableCreate.mutateAsync(payload);
    } else if (editingTableId) {
      await tableUpdate.mutateAsync({ id: editingTableId, payload });
    }

    setModalOpen(false);
  };

  const anyError =
    (tablesQ.error as any)?.message ||
    (tableCreate.error as any)?.message ||
    (tableUpdate.error as any)?.message ||
    (tableDelete.error as any)?.message;

  const columns: ColumnsType<TableType> = [
    {
      title: 'Nom',
      dataIndex: 'name',
      key: 'name',
      render: (v: string) => <Typography.Text strong style={{ color: colors.text }}>{v}</Typography.Text>
    },
    {
      title: 'Capacité',
      dataIndex: 'capacity',
      key: 'capacity',
      width: 100,
      render: (v: number) => (
        <Typography.Text style={{ color: colors.textSecondary }}>
          {v} {v > 1 ? 'places' : 'place'}
        </Typography.Text>
      )
    },
    {
      title: 'Ordre',
      dataIndex: 'sortOrder',
      key: 'sortOrder',
      width: 80,
      responsive: ['md'],
      render: (v: number) => <Typography.Text style={{ color: colors.textSecondary }}>{v}</Typography.Text>
    },
    {
      title: 'Statut',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 110,
      render: (v: boolean) => (
        v ? (
          <Tag style={{ background: '#E8F5E9', color: colors.success, border: 'none', fontWeight: 500 }}>Active</Tag>
        ) : (
          <Tag style={{ background: '#FFF3E8', color: colors.accent, border: 'none', fontWeight: 500 }}>Inactive</Tag>
        )
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_: any, t: TableType) => (
        <Space size={4}>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEditTable(t)}
            disabled={!canEdit}
            style={{ borderColor: colors.border }}
          />
          <Popconfirm
            title="Supprimer cette table ?"
            okText="Supprimer"
            cancelText="Annuler"
            onConfirm={() => tableDelete.mutate(t._id)}
            disabled={!canEdit}
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<DeleteOutlined />} disabled={!canEdit} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  // Mobile table card component
  const TableCard = ({ table }: { table: TableType }) => (
    <Card
      size="small"
      style={{
        borderRadius: 14,
        border: `1px solid ${colors.border}`,
        background: isDark ? colors.background : '#FFFFFF'
      }}
      styles={{ body: { padding: 14 } }}
    >
      <Space direction="vertical" style={{ width: '100%' }} size={10}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Typography.Text strong style={{ fontSize: 15, color: colors.text }}>
            {table.name}
          </Typography.Text>
          {table.isActive ? (
            <Tag style={{ margin: 0, background: '#E8F5E9', color: colors.success, border: 'none', fontWeight: 500 }}>Active</Tag>
          ) : (
            <Tag style={{ margin: 0, background: '#FFF3E8', color: colors.accent, border: 'none', fontWeight: 500 }}>Inactive</Tag>
          )}
        </Space>

        <Typography.Text style={{ fontSize: 13, color: colors.textSecondary }}>
          {table.capacity} {table.capacity > 1 ? 'places' : 'place'}
        </Typography.Text>

        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEditTable(table)}
            disabled={!canEdit}
            style={{ borderColor: colors.border }}
          >
            Modifier
          </Button>
          <Popconfirm
            title="Supprimer cette table ?"
            okText="Supprimer"
            cancelText="Annuler"
            onConfirm={() => tableDelete.mutate(table._id)}
            disabled={!canEdit}
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<DeleteOutlined />} disabled={!canEdit} />
          </Popconfirm>
        </Space>
      </Space>
    </Card>
  );

  return (
    <Space direction="vertical" size={isMobile ? 14 : 20} style={{ width: '100%' }}>
      {!isMobile && (
        <div>
          <Typography.Title level={3} style={{ marginBottom: 4, color: colors.text }}>
            Tables
          </Typography.Title>
          <Typography.Text style={{ color: colors.textSecondary }}>
            Gérez les tables de votre établissement. (CRUD réservé au Manager)
          </Typography.Text>
        </div>
      )}

      {anyError && <Alert type="error" showIcon message={String(anyError)} style={{ borderRadius: 10 }} />}

      <Card
        title={isMobile ? undefined : <span style={{ color: colors.text }}>Liste des tables</span>}
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openCreateTable}
            disabled={!canEdit}
            size={isMobile ? 'middle' : 'middle'}
            style={{ background: colors.gradient, border: 'none', fontWeight: 500 }}
          >
            {isMobile ? 'Table' : 'Ajouter'}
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
        {isMobile && (
          <Typography.Text strong style={{ display: 'block', marginBottom: 12, color: colors.text }}>
            Tables
          </Typography.Text>
        )}

        {tables.length === 0 ? (
          <Empty description={<span style={{ color: colors.textSecondary }}>Aucune table</span>} />
        ) : isMobile ? (
          /* Mobile: List of cards */
          <Space direction="vertical" style={{ width: '100%' }} size={10}>
            {tables.map((table) => (
              <TableCard key={table._id} table={table} />
            ))}
          </Space>
        ) : (
          /* Desktop: Table */
          <Table
            rowKey={(r) => r._id}
            columns={columns}
            dataSource={tables}
            pagination={{ pageSize: 10 }}
            size="middle"
          />
        )}
      </Card>

      <Modal
        title={<span style={{ color: colors.text }}>{mode === 'create' ? 'Ajouter une table' : 'Modifier la table'}</span>}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={submitTable}
        okText="Enregistrer"
        cancelText="Annuler"
        okButtonProps={{
          disabled: !canEdit,
          loading: tableCreate.isPending || tableUpdate.isPending,
          style: { background: colors.gradient, border: 'none' }
        }}
      >
        <Form form={form} layout="vertical" requiredMark={false}>
          <Form.Item
            label={<span style={{ color: colors.text }}>Nom</span>}
            name="name"
            rules={[{ required: true, message: 'Nom requis' }]}
          >
            <Input placeholder="Ex: Table 1, Terrasse 3" style={{ borderColor: colors.border }} />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: colors.text }}>Capacité (places)</span>}
            name="capacity"
            rules={[{ required: true, message: 'Capacité requise' }]}
          >
            <InputNumber min={1} style={{ width: '100%', borderColor: colors.border }} />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: colors.text }}>Ordre d'affichage</span>}
            name="sortOrder"
            rules={[{ required: true, message: 'Ordre requis' }]}
          >
            <InputNumber min={0} style={{ width: '100%', borderColor: colors.border }} />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: colors.text }}>Active</span>}
            name="isActive"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
