import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { docUrl } from './assets.js';

// ?print-blank-direct=true (the portal kiosk links and the rt-PA "Blank NIHSS" popup):
// print the blank form at once.
export function usePrintBlankDirect(printBlank) {
  const [params] = useSearchParams();
  const done = useRef(false);
  const fnRef = useRef(printBlank);
  fnRef.current = printBlank;
  const direct = params.get('print-blank-direct') === 'true';
  useEffect(() => {
    if (!direct || done.current) return;
    // After the page has painted, so the blank template is what prints.
    const id = setTimeout(() => {
      if (done.current) return;
      done.current = true;
      fnRef.current();
    }, 50);
    return () => clearTimeout(id);
  }, [direct]);
  return direct;
}

// Same, for orders whose blank form is a source PDF: open the PDF instead of the page.
export function usePrintBlankDirectPdf(pdfPath) {
  const [params] = useSearchParams();
  const direct = params.get('print-blank-direct') === 'true';
  useEffect(() => {
    if (direct) window.location.replace(docUrl(pdfPath));
  }, [direct, pdfPath]);
  return direct;
}
