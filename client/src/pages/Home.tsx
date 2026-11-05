import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  KeyRound,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Download,
  Eye,
  Filter,
  Heart,
  LayoutDashboard,
  Library,
  LogIn,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Upload,
  UserRound,
  Users,
  X,
} from "lucide-react";

export type Book = {
  id: string;
  title: string;
  author: string;
  category: string;
  classLevel: string;
  publisher?: string;
  copies?: number;
  origin?: string;
  ddcCode?: string;
  description: string;
  coverColor: string;
  coverAccent: string;
  coverArt: string;
  status: "Tersedia" | "Dipinjam";
  rating: number;
  pages: number;
  year: string;
  shelf: string;
};

export const books: Book[] = [
  {
    id: "petualangan-kiko",
    title: "Petualangan Kiko di Hutan Pelangi",
    author: "Nadia Prameswari",
    category: "Cerita & Dongeng",
    classLevel: "Kelas 1–3",
    publisher: "Bintang Kecil Press",
    copies: 12,
    origin: "Pembelian",
    ddcCode: "800",
    description: "Kiko si kelinci kecil belajar bahwa keberanian tumbuh saat kita berani mencoba hal baru dan menolong teman.",
    coverColor: "#ff7f66",
    coverAccent: "#ffd166",
    coverArt: "🐰",
    status: "Tersedia",
    rating: 4.9,
    pages: 48,
    year: "2024",
    shelf: "A-03",
  },
  {
    id: "sains-seru",
    title: "Sains Itu Seru!",
    author: "Bimo Aditya",
    category: "Sains & Alam",
    classLevel: "Kelas 3–6",
    publisher: "Ilmu Anak Nusantara",
    copies: 10,
    origin: "Hibah",
    ddcCode: "500",
    description: "Eksperimen sederhana dan fakta menakjubkan untuk menjawab rasa penasaran tentang dunia di sekitar kita.",
    coverColor: "#69c7ba",
    coverAccent: "#eef49e",
    coverArt: "🔬",
    status: "Tersedia",
    rating: 4.8,
    pages: 64,
    year: "2023",
    shelf: "B-11",
  },
  {
    id: "atlas-cilik",
    title: "Atlas Dunia untuk Anak",
    author: "Raka Mahendra",
    category: "Pengetahuan",
    classLevel: "Kelas 4–6",
    publisher: "Peta Cilik",
    copies: 8,
    origin: "Pembelian",
    ddcCode: "900",
    description: "Yuk keliling dunia! Temukan benua, hewan unik, makanan khas, dan budaya seru dari berbagai tempat.",
    coverColor: "#6d9fe8",
    coverAccent: "#f9c74f",
    coverArt: "🌎",
    status: "Dipinjam",
    rating: 4.7,
    pages: 72,
    year: "2024",
    shelf: "C-08",
  },
  {
    id: "piko-menabung",
    title: "Piko Belajar Menabung",
    author: "Dewi Lestari",
    category: "Kehidupan Sehari-hari",
    classLevel: "Kelas 1–2",
    publisher: "Rumah Cerita",
    copies: 9,
    origin: "Sumbangan",
    ddcCode: "300",
    description: "Cerita ringan tentang Piko yang belajar mengatur uang saku untuk membeli sesuatu yang ia impikan.",
    coverColor: "#b58de8",
    coverAccent: "#ffc3d8",
    coverArt: "🐿️",
    status: "Tersedia",
    rating: 4.6,
    pages: 32,
    year: "2022",
    shelf: "D-04",
  },
  {
    id: "bintang-di-kantong",
    title: "Bintang di Dalam Kantong",
    author: "Maya Rembulan",
    category: "Cerita & Dongeng",
    classLevel: "Kelas 2–4",
    publisher: "Bintang Kecil Press",
    copies: 7,
    origin: "Hibah",
    ddcCode: "800",
    description: "Sebuah dongeng hangat tentang persahabatan, mimpi kecil, dan cahaya yang selalu bisa kita bagi.",
    coverColor: "#f2a65a",
    coverAccent: "#fff0a8",
    coverArt: "⭐",
    status: "Tersedia",
    rating: 4.9,
    pages: 40,
    year: "2024",
    shelf: "A-08",
  },
  {
    id: "ensiklopedia-hewan",
    title: "Ensiklopedia Hewan Hebat",
    author: "Luna Kartika",
    category: "Sains & Alam",
    classLevel: "Kelas 3–6",
    publisher: "Pustaka Fauna",
    copies: 11,
    origin: "Program sekolah",
    ddcCode: "500",
    description: "Kenalan dengan hewan-hewan hebat dari darat, laut, dan udara lewat ilustrasi penuh warna.",
    coverColor: "#4db6ac",
    coverAccent: "#ffdf8a",
    coverArt: "🦒",
    status: "Tersedia",
    rating: 4.8,
    pages: 88,
    year: "2023",
    shelf: "B-04",
  },
];

const ddcRules = [
  { keywords: ["sains", "hewan", "alam", "eksperimen"], code: "500" },
  { keywords: ["atlas", "dunia", "peta", "ensiklopedia"], code: "900" },
  { keywords: ["seni", "musik", "gambar"], code: "700" },
  { keywords: ["menabung", "uang", "kehidupan"], code: "300" },
  { keywords: ["cerita", "petualangan", "kiko", "bintang", "dongeng"], code: "800" },
];

function getDdcCode(title: string) {
  const normalized = title.toLowerCase();
  return ddcRules.find((rule) => rule.keywords.some((keyword) => normalized.includes(keyword)))?.code || "000";
}

export type UserRole = "administrator" | "pustakawan" | "guru" | "murid";

export const roleLabels: Record<UserRole, string> = {
  administrator: "Administrator",
  pustakawan: "Pustakawan",
  guru: "Guru",
  murid: "Murid",
};

const roleValues = ["administrator", "pustakawan", "guru", "murid"] as const;

export function getRoleFromQuery(): UserRole {
  try {
    const runtimeUser = JSON.parse(window.localStorage.getItem("manus-runtime-user-info") || "null") as { role?: string } | null;
    if (runtimeUser?.role && roleValues.includes(runtimeUser.role as UserRole)) return runtimeUser.role as UserRole;
  } catch {
    // Ignore malformed cached session metadata.
  }
  const value = new URLSearchParams(window.location.search).get("role");
  if (value && roleValues.includes(value as UserRole)) return value as UserRole;
  const savedRole = window.localStorage.getItem("pustaka-cilik-role");
  return savedRole && roleValues.includes(savedRole as UserRole) ? savedRole as UserRole : "administrator";
}

const categories = [
  { label: "Sastra", code: "800", icon: "📚", tone: "peach", count: "24 buku" },
  { label: "Ilmu Pengetahuan Alam dan Matematika", code: "500", icon: "🔬", tone: "mint", count: "18 buku" },
  { label: "Geografi dan Sejarah", code: "900", icon: "🧭", tone: "blue", count: "16 buku" },
  { label: "Ilmu-Ilmu Sosial", code: "300", icon: "🎨", tone: "lilac", count: "12 buku" },
];

