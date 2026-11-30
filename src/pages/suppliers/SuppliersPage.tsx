import { useState } from "react";
import {
  Button,
  Table,
  Input,
  Space,
  Tag,
  Popconfirm,
  App as AntApp,
  Rate,
} from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import PageHeader from "@/components/common/PageHeader";
import {
  useDeleteSupplierMutation,
  useGetSuppliersQuery,
} from "@/features/supplier/supplierApi";
import type { Supplier } from "@/types";
import SupplierFormModal from "@/pages/suppliers/SupplierFormModal";

export default function SuppliersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const { data, isFetching } = useGetSuppliersQuery({
    searchTerm: searchTerm || undefined,
    page,
  });
  const [deleteSupplier] = useDeleteSupplierMutation();
  const { message } = AntApp.useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (record: Supplier) => {
    setEditing(record);
    setModalOpen(true);
  };

  const onDelete = async (id: string) => {
    try {
      await deleteSupplier(id).unwrap();
      message.success("Supplier deleted");
    } catch (err) {
      const description =
        (err as { data?: { message?: string } })?.data?.message ??
        "Could not delete this supplier";
      message.error(description);
    }
  };

  const columns: ColumnsType<Supplier> = [
    {
      title: "Supplier",
      dataIndex: "name",
      key: "name",
      render: (name: string, record) => (
        <Space direction="vertical" size={0}>
          <span className="font-medium text-slate-800">{name}</span>
          {record.is_verified && (
            <span className="flex items-center gap-1 text-xs text-teal-700">
              <CheckCircleFilled /> Verified
            </span>
          )}
        </Space>
      ),
    },
    {
      title: "Rating",
      dataIndex: "rating",
      key: "rating",
      render: (rating: number | undefined, record) => (
        <Space direction="vertical" size={0}>
          <Rate disabled allowHalf value={rating ?? 0} className="text-sm!" />
          <span className="text-xs text-slate-500">
            {record.total_reviews ?? 0} reviews
          </span>
        </Space>
      ),
    },
    {
      title: "Delivery",
      dataIndex: "delivery_cost",
      key: "delivery_cost",
      render: (cost?: number) => (cost != null ? `$${cost.toFixed(2)}` : "—"),
    },
    {
      title: "Payment",
      dataIndex: "payment_methods",
      key: "payment_methods",
      render: (methods?: Supplier["payment_methods"]) => (
        <Space size={4} wrap>
          {(methods ?? []).length > 0
            ? methods!.map((method) => <Tag key={method}>{method}</Tag>)
            : "—"}
        </Space>
      ),
    },
    {
      title: "Peptide amount",
      dataIndex: "peptide_amount",
      key: "peptide_amount",
      render: (amount?: number) => amount ?? 0,
    },
    {
      title: "Actions",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEdit(record)}
          />
          <Popconfirm
            title="Delete this supplier?"
            description="Suppliers with products cannot be deleted."
            onConfirm={() => onDelete(record._id)}
            okText="Delete"
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Suppliers"
        subtitle="Manage the companies that products belong to."
        extra={
          <>
            <Input
              placeholder="Search suppliers"
              prefix={<SearchOutlined className="text-slate-400" />}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              allowClear
              className="w-56!"
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Add supplier
            </Button>
          </>
        }
      />

      <Table
        rowKey="_id"
        loading={isFetching}
        dataSource={data?.data ?? []}
        columns={columns}
        pagination={{
          pageSize: data?.pagination?.limit,
          total: data?.pagination?.total,
          current: data?.pagination?.page,
          onChange: (nextPage) => setPage(nextPage),
        }}
        className="overflow-hidden rounded-xl bg-white shadow-sm"
        scroll={{ x: 900 }}
      />

      <SupplierFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
      />
    </div>
  );
}
