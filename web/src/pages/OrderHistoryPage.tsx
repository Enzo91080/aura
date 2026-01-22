import { useQuery } from '@tanstack/react-query';
import {
  Button,
  Card,
  DatePicker,
  Divider,
  Empty,
  Input,
  InputNumber,
  Space,
  Table,
  Tag,
  Tooltip,
  message,
  Row,
  Col,
  Form,
  Select,
  Typography,
  Grid,
} from 'antd';
import {
  DownloadOutlined,
  FilterOutlined,
  ReloadOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useState } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import { api } from '../api/client';
import { useTheme } from '../contexts/ThemeContext';

const { useBreakpoint } = Grid;

interface Order {
  _id: string;
  tableName: string;
  status: 'NEW' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';
  totalCents: number;
  items: Array<{
    name: string;
    qty: number;
    unitPriceCents: number;
  }>;
  note: string;
  createdAt: string;
  updatedAt: string;    
}

interface SearchParams {
  status?: string;
  tableId?: string;
  dateFrom?: string;
  dateTo?: string;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
  page: number;
  limit: number;
  sort: string;
  order: '-1' | '1';
}

const statusLabelMap: Record<string, string> = {
  NEW: 'Reçue',
  PREPARING: 'En préparation',
  READY: 'Prête',
  SERVED: 'Servie',
  CANCELLED: 'Annulée',
};

// Status colors for light and dark themes
const getStatusStyles = (status: string, isDark: boolean) => {
  const styles: Record<string, { bg: string; color: string; border: string }> = {
    NEW: {
      bg: isDark ? 'rgba(59, 130, 246, 0.15)' : '#e6f4ff',
      color: isDark ? '#60a5fa' : '#1677ff',
      border: isDark ? 'rgba(59, 130, 246, 0.3)' : '#91caff'
    },
    PREPARING: {
      bg: isDark ? 'rgba(251, 146, 60, 0.15)' : '#fff7e6',
      color: isDark ? '#fb923c' : '#fa8c16',
      border: isDark ? 'rgba(251, 146, 60, 0.3)' : '#ffd591'
    },
    READY: {
      bg: isDark ? 'rgba(34, 197, 94, 0.15)' : '#f6ffed',
      color: isDark ? '#4ade80' : '#52c41a',
      border: isDark ? 'rgba(34, 197, 94, 0.3)' : '#b7eb8f'
    },
    SERVED: {
      bg: isDark ? 'rgba(34, 211, 238, 0.15)' : '#e6fffb',
      color: isDark ? '#22d3ee' : '#13c2c2',
      border: isDark ? 'rgba(34, 211, 238, 0.3)' : '#87e8de'
    },
    CANCELLED: {
      bg: isDark ? 'rgba(239, 68, 68, 0.15)' : '#fff2f0',
      color: isDark ? '#f87171' : '#ff4d4f',
      border: isDark ? 'rgba(239, 68, 68, 0.3)' : '#ffccc7'
    }
  };
  return styles[status] || styles.NEW;
};

