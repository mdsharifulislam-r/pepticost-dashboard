import { useEffect } from "react";
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Row,
  Col,
  App as AntApp,
} from "antd";
import { useGetPeptidesQuery } from "@/features/peptides/peptidesApi";
import { useGetSuppliersQuery } from "@/features/supplier/supplierApi";
import {
  useCreateVendorMutation,
  useUpdateVendorMutation,
} from "@/features/vendor/vendorApi";
import type { Vendor, VendorPayload } from "@/types";

interface VendorFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: Vendor | null;
  defaultSupplierId?: string;
}

const qualityOptions = ["Premium", "Standard", "Economy"];
const statusOptions = ["active", "delete"] as const;

export default function VendorFormModal({
  open,
  onClose,
  editing,
  defaultSupplierId,
}: VendorFormModalProps) {
  const [form] = Form.useForm<VendorPayload>();
  const { data: peptides } = useGetPeptidesQuery({});
  const { data: suppliers } = useGetSuppliersQuery({ page: 1, limit: 100 });
  const [createVendor, { isLoading: creating }] = useCreateVendorMutation();
  const [updateVendor, { isLoading: updating }] = useUpdateVendorMutation();
  const { message } = AntApp.useApp();
  const hasDiscount = Form.useWatch("has_discount", form);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      form.setFieldsValue({
        supplier: editing.supplier,
        price_per_unit: editing.price_per_unit,
        peptide:
          typeof editing.peptide === "string"
            ? editing.peptide
            : editing.peptide._id,
        unit: editing.unit,
        quality: editing.quality,
        has_discount: editing.has_discount,
        discount_amount: editing.discount_amount,
        is_stock: editing.is_stock,
        coupon_code: editing.coupon_code,
        website_url: editing.website_url,
        status: editing.status,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        supplier: defaultSupplierId,
        has_discount: false,
        is_stock: true,
        status: "active",
        quality: "Standard",
      });
    }
  }, [open, editing, form, defaultSupplierId]);

  const onSubmit = async (values: VendorPayload) => {
    try {
      if (editing) {
        await updateVendor({ id: editing._id, body: values }).unwrap();
        message.success("Product updated");
      } else {
        await createVendor(values).unwrap();
        message.success("Product created");
      }
      onClose();
    } catch (err) {
      const description =
        (err as { data?: { message?: string } })?.data?.message ??
        "Something went wrong";
      message.error(description);
    }
  };

  return (
    <Modal
      title={editing ? "Edit product" : "Add product"}
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={creating || updating}
      okText={editing ? "Save changes" : "Create"}
      width={680}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={onSubmit} className="mt-4">
        <Form.Item
          label="Supplier"
          name="supplier"
          rules={[{ required: true, message: "Please select a supplier" }]}
        >
          <Select
            placeholder="Select supplier"
            showSearch
            optionFilterProp="label"
            options={suppliers?.data.map((supplier) => ({
              value: supplier._id,
              label: supplier.name,
            }))}
          />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Peptide"
              name="peptide"
              rules={[{ required: true, message: "Please select a peptide" }]}
            >
              <Select
                placeholder="Select peptide"
                showSearch
                optionFilterProp="label"
                options={peptides?.data.map((peptide) => ({
                  value: peptide._id,
                  label: peptide.name,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Quality" name="quality">
              <Select
                options={qualityOptions.map((quality) => ({
                  value: quality,
                  label: quality,
                }))}
                allowClear
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              label="Price per unit"
              name="price_per_unit"
              rules={[{ required: true, message: "Required" }]}
            >
              <InputNumber min={0} prefix="$" className="w-full!" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              label="Unit"
              name="unit"
              rules={[{ required: true, message: "Required" }]}
            >
              <InputNumber min={0} className="w-full!" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              label="Status"
              name="status"
              rules={[{ required: true, message: "Required" }]}
            >
              <Select
                options={statusOptions.map((status) => ({
                  value: status,
                  label: status,
                }))}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              label="Has discount"
              name="has_discount"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Discount amount (%)" name="discount_amount">
              <InputNumber
                min={0}
                max={100}
                disabled={!hasDiscount}
                className="w-full!"
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Coupon code" name="coupon_code">
              <Input placeholder="e.g. SAVE25" disabled={!hasDiscount} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="In stock" name="is_stock" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Website URL" name="website_url">
          <Input placeholder="https://example.com/product" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
