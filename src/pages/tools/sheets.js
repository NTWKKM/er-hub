import baseCss from '../../styles/base.css?inline';
import printCss from '../../styles/print.css?inline';
import toolScreenCss from '../../styles/screen/tool-screen.css?inline';

// Tool pages linked shared/base.css; the redesigned tool screens add tools/screen/tool-screen.css.
export const BASE_SHEETS = [baseCss];
export const BASE_PRINT_SHEETS = [baseCss, printCss];
export const TOOL_SCREEN_SHEETS = [baseCss, toolScreenCss];
import erNoteCss from '../../styles/er-note.css?inline';

// The Home Medication sheet used the ER NOTE stylesheet only.
export const ER_NOTE_SHEETS = [erNoteCss];
