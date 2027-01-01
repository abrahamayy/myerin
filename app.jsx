const { useState, useEffect, useMemo, useRef } = React;
const D = window.DATA;

/* ---------- PIXEL ART ---------- */
const PIX = {
  heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
  butterfly: ['##...##', '#######', '##.#.##', '#.###.#', '#.....#'],
  star: ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '##...##'],
  sparkle: ['..#..', '..#..', '#####', '..#..', '..#..']
};

function Pix({ art, size = 40, color = '#A9C9AA', className = '', style }) {
  const rows = PIX[art];
  const cols = rows[0].length;
  return (
    <svg viewBox={`0 0 ${cols} ${rows.length}`} width={size} height={(size * rows.length) / cols}
      className={className} style={style} aria-hidden="true" shapeRendering="crispEdges">
      {rows.flatMap((row, y) => [...row].map((c, x) =>
        c === '#' ? <rect key={x + '-' + y} x={x} y={y} width="1" height="1" fill={color} /> : null))}
    </svg>
  );
}

const DECOR = [
  { art: 'heart', left: '3%', top: '12%', size: 34, color: '#A9C9AA', delay: 0 },
  { art: 'butterfly', left: '91%', top: '10%', size: 46, color: '#719477', delay: 1.5 },
  { art: 'sparkle', left: '8%', top: '44%', size: 22, color: '#8DAE90', delay: 2.2, twinkle: true },
  { art: 'star', left: '93%', top: '46%', size: 26, color: '#A9C9AA', delay: 2 },
  { art: 'heart', left: '48%', top: '93%', size: 30, color: '#DCEBDD', delay: 4 },
  { art: 'sparkle', left: '26%', top: '28%', size: 18, color: '#A9C9AA', delay: 5, twinkle: true },
  { art: 'heart', left: '76%', top: '36%', size: 22, color: '#C9E0CB', delay: 2.5 },
  { art: 'butterfly', left: '40%', top: '5%', size: 30, color: '#B7D3B9', delay: 3.5 },
  { art: 'heart', left: '12%', top: '8%', size: 22, color: '#A9C9AA', delay: 1 },
  { art: 'heart', left: '60%', top: '14%', size: 18, color: '#C9E0CB', delay: 4.5 },
  { art: 'sparkle', left: '84%', top: '24%', size: 20, color: '#8DAE90', delay: 0.5, twinkle: true },
  { art: 'heart', left: '2%', top: '70%', size: 20, color: '#B7D3B9', delay: 2.8 },
  { art: 'heart', left: '18%', top: '82%', size: 24, color: '#A9C9AA', delay: 3.8 },
  { art: 'heart', left: '56%', top: '58%', size: 16, color: '#C9E0CB', delay: 1.8 },
  { art: 'heart', left: '88%', top: '84%', size: 22, color: '#719477', delay: 5.2 },
  { art: 'sparkle', left: '68%', top: '74%', size: 18, color: '#A9C9AA', delay: 6, twinkle: true }
];

