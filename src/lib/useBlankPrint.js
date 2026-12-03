import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * Blank-form printing for orders printed from the page itself (was ED_BLANK_PRINT): the print
 * area shows the blank template until the next edit, or until the print dialog closes.
 * @param {boolean} [initial=false]
 */
export function useBlankPrint(initial = false) {
  const [blank, setBlank] = useState(initial);
  useEffect(() => {
    const back = () => setBlank(false);
    window.addEventListener('afterprint', back);
    return () => window.removeEventListener('afterprint', back);
  }, []);
  const printBlank = useCallback(() => {
    flushSync(() => setBlank(true));
    window.print();
  }, []);
  const printFilled = useCallback(() => {
    flushSync(() => setBlank(false));
    window.print();
  }, []);
  return { blank, setBlank, printBlank, printFilled };
}

export const BLANK_DATE_TIME = 'วันที่ .................... เวลา ....................';
