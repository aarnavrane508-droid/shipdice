// Verified excerpts from published translations.
const quotes = [
  { text: 'Begin therefore with little things.', author: 'Epictetus', work: 'Enchiridion, XII', source: 'https://www.gutenberg.org/files/45109/45109-h/45109-h.htm', translator: 'Thomas W. Higginson' },
  { text: 'Exercise, therefore, what is in your power.', author: 'Epictetus', work: 'Enchiridion, XIV', source: 'https://www.gutenberg.org/files/45109/45109-h/45109-h.htm', translator: 'Thomas W. Higginson' },
  { text: 'First say to yourself Who you wish to be: then do accordingly what you are doing;', author: 'Epictetus', work: 'Discourses, III.23', source: 'https://en.wikisource.org/wiki/Page:Discourses_of_Epictetus.djvu/318', translator: 'George Long' },
  { text: 'Let nothing be done rashly, and at random, but all things according to the most exact and perfect rules of art.', author: 'Marcus Aurelius', work: 'Meditations, IV.2', source: 'https://www.gutenberg.org/files/2680/2680-h/2680-h.htm', translator: 'Meric Casaubon' }
];

export function quoteForIdea(id) {
  let hash = 0;
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return quotes[hash % quotes.length];
}
