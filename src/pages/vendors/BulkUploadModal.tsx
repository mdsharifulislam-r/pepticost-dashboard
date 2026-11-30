import { useEffect, useState } from "react";
import { Modal, Upload, Typography, Select, Form, Row, Col, App as AntApp } from "antd";
import { InboxOutlined } from "@ant-design/icons";
import type { UploadFile, UploadProps } from "antd";
import { useGetSuppliersQuery } from "@/features/supplier/supplierApi";
import { useGetPeptidesQuery } from "@/features/peptides/peptidesApi";
import { useBulkUploadVendorsMutation } from "@/features/vendor/vendorApi";

const { Text, Paragraph } = Typography;
const { Dragger } = Upload;

interface BulkUploadModalProps {
  open: boolean;
  onClose: () => void;
  defaultSupplierId?: string;
}

export default function BulkUploadModal({
  open,
  onClose,
  defaultSupplierId,
}: BulkUploadModalProps) {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [supplierId, setSupplierId] = useState<string | undefined>(defaultSupplierId);
  const [peptideId, setPeptideId] = useState<string | undefined>();
  const { data: suppliers } = useGetSuppliersQuery({ page: 1, limit: 100 });
  const { data: peptides } = useGetPeptidesQuery({});
  const [bulkUpload, { isLoading }] = useBulkUploadVendorsMutation();
  const { message } = AntApp.useApp();

  useEffect(() => {
    if (open) {
      setSupplierId(defaultSupplierId);
      setPeptideId(undefined);
    }
  }, [open, defaultSupplierId]);

  const props: UploadProps = {
    accept: ".csv,.xlsx,.xls",
    multiple: false,
    fileList,
    beforeUpload: (file) => {
      setFileList([file]);
      return false;
    },
    onRemove: () => setFileList([]),
  };

  const handleClose = () => {
    setFileList([]);
    onClose();
  };

  const handleUpload = async () => {
    const file = fileList[0]?.originFileObj ?? fileList[0];
    if (!file) {
      message.warning("Please choose an Excel or CSV file first");
      return;
    }

    try {
      await bulkUpload({ supplierId, peptideId, file: file as File }).unwrap();
      message.success("Products imported successfully");
      setFileList([]);
      onClose();
    } catch (err) {
      const description =
        (err as { data?: { message?: string } })?.data?.message ?? "Upload failed";
      message.error(description);
    }
  };

  return (
    <Modal
      title="Bulk upload products"
      open={open}
      onCancel={handleClose}
      onOk={handleUpload}
      confirmLoading={isLoading}
      okText="Upload"
      destroyOnHidden
      width={600}
    >
      <Paragraph type="secondary" style={{ marginBottom: 20 }}>
        Put the supplier name in each row's <Text code>supplier</Text> column. New suppliers are
        created automatically. Rows without a supplier or peptide use the defaults selected below.{" "}
        <a href="/vendor-bulk-upload-sample.csv" download>
          Download sample CSV
        </a>
      </Paragraph>
      <Form layout="vertical" component="div">
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Default supplier"
              extra="Used when a row has no supplier"
            >
              <Select
                placeholder="Select supplier (optional)"
                allowClear
                showSearch
                optionFilterProp="label"
                value={supplierId}
                onChange={setSupplierId}
                options={suppliers?.data.map((supplier) => ({
                  value: supplier._id,
                  label: supplier.name,
                }))}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Default peptide"
              extra="Used when a row has no peptide"
            >
              <Select
                placeholder="Select peptide (optional)"
                allowClear
                showSearch
                optionFilterProp="label"
                value={peptideId}
                onChange={setPeptideId}
                options={peptides?.data.map((peptide) => ({
                  value: peptide._id,
                  label: peptide.name,
                }))}
              />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="File" required style={{ marginBottom: 0 }}>
          <Dragger {...props}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">Click or drag an Excel or CSV file here</p>
            <p className="ant-upload-hint" style={{ padding: "0 16px" }}>
              Columns: supplier, peptide, price_per_unit, unit, quality, has_discount,
              discount_amount, coupon_code, website_url, is_stock
            </p>
          </Dragger>
        </Form.Item>
      </Form>
    </Modal>
  );
}
