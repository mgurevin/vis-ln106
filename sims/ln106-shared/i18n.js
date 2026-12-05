// The page's language: 'tr' or 'en'. Every label carries both; the chosen one leads and the other follows small.
export const I18N = {lang: 'tr'};
export const setLang = (l) => (I18N.lang = l === 'en' ? 'en' : 'tr');
/** the leading text */
export const tx = (tr, en) => (I18N.lang === 'tr' ? tr : en);
/** the small second text in the other language */
export const t2 = (tr, en) => (I18N.lang === 'tr' ? en : tr);
/** a {tr, en} pair as {p, s}: leading and second */
export const ps = (o) => (o ? {p: tx(o.tr, o.en), s: t2(o.tr, o.en)} : {p: '', s: ''});
/** the remembered choice, else Turkish if any of the browser's languages is Turkish, else English */
export const langFromBrowser = () => {
  try {
    const saved = localStorage.getItem('ln106.lang');
    if (saved === 'tr' || saved === 'en') return saved;
  } catch (e) {
    /* storage may be blocked */
  }
  const list = [...(navigator.languages || []), navigator.language || ''];
  return list.some((l) => String(l).toLowerCase().startsWith('tr')) ? 'tr' : 'en';
};
export const rememberLang = (l) => {
  try {
    localStorage.setItem('ln106.lang', l);
  } catch (e) {
    /* storage may be blocked */
  }
};