export function OrderHistoryPage() {
  const [form] = Form.useForm();
  const { colors, isDark } = useTheme();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const [params, setParams] = useState<SearchParams>({
    page: 1,
    limit: 20,
    sort: 'createdAt',
    order: '-1',
  });
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [expandedRows, setExpandedRows] = useState<string[]>([]);

  // Fetch orders with filters
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['orders', params],
    queryFn: async () => {
      const query = new URLSearchParams();
      
      if (params.status) query.append('status', params.status);
      if (params.tableId) query.append('tableId', params.tableId);
      if (params.dateFrom) query.append('dateFrom', params.dateFrom);
      if (params.dateTo) query.append('dateTo', params.dateTo);
      if (params.minAmount !== undefined) query.append('minAmount', String(params.minAmount));
      if (params.maxAmount !== undefined) query.append('maxAmount', String(params.maxAmount));
      if (params.search) query.append('search', params.search);
      query.append('page', String(params.page));
      query.append('limit', String(params.limit));
      query.append('sort', params.sort);
      query.append('order', params.order);

      const response = await api.get(`/api/orders/search?${query}`);
      return response.data;
    },
  });

  // Handle filters
  const handleFilter = (values: any) => {
    const newParams: SearchParams = {
      page: 1,
      limit: params.limit,
      sort: params.sort,
      order: params.order,
    };

    if (values.status && values.status.length > 0) {
      newParams.status = values.status.join(',');
    }
    if (values.search) {
      newParams.search = values.search;
    }
    if (values.minAmount !== undefined && values.minAmount !== null) {
      newParams.minAmount = values.minAmount;
    }
    if (values.maxAmount !== undefined && values.maxAmount !== null) {
      newParams.maxAmount = values.maxAmount;
    }

    if (dateRange) {
      if (dateRange[0]) {
        newParams.dateFrom = dateRange[0].format('YYYY-MM-DD');
      }
      if (dateRange[1]) {
        newParams.dateTo = dateRange[1].format('YYYY-MM-DD');
      }
    }

    setParams(newParams);
  };

  // Handle reset
  const handleReset = () => {
    form.resetFields();
    setDateRange(null);
    setParams({
      page: 1,
      limit: 20,
      sort: 'createdAt',
      order: '-1',
    });
  };

  // Export CSV
  const handleExportCSV = async () => {
    try {
      const query = new URLSearchParams();
      
      if (params.status) query.append('status', params.status);
      if (params.dateFrom) query.append('dateFrom', params.dateFrom);
      if (params.dateTo) query.append('dateTo', params.dateTo);
      if (params.minAmount !== undefined) query.append('minAmount', String(params.minAmount));
      if (params.maxAmount !== undefined) query.append('maxAmount', String(params.maxAmount));
      if (params.search) query.append('search', params.search);

      const response = await api.get(`/api/orders/export/csv?${query}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `commandes_${dayjs().format('YYYY-MM-DD_HHmmss')}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      message.success('CSV téléchargé avec succès');
    } catch (error) {
      message.error('Erreur lors du téléchargement du CSV');
    }
  };

  // Export PDF (generate on frontend)
  const handleExportPDF = async () => {
    try {
      const query = new URLSearchParams();
      
      if (params.status) query.append('status', params.status);
      if (params.dateFrom) query.append('dateFrom', params.dateFrom);
      if (params.dateTo) query.append('dateTo', params.dateTo);
      if (params.minAmount !== undefined) query.append('minAmount', String(params.minAmount));
      if (params.maxAmount !== undefined) query.append('maxAmount', String(params.maxAmount));
      if (params.search) query.append('search', params.search);

      const response = await api.get(`/api/orders/export/pdf?${query}`);
      const orders = response.data.orders;

      // Use a simple PDF library or generate as text
      const content = generatePDFContent(orders);
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
      element.setAttribute('download', `commandes_${dayjs().format('YYYY-MM-DD_HHmmss')}.txt`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      message.success('Document d\'export généré avec succès');
    } catch (error) {
      message.error('Erreur lors de la génération du PDF');
    }
  };

  // Generate PDF content as text
  const generatePDFContent = (orders: Order[]): string => {
    let content = `HISTORIQUE DES COMMANDES\nGénéré le: ${dayjs().format('DD/MM/YYYY HH:mm:ss')}\n\n`;
    content += `=${'='.repeat(100)}\n`;

    let totalRevenue = 0;
    const statusCounts: Record<string, number> = {};

    orders.forEach((order) => {
      totalRevenue += order.totalCents;
      statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;

      content += `Commande ID: ${order._id}\n`;
      content += `Table: ${order.tableName}\n`;
      content += `Statut: ${statusLabelMap[order.status]}\n`;
      content += `Montant: ${(order.totalCents / 100).toFixed(2)}€\n`;
      content += `Date: ${dayjs(order.createdAt).format('DD/MM/YYYY HH:mm:ss')}\n`;
      content += `Note: ${order.note || '-'}\n`;
      content += `Articles:\n`;
      order.items.forEach((item) => {
        content += `  - ${item.name} x${item.qty} = ${(item.unitPriceCents / 100).toFixed(2)}€\n`;
      });
      content += `-${'-'.repeat(99)}\n\n`;
    });

    content += `=${'='.repeat(100)}\n`;
    content += `RÉSUMÉ:\n`;
    content += `Total des commandes: ${orders.length}\n`;
    content += `Revenu total: ${(totalRevenue / 100).toFixed(2)}€\n`;
    Object.entries(statusCounts).forEach(([status, count]) => {
      content += `${statusLabelMap[status]}: ${count}\n`;
    });

    return content;
  };

  const columns = [
    {
      title: 'Table',
      dataIndex: 'tableName',
      key: 'tableName',
      width: 100,
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: string) => {
        const styles = getStatusStyles(status, isDark);
        return (
          <Tag style={{
            background: styles.bg,
            color: styles.color,
            border: `1px solid ${styles.border}`,
            fontWeight: 500
          }}>
            {statusLabelMap[status]}
          </Tag>
        );
      },
    },
    {
      title: 'Montant',
      dataIndex: 'totalCents',
      key: 'totalCents',
      width: 100,
      render: (cents: number) => `${(cents / 100).toFixed(2)}€`,
    },
    {
      title: 'Articles',
      dataIndex: 'items',
      key: 'items',
      width: 80,
      render: (items: any[]) => `${items.length} article(s)`,
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm:ss'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_: any, record: Order) => (
        <Space>
          <Tooltip title="Voir détails">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => {
                if (expandedRows.includes(record._id)) {
                  setExpandedRows(expandedRows.filter((id) => id !== record._id));
                } else {
                  setExpandedRows([...expandedRows, record._id]);
                }
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const expandedRowRender = (record: Order) => (
    <div style={{ padding: '16px', background: isDark ? colors.backgroundWarm : colors.backgroundDark, borderRadius: 10 }}>
      <Typography.Text strong style={{ color: colors.text }}>Détails de la commande</Typography.Text>
      <Divider style={{ borderColor: colors.border, margin: '12px 0' }} />
      {record.note && (
        <>
          <Typography.Text style={{ color: colors.textSecondary }}>
            <strong style={{ color: colors.text }}>Note:</strong> {record.note}
          </Typography.Text>
          <Divider style={{ borderColor: colors.border, margin: '12px 0' }} />
        </>
      )}
      <Typography.Text strong style={{ color: colors.text, display: 'block', marginBottom: 8 }}>
        Articles:
      </Typography.Text>
      <ul style={{ margin: 0, paddingLeft: 20 }}>
        {record.items.map((item, idx) => (
          <li key={idx} style={{ color: colors.textSecondary }}>
            <span style={{ color: colors.primary, fontWeight: 600 }}>{item.qty}×</span> {item.name} = {(item.unitPriceCents / 100).toFixed(2)}€
          </li>
        ))}
      </ul>
      <Divider style={{ borderColor: colors.border, margin: '12px 0' }} />
      <Row gutter={16}>
        <Col span={12}>
          <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
            <strong style={{ color: colors.text }}>Créée:</strong> {dayjs(record.createdAt).format('DD/MM/YYYY HH:mm')}
          </Typography.Text>
        </Col>
        <Col span={12}>
          <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
            <strong style={{ color: colors.text }}>Modifiée:</strong> {dayjs(record.updatedAt).format('DD/MM/YYYY HH:mm')}
          </Typography.Text>
        </Col>
      </Row>
    </div>
  );

  return (
    <Space direction="vertical" size={isMobile ? 14 : 20} style={{ width: '100%' }}>
      {!isMobile && (
        <div>
          <Typography.Title level={3} style={{ marginBottom: 4, color: colors.text }}>
            Historique
          </Typography.Title>
          <Typography.Text style={{ color: colors.textSecondary }}>
            Recherchez et exportez l'historique des commandes
          </Typography.Text>
        </div>
      )}

      {/* Filters Card */}
      <Card
        style={{ 
          borderRadius: isMobile ? 14 : 18,
          border: `1px solid ${colors.border}`
        }}
        styles={{ body: { padding: isMobile ? 14 : 24 } }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFilter}
          initialValues={{
            status: [],
            search: '',
            minAmount: undefined,
            maxAmount: undefined,
          }}
          requiredMark={false}
        >
          <Row gutter={[16, 0]}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="search" label={<span style={{ color: colors.text }}>Rechercher</span>}>
                <Input placeholder="Nom de table, note..." style={{ borderColor: colors.border }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="status" label={<span style={{ color: colors.text }}>Statuts</span>}>
                <Select
                  mode="multiple"
                  placeholder="Tous les statuts"
                  options={[
                    { label: 'Reçue', value: 'NEW' },
                    { label: 'En préparation', value: 'PREPARING' },
                    { label: 'Prête', value: 'READY' },
                    { label: 'Servie', value: 'SERVED' },
                    { label: 'Annulée', value: 'CANCELLED' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item label={<span style={{ color: colors.text }}>Période</span>}>
                <DatePicker.RangePicker
                  value={dateRange}
                  onChange={(dates) => setDateRange(dates)}
                  format="DD/MM/YYYY"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item label={<span style={{ color: colors.text }}>Montant (€)</span>}>
                <Space.Compact style={{ width: '100%' }}>
                  <Form.Item name="minAmount" noStyle>
                    <InputNumber min={0} step={0.01} placeholder="Min" style={{ width: '50%' }} />
                  </Form.Item>
                  <Form.Item name="maxAmount" noStyle>
                    <InputNumber min={0} step={0.01} placeholder="Max" style={{ width: '50%' }} />
                  </Form.Item>
                </Space.Compact>
              </Form.Item>
            </Col>
          </Row>

          <Space wrap size={8}>
            <Button
              type="primary"
              htmlType="submit"
              icon={<FilterOutlined />}
              style={{ background: colors.gradient, border: 'none', fontWeight: 500 }}
            >
              Filtrer
            </Button>
            <Button onClick={handleReset} style={{ borderColor: colors.border }}>
              Réinitialiser
            </Button>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={() => refetch()} 
              style={{ borderColor: colors.border }}
            />
            <Divider type="vertical" style={{ height: 24, borderColor: colors.border }} />
            <Button
              icon={<DownloadOutlined />}
              onClick={handleExportCSV}
              loading={isLoading}
              style={{ borderColor: colors.border }}
            >
              CSV
            </Button>
            <Button
              icon={<DownloadOutlined />}
              onClick={handleExportPDF}
              loading={isLoading}
              style={{ borderColor: colors.border }}
            >
              Texte
            </Button>
          </Space>
        </Form>
      </Card>

      {/* Stats Cards */}
      {data?.orders && data.orders.length > 0 && (
        <Row gutter={[isMobile ? 10 : 16, isMobile ? 10 : 16]}>
          <Col xs={24} sm={8}>
            <Card
              size="small"
              style={{ 
                borderRadius: 14,
                border: `1px solid ${colors.border}`,
                background: isDark ? colors.background : '#FFFFFF'
              }}
              styles={{ body: { padding: isMobile ? 14 : 18 } }}
            >
              <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                Total des commandes
              </Typography.Text>
              <Typography.Title level={3} style={{ margin: '4px 0 0', color: colors.text, fontWeight: 600 }}>
                {data.pagination.total}
              </Typography.Title>
            </Card>
          </Col>
          <Col xs={12} sm={8}>
            <Card
              size="small"
              style={{ 
                borderRadius: 14,
                border: `1px solid ${colors.border}`,
                background: isDark ? colors.background : '#FFFFFF'
              }}
              styles={{ body: { padding: isMobile ? 14 : 18 } }}
            >
              <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                Revenu total
              </Typography.Text>
              <Typography.Title level={3} style={{ margin: '4px 0 0', color: colors.success, fontWeight: 600 }}>
                {(data.orders.reduce((sum: number, order: Order) => sum + order.totalCents, 0) / 100).toFixed(2)}€
              </Typography.Title>
            </Card>
          </Col>
          <Col xs={12} sm={8}>
            <Card
              size="small"
              style={{ 
                borderRadius: 14,
                border: `1px solid ${colors.border}`,
                background: isDark ? colors.background : '#FFFFFF'
              }}
              styles={{ body: { padding: isMobile ? 14 : 18 } }}
            >
              <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                Ticket moyen
              </Typography.Text>
              <Typography.Title level={3} style={{ margin: '4px 0 0', color: colors.primary, fontWeight: 600 }}>
                {(data.orders.reduce((sum: number, order: Order) => sum + order.totalCents, 0) / data.orders.length / 100).toFixed(2)}€
              </Typography.Title>
            </Card>
          </Col>
        </Row>
      )}

      {/* Results Table */}
      <Card
        loading={isLoading}
        style={{ 
          borderRadius: isMobile ? 14 : 18,
          border: `1px solid ${colors.border}`
        }}
        styles={{ body: { padding: isMobile ? 10 : 20 } }}
      >
        {data?.orders && data.orders.length > 0 ? (
          <Table
            columns={columns}
            dataSource={data.orders}
            rowKey="_id"
            expandable={{
              expandedRowRender,
              expandedRowKeys: expandedRows,
              onExpandedRowsChange: (expandedKeys) => setExpandedRows(expandedKeys as string[]),
            }}
            pagination={{
              current: params.page,
              pageSize: params.limit,
              total: data.pagination.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50', '100'],
              onChange: (page, pageSize) => {
                setParams({ ...params, page, limit: pageSize });
              },
              showTotal: (total, range) =>
                `${range[0]} à ${range[1]} sur ${total}`,
            }}
            size={isMobile ? 'small' : 'middle'}
            scroll={{ x: 600 }}
          />
        ) : (
          <Empty 
            description={<span style={{ color: colors.textSecondary }}>Aucune commande trouvée</span>} 
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </Card>
    </Space>
  );
}
