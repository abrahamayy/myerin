// ============================================================
// Koneksi ke Supabase (Phase 3).
// Kalau konfigurasi belum diisi, website tetap jalan dengan isi dari data.js.
// ============================================================
(function () {
  const cfg = (window.DATA && window.DATA.supabase) || {};
  const configured = !!(cfg.url && cfg.anonKey && !cfg.url.includes('YOUR-PROJECT') && window.supabase);
  const client = configured ? window.supabase.createClient(cfg.url, cfg.anonKey) : null;
  const ROTS = ['-2deg', '1.5deg', '-1deg', '2.5deg'];

  const splitParagraphs = (text) =>
    (text || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  async function loadContent() {
    if (!client) return false;
    const D = window.DATA;
    const [profileRes, projectsRes, diaryRes, galleryRes, favRes, guestRes] = await Promise.all([
      client.from('profiles').select('*').eq('id', 1).maybeSingle(),
      client.from('projects').select('*').eq('published', true).order('sort_order'),
      client.from('diary_posts').select('*').eq('status', 'published').eq('visibility', 'public').order('published_at', { ascending: false }),
      client.from('gallery').select('*').order('sort_order'),
      client.from('favorites').select('*').order('sort_order'),
      client.from('guestbook').select('id, visitor_name, message, created_at').eq('approved', true).order('created_at', { ascending: false }).limit(1000)
    ]);

    if (!profileRes.error && profileRes.data) {
      const r = profileRes.data;
      D.profile = {
        displayName: r.display_name,
        nickname: r.nickname,
        biography: r.biography,
        interests: r.interests || [],
        hobbies: r.hobbies || [],
        personality: r.personality,
        favoriteQuote: r.favorite_quote,
        facts: r.facts || [],
        avatarUrl: r.avatar_url || undefined
      };
      if (r.whatsapp) D.contact = { whatsapp: r.whatsapp };
    }

    if (!projectsRes.error) {
      D.projects = projectsRes.data.map((r) => ({
        slug: r.slug, title: r.title, category: r.category, description: r.description,
        url: r.project_url || undefined, thumbnailUrl: r.thumbnail_url || undefined
      }));
    }

    if (!diaryRes.error) {
      D.diaryContent = {};
      D.diaryPosts = diaryRes.data.map((r) => {
        D.diaryContent[r.slug] = splitParagraphs(r.content);
        return {
          id: r.slug, title: r.title, excerpt: r.excerpt, category: r.category,
          date: r.published_at ? r.published_at.slice(0, 10) : ''
        };
      });
    }

    if (!galleryRes.error) {
      D.gallery = galleryRes.data.map((r, i) => ({
        id: r.id, caption: r.caption, date: r.taken_at || '',
        rot: ROTS[i % ROTS.length], imageUrl: r.image_url || undefined
      }));
    }

    if (!favRes.error) {
      D.favorites = favRes.data.map((r) => ({
        id: r.id, title: r.title, category: r.category, description: r.description, art: r.art
      }));
    }

    if (!guestRes.error) {
      D.testimonials = guestRes.data.map((r) => ({
        id: r.id,
        name: r.visitor_name,
        text: r.message,
        date: r.created_at ? r.created_at.slice(0, 10) : ''
      }));
    }
    return true;
  }

  async function submitTestimonial(name, message) {
    if (!client) return { ok: false, offline: true };
    const { error } = await client.from('guestbook').insert({ visitor_name: name, message: message });
    return { ok: !error };
  }

  async function addLove() {
    if (!client) return false;
    const { error } = await client.from('flower_leaves').insert({});
    return !error;
  }

  async function getLoveCount() {
    if (!client) return null;
    const { data, error } = await client.rpc('flower_count');
    return error ? null : Number(data);
  }

  window.DB = {
    client: client,
    connected: () => !!client,
    loadContent,
    submitTestimonial,
    addLove,
    getLoveCount
  };
})();
