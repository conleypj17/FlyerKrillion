import Prompt from './models/Prompt.js';

// Earlier names are treated as more common
const list = (...names) => names.map((text, i) => ({ text, picks: (names.length - i) * 10 }));

// SAMPLE DATA: replace with the real UD question bank
const samples = [
  {
    text: 'Name a UD residence hall or complex',
    answers: [
      { text: 'Marycrest', aliases: ['Marycrest Complex'], picks: 40 },
      { text: 'Stuart', aliases: ['Stuart Complex', 'Stuart Hall'], picks: 30 },
      { text: 'Founders', aliases: ['Founders Hall'], picks: 20 },
      { text: 'Marianist', aliases: ['Marianist Hall'], picks: 10 }
    ]
  },
  { text: 'Test: name a planet', answers: list('Earth', 'Mars', 'Jupiter', 'Saturn', 'Venus', 'Mercury', 'Uranus', 'Neptune') },
  { text: 'Test: name a day of the week', answers: list('Monday', 'Friday', 'Sunday', 'Saturday', 'Tuesday', 'Wednesday', 'Thursday') },
  { text: 'Test: name a color of the rainbow', answers: list('Red', 'Blue', 'Green', 'Yellow', 'Orange', 'Violet', 'Indigo') },
  { text: 'Test: name a season', answers: list('Summer', 'Winter', 'Spring', 'Fall') },
  { text: 'Test: name a month', answers: list('January', 'December', 'June', 'July', 'May', 'October', 'March', 'April', 'August', 'September', 'November', 'February') },
  { text: 'Test: name a continent', answers: list('Africa', 'Asia', 'Europe', 'North America', 'South America', 'Australia', 'Antarctica') }
];

// Adds any missing sample without touching existing questions
export async function seed() {
  await Prompt.bulkWrite(samples.map(s => ({
    updateOne: { filter: { text: s.text }, update: { $setOnInsert: s }, upsert: true }
  })));
}
