import React from 'react';
import { formatFileSize, formatMimeLabel } from '@/utils/imageValidation';
import type { ProcessingLogItem } from '@/types';

interface ProcessingLogTableProps {
  items: ProcessingLogItem[];
}

export const ProcessingLogTable: React.FC<ProcessingLogTableProps> = ({ items }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[#282238] text-xs text-[#A1A1AA]">
            <th className="pb-3 font-medium">File</th>
            <th className="pb-3 font-medium">Format</th>
            <th className="pb-3 font-medium">Size</th>
            <th className="pb-3 font-medium">Status</th>
            <th className="pb-3 font-medium">Time</th>
            <th className="pb-3 font-medium text-right">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#282238]/60">
          {items.map((item) => (
            <tr key={item.id} className="text-[#A1A1AA]">
              <td className="py-3.5 pr-4 font-medium text-white truncate max-w-[200px]">
                {item.fileName}
              </td>
              <td className="py-3.5 pr-4">{formatMimeLabel(item.mimeType)}</td>
              <td className="py-3.5 pr-4">{formatFileSize(item.fileSizeBytes)}</td>
              <td className="py-3.5 pr-4">
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    item.status === 'completed'
                      ? 'bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/30'
                      : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {item.status}
                </span>
              </td>
              <td className="py-3.5 pr-4">
                {item.processingTimeMs ? `${(item.processingTimeMs / 1000).toFixed(2)}s` : '—'}
              </td>
              <td className="py-3.5 text-right text-xs">
                {new Date(item.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