function Background() {
  return (
    <>
      <div className="page-bg" aria-hidden="true" />
      <div className="blob" style={{ width: '46vw', height: '46vw', left: '-12vw', top: '-10vw', background: 'radial-gradient(circle, #DCEBDD, transparent 70%)' }} />
      <div className="blob" style={{ width: '40vw', height: '40vw', right: '-10vw', bottom: '5vh', animationDelay: '-8s', background: 'radial-gradient(circle, #A9C9AA, transparent 70%)' }} />
      <div className="page-dots" aria-hidden="true" />
      <div className="decor" aria-hidden="true">
        {DECOR.map((d, i) => (
          <div key={i} className="float" style={{ left: d.left, top: d.top, animationDelay: d.delay + 's' }}>
            <Pix art={d.art} size={d.size} color={d.color} className={d.twinkle ? 'twinkle' : ''} />
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------- GAMBAR ATAU KOTAK WARNA ---------- */
function ArtBox({ src, className = '' }) {
  if (!src) return <div className={'art ' + className} />;
  return (
    <div
      className={'art has-img ' + className}
      role="img"
      aria-label=""
      style={{ backgroundImage: `url("${src}")`, backgroundSize: 'cover', backgroundPosition: 'center' }}
    />
  );
}

/* ---------- INTRO ---------- */
function IntroScreen() {
  const [show, setShow] = useState(true);
  const [leaving, setLeaving] = useState(false);
  if (!show) return null;
  return (
    <div
      className={'intro' + (leaving ? ' leave' : '')}
      onClick={() => setLeaving(true)}
      onKeyDown={(e) => { if (e.key === 'Enter') setLeaving(true); }}
      onAnimationEnd={(e) => { if (leaving && e.target === e.currentTarget) setShow(false); }}
      role="button"
      tabIndex={0}
      aria-label="Ketuk untuk masuk"
    >
      <Pix art="heart" size={96} color="#A9C9AA" className="intro-heart" />
      <p className="gradient-text font-heading text-3xl font-black">MYERIN</p>
      <p className="text-sm text-ink/60">ketuk layar untuk masuk</p>
    </div>
  );
}

/* ---------- MUSIC ---------- */
const CHORDS = [
  [261.63, 329.63, 392.0],
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [196.0, 246.94, 293.66]
];

function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const audio = useRef(null);

  const start = () => {
    if (D.songUrl) {
      if (!audio.current || audio.current.kind !== 'file') {
        const el = new Audio(D.songUrl);
        el.loop = true;
        el.volume = 0.5;
        audio.current = { kind: 'file', el };
      }
      audio.current.el.play().catch(() => {});
      setPlaying(true);
      return;
    }
    if (!audio.current || audio.current.kind !== 'tone') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(ctx.destination);
      const oscs = [0, 1, 2].map(() => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.connect(gain);
        o.start();
        return o;
      });
      let step = 0;
      const change = () => {
        const chord = CHORDS[step % CHORDS.length];
        oscs.forEach((o, i) => o.frequency.setTargetAtTime(chord[i], ctx.currentTime, 0.8));
        step++;
      };
      change();
      const timer = window.setInterval(change, 4000);
      audio.current = { kind: 'tone', ctx, gain, timer };
    }
    const a = audio.current;
    a.ctx.resume();
    a.gain.gain.setTargetAtTime(0.05, a.ctx.currentTime, 0.5);
    setPlaying(true);
  };

  const stop = () => {
    const a = audio.current;
    if (!a) return;
    if (a.kind === 'file') {
      a.el.pause();
    } else {
      a.gain.gain.setTargetAtTime(0, a.ctx.currentTime, 0.3);
      window.setTimeout(() => a.ctx.suspend(), 600);
    }
    setPlaying(false);
  };

  useEffect(() => () => {
    const a = audio.current;
    if (!a) return;
    if (a.kind === 'file') a.el.pause();
    else { window.clearInterval(a.timer); a.ctx.close(); }
  }, []);

  return (
    <div className="fixed bottom-5 left-5 z-[60] flex items-center gap-3">
      <button
        type="button"
        onClick={playing ? stop : start}
        aria-pressed={playing}
        aria-label={playing ? 'Pause musik latar' : 'Putar musik latar'}
        className="card flex h-14 w-14 items-center justify-center rounded-full"
      >
        <Pix art="heart" size={22} color="#719477" className={playing ? 'sway' : ''} />
      </button>
      {playing && <span className="eyebrow hidden sm:inline-flex">♪ lagu latar</span>}
    </div>
  );
}

/* ---------- THEME ---------- */
function ThemeToggle() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('myerin-theme', theme); } catch (e) {}
  }, [theme]);
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-pressed={isDark}
      aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode malam'}
      title={isDark ? 'Mode terang' : 'Mode malam'}
      className="nav-icon"
    >
      {isDark ? '☀' : '☾'}
    </button>
  );
}

/* ---------- LAYOUT ---------- */
const NAV = [
  ['home', 'Home'], ['about', 'About'], ['works', 'My Works'], ['diary', 'Diary'],
  ['gallery', 'Gallery'], ['favorites', 'Favorites'], ['testimoni', 'Testimoni'], ['contact', 'Contact']
];

function Nav({ view }) {
  const isWorks = view === 'works' || view.startsWith('work-');
  const isDiary = view === 'diary' || view.startsWith('diary-');
  return (
    <header className="sticky top-0 z-50 px-3 pt-3" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
      <nav aria-label="Menu utama" className="nav-pill mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
        <a href="#home" className="flex items-center gap-2 pl-1" aria-label="Beranda MYERIN">
          <Pix art="heart" size={24} color="#719477" className="float" />
        </a>
        <ul className="flex min-w-0 gap-1 overflow-x-auto">
          {NAV.map(([id, label]) => {
            const active = id === 'works' ? isWorks : id === 'diary' ? isDiary : view === id;
            return (
              <li key={id}>
                <a href={'#' + id} className="nav-link" aria-current={active ? 'page' : undefined}>{label}</a>
              </li>
            );
          })}
        </ul>
        <ThemeToggle />
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-28 px-5 pb-10 pt-4">
      <div className="wave mx-auto mb-8 max-w-6xl" aria-hidden="true" />
      <div className="card mx-auto flex max-w-6xl flex-col items-center gap-3 px-6 py-12 text-center">
        <div className="flex items-end gap-4">
          <Pix art="heart" size={18} color="#A9C9AA" className="float" />
          <Pix art="heart" size={30} color="#719477" className="sway" />
          <Pix art="sparkle" size={18} color="#A9C9AA" className="twinkle" />
        </div>
        <p className="gradient-text font-heading text-2xl font-black">MYERIN</p>
        <p className="text-sm text-ink/80">Made with love, little dreams, and a touch of green.</p>
        <p className="text-sm text-ink/80">Thank you for visiting my little world.</p>
        <p className="mt-1 text-xs text-ink/55">MYERIN © {new Date().getFullYear()} — All little things matter.</p>
      </div>
    </footer>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-10">
      <h2 className="section-title font-heading text-3xl font-black text-ink md:text-4xl">{title}</h2>
      {subtitle && <p className="mt-4 max-w-2xl text-ink/70">{subtitle}</p>}
    </div>
  );
}

