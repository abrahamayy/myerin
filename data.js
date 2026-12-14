// ============================================================
// KONTEN MYERIN
// Ganti isi di file ini untuk mengubah teks, karya, diary, dan foto.
// ============================================================

window.DATA = [
  // Lagu latar. Taruh file mp3 di folder music/, lalu isi path-nya.
  // Kosongkan ("") untuk memakai nada lembut buatan browser.
  songUrl: "",

  profile: {
    displayName: "Myerin",
    nickname: "Myerin",
    biography: "A little space to express myself, collect memories, and keep the things that make life meaningful. Welcome to my little world, where creativity meets quiet moments and every little detail has a story to tell.",
    interests: ["Art & Creativity", "Aesthetic Things", "Little Details", "Stories & Memories"],
    hobbies: ["Journaling", "Exploring Creative Ideas", "Photography", "Collecting Memories"],
    personality: "Thoughtful, curious, imaginative, gentle, and a little dreamy.",
    favoriteQuote: "Bloom at your own pace. Even the smallest flowers deserve their time to grow.",
    facts: [
      ["Current Mood", "Soft & Dreamy"],
      ["Little Escape", "A world of imagination"],
      ["Favorite Thing", "Collecting little moments"]
    ]
  },

  projects: [
    {
      slug: "little-garden",
      title: "Little Garden",
      category: "Illustration",
      description: "A small creative exploration inspired by nature, soft colors, and the beauty of little things. A reminder that even the simplest details can become something beautiful."
    },
    {
      slug: "fragments-of-me",
      title: "Fragments of Me",
      category: "Design",
      description: "A personal visual collection exploring identity, emotions, and self-expression through minimalist compositions and thoughtful details."
    },
    {
      slug: "letters-to-somewhere",
      title: "Letters to Somewhere",
      category: "Writing",
      description: "A collection of little thoughts, untold stories, and words that sometimes feel easier to write than to say."
    }
  ],

  diaryPosts: [
    {
      id: "d1",
      title: "The Beauty of Little Things",
      excerpt: "Sometimes, happiness isn't something extraordinary. Sometimes, it's hidden in the smallest moments we almost forget to notice.",
      category: "Little Things",
      date: "2026-12-01"
    },
    {
      id: "d2",
      title: "A Note About Growing",
      excerpt: "Growing doesn't always look like progress. Sometimes, it's simply learning to understand yourself a little better.",
      category: "Thoughts",
      date: "2026-11-20"
    },
    {
      id: "d3",
      title: "Somewhere in My Memories",
      excerpt: "Some moments may pass quietly, but somehow they leave a little warmth that stays with us.",
      category: "Memories",
      date: "2026-11-05"
    }
  ],

  // Isi tulisan diary, per id. Setiap item array adalah satu paragraf.
  diaryContent: {
    d1: [
      "Maybe life doesn't always need to be exciting to be beautiful. There are days when nothing particularly special happens, and that's okay.",
      "A quiet afternoon, a favorite song playing in the background, the warmth of a comfortable space, or simply having a moment to breathe. Little things like these deserve to be appreciated too.",
      "I think growing up also means learning to find happiness in ordinary moments. Not everything needs to become a big memory. Some things are beautiful simply because they happened.",
      "So here's a little reminder: don't forget to appreciate the small things. They might be the ones that make life feel a little softer."
    ],
    d2: [
      "There's something interesting about growing up. The more time passes, the more we realize that we don't have to figure everything out at once.",
      "Some things take time. Some answers arrive unexpectedly, and some questions are meant to stay with us for a while.",
      "I want to learn to be kinder to myself. To stop comparing my timeline with someone else's, and to understand that everyone's journey has its own rhythm.",
      "Perhaps growing isn't about becoming someone completely different. Perhaps it's about becoming more comfortable with who we already are.",
      "One little step at a time. That's enough."
    ],
    d3: [
      "Memories are strange little things. Sometimes we remember the smallest details more clearly than the biggest events.",
      "A particular atmosphere, a familiar sound, a sentence someone once said, or a feeling that is difficult to explain.",
      "We cannot always return to the moments we miss. But perhaps that's what makes memories special. They remind us that something meaningful once existed.",
      "I hope I never become too busy to appreciate the moments happening around me.",
      "After all, today's ordinary moments might become tomorrow's favorite memories."
    ]
  },

  gallery: [
    { id: "g1", caption: "Little moments, endless memories.", date: "2026-10-12", rot: "-2deg" },
    { id: "g2", caption: "A quiet corner of my world.", date: "2026-10-20", rot: "1.5deg" },
    { id: "g3", caption: "Somewhere between yesterday and today.", date: "2026-11-02", rot: "-1deg" },
    { id: "g4", caption: "A little piece of happiness.", date: "2026-11-14", rot: "2.5deg" }
  ],

  favorites: [
    { id: "f1", category: "Music", title: "Songs That Feel Like Home", art: "heart", description: "Melodies that make ordinary moments feel a little more special." },
    { id: "f2", category: "Movies", title: "Comfort Stories", art: "star", description: "Stories I can return to whenever I need a little escape." },
    { id: "f3", category: "Books", title: "Words Worth Keeping", art: "sparkle", description: "Little pieces of writing that leave something behind." },
    { id: "f4", category: "Places", title: "Quiet Little Corners", art: "butterfly", description: "Places where time seems to move a little slower." },
    { id: "f5", category: "Food", title: "Little Comforts", art: "heart", description: "Simple things that make an ordinary day better." },
    { id: "f6", category: "Other", title: "Things I Adore", art: "sparkle", description: "Random little things that somehow make me smile." }
  ],

  notes: [
    "You don't have to bloom all at once. Take your time.",
    "Some days are meant for doing less and feeling more.",
    "A little progress is still progress.",
    "May you always find something beautiful in ordinary days.",
    "Your story doesn't have to look like anyone else's.",
    "Keep a little room in your heart for unexpected happiness.",
    "Even quiet days have their own kind of magic.",
    "Be gentle with yourself. You're still becoming."
  ],

  // Kosong sampai testimoni asli tersedia. Jangan diisi contoh palsu.
  testimonials: [],

  // Nomor WhatsApp dalam format internasional tanpa tanda +, misalnya "6285775558295".
  contact: {
    whatsapp: "6285775558295"
  },

  // Isi setelah membuat project Supabase (Settings -> API).
  // anonKey itu kunci publik dan aman ditaruh di sini. JANGAN taruh service_role key.
  supabase: {
    url: "https://lkupxodujxqxtnqjnelz.supabase.co",
    anonKey: "sb_publishable_NndI9HZ4ffvdbE-uSl6IrQ_bpjn0ktC"
  }
};
