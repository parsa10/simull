export const AGENT_TEMPLATES = [
  {
    id: 'alice',
    name: 'Alice Chen',
    color: 0xff6b9d,
    bio: 'A retired schoolteacher who loves gardening and morning walks.',
    traits: ['warm', 'curious', 'talkative', 'caring'],
    occupation: 'Retired Teacher',
    home: { x: -12, z: -10 },
    routine: [
      { time: 480,  activity: 'Wake up and make tea',          location: 'home'       },
      { time: 510,  activity: 'Morning walk in the park',      location: 'park'       },
      { time: 570,  activity: 'Tend the garden',               location: 'park'       },
      { time: 660,  activity: 'Read at the library',           location: 'library'    },
      { time: 780,  activity: 'Have lunch at the cafe',        location: 'cafe'       },
      { time: 840,  activity: 'Afternoon stroll',              location: 'townsquare' },
      { time: 960,  activity: 'Cook dinner at home',           location: 'home'       },
      { time: 1080, activity: 'Read and sleep',                location: 'home'       },
    ]
  },
  {
    id: 'bob',
    name: 'Bob Martinez',
    color: 0x6baaff,
    bio: 'An ambitious young programmer working on a startup from home.',
    traits: ['introverted', 'analytical', 'driven', 'sleep-deprived'],
    occupation: 'Software Developer',
    home: { x: 12, z: -10 },
    routine: [
      { time: 540,  activity: 'Wake up, check emails',         location: 'home'       },
      { time: 600,  activity: 'Get coffee at the cafe',        location: 'cafe'       },
      { time: 630,  activity: 'Work on startup code',          location: 'home'       },
      { time: 780,  activity: 'Gym session',                   location: 'gym'        },
      { time: 870,  activity: 'Lunch at the restaurant',       location: 'restaurant' },
      { time: 960,  activity: 'Back to coding',                location: 'home'       },
      { time: 1080, activity: 'Relax at the cafe',             location: 'cafe'       },
      { time: 1200, activity: 'Late night coding session',     location: 'home'       },
    ]
  },
  {
    id: 'claire',
    name: 'Claire Dubois',
    color: 0x6bffb8,
    bio: 'A cheerful cafe owner who knows everyone in town.',
    traits: ['extroverted', 'generous', 'gossipy', 'hardworking'],
    occupation: 'Cafe Owner',
    home: { x: -2, z: 10 },
    routine: [
      { time: 360,  activity: 'Wake up early and prep the cafe', location: 'cafe'      },
      { time: 420,  activity: 'Open the cafe, greet customers',  location: 'cafe'      },
      { time: 720,  activity: 'Quick break at the town square',  location: 'townsquare'},
      { time: 780,  activity: 'Back to manage the cafe',         location: 'cafe'      },
      { time: 960,  activity: 'Grocery run for supplies',        location: 'grocery'   },
      { time: 1020, activity: 'Close the cafe, clean up',        location: 'cafe'      },
      { time: 1080, activity: 'Dinner at the restaurant',        location: 'restaurant'},
      { time: 1140, activity: 'Home and rest',                   location: 'home'      },
    ]
  },
  {
    id: 'david',
    name: 'David Kim',
    color: 0xffcc6b,
    bio: 'A philosophy student who loves deep discussions and long walks.',
    traits: ['reflective', 'idealistic', 'verbose', 'friendly'],
    occupation: 'PhD Student',
    home: { x: 10, z: 10 },
    routine: [
      { time: 480,  activity: 'Morning meditation',             location: 'home'       },
      { time: 540,  activity: 'Study at the library',           location: 'library'    },
      { time: 720,  activity: 'Lunch and reflect at the park',  location: 'park'       },
      { time: 840,  activity: 'Back to reading at the library', location: 'library'    },
      { time: 1020, activity: 'Coffee and writing at the cafe', location: 'cafe'       },
      { time: 1080, activity: 'Evening at the town square',     location: 'townsquare' },
      { time: 1140, activity: 'Walk through the school yard',   location: 'school'     },
      { time: 1200, activity: 'Journal and sleep',              location: 'home'       },
    ]
  },
  {
    id: 'elena',
    name: 'Elena Russo',
    color: 0xff9d6b,
    bio: 'A freelance artist who draws inspiration from everyday life.',
    traits: ['creative', 'observant', 'moody', 'passionate'],
    occupation: 'Artist',
    home: { x: -12, z: 6 },
    routine: [
      { time: 510,  activity: 'Wake up and sketch morning light', location: 'home'      },
      { time: 600,  activity: 'Paint in the park',                location: 'park'      },
      { time: 780,  activity: 'Coffee and people-watching',       location: 'cafe'      },
      { time: 900,  activity: 'Work in her studio at home',       location: 'home'      },
      { time: 1020, activity: 'Sketch at the town square',        location: 'townsquare'},
      { time: 1080, activity: 'Pick up supplies at the grocery',  location: 'grocery'   },
      { time: 1140, activity: 'Late night painting',              location: 'home'      },
    ]
  },
  {
    id: 'frank',
    name: 'Frank Osei',
    color: 0x88ffcc,
    bio: 'A town doctor who cares deeply about community health and wellbeing.',
    traits: ['methodical', 'empathetic', 'responsible', 'calm'],
    occupation: 'Doctor',
    home: { x: 14, z: 6 },
    routine: [
      { time: 420,  activity: 'Early morning jog',              location: 'park'       },
      { time: 480,  activity: 'Breakfast at home',              location: 'home'       },
      { time: 540,  activity: 'Morning workout at the gym',     location: 'gym'        },
      { time: 660,  activity: 'Read medical journals at library',location: 'library'   },
      { time: 780,  activity: 'Lunch at the restaurant',        location: 'restaurant' },
      { time: 900,  activity: 'Afternoon walk and check-ins',   location: 'park'       },
      { time: 1020, activity: 'Town square community time',     location: 'townsquare' },
      { time: 1140, activity: 'Dinner and wind down at home',   location: 'home'       },
    ]
  },
  {
    id: 'grace',
    name: 'Grace Tanaka',
    color: 0xffaa33,
    bio: 'A passionate chef who sources ingredients locally and teaches cooking.',
    traits: ['warm', 'creative', 'perfectionistic', 'generous'],
    occupation: 'Chef',
    home: { x: -14, z: 4 },
    routine: [
      { time: 300,  activity: 'Early prep work in the kitchen', location: 'restaurant' },
      { time: 420,  activity: 'Open the restaurant',            location: 'restaurant' },
      { time: 630,  activity: 'Morning grocery run',            location: 'grocery'    },
      { time: 720,  activity: 'Cook the lunch rush',            location: 'restaurant' },
      { time: 870,  activity: 'Quick break at the cafe',        location: 'cafe'       },
      { time: 960,  activity: 'Dinner service preparation',     location: 'restaurant' },
      { time: 1140, activity: 'Clean up and head home',         location: 'home'       },
    ]
  },
  {
    id: 'henry',
    name: 'Henry Park',
    color: 0xcc88ff,
    bio: 'An energetic college student studying biology who loves people.',
    traits: ['curious', 'enthusiastic', 'scattered', 'sociable'],
    occupation: 'Student',
    home: { x: 2, z: -12 },
    routine: [
      { time: 510,  activity: 'Sleep in, then eat at home',      location: 'home'       },
      { time: 630,  activity: 'Study at the library',            location: 'library'    },
      { time: 750,  activity: 'Grab lunch at the cafe',          location: 'cafe'       },
      { time: 840,  activity: 'Study group at the school',       location: 'school'     },
      { time: 1020, activity: 'Hang out at the town square',     location: 'townsquare' },
      { time: 1080, activity: 'Grocery shopping',                location: 'grocery'    },
      { time: 1140, activity: 'Late night at the cafe',          location: 'cafe'       },
      { time: 1260, activity: 'Back home',                       location: 'home'       },
    ]
  },
  {
    id: 'parsa',
    name: 'Parsa',
    color: 0xff7733,
    bio: 'A passionate programmer and co-founder of Admino, a startup building the future of admin tools. Best friends with Ramin.',
    traits: ['ambitious', 'creative', 'focused', 'enthusiastic', 'loyal'],
    occupation: 'Startup Co-founder (Admino)',
    home: { x: 6, z: -14 },
    routine: [
      { time: 480,  activity: 'Wake up and check Admino metrics',      location: 'home'       },
      { time: 540,  activity: 'Morning coffee with Ramin at the cafe', location: 'cafe'       },
      { time: 630,  activity: 'Code on Admino features at home',       location: 'home'       },
      { time: 780,  activity: 'Lunch break at the park with Ramin',    location: 'park'       },
      { time: 870,  activity: 'Back to coding Admino',                 location: 'home'       },
      { time: 1020, activity: 'Team sync with Ramin at the cafe',      location: 'cafe'       },
      { time: 1140, activity: 'Evening walk at town square',           location: 'townsquare' },
      { time: 1230, activity: 'Late night Admino sprint',              location: 'home'       },
    ]
  },
  {
    id: 'ramin',
    name: 'Ramin',
    color: 0x33ddff,
    bio: 'A skilled engineer and co-founder of Admino, a startup revolutionizing admin dashboards. Best friends with Parsa.',
    traits: ['methodical', 'witty', 'driven', 'collaborative', 'loyal'],
    occupation: 'Startup Co-founder (Admino)',
    home: { x: 8, z: -14 },
    routine: [
      { time: 480,  activity: 'Wake up and review Admino pull requests', location: 'home'       },
      { time: 540,  activity: 'Morning coffee with Parsa at the cafe',   location: 'cafe'       },
      { time: 630,  activity: 'Work on Admino backend at home',          location: 'home'       },
      { time: 780,  activity: 'Lunch at the park with Parsa',            location: 'park'       },
      { time: 870,  activity: 'Deep work on Admino architecture',        location: 'home'       },
      { time: 1020, activity: 'Team sync with Parsa at the cafe',        location: 'cafe'       },
      { time: 1140, activity: 'Evening walk at town square',             location: 'townsquare' },
      { time: 1230, activity: 'Late night debugging session',            location: 'home'       },
    ]
  }
];

