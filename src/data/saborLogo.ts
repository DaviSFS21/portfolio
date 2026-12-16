// Sabor do Reino lockup for its Home card: white name and golden crown (the brand's negative version),
// drawn inline so the crown can trace itself stroke by stroke when the card is revealed (styles in global.css).
import raw from '../content/projects/sabor-do-reino/logo-negativa.svg?raw';

export const SABOR_LOGO = raw
  .replace(/<title>[^<]*<\/title><style>[^<]*<\/style>/, '')
  .replace(' role="img" aria-label="Sabor do Reino"', ' class="sdr-logo" aria-hidden="true" focusable="false"')
  .replace(/ id="/g, ' id="sdr-')
  .replace(/url\(#/g, 'url(#sdr-')
  .replace(/(<g id="sdr-coroa"[^>]*>)/, '<g class="sdr-coroa">$1')
  .replace('<g id="sdr-nome">', '</g><g id="sdr-nome" class="sdr-nome">')
  .replace(/class="coroa-traco"/g, 'class="sdr-traco" pathLength="1"')
  .replace(/class="logo-texto"/g, 'class="sdr-texto"');

export const SABOR_GREEN = '#0a3323';
