// Mock data for Daily Dose app

export const todayHistory = [
  {
    id: 1,
    year: "1969",
    event: "Neil Armstrong becomes the first person to walk on the moon",
    image: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&h=300&fit=crop"
  },
  {
    id: 2,
    year: "1990",
    event: "The Hubble Space Telescope is deployed into low Earth orbit",
    image: "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=400&h=300&fit=crop"
  },
  {
    id: 3,
    year: "2004",
    event: "Facebook is founded by Mark Zuckerberg at Harvard University",
    image: "https://images.unsplash.com/photo-1611262588024-d12430b98920?w=400&h=300&fit=crop"
  }
];

export const funFact = {
  id: 1,
  fact: "Honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still perfectly edible!",
  category: "Nature",
  illustration: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=300&fit=crop"
};

export const dailyPuzzle = {
  id: 1,
  question: "Which planet in our solar system has the most moons?",
  options: [
    "Jupiter",
    "Saturn", 
    "Neptune",
    "Uranus"
  ],
  correctAnswer: 1, // Saturn
  hint: "This planet is famous for its beautiful ring system and has over 80 known moons!",
  timeLimit: 60, // seconds
  points: 10
};

export const leaderboardData = {
  today: [
    { id: 1, name: "Alex Chen", score: 285, rank: 1, avatar: "AC", isCurrentUser: false },
    { id: 2, name: "Sarah Johnson", score: 270, rank: 2, avatar: "SJ", isCurrentUser: false },
    { id: 3, name: "Mike Rodriguez", score: 255, rank: 3, avatar: "MR", isCurrentUser: false },
    { id: 4, name: "You", score: 240, rank: 4, avatar: "YU", isCurrentUser: true },
    { id: 5, name: "Emma Wilson", score: 220, rank: 5, avatar: "EW", isCurrentUser: false }
  ],
  myScores: [
    { date: "2025-01-15", score: 240, rank: 4 },
    { date: "2025-01-14", score: 195, rank: 8 },
    { date: "2025-01-13", score: 275, rank: 2 },
    { date: "2025-01-12", score: 180, rank: 12 },
    { date: "2025-01-11", score: 160, rank: 15 }
  ]
};

export const userProfile = {
  id: 1,
  name: "John Doe",
  email: "john.doe@example.com",
  avatar: "JD",
  streak: 12,
  totalPoints: 2850,
  badges: [
    { id: 1, name: "Week Warrior", description: "Complete 7 days in a row", earned: true },
    { id: 2, name: "History Buff", description: "Answer 50 history questions correctly", earned: true },
    { id: 3, name: "Fact Master", description: "Read 100 fun facts", earned: false },
    { id: 4, name: "Puzzle Pro", description: "Solve 30 puzzles without hints", earned: false }
  ],
  settings: {
    dailyReminder: true,
    language: "English",
    darkMode: false
  }
};

export const adPlacements = {
  banner: {
    type: "banner",
    position: "bottom",
    content: "🎯 Sponsored Content - Your Ad Here"
  },
  interstitial: {
    type: "interstitial", 
    trigger: "after_puzzle",
    content: "Full Screen Ad Placeholder"
  },
  rewarded: {
    type: "rewarded",
    trigger: "hint_request",
    reward: "Get a hint",
    content: "Watch this ad to get a hint!"
  }
};