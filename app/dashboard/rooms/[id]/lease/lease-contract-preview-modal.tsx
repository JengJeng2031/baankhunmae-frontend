"use client";

import { DocumentPreviewModal } from "./document-preview-modal";
import { LeaseContractPrintDocument, type LeasePrintData } from "./lease-contract-print-document";

type Props = {
  open: boolean;
  printData: LeasePrintData;
  fileName: string;
  onClose: () => void;
};

export function LeaseContractPreviewModal({
  open,
  printData,
  fileName,
  onClose,
}: Props) {
  return (
    <DocumentPreviewModal
      open={open}
      title="ตัวอย่างสัญญาเช่า (PDF)"
      fileName={fileName}
      onClose={onClose}
    >
      <LeaseContractPrintDocument data={printData} />
    </DocumentPreviewModal>
  );
}
