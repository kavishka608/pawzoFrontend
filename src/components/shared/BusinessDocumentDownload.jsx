import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage } from '@/services/apiClient';
import { businessService } from '@/services/commerceService';

export function BusinessDocumentDownload({ businessId, documentInfo, className, children }) {
  const [downloading, setDownloading] = useState(false);
  const downloadingRef = useRef(false);

  async function handleDownload() {
    if (downloadingRef.current) return;
    downloadingRef.current = true;
    setDownloading(true);

    let url;
    let link;
    try {
      const blob = await businessService.downloadDocument(businessId, documentInfo.id);
      url = URL.createObjectURL(blob);
      link = document.createElement('a');
      link.href = url;
      link.download = documentInfo.original_name;
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to download the document. Please try again.'));
    } finally {
      link?.remove();
      if (url) setTimeout(() => URL.revokeObjectURL(url), 0);
      downloadingRef.current = false;
      setDownloading(false);
    }
  }

  return (
    <button
      type="button"
      className={className}
      onClick={handleDownload}
      disabled={downloading}
      aria-busy={downloading}
    >
      {children ?? 'Download document'}
    </button>
  );
}
