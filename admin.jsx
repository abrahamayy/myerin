(function () {
  const { useState, useEffect, useCallback } = React;

  const client = () => (window.DB ? window.DB.client : null);
  const INPUT = 'w-full rounded-card border-2 border-dotted border-primary bg-surface px-4 py-2.5 font-normal text-ink outline-none focus:border-accent';
  const LABEL = 'flex flex-col gap-1.5 text-sm font-extrabold text-ink';

  const slugify = (t) => (t || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const splitList = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);

  async function uploadImage(file) {
    const c = client();
    const path = Date.now() + '-' + file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const up = await c.storage.from('media').upload(path, file);
    if (up.error) throw up.error;
    return c.storage.from('media').getPublicUrl(path).data.publicUrl;
  }

  function NoticeCard({ text }) {
    return <div className="card mx-auto max-w-lg p-10 text-center text-ink">{text}</div>;
  }

  /* ---------- LOGIN ---------- */
  function Login({ onOk }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (e) => {
      e.preventDefault();
      setBusy(true);
      setErr('');
      const c = client();
      const { error } = await c.auth.signInWithPassword({ email, password });
      if (error) { setErr('Email atau password salah.'); setBusy(false); return; }
      const { data, error: e2 } = await c.rpc('is_admin');
      if (e2 || data !== true) {
        await c.auth.signOut();
        setErr('Akun ini bukan admin.');
        setBusy(false);
        return;
      }
      onOk();
    };

    return (
      <form onSubmit={submit} className="card mx-auto flex max-w-sm flex-col gap-5 p-9">
        <span className="eyebrow self-start">~ masuk admin ~</span>
        <label className={LABEL}>
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} autoComplete="username" />
        </label>
        <label className={LABEL}>
          Password
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={INPUT} autoComplete="current-password" />
        </label>
        {err && <p role="alert" className="text-sm font-bold text-ink">{err}</p>}
        <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Memeriksa...' : 'Masuk'}</button>
      </form>
    );
  }

  /* ---------- CRUD GENERIK ---------- */
  function Crud({ table, orderBy, asc, fields, empty, summary, beforeSave, rowExtra, editable = true, newLabel = 'Tambah baru', notify }) {
    const [rows, setRows] = useState([]);
    const [form, setForm] = useState(null);
    const [files, setFiles] = useState({});
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
      const { data, error } = await client().from(table).select('*').order(orderBy, { ascending: asc });
      if (error) notify('Gagal memuat: ' + error.message);
      else setRows(data || []);
    }, [table, orderBy, asc, notify]);

    useEffect(() => { load(); }, [load]);

    const openEdit = (row) => {
      const f = { ...empty, ...row };
      fields.forEach((fd) => { if (fd.type === 'list') f[fd.key] = (row[fd.key] || []).join(', '); });
      setForm(f);
      setFiles({});
    };

    const save = async (e) => {
      e.preventDefault();
      setBusy(true);
      try {
        const row = {};
        fields.forEach((fd) => {
          const v = form[fd.key];
          if (fd.type === 'file') return;
          if (fd.type === 'list') row[fd.key] = splitList(v);
          else if (fd.type === 'number') row[fd.key] = Number(v) || 0;
          else if (fd.type === 'check') row[fd.key] = !!v;
          else if (fd.type === 'date') row[fd.key] = v || null;
          else row[fd.key] = v ?? '';
        });
        for (const key of Object.keys(files)) row[key] = await uploadImage(files[key]);
        if (beforeSave) beforeSave(row, form);
        const res = form.id
          ? await client().from(table).update(row).eq('id', form.id)
          : await client().from(table).insert(row);
        if (res.error) throw res.error;
        notify('Tersimpan.');
        setForm(null);
        load();
      } catch (err) {
        notify('Gagal menyimpan: ' + err.message);
      } finally {
        setBusy(false);
      }
    };

    const remove = async (row) => {
      if (!window.confirm('Hapus data ini?')) return;
      const { error } = await client().from(table).delete().eq('id', row.id);
      if (error) notify('Gagal menghapus: ' + error.message);
      else { notify('Dihapus.'); load(); }
    };

    if (form) {
      const renderField = (fd) => {
        const v = form[fd.key];
        const set = (val) => setForm({ ...form, [fd.key]: val });
        if (fd.type === 'check') {
          return (
            <label key={fd.key} className="flex items-center gap-3 text-sm font-extrabold text-ink">
              <input type="checkbox" checked={!!v} onChange={(e) => set(e.target.checked)} className="h-5 w-5" />
              {fd.label}
            </label>
          );
        }
        if (fd.type === 'file') {
          return (
            <div key={fd.key} className={LABEL}>
              {fd.label}
              <span className="text-xs font-normal text-ink/60">{v ? 'Sudah ada foto. Pilih file baru untuk menggantinya.' : 'Belum ada foto.'}</span>
              <input type="file" accept="image/*" onChange={(e) => setFiles({ ...files, [fd.key]: e.target.files[0] })} className="text-sm" />
            </div>
          );
        }
        const common = { value: v ?? '', onChange: (e) => set(e.target.value), className: INPUT };
        let control;
        if (fd.type === 'textarea') control = <textarea rows={fd.rows || 4} {...common} />;
        else if (fd.type === 'select') control = <select {...common}>{fd.options.map((o) => <option key={o} value={o}>{o}</option>)}</select>;
        else if (fd.type === 'number') control = <input type="number" {...common} />;
        else if (fd.type === 'date') control = <input type="date" {...common} />;
        else control = <input type="text" {...common} />;
        return <label key={fd.key} className={LABEL}>{fd.label}{control}</label>;
      };

      return (
        <form onSubmit={save} className="card flex flex-col gap-5 p-7 md:p-9">
          {fields.map(renderField)}
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan'}</button>
            <button type="button" className="btn-ghost" onClick={() => setForm(null)}>Batal</button>
          </div>
        </form>
      );
    }

    return (
      <div className="flex flex-col gap-5">
        {editable && <button type="button" className="btn-primary self-start" onClick={() => openEdit(empty)}>{newLabel}</button>}
        {rows.length === 0 && <p className="text-ink/60">Belum ada data.</p>}
        {rows.map((r) => {
          const s = summary(r);
          return (
            <div key={r.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <p className="font-heading text-lg font-black text-ink">{s.title}</p>
                <p className="truncate text-sm text-ink/60">{s.meta}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {rowExtra && rowExtra(r, load, notify)}
                {editable && <button type="button" className="btn-ghost !px-4 !py-2" onClick={() => openEdit(r)}>Ubah</button>}
                <button type="button" className="btn-ghost !px-4 !py-2" onClick={() => remove(r)}>Hapus</button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  /* ---------- KONFIGURASI TIAP BAGIAN ---------- */
  const DIARY = {
    table: 'diary_posts', orderBy: 'created_at', asc: false,
    empty: { title: '', slug: '', category: 'Thoughts', excerpt: '', content: '', visibility: 'private', status: 'draft' },
    fields: [
      { key: 'title', label: 'Judul', type: 'text' },
      { key: 'slug', label: 'Slug (alamat tulisan, huruf kecil dan tanda hubung). Kosongkan untuk otomatis.', type: 'text' },
      { key: 'category', label: 'Kategori', type: 'select', options: ['Daily Life', 'Thoughts', 'Memories', 'Letters', 'Little Things'] },
      { key: 'excerpt', label: 'Ringkasan', type: 'textarea', rows: 3 },
      { key: 'content', label: 'Isi (pisahkan paragraf dengan satu baris kosong)', type: 'textarea', rows: 12 },
      { key: 'visibility', label: 'Visibilitas (privat tidak pernah tampil ke pengunjung)', type: 'select', options: ['public', 'private'] },
      { key: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] }
    ],
    beforeSave: (row, form) => {
      row.slug = slugify(row.slug || row.title);
      row.published_at = row.status === 'published' ? (form.published_at || new Date().toISOString()) : null;
      row.updated_at = new Date().toISOString();
    },
    summary: (r) => ({
      title: r.title,
      meta: `${r.status === 'published' ? 'Terbit' : 'Draf'} · ${r.visibility === 'public' ? 'Publik' : 'Privat'} · ${r.category}`
    })
  };

  const TESTI = {
    table: 'guestbook', orderBy: 'created_at', asc: false, editable: false,
    empty: {}, fields: [],
    summary: (r) => ({ title: r.visitor_name, meta: (r.approved ? 'Tampil' : 'Menunggu') + ' · ' + r.message })
  };

  const KARYA = {
    table: 'projects', orderBy: 'sort_order', asc: true, newLabel: 'Tambah karya',
    empty: { title: '', slug: '', category: '', description: '', project_url: '', published: true, sort_order: 0 },
    fields: [
      { key: 'title', label: 'Judul', type: 'text' },
      { key: 'slug', label: 'Slug (kosongkan untuk otomatis)', type: 'text' },
      { key: 'category', label: 'Kategori', type: 'text' },
      { key: 'description', label: 'Deskripsi', type: 'textarea', rows: 4 },
      { key: 'project_url', label: 'Link karya (kosongkan kalau tidak ada)', type: 'text' },
      { key: 'thumbnail_url', label: 'Foto sampul', type: 'file' },
      { key: 'published', label: 'Tampilkan di website', type: 'check' },
      { key: 'sort_order', label: 'Urutan (angka kecil tampil lebih dulu)', type: 'number' }
    ],
    beforeSave: (row) => { row.slug = row.slug || slugify(row.title); },
    summary: (r) => ({ title: r.title, meta: `${r.category} · ${r.published ? 'Tampil' : 'Disembunyikan'}` })
  };

  const GALERI = {
    table: 'gallery', orderBy: 'sort_order', asc: true, newLabel: 'Tambah foto',
    empty: { caption: '', taken_at: '', sort_order: 0 },
    fields: [
      { key: 'image_url', label: 'Foto', type: 'file' },
      { key: 'caption', label: 'Keterangan', type: 'text' },
      { key: 'taken_at', label: 'Tanggal foto', type: 'date' },
      { key: 'sort_order', label: 'Urutan', type: 'number' }
    ],
    summary: (r) => ({ title: r.caption || '(tanpa keterangan)', meta: `${r.taken_at || 'tanpa tanggal'} · ${r.image_url ? 'ada foto' : 'belum ada foto'}` })
  };

  const FAVORIT = {
    table: 'favorites', orderBy: 'sort_order', asc: true, newLabel: 'Tambah favorit',
    empty: { title: '', category: 'Music', description: '', art: 'heart', external_url: '', sort_order: 0 },
    fields: [
      { key: 'title', label: 'Judul', type: 'text' },
      { key: 'category', label: 'Kategori', type: 'select', options: ['Music', 'Movies', 'Books', 'Food', 'Places', 'Other'] },
      { key: 'description', label: 'Deskripsi', type: 'textarea', rows: 3 },
      { key: 'art', label: 'Ikon pixel', type: 'select', options: ['heart', 'butterfly', 'star', 'sparkle'] },
      { key: 'external_url', label: 'Link (opsional)', type: 'text' },
      { key: 'sort_order', label: 'Urutan', type: 'number' }
    ],
    summary: (r) => ({ title: r.title, meta: r.category })
  };

  /* ---------- PROFIL (satu baris) ---------- */
  function ProfileAdmin({ notify }) {
    const [form, setForm] = useState(null);
    const [busy, setBusy] = useState(false);
    const [avatarFile, setAvatarFile] = useState(null);

    useEffect(() => {
      client().from('profiles').select('*').eq('id', 1).maybeSingle().then(({ data, error }) => {
        if (error) return notify('Gagal memuat profil: ' + error.message);
        const r = data || {};
        setForm({
          display_name: r.display_name || '',
          nickname: r.nickname || '',
          biography: r.biography || '',
          personality: r.personality || '',
          favorite_quote: r.favorite_quote || '',
          interests: (r.interests || []).join(', '),
          hobbies: (r.hobbies || []).join(', '),
          facts: (r.facts || []).map(([l, v]) => `${l}: ${v}`).join('\n'),
          whatsapp: r.whatsapp || '',
          avatar_url: r.avatar_url || ''
        });
      });
    }, []);

    if (!form) return <p className="text-ink/60">Memuat profil...</p>;

    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    const save = async (e) => {
      e.preventDefault();
      setBusy(true);
      const facts = form.facts.split('\n').map((line) => {
        const i = line.indexOf(':');
        return i < 0 ? null : [line.slice(0, i).trim(), line.slice(i + 1).trim()];
      }).filter((f) => f && f[0]);
      let avatarUrl = form.avatar_url || null;
      if (avatarFile) avatarUrl = await uploadImage(avatarFile);
      const row = {
        id: 1,
        avatar_url: avatarUrl,
        display_name: form.display_name,
        nickname: form.nickname,
        biography: form.biography,
        personality: form.personality,
        favorite_quote: form.favorite_quote,
        interests: splitList(form.interests),
        hobbies: splitList(form.hobbies),
        facts,
        whatsapp: form.whatsapp.replace(/\D/g, ''),
        updated_at: new Date().toISOString()
      };
      const { error } = await client().from('profiles').upsert(row);
      setBusy(false);
      if (!error) setAvatarFile(null);
      notify(error ? 'Gagal menyimpan: ' + error.message : 'Profil tersimpan.');
    };

    const fields = [
      ['display_name', 'Nama lengkap'], ['nickname', 'Nama panggilan'],
      ['biography', 'Biografi', 'textarea'], ['personality', 'Kepribadian', 'textarea'],
      ['favorite_quote', 'Kutipan favorit', 'textarea'],
      ['interests', 'Minat (pisahkan dengan koma)'], ['hobbies', 'Hobi (pisahkan dengan koma)'],
      ['facts', 'Fakta (satu baris per fakta, format "Label: isi")', 'textarea'],
      ['whatsapp', 'Nomor WhatsApp (format 62..., tanpa +)']
    ];

    return (
      <form onSubmit={save} className="card flex flex-col gap-5 p-7 md:p-9">
        {fields.map(([k, label, type]) => (
          <label key={k} className={LABEL}>
            {label}
            {type === 'textarea'
              ? <textarea rows={4} value={form[k]} onChange={set(k)} className={INPUT} />
              : <input type="text" value={form[k]} onChange={set(k)} className={INPUT} />}
          </label>
        ))}
        <div className={LABEL}>
          Foto profil (tampil lingkaran di About)
          <span className="text-xs font-normal text-ink/60">{form.avatar_url ? 'Sudah ada foto. Pilih file baru untuk menggantinya.' : 'Belum ada foto.'}</span>
          <input type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files[0] || null)} className="text-sm" />
        </div>
        <button type="submit" className="btn-primary self-start" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan profil'}</button>
      </form>
    );
  }

  /* ---------- HALAMAN ADMIN ---------- */
  const TABS = [['diary', 'Diary'], ['testimoni', 'Testimoni'], ['karya', 'Karya'], ['galeri', 'Galeri'], ['favorit', 'Favorit'], ['profil', 'Profil']];

  function AdminPage() {
    const c = client();
    const [session, setSession] = useState(undefined);
    const [isAdmin, setIsAdmin] = useState(false);
    const [tab, setTab] = useState('diary');
    const [msg, setMsg] = useState('');
    const notify = useCallback((m) => setMsg(m), []);

    useEffect(() => {
      if (!c) return;
      const check = async () => {
        const { data, error } = await c.rpc('is_admin');
        return !error && data === true;
      };
      c.auth.getSession().then(async ({ data }) => {
        setSession(data.session);
        setIsAdmin(data.session ? await check() : false);
      });
      const { data: sub } = c.auth.onAuthStateChange((_ev, s) => {
        setSession(s);
        if (!s) setIsAdmin(false);
      });
      return () => sub.subscription.unsubscribe();
    }, []);

    if (!c) return <NoticeCard text="Halaman admin butuh koneksi Supabase. Isi konfigurasi di data.js dulu." />;
    if (session === undefined) return <p className="text-center text-ink/60">Memuat...</p>;
    if (!session || !isAdmin) return <Login onOk={() => setIsAdmin(true)} />;

    return (
      <div className="flex flex-col gap-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <span className="eyebrow">~ admin ~</span>
          <button type="button" className="btn-ghost" onClick={() => c.auth.signOut()}>Keluar</button>
        </header>

        <nav className="flex flex-wrap gap-2" aria-label="Bagian admin">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => { setTab(id); setMsg(''); }} aria-pressed={tab === id}
              className={tab === id ? 'btn-primary !px-5 !py-2 !text-sm' : 'btn-ghost !px-5 !py-2 !text-sm'}>
              {label}
            </button>
          ))}
        </nav>

        {msg && (
          <p role="status" className="card flex items-center justify-between gap-4 p-4 text-sm font-bold text-ink">
            {msg}
            <button type="button" className="btn-ghost !px-3 !py-1" onClick={() => setMsg('')}>×</button>
          </p>
        )}

        {tab === 'diary' && <Crud {...DIARY} notify={notify} />}
        {tab === 'testimoni' && <Crud {...TESTI} notify={notify} rowExtra={(r, reload, n) => (
          <button type="button" className="btn-primary !px-4 !py-2" onClick={async () => {
            const { error } = await client().from('guestbook').update({ approved: !r.approved }).eq('id', r.id);
            if (error) n('Gagal: ' + error.message); else reload();
          }}>{r.approved ? 'Sembunyikan' : 'Setujui'}</button>
        )} />}
        {tab === 'karya' && <Crud {...KARYA} notify={notify} />}
        {tab === 'galeri' && <Crud {...GALERI} notify={notify} />}
        {tab === 'favorit' && <Crud {...FAVORIT} notify={notify} />}
        {tab === 'profil' && <ProfileAdmin notify={notify} />}
      </div>
    );
  }

  window.AdminPage = AdminPage;
})();
