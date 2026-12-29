/**
 * Shared popover dialog for Clinical Guidelines & Evidence (screen only, hidden in print).
 * Triggered by a button with popoverTarget={id} in ActionBar, BottomTipBar, or InfoPopoverTrigger.
 */
export function GuidelinesPopover({ id, title, subtitle, className = 'tips-pop no-print', children }) {
  return (
    <div id={id} popover="" role="dialog" aria-labelledby={`${id}-title`} className={className}>
      <div className="tips-pop-head">
        <h2 id={`${id}-title`}>{title}</h2>
        <button type="button" className="tips-pop-close" popoverTarget={id} popoverTargetAction="hide">ปิด</button>
      </div>
      {subtitle && <p className="tips-pop-sub">{subtitle}</p>}
      <div className="tips-pop-body">{children}</div>
    </div>
  );
}

/**
 * Compact circular `?` icon trigger for inline clinical evidence popovers.
 */
export function InfoPopoverTrigger({ targetId, label = '?', ariaLabel = 'Clinical evidence & guidelines', title, buttonId, className = '' }) {
  return (
    <button
      type="button"
      id={buttonId}
      className={`info-popover-btn no-print${className ? ` ${className}` : ''}`}
      popoverTarget={targetId}
      aria-haspopup="dialog"
      aria-label={ariaLabel}
      title={title || ariaLabel}
    >{label}</button>
  );
}

/**
 * Compact bottom tip bar for tool pages that do not use the standing-order ActionBar.
 */
export function BottomTipBar({ targetId, label = 'Guidelines', buttonId, variant = 'text', ariaLabel, title }) {
  const isIcon = variant === 'icon';
  return (
    <div className="tool-tip-bar no-print" role="region" aria-label="Clinical reference">
      <div className="tool-tip-bar-inner">
        <button
          type="button"
          id={buttonId}
          className={isIcon ? 'info-popover-btn' : 'tool-tip-btn'}
          popoverTarget={targetId}
          aria-haspopup="dialog"
          aria-label={ariaLabel || (isIcon ? label : undefined)}
          title={title}
        >{isIcon ? '?' : label}</button>
      </div>
    </div>
  );
}
