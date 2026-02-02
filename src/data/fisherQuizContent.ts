
export type QuizQuestion = {
  q: string;
  options: [string, string, string];
  correct: 0 | 1 | 2;
};

export type QuizLevel = {
  id: number;
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
};

export type QuizState = {
  unlockedMax: number;
  lastLevel: number;
};

export const FISHER_QUESTION_BANK: QuizQuestion[] = [

  {
    q: 'Why is silence important on ice?',
    options: ['Fish can be cautious with noise', 'Ice becomes warmer', 'It makes the rod heavier'],
    correct: 0,
  },
  {
    q: 'What should you check before stepping onto a frozen lake?',
    options: ['Ice thickness and clarity', 'Only the wind direction', 'Random guess'],
    correct: 0,
  },
  {
    q: 'Which ice is usually stronger?',
    options: ['Clear blue ice', 'Soft gray slush', 'Wet snow layer'],
    correct: 0,
  },
  {
    q: 'What is a calm habit while waiting for a bite?',
    options: ['Quiet observation', 'Stomping to stay busy', 'Shouting to friends'],
    correct: 0,
  },
  {
    q: 'What can make ice weaker near the surface?',
    options: ['Moving water', 'Stars', 'Cold air'],
    correct: 0,
  },
  {
    q: 'Why do fish move slower in winter?',
    options: ['Cold water slows activity', 'They forget how to swim', 'They become heavier instantly'],
    correct: 0,
  },
  {
    q: 'What movement often works better under ice?',
    options: ['Slow and steady motion', 'Very fast jerks', 'No movement forever'],
    correct: 0,
  },
  {
    q: 'Why is patience useful on ice?',
    options: ['Fish can come slowly', 'Ice melts faster if you wait', 'The hole disappears'],
    correct: 0,
  },
  {
    q: 'What should you do if you hear loud cracking nearby?',
    options: ['Move away calmly', 'Run to the center', 'Ignore it completely'],
    correct: 0,
  },
  {
    q: 'What is the best mindset for ice fishing?',
    options: ['Calm focus', 'Rush and speed', 'Anger at weather'],
    correct: 0,
  },

  {
    q: 'Why can snow-covered ice be risky?',
    options: ['It can hide cracks and thin areas', 'It makes ice always thicker', 'It blocks the sun completely'],
    correct: 0,
  },
  {
    q: 'What is a good safety habit on unknown ice?',
    options: ['Test near shore first', 'Walk fast to the middle', 'Jump to check strength'],
    correct: 0,
  },
  {
    q: 'Why avoid many people standing close together?',
    options: ['Weight concentrates in one area', 'Fish can count people', 'It makes the ice blue'],
    correct: 0,
  },
  {
    q: 'What helps prevent slipping on ice?',
    options: ['Ice cleats / traction', 'Smooth soles', 'Wet socks'],
    correct: 0,
  },
  {
    q: 'What is a calm way to keep warm?',
    options: ['Wear extra layers', 'Remove gloves often', 'Sit on bare ice'],
    correct: 0,
  },
  {
    q: 'What weakens ice during warm periods?',
    options: ['Thaw and refreeze cycles', 'Moonlight', 'Quiet weather'],
    correct: 0,
  },
  {
    q: 'Why keep a small clear working area near the hole?',
    options: ['To avoid tripping and stay organized', 'To make ice melt', 'To scare fish away'],
    correct: 0,
  },
  {
    q: 'What is a calm sign it may be time to change spot?',
    options: ['Long time with no bites', 'You finished tea', 'You like the view'],
    correct: 0,
  },
  {
    q: 'What can sudden bright light near the hole do?',
    options: ['Make fish more cautious', 'Make ice thicker instantly', 'Improve snow color'],
    correct: 0,
  },
  {
    q: 'What should you do after finishing on the ice?',
    options: ['Pack safely and leave the area clean', 'Leave gear on ice', 'Break the ice more'],
    correct: 0,
  },
  {
    q: 'What does calm focus help you notice on ice?',
    options: ['Small signals and subtle movement', 'Only loud sounds', 'Nothing at all'],
    correct: 0,
  },
  {
    q: 'Why do many fishers prefer gentle movements?',
    options: ['It looks natural to fish', 'It freezes water', 'It creates loud echoes'],
    correct: 0,
  },
  {
    q: 'What is a quiet way to improve your chances?',
    options: ['Stay still and consistent', 'Constantly move holes quickly', 'Kick snow into the water'],
    correct: 0,
  },
  {
    q: 'What is a calm way to handle cold hands?',
    options: ['Dry warm mittens and breaks', 'Wash hands in snow', 'Remove gloves often'],
    correct: 0,
  },
  {
    q: 'Why return to the same safe area sometimes?',
    options: ['You know the ice and conditions', 'Because fish always sleep', 'Because the lake is smaller'],
    correct: 0,
  },
  {
    q: 'What is a calm response to strong wind on ice?',
    options: ['Stay close to known safe areas', 'Walk farther to open water', 'Throw snow into the air'],
    correct: 0,
  },
  {
    q: 'What helps keep bait looking natural?',
    options: ['Small controlled motion', 'Dropping it loudly', 'Pulling it out fast'],
    correct: 0,
  },
  {
    q: 'Why is quiet attention a core lesson of ice fishing?',
    options: ['It trains calm patience', 'It makes ice colorful', 'It changes the time'],
    correct: 0,
  },
  {
    q: 'What is a safe way to move on ice?',
    options: ['Slow steps, watching surface', 'Quick running', 'Jumping between cracks'],
    correct: 0,
  },
  {
    q: 'What matters most on ice?',
    options: ['Safety and calm', 'Loud music', 'Speed only'],
    correct: 0,
  },
];


export function buildLevels(): QuizLevel[] {
  const out: QuizLevel[] = [];

  const basics = FISHER_QUESTION_BANK.slice(0, 10);
  const safety = FISHER_QUESTION_BANK.slice(10, 20);
  const mastery = FISHER_QUESTION_BANK.slice(20, 30);

  for (let i = 1; i <= 30; i++) {
    const band = i <= 10 ? 1 : i <= 20 ? 2 : 3;
    const subtitle = band === 1 ? '(Basics)' : band === 2 ? '(Nature & Safety)' : '(Calm Mastery)';

    let questions: QuizQuestion[] = [];
    if (i >= 1 && i <= 3) questions = basics;
    else if (i >= 4 && i <= 6) questions = safety;
    else if (i >= 7 && i <= 9) questions = mastery;
    else {
  
      const bank = band === 1 ? basics : band === 2 ? safety : mastery;
      const start = ((i - 1) * 3) % bank.length;

      const picked: QuizQuestion[] = [];
      for (let k = 0; k < 10; k++) {
        picked.push(bank[(start + k) % bank.length]);
      }
      questions = picked;
    }

    out.push({
      id: i,
      title: `Level ${i}`,
      subtitle,
      questions,
    });
  }

  return out;
}

export const FISHER_QA_LIST: { q: string; answer: string }[] = FISHER_QUESTION_BANK.map((qq) => ({
  q: qq.q,
  answer: qq.options[qq.correct],
}));
