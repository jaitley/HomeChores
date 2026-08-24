export const WAGE_PER_MINUTE = 15 / 60;

export const DEFAULT_SUGGESTIONS = [
  { title: 'Take out trash',        durationMin: 8,  category: 'outdoor'   },
  { title: 'Pick up dog poop',      durationMin: 10, category: 'pet-care'  },
  { title: 'Wash dishes',           durationMin: 20, category: 'kitchen'   },
  { title: 'Vacuum living room',    durationMin: 15, category: 'cleaning'  },
  { title: 'Make bed',              durationMin: 5,  category: 'cleaning'  },
  { title: 'Feed the dog',          durationMin: 5,  category: 'pet-care'  },
  { title: 'Water plants',          durationMin: 10, category: 'outdoor'   },
  { title: 'Clean bedroom',         durationMin: 20, category: 'cleaning'  },
  { title: 'Take out recycling',    durationMin: 5,  category: 'outdoor'   },
  { title: 'Fold laundry',          durationMin: 15, category: 'laundry'   },
  { title: 'Sweep porch',           durationMin: 10, category: 'outdoor'   },
  { title: 'Wash car',              durationMin: 30, category: 'outdoor'   },
  { title: 'Mow lawn',              durationMin: 30, category: 'outdoor'   },
  { title: 'Clean bathroom',        durationMin: 20, category: 'cleaning'  },
  { title: 'Load dishwasher',       durationMin: 8,  category: 'kitchen'   },
];

export const calculateEarnings = (durationMin) => {
  if (!durationMin || isNaN(durationMin)) return 0;
  return Math.round(durationMin * WAGE_PER_MINUTE * 100) / 100;
};
