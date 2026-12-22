export default function RightSidebar() {
  const trends = [
    { category: "Trending in Germany", title: "Xbox Servers", posts: "42.1K posts" },
    { category: "Technology · Trending", title: "Saturn", posts: "12.8K posts" },
    { category: "Gaming · Trending", title: "Next.js", posts: "8,432 posts" },
    { category: "Trending", title: "AI", posts: "156K posts" },
    { category: "Sports · Trending", title: "Champions League", posts: "89.2K posts" },
  ];

  const suggestions = [
    { name: "Elon Musk", username: "elonmusk", img: "elon" },
    { name: "Vercel", username: "vercel", img: "vercel" },
    { name: "Next.js", username: "nextjs", img: "next" },
  ];

  return (
    <aside className="hidden lg:block w-[350px] pl-6 py-2 space-y-4">
      <div className="sticky top-0 bg-background pt-1 pb-2">
        <div className="relative">
          <input
            type="text"
            placeholder="Search"
            className="w-full bg-card rounded-full py-3 pl-12 pr-4 text-[15px] outline-none focus:ring-1 focus:ring-primary border border-transparent focus:border-primary"
          />
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      <div className="bg-card rounded-2xl overflow-hidden">
        <h2 className="font-bold text-xl px-4 py-3">Trends for you</h2>
        {trends.map((t, i) => (
          <div
            key={i}
            className="px-4 py-3 hover:bg-white/5 cursor-pointer transition-colors"
          >
            <p className="text-muted text-xs">{t.category}</p>
            <p className="font-bold text-[15px]">{t.title}</p>
            <p className="text-muted text-xs">{t.posts}</p>
          </div>
        ))}
        <button className="w-full text-left px-4 py-3 text-primary hover:bg-white/5 text-[15px]">
          Show more
        </button>
      </div>

      <div className="bg-card rounded-2xl overflow-hidden">
        <h2 className="font-bold text-xl px-4 py-3">Who to follow</h2>
        {suggestions.map((s) => (
          <div
            key={s.username}
            className="px-4 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors"
          >
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${s.img}`}
              alt=""
              className="w-10 h-10 rounded-full bg-gray-700"
            />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[15px] truncate">{s.name}</p>
              <p className="text-muted text-[13px] truncate">@{s.username}</p>
            </div>
            <button className="bg-white text-black font-bold text-sm px-4 py-1.5 rounded-full hover:bg-gray-200 transition-colors">
              Follow
            </button>
          </div>
        ))}
        <button className="w-full text-left px-4 py-3 text-primary hover:bg-white/5 text-[15px]">
          Show more
        </button>
      </div>

      <div className="px-4 text-muted text-xs space-x-2 leading-5">
        <a href="#" className="hover:underline">Terms of Service</a>
        <a href="#" className="hover:underline">Privacy Policy</a>
        <a href="#" className="hover:underline">Cookie Policy</a>
        <span>© 2026 Saturn Corp.</span>
      </div>
    </aside>
  );
}