const ddcCategories = [
  { code: "000", label: "Karya Umum" },
  { code: "100", label: "Filsafat dan Psikologi" },
  { code: "200", label: "Agama" },
  { code: "300", label: "Ilmu-Ilmu Sosial" },
  { code: "400", label: "Bahasa" },
  { code: "500", label: "Ilmu Pengetahuan Alam dan Matematika" },
  { code: "600", label: "Teknologi dan Ilmu-Ilmu Terapan" },
  { code: "700", label: "Seni, Hiburan, dan Olahraga" },
  { code: "800", label: "Sastra" },
  { code: "900", label: "Geografi dan Sejarah" },
];

function Cover({ book, small = false }: { book: Book; small?: boolean }) {
  return (
    <div className={`book-cover ${small ? "book-cover-small" : ""}`} style={{ background: book.coverColor }}>
      <div className="cover-sun" style={{ background: book.coverAccent }} />
      <span className="cover-label">PUSTAKA CILIK</span>
      <span className="cover-art">{book.coverArt}</span>
      <span className="cover-title">{book.title}</span>
      <span className="cover-author">{book.author}</span>
    </div>
  );
}

export function PublicShell({ children, studentMode = false }: { children: React.ReactNode; studentMode?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();
  const settingsQuery = trpc.settings.get.useQuery(undefined, { retry: false });
  const settings = settingsQuery.data;
  const isCollection = location === "/koleksi";
  const activeStudent = studentMode || user?.role === "murid" || getRoleFromQuery() === "murid";
  const handlePublicLogout = async () => {
    try { await logout(); } finally {
      window.localStorage.removeItem("pustaka-cilik-role");
      setMenuOpen(false);
      navigate("/");
    }
  };

  return (
    <div className="site-shell" style={settings ? ({ "--brand-primary": settings.primaryColor, "--brand-secondary": settings.secondaryColor } as React.CSSProperties) : undefined}>
      <div className="announcement"><Sparkles size={15} /> Hai, Sahabat Buku! Yuk temukan cerita favoritmu hari ini <span>✦</span></div>
      <header className="public-header">
        <div className="header-inner">
          <Link href="/" className="brand" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark"><BookOpen size={22} strokeWidth={2.5} /></span>
            <span><strong>Pustaka</strong> Cilik<small>Perpustakaan SD</small></span>
          </Link>
          <button className="mobile-menu" aria-label="Buka menu" onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? <X /> : <Menu />}</button>
          <nav className={`public-nav ${menuOpen ? "is-open" : ""}`}>
            <Link href="/" className={location === "/" ? "active" : ""} onClick={() => setMenuOpen(false)}>Beranda</Link>
            <Link href="/koleksi" className={isCollection ? "active" : ""} onClick={() => setMenuOpen(false)}>Jelajah Buku</Link>
            <a href="#tentang" onClick={() => setMenuOpen(false)}>Tentang Kami</a>
            {activeStudent ? <><Link href="/admin/peminjaman?role=murid" onClick={() => setMenuOpen(false)}>Daftar pinjam buku</Link><button type="button" className="admin-link" onClick={() => void handlePublicLogout()}><LogOut size={16} /> Keluar</button></> : <Link href="/admin/login" className="admin-link" onClick={() => setMenuOpen(false)}><LogIn size={16} /> Masuk</Link>}
          </nav>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand"><span className="brand-mark"><BookOpen size={18} /></span><span><strong>Pustaka</strong> Cilik</span></div>
          <p>Ruang kecil untuk mimpi-mimpi besar.</p>
          <span className="footer-note">Dibuat untuk anak Indonesia · 2024</span>
        </div>
      </footer>
    </div>
  );
}

function SearchBox({ onSearch, initial = "" }: { onSearch?: (term: string) => void; initial?: string }) {
  const [term, setTerm] = useState(initial);
  const [, navigate] = useLocation();
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onSearch?.(term);
    navigate(term ? `/koleksi?cari=${encodeURIComponent(term)}` : "/koleksi");
  };
  return (
    <form className="search-box" onSubmit={submit}>
      <Search size={20} />
      <input aria-label="Cari buku" value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Cari judul, penulis, atau topik..." />
      <button type="submit">Cari buku <ArrowRight size={17} /></button>
    </form>
  );
}

function BookCard({ book }: { book: Book }) {
  return (
    <article className="book-card">
      <Link href={`/buku/${book.id}`} className="book-card-cover"><Cover book={book} /><span className={`availability ${book.status === "Tersedia" ? "available" : "borrowed"}`}>{book.status}</span></Link>
      <div className="book-card-body">
        <span className="eyebrow">{book.category}</span>
        <Link href={`/buku/${book.id}`}><h3>{book.title}</h3></Link>
        <p className="book-author">oleh {book.author}</p>
        <div className="book-meta"><span><Star size={14} fill="currentColor" /> {book.rating}</span><span>{book.classLevel}</span></div>
      </div>
    </article>
  );
}

function HomePage({ studentMode = false }: any) {
  return (
    <PublicShell studentMode={studentMode}>
      <main>
        <section className="hero-section">
          <div className="hero-inner">
            <div className="hero-copy">
              <div className="hero-kicker"><span>✦</span> Teman baca untuk tumbuh bersama</div>
              <h1>Setiap buku punya <em>petualangan</em> untukmu.</h1>
              <p>Temukan cerita seru, ilmu baru, dan dunia-dunia ajaib di perpustakaan kecil yang penuh warna.</p>
              <SearchBox />
              <div className="hero-hints"><span>Sering dicari:</span><a href="/koleksi?cari=dinosaurus">dinosaurus</a><a href="/koleksi?cari=cerita">cerita lucu</a><a href="/koleksi?cari=luar angkasa">luar angkasa</a></div>
            </div>
            <div className="hero-visual" aria-label="Ilustrasi anak membaca buku">
              <div className="hero-star star-one">✦</div><div className="hero-star star-two">✷</div><div className="hero-star star-three">•</div>
              <div className="hero-blob" />
              <div className="hero-book-stack"><span>📚</span><span>🌈</span><span>💡</span></div>
              <div className="hero-character"><span className="character-hair">◡</span><span className="character-face">◠</span><span className="character-book">📖</span><span className="character-body" /></div>
              <div className="hero-sticker"><span>100+</span><small>buku seru</small></div>
              <div className="hero-cloud cloud-a" /><div className="hero-cloud cloud-b" />
            </div>
          </div>
        </section>

        <section className="quick-stats" aria-label="Statistik perpustakaan">
          <div><span className="stat-icon peach-bg"><BookMarked /></span><span><strong>128</strong><small>koleksi buku</small></span></div>
          <div><span className="stat-icon mint-bg"><Users /></span><span><strong>256</strong><small>sahabat membaca</small></span></div>
          <div><span className="stat-icon blue-bg"><Heart /></span><span><strong>42</strong><small>buku favorit minggu ini</small></span></div>
          <div className="stats-note"><Sparkles size={18} /><span>Sudah siap menjelajah?<br /><strong>Mulai dari yang kamu suka!</strong></span></div>
        </section>

        <section className="content-section category-section" id="jelajah">
          <div className="section-heading"><div><span className="section-kicker">Pilih suasana hatimu</span><h2>Jelajah berdasarkan <em>kesukaan</em></h2></div><Link href="/koleksi" className="text-link">Lihat semua kategori <ArrowRight size={17} /></Link></div>
          <div className="category-grid">{categories.map((category) => <Link href={`/koleksi?kategori=${category.code}`} className={`category-card ${category.tone}`} key={category.label}><span className="category-icon">{category.icon}</span><span><strong>{category.label}</strong><small>{category.count}</small></span><ChevronRight size={18} /></Link>)}</div>
        </section>

        <section className="content-section popular-section">
          <div className="section-heading"><div><span className="section-kicker">Pilihan pustakawan</span><h2>Buku yang sedang <em>disukai</em></h2></div><Link href="/koleksi" className="text-link">Jelajah semua buku <ArrowRight size={17} /></Link></div>
          <div className="book-grid">{books.slice(0, 4).map((book) => <BookCard book={book} key={book.id} />)}</div>
        </section>

        <section className="about-section" id="tentang"><div className="about-doodle">☀</div><div><span className="section-kicker">Tentang Pustaka Cilik</span><h2>Tempat kecil untuk rasa ingin tahu yang <em>besar.</em></h2><p>Kami percaya setiap anak punya cerita untuk dibaca dan mimpi untuk dikejar. Pustaka Cilik hadir sebagai teman membaca yang ramah, ceria, dan mudah dijelajahi.</p><Link href="/koleksi" className="button button-dark">Ayo mulai membaca <ArrowRight size={17} /></Link></div><div className="about-quote"><span>“</span><p>Satu buku, satu jendela menuju dunia baru.</p><small>— Pustakawan Cilik</small></div></section>
      </main>
    </PublicShell>
  );
}

