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
import {
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
} from "@/features/supplier/supplierApi";
import type { Supplier, SupplierPayload, VendorPaymentMethod } from "@/types";

interface SupplierFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: Supplier | null;
}

const paymentMethodOptions: VendorPaymentMethod[] = [
  "Credit/Debit Card",
  "Paypal",
  "Stripe",
  "Bank",
  "Apple Pay",
  "Google Pay",
];

export default function SupplierFormModal({
  open,
  onClose,
  editing,
}: SupplierFormModalProps) {
  const [form] = Form.useForm<SupplierPayload>();
  const [createSupplier, { isLoading: creating }] = useCreateSupplierMutation();
  const [updateSupplier, { isLoading: updating }] = useUpdateSupplierMutation();
  const { message } = AntApp.useApp();

  useEffect(() => {
    if (!open) return;
    if (editing) {
      form.setFieldsValue({
        name: editing.name,
        is_verified: editing.is_verified,
        rating: editing.rating,
        total_reviews: editing.total_reviews,
        about: editing.about,
        delivery_cost: editing.delivery_cost,
        payment_methods: editing.payment_methods ?? [],
        peptide_amount: editing.peptide_amount,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        is_verified: false,
        rating: 0,
        total_reviews: 0,
        delivery_cost: 0,
        peptide_amount: 0,
        payment_methods: [],
      });
    }
  }, [open, editing, form]);

  const onSubmit = async (values: SupplierPayload) => {
    try {
      if (editing) {
        await updateSupplier({ id: editing._id, body: values }).unwrap();
        message.success("Supplier updated");
      } else {
        await createSupplier(values).unwrap();
        message.success("Supplier created");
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
      title={editing ? "Edit supplier" : "Add supplier"}
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={creating || updating}
      okText={editing ? "Save changes" : "Create"}
      width={680}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={onSubmit} className="mt-4">
        <Row gutter={16}>
          <Col span={16}>
            <Form.Item
              label="Supplier name"
              name="name"
              rules={[{ required: true, message: "Please enter a name" }]}
            >
              <Input placeholder="e.g. Peptide Sciences" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              label="Verified"
              name="is_verified"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="Rating" name="rating">
              <InputNumber min={0} max={5} step={0.1} className="w-full!" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Total reviews" name="total_reviews">
              <InputNumber min={0} className="w-full!" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Delivery cost" name="delivery_cost">
              <InputNumber min={0} prefix="$" className="w-full!" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Peptide amount" name="peptide_amount">
          <InputNumber min={0} className="w-full!" />
        </Form.Item>

        <Form.Item label="Payment methods" name="payment_methods">
          <Select
            mode="multiple"
            placeholder="Select accepted payment methods"
            options={paymentMethodOptions.map((method) => ({
              value: method,
              label: method,
            }))}
          />
        </Form.Item>

        <Form.Item label="About" name="about">
          <Input.TextArea rows={3} placeholder="Short description of this supplier" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
