import React from 'react';
import { PreviewImportModal } from './PreviewImportModal';
import { ParsedSheetOption } from '../../utils/sheetParser';

export interface BulkImportPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmImport: () => void;
  parsedOptions: ParsedSheetOption[];
  currency: string;
  sourceType?: 'paste' | 'upload' | 'google-sheets';
}

/**
 * BulkImportPreviewModal
 * Direct preview modal component for spreadsheet bulk import and option transformation.
 */
export const BulkImportPreviewModal: React.FC<BulkImportPreviewModalProps> = ({
  isOpen,
  onClose,
  onConfirmImport,
  parsedOptions,
  currency,
  sourceType = 'upload'
}) => {
  return (
    <PreviewImportModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirmImport={onConfirmImport}
      parsedOptions={parsedOptions}
      currency={currency}
      sourceType={sourceType}
    />
  );
};
