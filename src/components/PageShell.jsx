import { useStyles, usePageFrame } from '../lib/useStyles.js';
import { TopBar, SkipLink } from './TopBar.jsx';

/**
 * Frame of every order and tool page: its stylesheets (in cascade order), <body class>,
 * document title, skip link and the shared top bar.
 * @param {object} p
 * @param {string} p.title document title
 * @param {string} [p.barTitle] top bar "Name — guideline | Version"; omit for no bar
 * @param {string} [p.shortTitle]
 * @param {string} [p.bodyClass]
 * @param {string[]} p.sheets CSS text, base first
 * @param {object} [p.versions] V1/V2 switch
 */
export function PageShell({ title, barTitle, shortTitle, bodyClass, sheets, versions, lang = 'th', children }) {
  useStyles(...sheets);
  usePageFrame({ title, bodyClass, lang });
  return (
    <>
      {barTitle !== undefined && <SkipLink />}
      {barTitle !== undefined && <TopBar title={barTitle} shortTitle={shortTitle} versions={versions} />}
      {children}
    </>
  );
}
