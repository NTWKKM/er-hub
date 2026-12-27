import { useEffect, useRef } from 'react';

/**
 * Accessible native <dialog> confirmation for unusual adult weights (< 35 kg or > 150 kg).
 * Safe default focus sits on Cancel so reflexive double-Enter cannot bypass the safety check.
 */
export function WeightConfirmDialog({ o }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const pending = o.pendingConfirm;

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (pending) {
      if (typeof el.showModal === 'function') {
        if (!el.open) {
          el.returnValue = '';
          el.showModal();
        }
      } else {
        el.setAttribute('open', '');
      }
      cancelRef.current?.focus();
    } else if (el.open || el.hasAttribute('open')) {
      if (typeof el.close === 'function' && el.open) el.close('');
      else el.removeAttribute('open');
    }
  }, [pending]);

  const handleClose = () => {
    const el = dialogRef.current;
    if (!pending) return;
    const decision = el ? el.returnValue : '';
    if (el) el.returnValue = '';
    if (decision === 'confirm') o.confirmWeight();
    else o.cancelWeight();
  };

  const handleCancel = (e) => {
    e.preventDefault();
    const el = dialogRef.current;
    if (el && typeof el.close === 'function' && el.open) {
      el.close('cancel');
    } else {
      o.cancelWeight();
    }
  };

  const handleSubmit = (e) => {
    const el = dialogRef.current;
    const decision = e.nativeEvent?.submitter?.value || 'cancel';
    // Native showModal() closes the dialog and triggers onClose; jsdom fallback settles immediately.
    if (el && typeof el.showModal === 'function' && el.open) return;
    e.preventDefault();
    if (decision === 'confirm') o.confirmWeight();
    else o.cancelWeight();
  };

  return (
    <dialog
      id="weight-confirm-dialog"
      ref={dialogRef}
      className="weight-confirm-dialog"
      aria-labelledby="weight-confirm-title"
      aria-describedby="weight-confirm-desc"
      onCancel={handleCancel}
      onClose={handleClose}
    >
      <div className="weight-confirm-body">
        <h2 id="weight-confirm-title" className="weight-confirm-title">
          {pending ? pending.title : 'ยืนยันน้ำหนักผู้ป่วย'}
        </h2>
        <p id="weight-confirm-desc" className="weight-confirm-desc">
          {pending ? pending.message : ''}
        </p>
        <form method="dialog" className="weight-confirm-actions" onSubmit={handleSubmit}>
          <button
            type="submit"
            id="weight-confirm-cancel"
            ref={cancelRef}
            className="btn btn-dialog-cancel"
            value="cancel"
            autoFocus
          >
            กลับไปแก้ไขน้ำหนัก
          </button>
          <button
            type="submit"
            id="weight-confirm-accept"
            className="btn btn-dialog-confirm"
            value="confirm"
          >
            ยืนยันน้ำหนักและพิมพ์
          </button>
        </form>
      </div>
    </dialog>
  );
}
