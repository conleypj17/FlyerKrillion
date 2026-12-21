import Prompt from './models/Prompt.js';

// SAMPLE DATA: replace with verified, complete answer lists
const samples = [
  {
    text: 'Name a UD residence hall or complex',
    answers: [
      { text: 'Marycrest', aliases: ['Marycrest Complex'], picks: 40 },
      { text: 'Stuart', aliases: ['Stuart Complex', 'Stuart Hall'], picks: 30 },
      { text: 'Founders', aliases: ['Founders Hall'], picks: 20 },
      { text: 'Marianist', aliases: ['Marianist Hall'], picks: 10 }
    ]
  }
];

export async function seed() {
  if (await Prompt.exists({})) return;
  await Prompt.insertMany(samples);
}
