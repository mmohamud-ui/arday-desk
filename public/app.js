// Draws the page in the language of ?lang= and adds the AI Connect chat with that language's words.

import { SYSTEM, toolLabels, WORDS } from './words.js';

const asked = new URLSearchParams(location.search).get('lang');
const lang = Object.hasOwn(WORDS, asked ?? '') ? asked : 'en';
const words = WORDS[lang];
document.documentElement.lang = lang;
document.documentElement.dir = words.dir;
document.title = `${words.title} · Arday Desk`;

const node = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);

for (const element of document.querySelectorAll('[data-word]')) {
  element.textContent = words[element.dataset.word];
}
for (const [code, { name }] of Object.entries(WORDS)) {
  const link = node('a', name, { href: `?lang=${code}`, lang: code });
  if (code === lang) {
    link.setAttribute('aria-current', 'page');
  }
  document.querySelector('.languages').append(link);
}

const chat = document.createElement('aiconnect-chat');
for (const [name, value] of Object.entries({
  variant: 'inline', mcp: '/api/mcp', locale: words.chatLocale, system: SYSTEM, heading: words.heading, intro: words.intro,
  placeholder: words.placeholder, suggestions: JSON.stringify(words.suggestions),
  'tool-labels': JSON.stringify(toolLabels(words)), credit: '',
})) {
  chat.setAttribute(name, value);
}
document.querySelector('.desk').append(chat);

const data = await (await fetch('/data.json')).json();
const money = new Intl.NumberFormat('en-KE');
// Browsers write Somali dates month first, so the Somali page uses the day-first form.
const DATE_LOCALES = { en: 'en-GB', so: 'en-GB', ar: 'ar-u-nu-latn', sw: 'sw' };
const day = new Intl.DateTimeFormat(DATE_LOCALES[lang], { day: 'numeric', month: 'short', timeZone: 'UTC' });
for (const programme of data.programmes) {
  const row = node('tr', '');
  row.append(
    node('td', programme.name, { lang: 'en', dir: 'auto' }),
    node('td', programme.years),
    node('td', `${data.currency} ${money.format(programme.semesterFee)}`, { dir: 'ltr' }),
  );
  document.querySelector('tbody').append(row);
}
for (const [index, entry] of data.dates.entries()) {
  const item = node('li', '');
  item.append(node('time', day.format(new Date(entry.date)), { dateTime: entry.date }), node('span', words.events[index]));
  document.querySelector('.dates').append(item);
}
