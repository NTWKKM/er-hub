// "Blank NIHSS": the NIHSS sheet in a small window that prints itself blank at once.
export function openBlankNihss(route, onBlocked) {
  const win = window.open(`#${route}?print-blank-direct=true`, '_blank', 'width=900,height=700,menubar=no,toolbar=no,scrollbars=yes');
  if (!win) {
    onBlocked?.();
    return false;
  }
  return true;
}
