// General ER Note template calculators, run on the rendered form (was the page's inline script).
// Listeners carry the page's AbortSignal, so they go when the page unmounts.

export function mount() {
  const ac = new AbortController();
  const { signal } = ac;

  function appendChipToTarget(chip){
    const targetId = chip.closest('.chip-row').getAttribute('data-target');
    const target = document.getElementById(targetId);
    if (!target) return;
    const text = chip.getAttribute('data-text');
    if (target.tagName === 'INPUT'){
      target.value = (target.value ? target.value + ', ' : '') + text;
    } else {
      const sep = target.value.length > 0 && !target.value.match(/[.\s]$/) ? '. ' : '';
      target.value += sep + text + ' ';
    }
    target.dispatchEvent(new Event('input', { bubbles: true })); // saves the draft
  }
  document.querySelectorAll('.chip').forEach(chip=>{
    chip.addEventListener('click', () => appendChipToTarget(chip), { signal });
  });

  return () => ac.abort();
}
