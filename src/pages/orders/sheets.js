import baseCss from '../../styles/base.css?inline';
import printCss from '../../styles/print.css?inline';
import actionBarCss from '../../styles/ui/action-bar.css?inline';

// shared/base.css + shared/print.css + shared/ui/action-bar.css, as every standing order linked them.
export const ORDER_SHEETS = [baseCss, printCss, actionBarCss];
export { baseCss, printCss, actionBarCss };