function Tag({ children }) {
  return <span className="inline-block rounded-button border-2 border-dotted border-primary bg-surface px-4 py-2 text-sm font-extrabold text-ink shadow-sm">{children}</span>;
}

function NotFoundCard({ title, text, back, backLabel }) {
  return (
    <div className="card enter mx-auto max-w-lg p-12 text-center">
      <Pix art="butterfly" size={56} color="#719477" className="mx-auto" />
      <h1 className="mt-8 font-heading text-3xl font-black text-ink">{title}</h1>
      {text && <p className="mt-4 text-ink/70">{text}</p>}
      <a href={back} className="btn-ghost mt-10">{backLabel}</a>
    </div>
  );
}

/* ---------- PAGES ---------- */
function Home() {
  const { profile, projects, diaryPosts, gallery, favorites, notes } = D;
  const [noteIdx, setNoteIdx] = useState(0);
  const [loveCount, setLoveCount] = useState(0);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (window.DB) DB.getLoveCount().then((n) => { if (n != null) setLoveCount(n); });
  }, []);

  const sendLove = () => {
    setLoveCount((n) => n + 1);
    if (window.DB) DB.addLove().then(() => DB.getLoveCount().then((n) => { if (n != null) setLoveCount(n); }));
    setPulse(true);
    window.setTimeout(() => setPulse(false), 450);
  };
  const newNote = () => {
    setNoteIdx((i) => (i + 1 + Math.floor(Math.random() * (notes.length - 1))) % notes.length);
  };

  return (
    <div className="flex flex-col gap-28">
      <section className="enter relative flex flex-col items-center gap-7 pt-4 text-center">
        <div className="relative h-56 w-full max-w-md">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="orbit absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2">
              <Pix art="sparkle" size={18} color="#A9C9AA" className="twinkle absolute left-1/2 top-0 -translate-x-1/2" />
            </div>
            <div className="float"><Pix art="heart" size={150} color="#A9C9AA" /></div>
          </div>
          <div className="sway absolute right-[12%] top-2"><Pix art="butterfly" size={60} color="#719477" /></div>
          <div className="float absolute bottom-2 left-[10%]" style={{ animationDelay: '2s' }}><Pix art="star" size={30} color="#8DAE90" /></div>
          <div className="twinkle absolute bottom-10 right-[6%]"><Pix art="sparkle" size={22} color="#719477" /></div>
        </div>
        <div className="flex items-center gap-4">
          <Pix art="heart" size={18} color="#A9C9AA" className="float" />
          <Pix art="heart" size={28} color="#719477" className="sway" />
          <Pix art="heart" size={18} color="#A9C9AA" className="float" style={{ animationDelay: '1s' }} />
        </div>
        <span className="eyebrow">~ welcome ~</span>
        <h1 className="font-heading text-6xl font-black leading-[1.02] text-ink md:text-8xl">
          Hello, I'm <span className="gradient-text">Myerin!</span>
        </h1>
        <p className="max-w-xl text-lg text-ink/75 md:text-xl">Welcome to my little corner of the internet.</p>
        <div className="flex flex-wrap justify-center gap-4 pt-3">
          <a href="#about" className="btn-primary">Kenalan dulu ✦</a>
          <a href="#works" className="btn-ghost">Lihat karya</a>
        </div>
      </section>

      <section className="grid gap-10 md:grid-cols-2">
        <div className="card tape p-9 md:p-11">
          <span className="eyebrow">~ note ~</span>
          <p className="mt-6 min-h-[6rem] font-heading text-2xl font-extrabold leading-snug text-ink md:text-3xl">&ldquo;{notes[noteIdx]}&rdquo;</p>
          <button type="button" onClick={newNote} className="btn-ghost mt-8">Catatan acak ♡</button>
        </div>
        <div className="card p-9 text-center md:p-11">
          <span className="eyebrow">~ love ~</span>
          <p className="mt-6 font-heading text-2xl font-black text-ink">Leave a little flower ♡</p>
          <p className="mt-3 text-sm text-ink/60">Total love dari pengunjung: <span className="font-extrabold text-accent">{loveCount}</span></p>
          <button type="button" onClick={sendLove} className={'btn-primary mt-7 ' + (pulse ? 'pop' : '')}>
            <Pix art="heart" size={18} color="#fff" /> Kirim love
          </button>
          <p className="mt-3 text-sm text-ink/70">Every little kindness leaves something beautiful behind.</p>
          <p className="mt-5 text-xs text-ink/50">{window.DB && DB.connected() ? 'Hitungan ini tersimpan bersama semua pengunjung.' : 'Hitungan ini belum disimpan. Penyimpanan asli menyusul di tahap backend.'}</p>
        </div>
      </section>

      <section className="grid items-center gap-12 md:grid-cols-2">
        <div className="relative mx-auto">
          <ArtBox src={profile.avatarUrl} className="h-64 w-64 rounded-full border-4 border-dotted border-primary p-2 shadow-xl md:h-80 md:w-80" />
          <Pix art="sparkle" size={28} color="#719477" className="twinkle absolute -right-2 top-4" />
          <Pix art="heart" size={40} color="#A9C9AA" className="float absolute -bottom-3 left-4" />
        </div>
        <div>
          <span className="eyebrow">~ kenalan ~</span>
          <h2 className="section-title mt-6 font-heading text-4xl font-black text-ink md:text-5xl">Sedikit tentang aku</h2>
          <p className="mt-6 text-lg leading-relaxed text-ink/75">{profile.biography}</p>
          <a href="#about" className="btn-ghost mt-8">Baca selengkapnya →</a>
        </div>
      </section>

      <section>
        <SectionTitle title="Karya pilihan" subtitle="Beberapa hal yang pernah aku buat, disusun seperti kolase kecil." />
        <div className="grid gap-10 md:grid-cols-3">
          {projects.map((p, i) => (
            <a key={p.slug} href={'#work-' + p.slug} className={'card block p-6 ' + (i % 2 ? 'tape' : '')}>
              <ArtBox src={p.thumbnailUrl} className="mb-6 aspect-video" />
              <span className="eyebrow">{p.category}</span>
              <h3 className="mt-5 font-heading text-2xl font-black text-ink">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{p.description}</p>
            </a>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title="Diary terbaru" subtitle="Cerita kecil dari buku harianku." />
        <div className="grid gap-8 md:grid-cols-3">
          {diaryPosts.map((d) => (
            <article key={d.id} className="card p-7">
              <p className="text-xs font-extrabold text-ink/50">{d.date}</p>
              <h3 className="mt-3 font-heading text-xl font-black text-ink">
                <a href={'#diary-' + d.id} className="hover:underline">{d.title}</a>
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{d.excerpt}</p>
              <span className="mt-5 inline-block rounded-button bg-secondary px-3 py-1 text-xs font-extrabold text-ink">{d.category}</span>
            </article>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title="Galeri kecil" subtitle="Beberapa momen yang sempat aku simpan." />
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {gallery.slice(0, 4).map((g) => (
            <a key={g.id} href="#gallery" className="polaroid" style={{ transform: `rotate(${g.rot})` }}>
              <ArtBox src={g.imageUrl} className="aspect-square" />
              <p className="px-1 pt-4 text-sm font-extrabold text-ink">{g.caption}</p>
            </a>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title="Hal-hal favoritku" subtitle="Sedikit hal yang bikin hari terasa lebih manis." />
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {favorites.slice(0, 4).map((f) => (
            <a key={f.id} href="#favorites" className="card block p-7 text-center">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-secondary to-primary/60">
                <Pix art={f.art} size={40} color="#719477" className="float" />
              </div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-accent">{f.category}</p>
              <p className="mt-3 font-heading text-lg font-black text-ink">{f.title}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-accent to-[#8DAE90] p-12 text-center text-white md:p-16">
        <Pix art="star" size={36} color="#DCEBDD" className="float absolute left-8 top-8" />
        <Pix art="heart" size={28} color="#DCEBDD" className="sway absolute bottom-8 right-10" />
        <Pix art="sparkle" size={22} color="#DCEBDD" className="twinkle absolute right-1/3 top-10" />
        <h2 className="font-heading text-4xl font-black md:text-5xl">Mau ngobrol?</h2>
        <p className="mx-auto mt-4 max-w-lg text-white/90">Have something to share, a little story to tell, or simply want to say hi? My little corner is always happy to welcome kind conversations.</p>
        <a href="#contact" className="mt-8 inline-block rounded-button bg-surface px-8 py-3.5 font-extrabold text-accent shadow-xl transition-transform hover:-translate-y-1">Ke halaman kontak</a>
      </section>
    </div>
  );
}

function About() {
  const { profile } = D;
  return (
    <div className="flex flex-col gap-24">
      <section className="enter flex flex-col items-center gap-10 text-center md:flex-row md:text-left">
        <div className="relative shrink-0">
          <div className="h-52 w-52 rounded-full border-4 border-dotted border-primary bg-surface p-2.5 shadow-xl md:h-64 md:w-64">
            <ArtBox src={profile.avatarUrl} className="h-full w-full rounded-full" />
          </div>
          <div className="float absolute -bottom-4 -right-4"><Pix art="heart" size={48} color="#719477" /></div>
          <div className="sway absolute -left-6 top-6"><Pix art="butterfly" size={40} color="#A9C9AA" /></div>
          <div className="twinkle absolute right-2 top-0"><Pix art="sparkle" size={20} color="#8DAE90" /></div>
        </div>
        <div>
          <span className="eyebrow">~ about me ~</span>
          <h1 className="gradient-text mt-6 font-heading text-6xl font-black md:text-7xl">{profile.nickname}</h1>
          <p className="mt-3 text-lg text-ink/70">{profile.displayName}</p>
        </div>
      </section>

      <section className="card tape p-9 md:p-14">
        <SectionTitle title="Biografi" />
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">{profile.biography}</p>
      </section>

      <section className="grid gap-12 md:grid-cols-2">
        <div>
          <SectionTitle title="Minat" />
          <div className="flex flex-wrap gap-3">{profile.interests.map((i) => <Tag key={i}>{i}</Tag>)}</div>
        </div>
        <div>
          <SectionTitle title="Hobi" />
          <div className="flex flex-wrap gap-3">{profile.hobbies.map((h) => <Tag key={h}>{h}</Tag>)}</div>
        </div>
      </section>

      <section className="dotted-box p-9 md:p-14">
        <SectionTitle title="Kepribadian" />
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">{profile.personality}</p>
      </section>

      <section className="relative overflow-hidden rounded-[1.75rem] bg-secondary/70 p-12 text-center md:p-20">
        <Pix art="heart" size={34} color="#719477" className="float absolute left-10 top-10" />
        <Pix art="star" size={28} color="#A9C9AA" className="sway absolute bottom-10 right-10" />
        <Pix art="sparkle" size={22} color="#719477" className="twinkle absolute right-1/4 top-12" />
        <span className="eyebrow">~ quote ~</span>
        <blockquote className="mx-auto mt-8 max-w-2xl font-heading text-3xl font-black italic leading-snug text-ink md:text-4xl">
          &ldquo;{profile.favoriteQuote}&rdquo;
        </blockquote>
      </section>

      <section>
        <SectionTitle title="Fakta tentang aku" />
        <dl className="grid gap-8 sm:grid-cols-3">
          {profile.facts.map(([label, value]) => (
            <div key={label} className="card p-7">
              <dt className="text-xs font-extrabold uppercase tracking-wider text-accent">{label}</dt>
              <dd className="mt-3 font-heading text-2xl font-black text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

function Works() {
  const { projects } = D;
  const [cat, setCat] = useState('Semua');
  const categories = useMemo(() => ['Semua', ...Array.from(new Set(projects.map((p) => p.category)))], [projects]);
  const visible = cat === 'Semua' ? projects : projects.filter((p) => p.category === cat);

  return (
    <div className="flex flex-col gap-16">
      <header className="enter text-center">
        <span className="eyebrow">~ my works ~</span>
        <h1 className="mt-6 font-heading text-6xl font-black text-ink md:text-7xl">Karya-<span className="gradient-text">karyaku</span></h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-ink/70">Kumpulan hal yang pernah aku buat, dari ide kecil sampai proyek yang lebih besar.</p>
      </header>

      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Filter kategori">
        {categories.map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c}
            className={cat === c ? 'btn-primary !px-6 !py-2.5 !text-sm' : 'btn-ghost !px-6 !py-2.5 !text-sm'}>
            {c}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <section className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((p, i) => (
            <a key={p.slug} href={'#work-' + p.slug} className={'card block p-6 ' + (i % 2 ? 'tape' : '')}>
              <ArtBox src={p.thumbnailUrl} className="mb-6 aspect-video" />
              <span className="eyebrow">{p.category}</span>
              <h2 className="mt-5 font-heading text-2xl font-black text-ink">{p.title}</h2>
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink/70">{p.description}</p>
            </a>
          ))}
        </section>
      ) : (
        <div className="card empty-state">
          <p className="font-heading text-2xl font-black text-ink">Belum ada karya di kategori ini</p>
          <button type="button" onClick={() => setCat('Semua')} className="btn-ghost mt-8">Tampilkan semua</button>
        </div>
      )}
    </div>
  );
}

function WorkDetail({ slug }) {
  const project = D.projects.find((p) => p.slug === slug);
  if (!project) return <NotFoundCard title="Karya tidak ditemukan" back="#works" backLabel="Kembali ke daftar karya" />;
  return (
    <article className="enter mx-auto flex max-w-3xl flex-col gap-10">
      <a href="#works" className="inline-flex w-fit items-center gap-2 font-extrabold text-accent hover:underline">← Semua karya</a>
      <header>
        <span className="eyebrow">{project.category}</span>
        <h1 className="mt-6 font-heading text-5xl font-black leading-tight text-ink md:text-6xl">{project.title}</h1>
      </header>
      <ArtBox src={project.thumbnailUrl} className="aspect-video shadow-xl" />
      <div className="card p-9 md:p-11"><p className="text-lg leading-relaxed text-ink/80">{project.description}</p></div>
      {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn-primary w-fit">Kunjungi karya ↗</a>}
    </article>
  );
}

function Diary() {
  const { diaryPosts } = D;
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('Semua');
  const categories = useMemo(() => ['Semua', ...Array.from(new Set(diaryPosts.map((d) => d.category)))], [diaryPosts]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return diaryPosts.filter((d) => {
      const matchCat = cat === 'Semua' || d.category === cat;
      const matchText = q === '' || `${d.title} ${d.excerpt}`.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [query, cat, diaryPosts]);

  return (
    <div>
      <SectionTitle title="My Diary" subtitle="Tulisan-tulisan kecil dari keseharian, seperti halaman buku yang diselipi kenangan." />

      <div className="mb-12 flex flex-col gap-6">
        <label className="flex flex-col gap-2 text-sm font-extrabold text-ink md:max-w-md">
          Cari tulisan
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik judul atau kata kunci..."
            className="rounded-button border-2 border-dotted border-primary bg-surface px-5 py-3 font-normal text-ink outline-none focus:border-accent" />
        </label>
        <div className="flex flex-wrap gap-3" role="group" aria-label="Filter kategori diary">
          {categories.map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c}
              className={cat === c ? 'btn-primary !px-5 !py-2 !text-sm' : 'btn-ghost !px-5 !py-2 !text-sm'}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {results.length > 0 ? (
        <div className="grid gap-10 md:grid-cols-2" aria-live="polite">
          {results.map((d) => (
            <article key={d.id} className="card tape p-9">
              <p className="text-xs font-extrabold text-ink/50">{d.date} · {d.category}</p>
              <h3 className="mt-4 font-heading text-3xl font-black text-ink">{d.title}</h3>
              <p className="mt-4 text-lg leading-relaxed text-ink/70">{d.excerpt}</p>
              <a href={'#diary-' + d.id} className="btn-ghost mt-6">Baca tulisan →</a>
            </article>
          ))}
        </div>
      ) : (
        <div className="card empty-state" aria-live="polite">
          <p className="font-heading text-2xl font-black text-ink">Belum ada tulisan yang cocok</p>
          <p className="mt-3 text-ink/70">Coba kata kunci lain, atau pilih kategori yang berbeda.</p>
          <button type="button" onClick={() => { setQuery(''); setCat('Semua'); }} className="btn-ghost mt-8">Tampilkan semua</button>
        </div>
      )}
    </div>
  );
}

function DiaryDetail({ id }) {
  const post = D.diaryPosts.find((d) => d.id === id);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [id]);

  if (!post) return <NotFoundCard title="Tulisan tidak ditemukan" back="#diary" backLabel="Kembali ke diary" />;
  const paragraphs = D.diaryContent[id] || [];

  return (
    <>
      <div className="fixed left-0 top-0 z-[60] h-1.5 bg-gradient-to-r from-primary to-accent" style={{ width: progress + '%' }} aria-hidden="true" />
      <article className="enter mx-auto flex max-w-2xl flex-col gap-10">
        <a href="#diary" className="inline-flex w-fit items-center gap-2 font-extrabold text-accent hover:underline">← Semua tulisan</a>
        <header>
          <span className="eyebrow">{post.category}</span>
          <h1 className="mt-6 font-heading text-4xl font-black leading-tight text-ink md:text-5xl">{post.title}</h1>
          <p className="mt-4 text-sm font-bold text-ink/50">{post.date}</p>
        </header>
        <div className="card tape flex flex-col gap-6 p-8 md:p-12">
          {paragraphs.map((p, i) => <p key={i} className="text-lg leading-relaxed text-ink/80">{p}</p>)}
        </div>
      </article>
    </>
  );
}

function Gallery() {
  const { gallery } = D;
  const [open, setOpen] = useState(null);
  const count = gallery.length;

  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') setOpen((i) => ((i ?? 0) + 1) % count);
      if (e.key === 'ArrowLeft') setOpen((i) => ((i ?? 0) - 1 + count) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, count]);

  const current = open !== null ? gallery[open] : null;

  return (
    <div className="enter">
      <SectionTitle title="Gallery" subtitle="Foto-foto yang aku simpan, ditempel seperti scrapbook." />
      <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
        {gallery.map((g, i) => (
          <button key={g.id} type="button" onClick={() => setOpen(i)} className="polaroid text-left" style={{ transform: `rotate(${g.rot})` }}>
            <ArtBox src={g.imageUrl} className="aspect-square" />
            <p className="px-1 pt-4 text-sm font-extrabold text-ink">{g.caption}</p>
            <p className="px-1 text-xs text-ink/50">{g.date}</p>
          </button>
        ))}
      </div>

      {current && ReactDOM.createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/60 p-5 backdrop-blur-sm"
          onClick={() => setOpen(null)} role="dialog" aria-modal="true">
          <div className="polaroid pop w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <ArtBox src={current.imageUrl} className="aspect-square" />
            <p className="px-1 pt-5 font-heading text-xl font-black text-ink">{current.caption}</p>
            <p className="px-1 text-sm text-ink/50">{current.date}</p>
            <div className="mt-5 flex flex-wrap justify-between gap-3">
              <button type="button" className="btn-ghost !px-4 !py-2" onClick={() => setOpen((open - 1 + count) % count)}>← Sebelumnya</button>
              <button type="button" className="btn-primary !px-4 !py-2" onClick={() => setOpen(null)}>Tutup</button>
              <button type="button" className="btn-ghost !px-4 !py-2" onClick={() => setOpen((open + 1) % count)}>Berikutnya →</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function Favorites() {
  return (
    <div className="enter">
      <SectionTitle title="Favorites" subtitle="Hal-hal kecil yang bikin hari terasa lebih manis." />
      <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
        {D.favorites.map((f) => (
          <div key={f.id} className="card p-7 text-center">
            <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-secondary to-primary/60">
              <Pix art={f.art} size={48} color="#719477" className="float" />
            </div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-accent">{f.category}</p>
            <p className="mt-3 font-heading text-xl font-black text-ink">{f.title}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">{f.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Testimoni() {
  const [hp, setHp] = useState('');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [status, setStatus] = useState('');
  const onSubmit = async (e) => {
    e.preventDefault();
    if (hp) return; // kolom tersembunyi terisi = kemungkinan bot
    if (!window.DB || !DB.connected()) {
      setStatus('Fitur ini belum aktif. Pesanmu belum tersimpan, penyimpanan akan tersedia di tahap backend.');
      return;
    }
    setStatus('Mengirim...');
    const res = await DB.submitTestimonial(name.trim(), msg.trim());
    if (res.ok) {
      setName('');
      setMsg('');
      setStatus('Terima kasih! Pesanmu sudah terkirim dan akan tampil setelah disetujui.');
    } else {
      setStatus('Maaf, pesan belum bisa dikirim. Coba lagi nanti.');
    }
  };
  const fieldClass = 'rounded-card border-2 border-dotted border-primary bg-surface px-5 py-3.5 font-normal text-ink outline-none transition-colors focus:border-accent';
  return (
    <div className="enter flex flex-col gap-16">
      <header className="text-center">
        <span className="eyebrow">~ testimoni ~</span>
        <h1 className="mt-6 font-heading text-6xl font-black text-ink md:text-7xl">Kata <span className="gradient-text">mereka</span></h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-ink/70">Pesan-pesan manis dari teman dan pengunjung.</p>
                <p className="mt-3 text-sm font-extrabold text-accent">Total testimoni: {D.testimonials.length}</p>
      </header>
      {D.testimonials.length > 0 ? (
        <section className="grid gap-10 md:grid-cols-2">
          {D.testimonials.map((t) => (
            <figure key={t.id} className="card tape p-9">
              <Pix art="heart" size={26} color="#719477" />
              <blockquote className="mt-5 font-heading text-xl font-extrabold leading-snug text-ink">&ldquo;{t.text}&rdquo;</blockquote>
              <figcaption className="mt-6 text-sm font-extrabold text-accent">
  — {t.name}
  {t.date && <span className="block text-xs font-normal text-ink/50">{new Date(t.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>}
</figcaption>
            </figure>
          ))}
        </section>
      ) : (
        <div className="card empty-state">
          <Pix art="heart" size={40} color="#A9C9AA" className="float mx-auto" />
          <p className="mt-6 font-heading text-2xl font-black text-ink">Testimoni akan tampil di sini</p>
          <p className="mt-3 text-ink/70">Belum ada pesan yang ditampilkan.</p>
        </div>
      )}
      <section className="dotted-box mx-auto w-full max-w-2xl p-9 md:p-12">
        <h2 className="font-heading text-3xl font-black text-ink">Tulis testimoni</h2>
        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-6">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} className="hidden" aria-hidden="true" />
          <label className="flex flex-col gap-2 text-sm font-extrabold text-ink">
            Nama
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required placeholder="Nama kamu" className={fieldClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-extrabold text-ink">
            Pesan
            <textarea value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={400} rows={4} required placeholder="Tulis sesuatu yang manis..." className={fieldClass} />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-ink/50">{msg.length}/400</span>
            <button type="submit" className="btn-primary">Kirim testimoni ♡</button>
          </div>
        </form>
        {status && <p role="status" className="mt-6 rounded-card bg-secondary/70 p-5 text-sm text-ink">{status}</p>}
      </section>
    </div>
  );
}

function Contact() {
  return (
    <div className="dotted-box enter relative mx-auto max-w-2xl overflow-hidden p-12 text-center md:p-20">
      <Pix art="butterfly" size={48} color="#719477" className="sway absolute left-8 top-8" />
      <Pix art="heart" size={30} color="#A9C9AA" className="float absolute bottom-8 right-8" />
      <Pix art="sparkle" size={22} color="#8DAE90" className="twinkle absolute right-1/4 top-10" />
      <span className="eyebrow">~ say hi ~</span>
      <h1 className="mt-6 font-heading text-5xl font-black text-ink md:text-6xl">Let's say hello!</h1>
      <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-ink/75">
        Have something to share, a little story to tell, or simply want to say hi? My little corner is always happy to welcome kind conversations.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <a href={'https://wa.me/' + D.contact.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-primary">WhatsApp ♡</a>
        <a href="#testimoni" className="btn-ghost">Tulis testimoni</a>
      </div>
    </div>
  );
}

/* ---------- ROUTING (hash, cocok untuk GitHub Pages) ---------- */
function getView() {
  return window.location.hash.replace('#', '') || 'home';
}

function App() {
  const [view, setView] = useState(getView());
  const [version, setVersion] = useState(0);

   useEffect(() => {
    if (!window.DB) return;
    const load = (tries = 2) =>
      DB.loadContent()
        .then(() => setVersion((v) => v + 1))
        .catch(() => { if (tries > 1) setTimeout(() => load(tries - 1), 1500); });
    load();
  }, [view]);

  useEffect(() => {
    const onChange = () => setView(getView());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  // Setiap pindah halaman: kembali ke atas dan munculkan bagian-bagian halaman.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const root = document.getElementById('main-content');
    if (!root) return;
    const targets = root.querySelectorAll('section, article, figure, header');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((t) => t.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
            targets.forEach((t) => {
      if (t.tagName === 'FIGURE' || t.offsetHeight > window.innerHeight * 0.8) { t.classList.add('in'); return; }
      t.classList.add('reveal'); io.observe(t);
    });
      if (t.tagName === 'FIGURE') { t.classList.add('in'); return; }
      t.classList.add('reveal'); io.observe(t);
    });
    return () => io.disconnect();
   }, [view, version]);

  let page;
  if (view === 'home') page = <Home />;
  else if (view === 'about') page = <About />;
  else if (view === 'works') page = <Works />;
  else if (view.startsWith('work-')) page = <WorkDetail slug={view.slice(5)} />;
  else if (view === 'diary') page = <Diary />;
  else if (view.startsWith('diary-')) page = <DiaryDetail id={view.slice(6)} />;
  else if (view === 'gallery') page = <Gallery />;
  else if (view === 'favorites') page = <Favorites />;
  else if (view === 'testimoni') page = <Testimoni />;
  else if (view === 'contact') page = <Contact />;
  else if (view === 'admin') page = window.AdminPage ? React.createElement(window.AdminPage) : <NotFoundCard title="Halaman tidak ditemukan" back="#home" backLabel="Kembali ke beranda" />;
  else page = <NotFoundCard title="Halaman tidak ditemukan" back="#home" backLabel="Kembali ke beranda" />;

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main-content')?.focus(); }}>
        Lewati ke konten
      </a>
      <Background />
      <Nav view={view} />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-5 pb-10 pt-12 outline-none md:pt-16">
        {page}
      </main>
      <Footer />
      <MusicPlayer />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