function CollectionPage() {
  const [location] = useLocation();
  const searchParam = new URLSearchParams(location.split("?")[1] || "").get("cari") || "";
  const categoryParam = new URLSearchParams(location.split("?")[1] || "").get("kategori") || "";
  const [query, setQuery] = useState(searchParam);
  const [selectedCategory, setSelectedCategory] = useState(ddcCategories.some((item) => item.code === categoryParam) ? categoryParam : "Semua DDC");
  const [selectedAge, setSelectedAge] = useState("Semua usia");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const catalogQuery = trpc.books.list.useQuery({ search: query || undefined, ddcCode: selectedCategory === "Semua DDC" ? undefined : selectedCategory as "000" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900", classLevel: selectedAge === "Semua usia" ? undefined : selectedAge }, { retry: false });
  const liveBooks: Book[] = (catalogQuery.data ?? []).map(({ book, availableCopies, totalCopies }, index) => ({
    id: String(book.id), title: book.title, author: book.author, category: book.ddcLabel, classLevel: book.classLevel,
    publisher: book.publisher ?? undefined, copies: Number(totalCopies), origin: book.origin ?? undefined, ddcCode: book.ddcCode,
    description: book.description ?? "", coverColor: ["#ff7f66", "#69c7ba", "#6d9fe8", "#9c83d6"][index % 4], coverAccent: "#ffd166", coverArt: "📚",
    status: Number(availableCopies) > 0 ? "Tersedia" : "Dipinjam", rating: 0, pages: 0, year: book.publicationYear ? String(book.publicationYear) : "-", shelf: "-",
  }));
  const catalogBooks = catalogQuery.isError ? books : liveBooks;
  const filteredBooks = catalogBooks;
  const resetFilters = () => { setQuery(""); setSelectedCategory("Semua DDC"); setSelectedAge("Semua usia"); };

  return <PublicShell><main className="collection-page"><div className="collection-hero"><div><span className="hero-kicker"><Sparkles size={15} /> Rak buku Pustaka Cilik</span><h1>Mau baca cerita <em>apa hari ini?</em></h1><p>Gunakan pencarian atau pilih kategori untuk menemukan buku yang pas buatmu.</p></div><div className="collection-illustration">📚<span>✦</span></div></div><div className="collection-toolbar"><SearchBox initial={query} onSearch={setQuery} /><button className="filter-button" onClick={() => setMobileFiltersOpen((open) => !open)} aria-expanded={mobileFiltersOpen}><SlidersHorizontal size={17} /> Filter <ChevronDown size={16} /></button></div><div className="collection-layout"><aside className={`filter-panel ${mobileFiltersOpen ? "mobile-open" : ""}`}><div className="filter-title"><strong>Temukan berdasarkan</strong><Settings2 size={17} /></div><div className="filter-group"><span className="filter-label">Kategori DDC</span><div className="ddc-category-list"><button onClick={() => setSelectedCategory("Semua DDC")} className={selectedCategory === "Semua DDC" ? "selected" : ""}><span>✨</span>Semua kategori<small>{catalogBooks.length}</small></button>{ddcCategories.map((category) => <button key={category.code} onClick={() => setSelectedCategory(category.code)} className={selectedCategory === category.code ? "selected" : ""}><span>{category.code}</span><strong>{category.label}</strong><small>{catalogBooks.filter((book) => book.ddcCode === category.code).length} buku</small></button>)}</div></div><div className="filter-group"><span className="filter-label">Usia pembaca</span>{["Kelas 1–2", "Kelas 2–4", "Kelas 4–6"].map((age) => <label key={age}><input type="checkbox" checked={selectedAge === age} onChange={() => setSelectedAge(selectedAge === age ? "Semua usia" : age)} /> {age}</label>)}</div></aside><section className="collection-results"><div className="results-heading"><div><span className="section-kicker">Koleksi pilihan</span><h2>{query ? <>Hasil untuk <em>“{query}”</em></> : selectedAge !== "Semua usia" ? <>Buku untuk <em>{selectedAge}</em></> : "Semua buku"}</h2></div><span className="results-count">{catalogQuery.isLoading ? "Memuat koleksi…" : `${filteredBooks.length} buku ditemukan`}</span></div>{filteredBooks.length ? <div className="book-grid">{filteredBooks.map((book) => <BookCard book={book} key={book.id} />)}</div> : <div className="empty-state"><span>🔎</span><h3>Hmm, bukunya belum ketemu.</h3><p>Coba kata kunci lain atau pilih kategori berbeda, ya!</p><button className="button button-coral" onClick={resetFilters}>Lihat semua buku</button></div>}</section></div></main></PublicShell>;
}

function BookDetailPage({ id }: { id: string }) {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const numericId = /^\d+$/.test(id) ? Number(id) : -1;
  const bookQuery = trpc.books.get.useQuery({ id: numericId }, { enabled: numericId > 0, retry: false });
  const borrowMutation = trpc.loans.borrow.useMutation();
  const [loanRequested, setLoanRequested] = useState(false);
  const [loanDays, setLoanDays] = useState("7");
  const apiBook = bookQuery.data?.book ? { id: String(bookQuery.data.book.id), title: bookQuery.data.book.title, author: bookQuery.data.book.author, category: bookQuery.data.book.ddcLabel, classLevel: bookQuery.data.book.classLevel, publisher: bookQuery.data.book.publisher ?? undefined, copies: bookQuery.data.copies.length, origin: bookQuery.data.book.origin ?? undefined, ddcCode: bookQuery.data.book.ddcCode, description: bookQuery.data.book.description ?? "", coverColor: "#ff7f66", coverAccent: "#ffd166", coverArt: "📚", status: bookQuery.data.copies.some((copy) => copy.status === "tersedia") ? "Tersedia" as const : "Dipinjam" as const, rating: 0, pages: 0, year: bookQuery.data.book.publicationYear ? String(bookQuery.data.book.publicationYear) : "-", shelf: bookQuery.data.copies[0]?.shelf ?? "-" } : null;
  const book = apiBook ?? books.find((item) => item.id === id);
  const isStudent = user?.role === "murid";
  const handleBorrow = () => {
    if (apiBook && numericId > 0) {
      borrowMutation.mutate({ bookId: numericId, days: Number(loanDays) as 3 | 7 | 14 }, { onSuccess: () => { setLoanRequested(true); navigate("/admin/peminjaman"); } });
      return;
    }
    if (book) { window.localStorage.setItem("pustaka-cilik-loan", JSON.stringify({ id: book.id, title: book.title, borrowedAt: new Date().toISOString(), returnDate: new Date(Date.now() + Number(loanDays) * 86400000).toISOString(), fine: "Rp0", status: "Dipinjam" })); setLoanRequested(true); navigate("/admin/peminjaman"); }
  };
  if (!book) return <PublicShell><main className="detail-page"><div className="empty-state"><span>📚</span><h3>Buku yang kamu cari belum ada.</h3><p>Coba kembali ke koleksi dan pilih buku lain, ya!</p><Link href="/koleksi" className="button button-coral">Kembali ke koleksi <ArrowRight size={17} /></Link></div></main></PublicShell>;
  return <PublicShell><main className="detail-page"><Link href={isStudent ? "/admin/buku" : "/koleksi"} className="back-link"><ChevronLeft size={17} /> Kembali ke koleksi</Link><div className="detail-card"><div className="detail-cover"><Cover book={book} /></div><div className="detail-copy"><div className="detail-tags"><span className="eyebrow">{book.category}</span><span className={`availability ${book.status === "Tersedia" ? "available" : "borrowed"}`}><span /> {book.status}</span></div><h1>{book.title}</h1><p className="detail-author">oleh <strong>{book.author}</strong></p><div className="rating-line"><span><Star size={17} fill="currentColor" /> {book.rating || "—"}</span><span>·</span><span>{book.pages || "—"} halaman</span><span>·</span><span>Terbit {book.year}</span></div><p className="detail-description">{book.description}</p><div className="detail-facts"><div><span>👧</span><small>Kelas</small><strong>{book.classLevel}</strong></div><div><span>📍</span><small>Lokasi rak</small><strong>{book.shelf}</strong></div><div><span>📦</span><small>Eksemplar</small><strong>{book.copies ?? 0}</strong></div></div>{isStudent ? <div className="student-loan-action"><label>Pinjam selama<select value={loanDays} onChange={(event) => setLoanDays(event.target.value)} disabled={book.status !== "Tersedia" || loanRequested}><option value="3">3 hari</option><option value="7">7 hari</option><option value="14">14 hari</option></select></label><button className="button button-coral" disabled={book.status !== "Tersedia" || loanRequested || borrowMutation.isPending} onClick={handleBorrow}>{loanRequested ? "Peminjaman dicatat ✓" : book.status === "Tersedia" ? "Pinjam buku" : "Sedang dipinjam"} <ArrowRight size={17} /></button><small>Info peminjaman diteruskan ke Administrator, Pustakawan, dan Guru.</small></div> : <button className="button button-coral" onClick={() => alert(book.status === "Tersedia" ? "Silakan masuk sebagai Murid untuk meminjam buku." : "Buku ini sedang dipinjam.")}>Masuk untuk meminjam <ArrowRight size={17} /></button>}</div></div><div className="detail-lower"><div><span className="section-kicker">Kamu mungkin suka</span><h2>Buku lain untuk dijelajahi</h2></div><Link href="/koleksi" className="text-link">Lihat semua <ArrowRight size={17} /></Link></div><div className="book-grid">{books.filter((item) => item.id !== book.id).slice(0, 3).map((item) => <BookCard book={item} key={item.id} />)}</div></main></PublicShell>;
}

export function AdminShell({ children, active = "", role: _role }: { children: React.ReactNode; active?: string; role?: UserRole }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [, navigate] = useLocation();
  const { user, loading, logout } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/admin/login" });
  const notificationsQuery = trpc.notifications.mine.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const markNotificationRead = trpc.notifications.markRead.useMutation({ onSuccess: () => { void notificationsQuery.refetch(); } });
  if (loading || !user) return <div className="admin-auth-loading"><span className="brand-mark"><BookOpen size={22} /></span><p>Menyiapkan ruang Pustaka Cilik…</p></div>;
  const currentRole = user.role as UserRole;
  if (_role && _role !== currentRole) return <div className="admin-auth-loading"><span className="brand-mark"><BookOpen size={22} /></span><h2>Akses terbatas</h2><p>Halaman ini tidak sesuai dengan role akun yang sedang masuk.</p><Link href={currentRole === "murid" ? "/" : "/admin"} className="button button-coral">Kembali ke halaman saya</Link></div>;
  const isAdmin = currentRole === "administrator";
  const isLibrarian = currentRole === "pustakawan";
  const isTeacher = currentRole === "guru";
  const isStudent = currentRole === "murid";
  const roleName = roleLabels[currentRole];
  const profileName = user.name || roleName;
  const isActive = (item: string) => active === item ? "active" : "";
  const breadcrumb: Record<string, string> = { dashboard: "Dashboard", books: isStudent ? "Cari Buku" : isTeacher ? "Lihat Koleksi" : "Kelola Buku", members: "Data Anggota", visits: "Absen Kunjungan", borrowings: isStudent ? "Peminjaman Saya" : "Peminjaman", suggestions: isStudent ? "Usul Judul Buku" : "Daftar Usul Buku", activity: "Aktivitas Murid", form: "Tambah Buku", settings: "Pengaturan", help: "Pusat Bantuan" };
  const access: Record<string, UserRole[]> = { books: ["administrator", "pustakawan", "guru", "murid"], members: ["administrator", "pustakawan"], visits: ["administrator", "pustakawan"], borrowings: ["administrator", "pustakawan", "guru", "murid"], suggestions: ["administrator", "pustakawan", "murid"], activity: ["guru"], form: ["administrator", "pustakawan"], settings: ["administrator", "pustakawan"], help: ["administrator", "pustakawan", "guru", "murid"] };
  if (active && access[active] && !access[active].includes(currentRole)) return <div className="admin-auth-loading"><span className="brand-mark"><BookOpen size={22} /></span><h2>Akses terbatas</h2><p>Ruang ini belum tersedia untuk role {roleName}.</p><Link href="/admin" className="button button-coral">Kembali ke Dashboard</Link></div>;
  const handleLogout = async () => { try { await logout(); } finally { window.localStorage.removeItem("pustaka-cilik-role"); navigate("/"); } };
  const unreadNotifications = notificationsQuery.data?.filter((notification) => !notification.readAt) ?? [];
  return <div className="admin-shell"><aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}><div className="admin-brand"><span className="brand-mark"><BookOpen size={21} /></span><span><strong>Pustaka</strong> Cilik<small>Ruang {roleName}</small></span><button onClick={() => setSidebarOpen(false)} className="close-sidebar" aria-label="Tutup menu"><X size={18} /></button></div><div className="admin-profile"><div className="avatar">{profileName.split(" ").map((part) => part[0]).join("").slice(0, 2)}</div><div><strong>{profileName}</strong><small>{roleName}</small></div><ChevronDown size={16} /></div><nav className="admin-nav"><span className="nav-label">Menu utama</span><Link href="/admin" className={isActive("dashboard")}><LayoutDashboard size={18} /> Dashboard</Link>{(isAdmin || isLibrarian) && <><Link href="/admin/buku" className={isActive("books")}><Library size={18} /> Kelola Buku</Link><Link href="/admin/anggota" className={isActive("members")}><Users size={18} /> Data Anggota</Link><Link href="/admin/kunjungan" className={isActive("visits")}><CalendarDays size={18} /> Absen Kunjungan</Link><Link href="/admin/peminjaman" className={isActive("borrowings")}><BookMarked size={18} /> Peminjaman</Link><Link href="/admin/usulan" className={isActive("suggestions")}><Sparkles size={18} /> Daftar Usul</Link></>}{isTeacher && <><Link href="/admin/buku" className={isActive("books")}><Library size={18} /> Lihat Koleksi</Link><Link href="/admin/aktivitas-murid" className={isActive("activity")}><Users size={18} /> Aktivitas Murid</Link></>}{isStudent && <><Link href="/admin/buku" className={isActive("books")}><Library size={18} /> Cari Buku</Link><Link href="/admin/peminjaman" className={isActive("borrowings")}><BookMarked size={18} /> Peminjaman Saya</Link><Link href="/murid/usul-judul" className={isActive("suggestions")}><Sparkles size={18} /> Usul Judul Buku</Link></>}</nav><div className="sidebar-bottom"><div className="admin-bottom-nav"><span className="nav-label">Bantuan & sistem</span><Link href="/admin/bantuan" className={isActive("help")}><CircleHelp size={18} /> Pusat Bantuan</Link>{(isAdmin || isLibrarian) && <Link href="/admin/pengaturan" className={isActive("settings")}><Settings2 size={18} /> Pengaturan</Link>}</div><div className="admin-divider" /><span className="admin-school-label">{roleName}</span><button className="logout-button" onClick={handleLogout}><LogOut size={17} /> Logout</button><Link href="/" className="back-public"><ArrowRight size={17} /> Lihat website publik</Link></div></aside><div className="admin-main"><header className="admin-topbar"><button className="mobile-menu admin-menu" onClick={() => setSidebarOpen(true)} aria-label="Buka menu admin"><Menu /></button><div className="admin-breadcrumb"><span>Ruang {roleName}</span><ChevronRight size={14} /><strong>{breadcrumb[active] || "Dashboard"}</strong></div><div className="admin-top-actions"><div className="notification-wrap"><button className="icon-button" aria-label={`Notifikasi${unreadNotifications.length ? `, ${unreadNotifications.length} belum dibaca` : ""}`} onClick={() => setNotificationsOpen((value) => !value)}><BellDot />{unreadNotifications.length > 0 && <span className="notification-count">{unreadNotifications.length}</span>}</button>{notificationsOpen && <div className="notification-popover"><strong>Notifikasi</strong>{notificationsQuery.isSuccess && notificationsQuery.data.length ? notificationsQuery.data.slice(0, 4).map((notification) => <button key={notification.id} className={notification.readAt ? "read" : ""} onClick={() => !notification.readAt && markNotificationRead.mutate({ id: notification.id })}><b>{notification.title}</b><span>{notification.message}</span></button>) : <p>Belum ada notifikasi.</p>}</div>}</div><div className="admin-top-avatar">{profileName.split(" ").map((part) => part[0]).join("").slice(0, 2)}</div></div></header>{children}</div></div>;
}
function BellDot() { return <span className="bell-dot"><span />⌁</span>; }

function AdminDashboard() {
  const { user, loading } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/admin/login" });
  const summaryQuery = trpc.dashboard.summary.useQuery(undefined, { enabled: Boolean(user && user.role !== "murid"), retry: false });
  if (loading || !user) return <div className="admin-auth-loading"><span className="brand-mark"><BookOpen size={22} /></span><p>Menyiapkan Dashboard…</p></div>;
  const role = user.role as UserRole;
  if (role === "murid") return <HomePage studentMode />;
  const summary = summaryQuery.data;
  const today = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
  const greeting = `Halo, ${user.name?.split(" ")[0] || roleLabels[role]}!`;
  const subtitle = role === "guru" ? "Pantau kebiasaan membaca anak-anak di kelasmu." : "Siap membuat hari ini lebih penuh cerita?";
  return <AdminShell active="dashboard" role={role}><main className="admin-content"><div className="admin-welcome"><div><span className="section-kicker">{today}</span><h1>{greeting} <span>👋</span></h1><p>{subtitle}</p></div>{role === "guru" && <Link href="/admin/aktivitas-murid?role=guru" className="button button-coral"><Users size={18} /> Lihat aktivitas</Link>}</div><div className="admin-stat-grid"><div className="admin-stat coral-stat"><div className="stat-top"><span>Total judul buku</span><BookMarked size={19} /></div><strong>{summary?.totalTitles ?? "—"}</strong><small>koleksi aktif</small><div className="mini-bars"><i /><i /><i /><i /><i /><i /><i /></div></div><div className="admin-stat mint-stat"><div className="stat-top"><span>Total eksemplar</span><Clock3 size={19} /></div><strong>{summary?.totalCopies ?? "—"}</strong><small>tercatat di inventaris</small><div className="mini-bars"><i /><i /><i /><i /><i /><i /><i /></div></div><div className="admin-stat blue-stat"><div className="stat-top"><span>Anggota aktif</span><Users size={19} /></div><strong>{summary?.activeMembers ?? "—"}</strong><small>profil aktif</small><div className="mini-bars"><i /><i /><i /><i /><i /><i /><i /></div></div><div className="admin-stat lilac-stat"><div className="stat-top"><span>Buku favorit</span><Heart size={19} /></div><strong>{summary?.favoriteBooks ?? "—"}</strong><small>peminjaman 7 hari</small><div className="mini-bars"><i /><i /><i /><i /><i /><i /><i /></div></div></div><div className="dashboard-columns"><section className="panel recent-panel"><div className="panel-heading"><div><span className="section-kicker">Aktivitas terbaru</span><h2>Peminjaman terakhir</h2></div><Link href={`/admin/peminjaman?role=${role}`} className="quiet-button">Lihat semua <ArrowRight size={15} /></Link></div><div className="activity-list"><div className="activity-row"><div className="activity-avatar peach-bg">AR</div><div><strong>Amel Rahma</strong><p>meminjam <b>Petualangan Kiko</b></p></div><time>5 mnt lalu</time></div><div className="activity-row"><div className="activity-avatar mint-bg">BK</div><div><strong>Bintang Kurnia</strong><p>mengembalikan <b>Sains Itu Seru!</b></p></div><time>28 mnt lalu</time></div><div className="activity-row"><div className="activity-avatar blue-bg">DN</div><div><strong>Daffa Nugraha</strong><p>meminjam <b>Atlas Dunia untuk Anak</b></p></div><time>1 jam lalu</time></div><div className="activity-row"><div className="activity-avatar lilac-bg">SA</div><div><strong>Salsa Aulia</strong><p>mendaftarkan diri sebagai anggota</p></div><time>2 jam lalu</time></div></div></section><section className="panel quick-panel"><div className="panel-heading"><div><span className="section-kicker">Butuh perhatian</span><h2>Pengingat</h2></div><span className="reminder-count">3</span></div><Link href={`/admin/peminjaman?role=${role}`} className="reminder-item"><span className="reminder-icon coral-icon"><Clock3 size={17} /></span><div><strong>Pengembalian hari ini</strong><p>8 buku perlu dikembalikan</p></div><ChevronRight size={16} /></Link><Link href={`/admin/usulan?role=${role}`} className="reminder-item"><span className="reminder-icon yellow-icon"><Sparkles size={17} /></span><div><strong>Buku baru menunggu</strong><p>5 buku belum punya kategori</p></div><ChevronRight size={16} /></Link></section></div><section className="panel chart-panel"><div className="panel-heading"><div><span className="section-kicker">Performa koleksi</span><h2>Buku paling banyak dibaca</h2></div><button className="select-button">7 hari terakhir <ChevronDown size={15} /></button></div><div className="bar-chart"><div className="chart-y"><span>120</span><span>80</span><span>40</span><span>0</span></div><div className="chart-bars"><div className="chart-bar"><i style={{ height: "70%" }} /><small>Sen</small></div><div className="chart-bar"><i style={{ height: "48%" }} /><small>Sel</small></div><div className="chart-bar"><i style={{ height: "83%" }} /><small>Rab</small></div><div className="chart-bar"><i style={{ height: "62%" }} /><small>Kam</small></div><div className="chart-bar"><i style={{ height: "91%" }} /><small>Jum</small></div><div className="chart-bar"><i style={{ height: "75%" }} /><small>Sab</small></div><div className="chart-bar today"><i style={{ height: "56%" }} /><small>Min</small></div></div></div></section></main></AdminShell>;
}

function AdminBooksPage() {
  const role = getRoleFromQuery();
  const readOnly = role === "guru" || role === "murid";
  const isStudent = role === "murid";
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Semua status");
  const [toast, setToast] = useState("");
  const catalogQuery = trpc.books.list.useQuery({ search: query || undefined }, { retry: false });
  const archiveMutation = trpc.books.archive.useMutation({ onSuccess: () => { void catalogQuery.refetch(); notify("Buku diarsipkan dari katalog."); } });
  const liveBooks: Book[] = (catalogQuery.data ?? []).map(({ book, availableCopies, totalCopies }, index) => ({
    id: String(book.id), title: book.title, author: book.author, category: book.ddcLabel, classLevel: book.classLevel,
    publisher: book.publisher ?? undefined, copies: Number(totalCopies), origin: book.origin ?? undefined, ddcCode: book.ddcCode,
    description: book.description ?? "", coverColor: ["#ff7f66", "#69c7ba", "#6d9fe8", "#9c83d6"][index % 4], coverAccent: "#ffd166", coverArt: "📚",
    status: Number(availableCopies) > 0 ? "Tersedia" : "Dipinjam", rating: 0, pages: 0, year: book.publicationYear ? String(book.publicationYear) : "-", shelf: "-",
  }));
  const catalogBooks = catalogQuery.isSuccess ? liveBooks : books;
  const exportBooks = () => {
    const rows = [["Judul Buku", "Penulis", "Penerbit", "Jumlah Eksemplar", "Asal Buku", "Tahun Terbit"], ...filtered.map((book) => [book.title, book.author, book.publisher || "-", String(book.copies || 1), book.origin || "-", book.year])];
    const csv = "\ufeff" + rows.map((row) => row.map((cell) => `"${String(cell).replaceAll("\"", "\"\"")}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "data-buku-pustaka-cilik.csv"; anchor.click(); URL.revokeObjectURL(url);
    notify("Data buku berhasil dieksport sesuai format spreadsheet.");
  };
  const filtered = catalogBooks.filter((book) => `${book.title} ${book.author}`.toLowerCase().includes(query.toLowerCase()) && (filter === "Semua status" || book.status === filter));
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2800); };
  const pageTitle = isStudent ? "Cari Buku" : role === "guru" ? "Lihat Koleksi" : "Kelola Buku";
  return <AdminShell active="books" role={role}><main className="admin-content"><div className="admin-page-title"><div><span className="section-kicker">{isStudent ? "Rak bacaan pribadi" : "Perpustakaan"}</span><h1>{pageTitle} <span className="title-count">{catalogQuery.isSuccess ? catalogBooks.length : 128}</span></h1><p>{isStudent ? "Temukan buku yang ingin kamu baca lalu ajukan peminjaman." : role === "guru" ? "Lihat buku yang tersedia untuk menemani kegiatan membaca di kelas." : "Atur dan perbarui koleksi buku Pustaka Cilik."}</p></div>{isStudent && <Link href="/admin/peminjaman?role=murid" className="button button-coral"><BookMarked size={18} /> Peminjaman saya</Link>}</div><section className="panel books-panel"><div className="books-toolbar"><div className="admin-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari judul atau penulis..." /></div><select id="status-filter" className="select-button" aria-label="Filter status buku" value={filter} onChange={(event) => setFilter(event.target.value)}><option>Semua status</option><option>Tersedia</option><option>Dipinjam</option></select>{!readOnly && <div className="books-toolbar-actions"><Link href={`/admin/buku/tambah?role=${role}`} className="button button-coral"><Plus size={17} /> Tambah buku</Link><button className="outline-button" onClick={exportBooks}><Download size={17} /> Eksport data</button></div>}</div><div className="table-wrap"><table><thead><tr><th>Informasi buku</th><th>Kategori</th><th>Status</th><th>Terakhir diubah</th><th><span className="sr-only">Aksi</span></th></tr></thead><tbody>{filtered.map((book, index) => <tr key={book.id}><td><div className="table-book"><Cover book={book} small /><span><strong>{book.title}</strong><small>{book.author} · {book.year}</small></span></div></td><td><span className="category-pill">{book.category}</span></td><td><span className={`table-status ${book.status === "Tersedia" ? "available" : "borrowed"}`}><span />{book.status}</span></td><td><span className="muted-table">{index % 2 ? "Kemarin" : "Hari ini"}</span></td><td><div className="row-actions">{!readOnly && <><Link href={`/buku/${book.id}`} title="Lihat" aria-label={`Lihat ${book.title}`}><Eye size={16} /></Link><Link href={`/admin/buku/${book.id}/edit?role=${role}`} title="Ubah" aria-label={`Ubah ${book.title}`}><Pencil size={16} /></Link><button title="Hapus" aria-label={`Hapus ${book.title}`} onClick={() => { if (window.confirm(`Arsipkan buku “${book.title}”?`)) archiveMutation.mutate({ id: Number(book.id) }); }}><Trash2 size={16} /></button></>}{readOnly && <Link href={`/buku/${book.id}?role=${role}`} title="Lihat" aria-label={`Lihat ${book.title}`}><Eye size={16} /></Link>}{isStudent && book.status === "Tersedia" && <button className="loan-action" title="Ajukan peminjaman" aria-label={`Pinjam ${book.title}`} onClick={() => notify(`Pengajuan ${book.title} dikirim ke pustakawan.`)}><BookMarked size={15} /> Pinjam</button>}</div></td></tr>)}</tbody></table></div><div className="table-footer"><span>Menampilkan {filtered.length} dari {catalogQuery.isSuccess ? catalogBooks.length : 128} buku</span><div className="pagination"><button aria-label="Halaman sebelumnya"><ChevronLeft size={16} /></button><button className="current">1</button><button>2</button><button>3</button><span>...</span><button>13</button><button aria-label="Halaman berikutnya"><ChevronRight size={16} /></button></div></div></section>{toast && <div className="toast"><CheckCircle2 size={18} /> {toast}</div>}</main></AdminShell>;
}

function AdminBookForm({ edit = false, bookId }: { edit?: boolean; bookId?: string }) {
  const role = getRoleFromQuery();
  const numericBookId = Number(bookId);
  const liveBookQuery = trpc.books.get.useQuery({ id: numericBookId }, { enabled: Boolean(edit && Number.isFinite(numericBookId) && numericBookId > 0), retry: false });
  const remoteBook = liveBookQuery.data?.book;
  const book = remoteBook ? { id: String(remoteBook.id), title: remoteBook.title, author: remoteBook.author, category: remoteBook.category ?? remoteBook.ddcLabel, classLevel: remoteBook.classLevel, publisher: remoteBook.publisher ?? "", copies: liveBookQuery.data?.copies.length ?? 0, origin: remoteBook.origin ?? "Pembelian", ddcCode: remoteBook.ddcCode, description: remoteBook.description ?? "", coverColor: "#ff7f66", coverAccent: "#ffd166", coverArt: "📚", status: "Tersedia" as const, rating: 0, pages: 0, year: remoteBook.publicationYear ? String(remoteBook.publicationYear) : "", shelf: liveBookQuery.data?.copies[0]?.shelf ?? "" } : books.find((item) => item.id === bookId) || books[0];
  const [title, setTitle] = useState(edit ? book.title : "");
  const [saved, setSaved] = useState(false);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const uploadCoverMutation = trpc.assets.uploadLogo.useMutation({ onSuccess: (asset) => setCoverUrl(asset.url) });
  const createBookMutation = trpc.books.create.useMutation({ onSuccess: () => setSaved(true) });
  const updateBookMutation = trpc.books.update.useMutation({ onSuccess: () => { setSaved(true); void liveBookQuery.refetch(); } });
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (edit) {
      if (!numericBookId) return;
      const ddcCode = getDdcCode(String(form.get("title") || "")) as "000" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900";
      const ddcLabel = ddcCategories.find((category) => category.code === ddcCode)?.label || "Karya Umum";
      updateBookMutation.mutate({ id: numericBookId, data: { title: String(form.get("title") || ""), author: String(form.get("author") || ""), publisher: String(form.get("publisher") || "") || null, publicationYear: Number(form.get("year")) || null, ddcCode, ddcLabel, classLevel: String(form.get("classLevel") || "Semua"), category: ddcLabel, description: String(form.get("description") || "") || null, origin: String(form.get("origin") || "") || null, coverUrl } });
      return;
    }
    const ddcCode = getDdcCode(String(form.get("title") || "")) as "000" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900";
    const ddcLabel = ddcCategories.find((category) => category.code === ddcCode)?.label || "Karya Umum";
    createBookMutation.mutate({ title: String(form.get("title") || ""), author: String(form.get("author") || ""), publisher: String(form.get("publisher") || "") || null, publicationYear: Number(form.get("year")) || null, ddcCode, ddcLabel, classLevel: String(form.get("classLevel") || "Semua"), category: ddcLabel, description: String(form.get("description") || "") || null, origin: String(form.get("origin") || "") || null, coverUrl, copies: Number(form.get("copies")) || 0, shelf: String(form.get("shelf") || "") || null });
  };
  const ddcCode = getDdcCode(title);
  const classOptions = ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6", "Semua"];
  return <AdminShell active="form"><main className="admin-content"><Link href={`/admin/buku?role=${role}`} className="back-link admin-back"><ChevronLeft size={17} /> Kembali ke daftar buku</Link><div className="admin-page-title form-title"><div><span className="section-kicker">Kelola koleksi</span><h1>{edit ? "Ubah informasi buku" : "Tambah buku baru"}</h1><p>{edit ? "Perbarui informasi buku agar selalu mudah ditemukan." : "Isi detail buku untuk menambahkannya ke koleksi Pustaka Cilik."}</p></div><span className="draft-chip"><span /> Terhubung database</span></div><form className="form-layout" onSubmit={handleSubmit}><div className="panel form-panel"><div className="form-section-heading"><span className="form-step">01</span><div><h2>Identitas buku</h2><p>Informasi utama yang akan tampil di halaman buku.</p></div></div><div className="cover-upload"><div className="upload-preview"><Cover book={book} /></div><div><strong>Sampul buku</strong><p>Gunakan gambar JPG/PNG dengan ukuran maksimal 2 MB.</p><button type="button" className="outline-button" onClick={() => document.getElementById("book-cover-upload")?.click()}><Upload size={15} /> Unggah sampul</button><input id="book-cover-upload" hidden type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={(event) => { const file = event.target.files?.[0]; if (!file || file.size > 3 * 1024 * 1024) return; const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === "string") uploadCoverMutation.mutate({ dataUrl: reader.result, contentType: file.type as "image/png" | "image/jpeg" | "image/svg+xml" }); }; reader.readAsDataURL(file); }} /><small>{uploadCoverMutation.isPending ? "Mengunggah sampul…" : coverUrl ? "Sampul siap disimpan" : "Belum ada sampul baru"}</small></div></div><div className="form-grid"><label>Judul buku<input name="title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Contoh: Petualangan di Kebun" /></label><label>Penulis<input name="author" defaultValue={edit ? book.author : ""} placeholder="Nama penulis" /></label><label>Kode DDC otomatis<input value={ddcCode} readOnly className="generated-input" /><small className="field-help">Dibuat otomatis dari kata kunci judul.</small></label><label>Untuk kelas<select name="classLevel" defaultValue={edit ? book.classLevel : "Semua"}>{classOptions.map((item) => <option key={item}>{item}</option>)}</select></label><label>Penerbit<input name="publisher" defaultValue={edit ? book.publisher : ""} placeholder="Nama penerbit" /></label><label>Jumlah eksemplar<input name="copies" type="number" defaultValue={edit ? book.copies : 1} min="1" placeholder="Contoh: 5" /></label><label>Asal buku<select name="origin" defaultValue={edit ? book.origin : "Pembelian"}><option>Hibah</option><option>Pembelian</option><option>Sumbangan</option><option>Program sekolah</option></select></label><label>Lokasi rak<input name="shelf" defaultValue={edit ? book.shelf : ""} placeholder="Contoh: A-03" /></label><label>Tahun terbit<input name="year" defaultValue={edit ? book.year : ""} placeholder="2024" /></label></div><label className="full-label">Deskripsi buku<textarea name="description" defaultValue={edit ? book.description : ""} placeholder="Ceritakan isi buku secara singkat dan menarik..." rows={5} /></label></div><aside className="form-side"><div className="panel form-status-panel"><div className="form-section-heading"><span className="form-step">02</span><div><h2>Status buku</h2><p>Atur ketersediaan buku.</p></div></div><label className="radio-option selected"><input type="radio" name="status" defaultChecked /><span><Check size={14} /></span><div><strong>Tersedia</strong><small>Buku bisa dibaca atau dipinjam</small></div></label><label className="radio-option"><input type="radio" name="status" /><span><Check size={14} /></span><div><strong>Sedang dipinjam</strong><small>Buku sedang dibaca anggota</small></div></label></div><div className="save-card"><Sparkles size={19} /><strong>Siap disimpan?</strong><p>Perubahan akan disimpan ke database perpustakaan.</p><button className="button button-coral full-button" type="submit" disabled={createBookMutation.isPending || updateBookMutation.isPending}>{saved ? "Tersimpan ✓" : createBookMutation.isPending || updateBookMutation.isPending ? "Menyimpan…" : edit ? "Simpan perubahan" : "Tambahkan ke koleksi"}</button><Link href={`/admin/buku?role=${role}`} className="cancel-link">Batal</Link></div></aside></form></main></AdminShell>;
}

function AdminLoginPage() {
  const [, navigate] = useLocation();
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const queryRole = new URLSearchParams(window.location.search).get("role");
  const initialRole: UserRole = queryRole === "pustakawan" || queryRole === "guru" || queryRole === "murid" ? queryRole : "administrator";
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const loginMutation = trpc.auth.login.useMutation({ onSuccess: ({ user: signedInUser, sessionToken }) => { try { sessionStorage.setItem("pustaka-school-session", sessionToken); } catch {} utils.auth.me.setData(undefined, signedInUser); window.localStorage.setItem("pustaka-cilik-role", signedInUser.role); navigate(signedInUser.role === "murid" ? "/" : "/admin"); }, onError: (error) => setFormError(error.message) });
  useEffect(() => { if (user) navigate(user.role === "murid" ? "/" : "/admin"); }, [user, navigate]);
  if (loading) return <div className="login-page"><div className="login-right"><div className="login-card"><span className="section-kicker">Ruang Pustaka Cilik</span><h2>Memeriksa sesi akun…</h2><p>Mohon tunggu sebentar.</p></div></div></div>;
  const chooseRole = (value: string) => { const nextRole = value as UserRole; setSelectedRole(nextRole); setIdentifier(""); navigate(`/admin/login?role=${nextRole}`); };
  const submit = (event: React.FormEvent) => { event.preventDefault(); setFormError(""); loginMutation.mutate({ role: selectedRole, identifier: identifier.trim(), password }); };
  const isStudent = selectedRole === "murid";
  const roleDescription = isStudent ? "Murid masuk memakai NISN dan password." : "Akun staf masuk memakai Email Pengguna dan password.";
  const credentialHint = isStudent ? "NISN diberikan oleh sekolah." : "Contoh: admin@pustakacilik.id";
  return <div className="login-page"><div className="login-decoration login-circle-one" /><div className="login-decoration login-circle-two" /><div className="login-left"><Link href="/" className="brand login-brand"><span className="brand-mark"><BookOpen size={22} /></span><span><strong>Pustaka</strong> Cilik<small>Perpustakaan SD</small></span></Link><div className="login-message"><span className="section-kicker">Ruang Pustaka Cilik</span><h1>Siap merawat<br /><em>cerita-cerita</em><br />kecil hari ini?</h1><p>Masuk sesuai peran untuk melihat ruang perpustakaan yang paling pas untukmu.</p><div className="login-illustration"><span>📚</span><span>✨</span><span>🔑</span></div></div><div className="login-footer">© Pustaka Cilik · Perpustakaan SD</div></div><div className="login-right"><div className="login-card"><div className="login-card-heading"><span className="mobile-login-mark"><BookOpen size={20} /></span><span className="section-kicker">Akses akun</span><h2>Masuk ke Pustaka Cilik</h2><p>{roleDescription}</p></div><form onSubmit={submit}><label className="role-select-label">Pilih peran<select className="role-select" value={selectedRole} onChange={(event) => chooseRole(event.target.value)}><option value="administrator">Administrator</option><option value="pustakawan">Pustakawan</option><option value="guru">Guru</option><option value="murid">Murid</option></select></label><label>{isStudent ? "NISN" : "Email Pengguna"}<input required type={isStudent ? "text" : "email"} value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder={isStudent ? "Masukkan NISN" : "Masukkan email pengguna"} autoComplete="username" /><small className="login-field-hint">{credentialHint}</small></label><label>Password<input required type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimal 8 karakter" autoComplete="current-password" /><small className="login-field-hint">Gunakan minimal 8 karakter.</small></label><div className="oauth-note"><ShieldCheck size={18} /><span>Hak akses ditentukan oleh role akun di server. Jangan membagikan password kepada orang lain.</span></div>{formError && <div className="login-error">{formError}</div>}<button type="submit" className="button button-dark full-button" disabled={loginMutation.isPending}><LogIn size={17} /> {loginMutation.isPending ? "Memeriksa akun…" : "Masuk dengan aman"}</button></form><Link href="/admin/lupa-password" className="login-help-link">Lupa akses atau password?</Link></div><Link href="/" className="back-public login-back"><ChevronLeft size={17} /> Kembali ke website publik</Link></div></div>;
}

export { HomePage, CollectionPage, BookDetailPage, AdminDashboard, AdminBooksPage, AdminBookForm, AdminLoginPage };
export default HomePage;
