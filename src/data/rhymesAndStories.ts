import { NOTE_FREQ } from '../utils/audioEngine';

export interface RhymeLine {
  text: string;
  notes: number[];
}

export interface KidsRhyme {
  id: string;
  title: string;
  emoji: string;
  category: string;
  ageGroup: string;
  tempoMs: number;
  lines: RhymeLine[];
}

export interface StoryScene {
  heading: string;
  emoji: string;
  text: string;
  dialogue: string;
}

export interface InteractiveStory {
  id: string;
  title: string;
  emoji: string;
  moral: string;
  ageGroup: string;
  scenes: StoryScene[];
  question: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const KIDS_RHYMES: KidsRhyme[] = [
  {
    id: 'twinkle-star',
    title: 'Twinkle, Twinkle, Little Star',
    emoji: '⭐',
    category: 'Classic Lullaby',
    ageGroup: 'Ages 3–8',
    tempoMs: 420,
    lines: [
      {
        text: 'Twinkle, twinkle, little star,',
        notes: [NOTE_FREQ.C4, NOTE_FREQ.C4, NOTE_FREQ.G4, NOTE_FREQ.G4, NOTE_FREQ.A4, NOTE_FREQ.A4, NOTE_FREQ.G4],
      },
      {
        text: 'How I wonder what you are!',
        notes: [NOTE_FREQ.F4, NOTE_FREQ.F4, NOTE_FREQ.E4, NOTE_FREQ.E4, NOTE_FREQ.D4, NOTE_FREQ.D4, NOTE_FREQ.C4],
      },
      {
        text: 'Up above the world so high,',
        notes: [NOTE_FREQ.G4, NOTE_FREQ.G4, NOTE_FREQ.F4, NOTE_FREQ.F4, NOTE_FREQ.E4, NOTE_FREQ.E4, NOTE_FREQ.D4],
      },
      {
        text: 'Like a diamond in the sky!',
        notes: [NOTE_FREQ.G4, NOTE_FREQ.G4, NOTE_FREQ.F4, NOTE_FREQ.F4, NOTE_FREQ.E4, NOTE_FREQ.E4, NOTE_FREQ.D4],
      },
    ],
  },
  {
    id: 'alphabet-adventure',
    title: 'Alphabet Adventure Song',
    emoji: '🔤',
    category: 'Learning Rhyme',
    ageGroup: 'Ages 3–7',
    tempoMs: 380,
    lines: [
      {
        text: 'A, B, C, D, E, F, G — come and learn along with me!',
        notes: [NOTE_FREQ.C4, NOTE_FREQ.C4, NOTE_FREQ.G4, NOTE_FREQ.G4, NOTE_FREQ.A4, NOTE_FREQ.A4, NOTE_FREQ.G4],
      },
      {
        text: 'H, I, J, K, L, M, N, O, P — letters shining happily!',
        notes: [NOTE_FREQ.F4, NOTE_FREQ.F4, NOTE_FREQ.E4, NOTE_FREQ.E4, NOTE_FREQ.D4, NOTE_FREQ.D4, NOTE_FREQ.C4],
      },
      {
        text: 'Q, R, S, T, U, and V — W, X, Y, and Z!',
        notes: [NOTE_FREQ.G4, NOTE_FREQ.G4, NOTE_FREQ.F4, NOTE_FREQ.E4, NOTE_FREQ.E4, NOTE_FREQ.D4],
      },
      {
        text: 'Now I know my A-B-C, next time won’t you sing with me?',
        notes: [NOTE_FREQ.C4, NOTE_FREQ.E4, NOTE_FREQ.G4, NOTE_FREQ.A4, NOTE_FREQ.G4, NOTE_FREQ.E4, NOTE_FREQ.C4],
      },
    ],
  },
  {
    id: 'row-your-boat',
    title: 'Row, Row, Row Your Boat',
    emoji: '⛵',
    category: 'Action Rhyme',
    ageGroup: 'Ages 3–8',
    tempoMs: 390,
    lines: [
      {
        text: 'Row, row, row your boat,',
        notes: [NOTE_FREQ.C4, NOTE_FREQ.C4, NOTE_FREQ.C4, NOTE_FREQ.D4, NOTE_FREQ.E4],
      },
      {
        text: 'Gently down the stream.',
        notes: [NOTE_FREQ.E4, NOTE_FREQ.D4, NOTE_FREQ.E4, NOTE_FREQ.F4, NOTE_FREQ.G4],
      },
      {
        text: 'Merrily, merrily, merrily, merrily,',
        notes: [NOTE_FREQ.C5, NOTE_FREQ.C5, NOTE_FREQ.G4, NOTE_FREQ.G4, NOTE_FREQ.E4, NOTE_FREQ.E4, NOTE_FREQ.C4],
      },
      {
        text: 'Learning is a joyful dream!',
        notes: [NOTE_FREQ.G4, NOTE_FREQ.F4, NOTE_FREQ.E4, NOTE_FREQ.D4, NOTE_FREQ.C4],
      },
    ],
  },
  {
    id: 'mary-lamb',
    title: 'Mary Had a Little Lamb',
    emoji: '🐑',
    category: 'Story Song',
    ageGroup: 'Ages 3–8',
    tempoMs: 380,
    lines: [
      {
        text: 'Mary had a little lamb, little lamb, little lamb,',
        notes: [NOTE_FREQ.E4, NOTE_FREQ.D4, NOTE_FREQ.C4, NOTE_FREQ.D4, NOTE_FREQ.E4, NOTE_FREQ.E4, NOTE_FREQ.E4],
      },
      {
        text: 'Its fleece was white as snow.',
        notes: [NOTE_FREQ.D4, NOTE_FREQ.D4, NOTE_FREQ.D4, NOTE_FREQ.E4, NOTE_FREQ.G4, NOTE_FREQ.G4],
      },
      {
        text: 'And everywhere that Mary went, Mary went, Mary went,',
        notes: [NOTE_FREQ.E4, NOTE_FREQ.D4, NOTE_FREQ.C4, NOTE_FREQ.D4, NOTE_FREQ.E4, NOTE_FREQ.E4, NOTE_FREQ.E4],
      },
      {
        text: 'The lamb was sure to go!',
        notes: [NOTE_FREQ.D4, NOTE_FREQ.D4, NOTE_FREQ.E4, NOTE_FREQ.D4, NOTE_FREQ.C4],
      },
    ],
  },
  {
    id: 'counting-rhyme',
    title: 'One, Two, Buckle My Shoe',
    emoji: '🔢',
    category: 'Numbers Rhyme',
    ageGroup: 'Ages 3–7',
    tempoMs: 400,
    lines: [
      {
        text: 'One, two, buckle my shoe!',
        notes: [NOTE_FREQ.C4, NOTE_FREQ.E4, NOTE_FREQ.G4, NOTE_FREQ.G4, NOTE_FREQ.E4],
      },
      {
        text: 'Three, four, open the door!',
        notes: [NOTE_FREQ.D4, NOTE_FREQ.F4, NOTE_FREQ.A4, NOTE_FREQ.A4, NOTE_FREQ.F4],
      },
      {
        text: 'Five, six, pick up sticks!',
        notes: [NOTE_FREQ.E4, NOTE_FREQ.G4, NOTE_FREQ.C5, NOTE_FREQ.B4, NOTE_FREQ.A4],
      },
      {
        text: 'Seven, eight, lay them straight — nine, ten, let’s count again!',
        notes: [NOTE_FREQ.G4, NOTE_FREQ.F4, NOTE_FREQ.E4, NOTE_FREQ.D4, NOTE_FREQ.C4],
      },
    ],
  },
  {
    id: 'tigo-kindness',
    title: 'Tigo’s Kindness & Sharing Song',
    emoji: '🐯',
    category: 'Mascot Original',
    ageGroup: 'Ages 3–12',
    tempoMs: 390,
    lines: [
      {
        text: 'Hello, friend! Give a sunny smile today!',
        notes: [NOTE_FREQ.C4, NOTE_FREQ.E4, NOTE_FREQ.G4, NOTE_FREQ.A4, NOTE_FREQ.G4],
      },
      {
        text: 'Share your crayons when we draw and play!',
        notes: [NOTE_FREQ.F4, NOTE_FREQ.A4, NOTE_FREQ.G4, NOTE_FREQ.E4, NOTE_FREQ.D4],
      },
      {
        text: 'Say “Please” and “Thank you” loud and clear,',
        notes: [NOTE_FREQ.E4, NOTE_FREQ.G4, NOTE_FREQ.C5, NOTE_FREQ.A4, NOTE_FREQ.G4],
      },
      {
        text: 'Kindness brings rainbow cheer all year!',
        notes: [NOTE_FREQ.F4, NOTE_FREQ.E4, NOTE_FREQ.D4, NOTE_FREQ.C4],
      },
    ],
  },
];

export const INTERACTIVE_STORIES: InteractiveStory[] = [
  {
    id: 'tigo-rainbow-bridge',
    title: 'Tigo and the Rainbow Bridge',
    emoji: '🌈',
    moral: 'Teamwork and kindness turn small ideas into big adventures.',
    ageGroup: 'Ages 3–10',
    scenes: [
      {
        heading: 'Chapter 1 · The Rainy Morning',
        emoji: '🌧️',
        text: 'After a gentle spring shower, Tigo the Tiger cub spotted a sparkling stream blocking the path to the Sunflower Meadow.',
        dialogue: '“How will Little Squirrel cross with her basket of acorns?” wondered Tigo.',
      },
      {
        heading: 'Chapter 2 · Friends Gather Together',
        emoji: '👧👦',
        text: 'Maya brought colourful smooth stones and Aarav carried sturdy fallen branches. Together they measured the stream side by side.',
        dialogue: '“If we place the branches gently and test each step, everyone can cross safely!” said Aarav.',
      },
      {
        heading: 'Chapter 3 · Painting with Sunshine',
        emoji: '🌈',
        text: 'Just as they finished their sturdy little footbridge, the sun peeked out and painted a giant rainbow right over the stream!',
        dialogue: '“Hooray! We built a Rainbow Bridge together!” cheered Maya and Tigo.',
      },
    ],
    question: {
      prompt: 'What helped Tigo, Maya, and Aarav solve the stream problem?',
      options: ['Working together kindly as a team', 'Giving up and going home', 'Waiting for winter'],
      correctIndex: 0,
      explanation: 'Sharing ideas and helping one another made crossing the stream safe and fun for everyone!',
    },
  },
  {
    id: 'clever-crow',
    title: 'The Clever Crow and the Pitcher',
    emoji: '🐦',
    moral: 'Calm thinking and patience help solve tricky puzzles.',
    ageGroup: 'Ages 3–12',
    scenes: [
      {
        heading: 'Chapter 1 · A Very Thirsty Afternoon',
        emoji: '☀️',
        text: 'On a warm summer day, a curious crow flew across the garden looking for cool water. At last, he spotted a tall clay pitcher.',
        dialogue: '“Oh! There is water inside, but my beak cannot reach the bottom,” said the crow.',
      },
      {
        heading: 'Chapter 2 · A Bright Idea',
        emoji: '🪨',
        text: 'Looking around, the crow noticed smooth little pebbles near the garden path. He dropped one pebble into the pitcher — plink! The water rose a tiny bit.',
        dialogue: '“Aha! Pebbles take up space at the bottom and push the water upward!”',
      },
      {
        heading: 'Chapter 3 · Refreshing Success',
        emoji: '💧',
        text: 'One by one, the patient crow dropped pebbles until cool water rose right to the rim. He drank happily and flew off singing.',
        dialogue: '“Whenever a puzzle feels hard, take a breath and think step by step!”',
      },
    ],
    question: {
      prompt: 'Why did the water rise to the top of the pitcher?',
      options: ['The pebbles took up space at the bottom', 'The pitcher shrank smaller', 'Rain filled it up'],
      correctIndex: 0,
      explanation: 'Solid pebbles displace water — pushing the water level higher until the crow could reach it!',
    },
  },
  {
    id: 'maya-magic-seed',
    title: 'Maya’s Sunlit Seed',
    emoji: '🌱',
    moral: 'Small daily care helps living things grow strong.',
    ageGroup: 'Ages 3–9',
    scenes: [
      {
        heading: 'Chapter 1 · Planting Day',
        emoji: '🪴',
        text: 'Maya placed a tiny sunflower seed into soft brown soil near her sunny windowsill and gave it a gentle sprinkle of water.',
        dialogue: '“Sleep well, little seed. I will check on you every morning!” whispered Maya.',
      },
      {
        heading: 'Chapter 2 · Patience Pays Off',
        emoji: '🌿',
        text: 'For five days nothing poked through the soil, yet Maya kept caring for her pot. On Day 6, two bright green baby leaves uncurled!',
        dialogue: '“Look, Tigo! It is stretching toward the warm morning sunlight!”',
      },
      {
        heading: 'Chapter 3 · A Golden Bloom',
        emoji: '🌻',
        text: 'Weeks later, a tall golden sunflower opened wide, welcoming happy honeybees to the balcony garden.',
        dialogue: '“Every big bloom starts with one tiny seed and steady daily care!”',
      },
    ],
    question: {
      prompt: 'What three things helped Maya’s seed grow into a sunflower?',
      options: ['Soil, water, and sunlight', 'Paint, glue, and paper', 'Darkness and ice'],
      correctIndex: 0,
      explanation: 'Seeds need nutritious soil, fresh water, warm sunlight, and patience to grow!',
    },
  },
  {
    id: 'aarav-starlight-rocket',
    title: 'Aarav’s Cardboard Starlight Rocket',
    emoji: '🚀',
    moral: 'Imagination and curiosity can take you anywhere in the universe.',
    ageGroup: 'Ages 5–12',
    scenes: [
      {
        heading: 'Chapter 1 · Mission Control',
        emoji: '📦',
        text: 'Using an empty delivery box, foil stars, and paper tubes, Aarav built the Starlight Express right in the living room.',
        dialogue: '“Five, four, three, two, one — blast off to the Solar System!” announced Captain Aarav.',
      },
      {
        heading: 'Chapter 2 · Orbiting the Planets',
        emoji: '🪐',
        text: 'Through his paper-tube telescope, Aarav counted Mercury, Venus, Earth, Mars, Jupiter, Saturn’s bright rings, Uranus, and Neptune.',
        dialogue: '“Look at Saturn’s sparkling icy rings spinning around the planet!”',
      },
      {
        heading: 'Chapter 3 · Splashdown Home',
        emoji: '🌍',
        text: 'After logging eight planet facts in his explorer notebook, Aarav landed softly back on Earth just in time for dinner.',
        dialogue: '“Earth is my favourite planet because it has oceans, trees, and my family!”',
      },
    ],
    question: {
      prompt: 'Which planet in Aarav’s story is famous for its bright icy rings?',
      options: ['Saturn', 'Mercury', 'Mars'],
      correctIndex: 0,
      explanation: 'Saturn is famous for its spectacular ring system made of ice and rocky particles!',
    },
  },
];
