import React from 'react';
import { DocumentArrowDownIcon } from './Icons';

interface ExportButtonsProps {
  onExportDocx: () => void;
  onExportPdf: () => void;
  isDisabled: boolean;
}

const ExportButtons: React.FC<ExportButtonsProps> = ({ onExportDocx, onExportPdf, isDisabled }) => {
  return (
    <div className="flex items-center space-x-3">
      <button
        onClick={onExportDocx}
        disabled={isDisabled}
        className="inline-flex items-center px-4 py-2 border border-green-600 dark:border-green-400 text-sm font-medium rounded-md text-green-700 dark:text-green-300 bg-white/50 dark:bg-green-900/20 hover:bg-green-50 dark:hover:bg-green-900/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <DocumentArrowDownIcon className="w-5 h-5 mr-2" />
        DOCX
      </button>
      <button
        onClick={onExportPdf}
        disabled={isDisabled}
        className="inline-flex items-center px-4 py-2 border border-green-600 dark:border-green-400 text-sm font-medium rounded-md text-green-700 dark:text-green-300 bg-white/50 dark:bg-green-900/20 hover:bg-green-50 dark:hover:bg-green-900/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <DocumentArrowDownIcon className="w-5 h-5 mr-2" />
        PDF
      </button>
    </div>
  );
};

export default ExportButtons;