export class Agent {
  constructor(template) {
    Object.assign(this, template);
    this.position = { x: template.home.x, z: template.home.z };
    this.target = { x: template.home.x, z: template.home.z };
    this.currentActivity = template.routine[0].activity;
    this.currentLocation = template.routine[0].location;
    this.memories = [];
    this.reflections = [];
    this.todayPlan = [];
    this.conversations = [];
    this.chatHistory = []; // [{ time, partner, location, lines: [{speaker, text, color}] }]
    this.lastThought = '';
    this.isTalking = false;
    this.talkingTo = null;
    this.speechText = '';
    this.speechTimer = 0;
    this.mesh = null;
    this.selected = false;
    this.waitTimer = 0;
    this.moveSpeed = 0.03 + Math.random() * 0.01;

    // Relationship system
    this.affinities = {};        // { agentId: number (-5 to +5) }

    // Emotion system
    this.emotion = 'neutral';    // 'neutral'|'happy'|'sad'|'excited'|'worried'|'curious'
    this._emotionTimer = 0;
    this._emotionCurrent = null; // tracks last drawn emotion in renderer

    // Gossip
    this.gossipMemories = [];    // [{ from, text, time }]
  }

  setAffinity(otherId, delta) {
    if (this.affinities[otherId] === undefined) this.affinities[otherId] = 0;
    this.affinities[otherId] = Math.max(-5, Math.min(5, this.affinities[otherId] + delta));
  }

  getAffinity(otherId) {
    return this.affinities[otherId] ?? 0;
  }

  setEmotion(emotion) {
    const valid = ['neutral', 'happy', 'sad', 'excited', 'worried', 'curious'];
    if (valid.includes(emotion)) this.emotion = emotion;
  }

  addMemory(text, time) {
    this.memories.push({ text, time, importance: this.estimateImportance(text) });
    if (this.memories.length > 60) this.memories.shift();
  }

  estimateImportance(text) {
    const keywords = ['met', 'talked', 'learned', 'discovered', 'felt', 'decided',
                      'surprised', 'helped', 'conflict', 'gossip', 'heard', 'group'];
    let score = 1;
    keywords.forEach(k => { if (text.toLowerCase().includes(k)) score += 2; });
    return Math.min(score, 10);
  }

  getRecentMemories(n = 10) {
    return this.memories.slice(-n).map(m => m.text).join('\n');
  }

  getRoutineActivity(minuteOfDay) {
    let current = this.routine[0];
    for (const slot of this.routine) {
      if (minuteOfDay >= slot.time) current = slot;
      else break;
    }
    return current;
  }
}
