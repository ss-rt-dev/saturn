/** Realistic seed profiles – unique names, bios, posts, avatars */

export type BotProfile = {
  username: string;
  name: string;
  email: string;
  bio: string;
  verified: boolean;
  premium: boolean;
  isAdmin?: boolean;
  affiliation?: string | null;
  verifiedColor?: string | null;
  image: string;
  post: string;
};

const FIRST = [
  "Lena", "Marco", "Sofia", "Jonas", "Mia", "Noah", "Emma", "Luca", "Anna", "Felix",
  "Clara", "Paul", "Lea", "Tim", "Nina", "Ben", "Julia", "Finn", "Lara", "Max",
  "Sarah", "Tom", "Lisa", "Jan", "Marie", "Leo", "Hannah", "Niklas", "Laura", "Erik",
  "Amelie", "David", "Sophie", "Luis", "Elena", "Chris", "Ida", "Sam", "Nora", "Alex",
];

const LAST = [
  "Keller", "Hoffmann", "Weber", "Fischer", "Wagner", "Becker", "Schulz", "Richter",
  "Klein", "Wolf", "Neumann", "Schwarz", "Zimmermann", "Braun", "Krüger", "Hofmann",
  "Hartmann", "Lange", "Schmitt", "Werner", "Krause", "Meier", "Lehmann", "Huber",
  "Mayer", "Herrmann", "König", "Walter", "Peters", "Möller",
];

const BIOS = [
  "Coffee, code & late nights",
  "Photography · Berlin",
  "Just here for the memes",
  "Product designer",
  "Running on caffeine",
  "Music > everything",
  "Building small things",
  "Film nerd 🎬",
  "Sports & startups",
  "Always learning",
  "Cat person",
  "Dog walks & playlists",
  "Remote from somewhere",
  "Writing when I can",
  "Open source enjoyer",
  "Weekend chef",
  "Travel when possible",
  "Night owl",
  "Morning runs",
  "Books & bikes",
  "UX bits and pieces",
  "Frontend mostly",
  "Backend mostly",
  "Full-stack chaos",
  "Student · CS",
  "Teacher by day",
  "Freelance life",
  "New here – say hi",
  "Quiet observer",
  "Opinions are my own",
];

const POSTS = [
  "Quiet evening, good playlist. That's all.",
  "Tried a new recipe today. Surprisingly edible.",
  "Anyone else already planning the weekend?",
  "Small win at work today. Taking it.",
  "The weather finally matches my mood.",
  "Finished a book I started months ago.",
  "Coffee hit different this morning.",
  "Unpopular opinion: meetings before 10am should be illegal.",
  "Sketching ideas instead of scrolling. Progress?",
  "That one song on loop again.",
  "Walked longer than planned. Worth it.",
  "Shipping something tiny feels better than planning something huge.",
  "Inbox zero is a myth and I'm at peace with it.",
  "New desktop wallpaper. Life upgraded 1%.",
  "Forgot to eat lunch. Classic.",
  "Rainy days are for long threads.",
  "Just learned something I should have known years ago.",
  "Gym done. Now the hard part: not undoing it with snacks.",
  "Friends group chat is chaos and I love it.",
  "Trying to post more. Starting now.",
  "Saw the sunset properly for once.",
  "Refactor day. Future me will thank present me. Maybe.",
  "Recommendation thread? Drop your fav underrated show.",
  "Phone battery anxiety is real.",
  "Sunday reset checklist: laundry, groceries, denial.",
  "Still thinking about that conversation from yesterday.",
  "New keyboard. Productivity up 0.3%.",
  "When the code works on the first try… suspicious.",
  "Out of office mode: on (mentally).",
  "Grateful for boring days sometimes.",
];

const AVATAR_STYLES = [
  "avataaars",
  "lorelei",
  "notionists",
  "personas",
  "micah",
  "adventurer",
  "big-ears",
  "open-peeps",
];

function slug(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

/** 40 realistic-looking people accounts */
export function buildHumanBots(): BotProfile[] {
  const out: BotProfile[] = [];
  for (let i = 0; i < 40; i++) {
    const first = FIRST[i % FIRST.length];
    const last = LAST[(i * 3) % LAST.length];
    const base = `${slug(first)}${slug(last)}`;
    // unique usernames: name + small number sometimes
    const username =
      i % 4 === 0 ? `${base}${i}` : i % 3 === 0 ? `${base}_` : base + (i > 25 ? String(i) : "");
    const style = AVATAR_STYLES[i % AVATAR_STYLES.length];
    const seed = `${base}${i}`;
    out.push({
      username: username.slice(0, 20),
      name: `${first} ${last}`,
      email: `${username.slice(0, 18)}@mail.saturn.local`,
      bio: BIOS[i % BIOS.length],
      verified: i % 11 === 0, // a few look verified
      premium: i % 9 === 0,
      affiliation: i % 5 === 0 ? "saturn" : null, // only some affiliated
      verifiedColor: i % 11 === 0 ? (i % 2 === 0 ? "#1d9bf0" : "#e8a317") : null,
      image: `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(seed)}`,
      post: POSTS[i % POSTS.length],
    });
  }
  return out;
}

export const OFFICIAL_ACCOUNTS: BotProfile[] = [
  {
    username: "saturn",
    name: "Saturn",
    email: "admin@saturn-social.de",
    bio: "Official Saturn account",
    verified: true,
    premium: true,
    isAdmin: true,
    verifiedColor: "#e8a317",
    image:
      "https://api.dicebear.com/7.x/shapes/svg?seed=saturn&backgroundColor=e8a317",
    post: "Welcome to Saturn. The rings are open.",
  },
  {
    username: "elonmusk",
    name: "Elon Musk",
    email: "elonmusk@saturn.bot",
    bio: "Mars & cars",
    verified: true,
    premium: true,
    affiliation: null,
    verifiedColor: "#1d9bf0",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=elon",
    post: "The rings look better every day.",
  },
  {
    username: "vercel",
    name: "Vercel",
    email: "vercel@saturn.bot",
    bio: "Develop. Preview. Ship.",
    verified: true,
    premium: true,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=vercel",
    post: "Ship faster. Deploy to the edge.",
  },
  {
    username: "nextjs",
    name: "Next.js",
    email: "nextjs@saturn.bot",
    bio: "The React Framework",
    verified: true,
    premium: true,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=next",
    post: "App Router + Server Components.",
  },
  {
    username: "github",
    name: "GitHub",
    email: "github@saturn.bot",
    bio: "How people build software",
    verified: true,
    premium: true,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=github",
    post: "Build in public.",
  },
  {
    username: "openai",
    name: "OpenAI",
    email: "openai@saturn.bot",
    bio: "AI research and deployment",
    verified: true,
    premium: true,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=openai",
    post: "Intelligence is the future.",
  },
  {
    username: "xai",
    name: "xAI",
    email: "xai@saturn.bot",
    bio: "Understanding the Universe",
    verified: true,
    premium: true,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=xai",
    post: "Grok is built by xAI.",
  },
  {
    username: "nasa",
    name: "NASA",
    email: "nasa@saturn.bot",
    bio: "Explore the universe",
    verified: true,
    premium: true,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=nasa",
    post: "Saturn's rings never get old.",
  },
];
