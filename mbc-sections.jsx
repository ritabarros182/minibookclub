// mbc-sections.jsx — full page sections
// Exports: EstanteFull, GirlsFull, BingoFull, EncontrosFull
const { useState, useEffect } = React;

function PageIntro({ eyebrow, title, sub, right }) {
  return (
    <div className="page-intro">
      <div className="section-head" style={{ marginBottom: 0 }}>
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1 className="page-title">{title}</h1>
          {sub && <p className="page-sub">{sub}</p>}
        </div>
        {right}
      </div>
    </div>
  );
}

function starStr(v) {
  if (v == null) return "";
  const f = Math.round(v);
  return "★★★★★".slice(0, f) + "☆☆☆☆☆".slice(0, 5 - f);
}

// review with title + expandable body ("ler mais")
function ReviewText({ t, more }) {
  const [o, setO] = useState(false);
  return (
    <div className="review-text">
      <span className="review-headline">{t}</span>
      {more && <React.Fragment>
        {o && <span className="review-more"> — {more}</span>}
        <button className="readmore" onClick={() => setO(v => !v)}>{o ? "ler menos" : "ler mais"}</button>
      </React.Fragment>}
    </div>
  );
}

/* =============================================================== ESTANTE */
const RKEY = "mbc-reviews-extra";
function loadExtra() { try { return JSON.parse(localStorage.getItem(RKEY)) || {}; } catch(e) { return {}; } }

function StarsInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: 3, fontSize: 26, cursor: "pointer", color: "var(--orange)" }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)} style={{ lineHeight: 1 }}>
          {i <= (hover || value) ? "★" : "☆"}</span>
      ))}
    </div>
  );
}

function BookModal({ book, extra, onClose, onSave }) {
  const base = MBC_REVIEWS[book.t] || [];
  const myExtra = (extra[book.t] || []).find(x => x.by === ME.name);
  const mine = myExtra || base.find(x => x.by === ME.name);
  const combined = [
    ...(extra[book.t] || []),
    ...base.filter(b => !(extra[book.t] || []).some(e => e.by === b.by)),
  ];
  const avg = combined.length ? combined.reduce((s, x) => s + x.r, 0) / combined.length : null;
  const [open, setOpen] = useState(!mine);
  const [r, setR] = useState(mine ? mine.r : 0);
  const [t, setT] = useState(mine ? mine.t : "");
  const [more, setMore] = useState(mine && mine.more ? mine.more : "");
  // Google Books
  const [gbInfo, setGbInfo]       = useState(null);
  const [gbLoading, setGbLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    setGbLoading(true); setGbInfo(null);
    fetchBookInfo(book.t, book.a).then(info => { if (alive) { setGbInfo(info); setGbLoading(false); } });
    return () => { alive = false; };
  }, [book.t]);

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-top">
          <Poster book={{ ...book, coverUrl: book.coverUrl || (gbInfo && gbInfo.cover) || null }} w={130} rot={-3} />
          <div className="modal-meta">
            <span className="micro" style={{ color: "var(--orange)" }}>{book.mf}{book.picker ? ' · escolha de ' + book.picker : ''}</span>
            <h3>{book.t}</h3>
            <div className="modal-author">{book.a}</div>
            {avg != null
              ? <div className="modal-avg">
                  <span className="modal-avg-num">{avg.toFixed(1)}</span>
                  <div>
                    <div style={{ color: "var(--orange)", fontSize: 16, letterSpacing: 1 }}>{starStr(avg)}</div>
                    <div className="micro">{combined.length} reviews do clube</div>
                  </div>
                </div>
              : <Pill bg="#191512" fg="#c2e84f" font="mono" size={11}>{book.current ? "A ler agora" : "Ainda sem reviews"}</Pill>}
            {/* sinopse: usa SYN curada se existir, senão usa Google Books */}
            {SYN[book.t]
              ? <p className="modal-syn">{SYN[book.t]}</p>
              : (!gbLoading && gbInfo && gbInfo.description)
                ? <p className="modal-syn">{gbInfo.description.slice(0, 320)}{gbInfo.description.length > 320 ? "…" : ""}</p>
                : null}
            {/* metadados Google Books */}
            {gbLoading
              ? <span className="micro" style={{ color: "#aaa5" }}>a buscar detalhes…</span>
              : gbInfo && (gbInfo.year || gbInfo.pages || gbInfo.categories.length > 0) && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                  {gbInfo.year && (
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, padding: "3px 8px",
                      background: "#f6f2e7", border: "1px solid #d4cfc2", borderRadius: 20, color: "#5a5248" }}>
                      {gbInfo.year}
                    </span>
                  )}
                  {gbInfo.pages && (
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, padding: "3px 8px",
                      background: "#f6f2e7", border: "1px solid #d4cfc2", borderRadius: 20, color: "#5a5248" }}>
                      {gbInfo.pages} pág.
                    </span>
                  )}
                  {gbInfo.categories.slice(0, 2).map(c => (
                    <span key={c} style={{
                      fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 600,
                      fontSize: 11, padding: "3px 10px", background: "#c2e84f", borderRadius: 20, color: "#191512",
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                    }}>
                      {c}
                    </span>
                  ))}
                </div>
              )}
            <a className="modal-gr" href={goodreadsUrl(book)} target="_blank" rel="noopener noreferrer"
              style={{ marginTop: 14, display: "inline-block" }}>ver no Goodreads ↗</a>
          </div>
        </div>

        <div className="modal-reviews">
          {/* my review form */}
          <div style={{ background: "#fff", border: "2px dashed var(--ink)", borderRadius: 12, padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span className="hand" style={{ fontSize: 20, color: "var(--orange)" }}>
                {mine ? "a tua review ✦" : "deixa a tua review ✦"}</span>
              {!open && <button className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: 14 }}
                onClick={() => setOpen(true)}>{mine ? "editar" : "escrever"}</button>}
            </div>
            {open && (
              <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                <StarsInput value={r} onChange={setR} />
                <input value={t} onChange={e => setT(e.target.value)} placeholder="Título da review (ex: Perturbador e belíssimo)"
                  style={{ width: "100%", border: "2px solid var(--ink)", borderRadius: 10, padding: "10px 12px",
                    fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 600, fontSize: 15, background: "var(--paper)" }} />
                <textarea value={more} onChange={e => setMore(e.target.value)} placeholder="Escreve mais sobre o que achaste… (opcional)"
                  rows={3} style={{ width: "100%", border: "2px solid var(--ink)", borderRadius: 10, padding: 10,
                    fontFamily: "'Bricolage Grotesque',sans-serif", fontSize: 15, resize: "vertical", background: "var(--paper)" }} />
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="btn btn-primary" style={{ padding: "10px 20px", fontSize: 14 }}
                    onClick={() => { if (r && t.trim()) { onSave(book.t, { by: ME.name, r, t: t.trim(), more: more.trim() }); setOpen(false); } }}>
                    Publicar</button>
                </div>
              </div>
            )}
          </div>
          {/* all reviews */}
          {combined.map((rev, i) => {
            const g = MBC_GIRLS.find(x => x.name === rev.by) || { color: "#191512" };
            return (
              <div className="review-item" key={i}>
                <MemberAvatar name={rev.by} size={36} border="2px solid #f0ede6" style={{ flexShrink: 0 }} />
                <div className="review-body">
                  <div className="review-head">
                    <span className="review-name">{rev.by}{rev.by === ME.name ? " (tu)" : ""}</span>
                    <span className="review-stars">{starStr(rev.r)}</span>
                  </div>
                  <ReviewText t={rev.t} more={rev.more} />
                </div>
              </div>
            );
          })}
          {combined.length === 0 && <p className="hand" style={{ fontSize: 18, textAlign: "center" }}>
            ainda ninguém escreveu. sê a primeira! ✦</p>}
        </div>
      </div>
    </div>
  );
}

// Cover card com fetch automático de capa via Google Books
function CoverCard({ book, onClick }) {
  const [cover, setCover] = useState(book.coverUrl || null);

  useEffect(() => {
    if (cover) return;
    let alive = true;
    fetchBookInfo(book.t, book.a).then(info => {
      if (alive && info?.cover) setCover(info.cover);
    });
    return () => { alive = false; };
  }, [book.t]);

  const enriched = { ...book, coverUrl: cover };
  const avg = clubAvg(book.t);

  return (
    <button className="cover-card" onClick={onClick}>
      <div className="cover-wrap">
        <Poster book={enriched} w={120} rot={0} />
        {book.current && <span className="cover-badge">A LER</span>}
      </div>
      <span className="cover-month">{book.mf}</span>
      {avg != null
        ? <span className="cover-stars">{starStr(avg)} {avg.toFixed(1)}</span>
        : <span className="cover-soon">{book.current ? "a ler" : "em breve"}</span>}
      {book.picker && (
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: '#8a8270', marginTop: 2 }}>
          ✦ {book.picker}
        </span>
      )}
    </button>
  );
}

function EstanteFull() {
  const [year, setYear]   = useState("2026");
  const [sel, setSel]     = useState(null);
  const [extra, setExtra] = useState(loadExtra);
  const isMob = useIsMobile(700);

  useEffect(() => { try { localStorage.setItem(RKEY, JSON.stringify(extra)); } catch(e) {} }, [extra]);
  const save = (title, review) => setExtra(e => {
    const list = (e[title] || []).filter(x => x.by !== review.by);
    return { ...e, [title]: [review, ...list] };
  });

  const books2026  = window.MBC_BOOKS      || [];
  const books2025  = window.MBC_BOOKS_2025 || [];
  // Grupos por ano (em "Todos": o mais recente primeiro)
  const groups = year === "Todos" ? [{ y: "2026", books: books2026 }, { y: "2025", books: books2025 }]
               : year === "2025"  ? [{ y: "2025", books: books2025 }]
               :                    [{ y: "2026", books: books2026 }];
  const showYearTitles = year === "Todos";

  return (
    <main>
      <PageIntro eyebrow="A coleção do clube" title="A nossa estante"
        sub="Um livro por mês, guardado para sempre. Carrega numa capa para ler as reviews do clube — e deixar a tua."
        right={
          <div className="year-tabs">
            {["Todos", "2025", "2026"].map(y =>
              <button key={y} className={"year-tab" + (y === year ? " is-on" : "")} onClick={() => setYear(y)}>{y}</button>
            )}
          </div>
        }
      />

      <section className="section" style={{ paddingTop: 18 }}>
        {/* Uma prateleira por ano */}
        <div className="estante-frame">
          {groups.map(function(g) {
            var revealed = g.books.filter(function(b) { return !b.upcoming; });
            var rc = revealed.filter(function(b) { return (MBC_REVIEWS[b.t] || []).length > 0; }).length;
            return (
              <div key={"shelf" + g.y}>
                {showYearTitles && <h3 className="year-title" style={{ marginBottom: 6 }}>{g.y}</h3>}
                <div className="shelf">
                  {g.books.map(function(b, i) {
                    var hh = (isMob ? 140 : 200) + ((i * 7) % 5) * (isMob ? 8 : 12);
                    if (b.upcoming) {
                      return (
                        <div key={(b.year || '26') + b.m} className="spine" style={{
                          width: 32, height: hh, background: "#d4cfc2", opacity: 0.3,
                          borderRadius: "3px 3px 1px 1px", flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)",
                            fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700,
                            fontSize: 10, color: "#5a5248", letterSpacing: "0.1em",
                            textTransform: "uppercase" }}>{b.mf}</span>
                        </div>
                      );
                    }
                    return (
                      <Spine key={(b.year || '26') + b.m} book={b} h={hh}
                        lean={b.current ? -6 : 0}
                        onClick={() => setSel(b)} />
                    );
                  })}
                </div>
                <div className="shelf-board" />
                <div className="shelf-foot">
                  <span className="hand" style={{ fontSize: 20 }}>
                    {rc} lidos, {revealed.length - rc} à espera ✦
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Galeria de capas, também separada por ano */}
        {groups.map(function(g) {
          var revealed = g.books.filter(function(b) { return !b.upcoming; });
          return (
            <div key={"grid" + g.y}>
              {showYearTitles && <h3 className="year-title" style={{ marginTop: 40 }}>{g.y}</h3>}
              <div className="cover-grid" style={showYearTitles ? { marginTop: 18 } : undefined}>
                {revealed.map(function(b) {
                  return <CoverCard key={(b.year || '26') + b.m} book={b} onClick={() => setSel(b)} />;
                })}
              </div>
            </div>
          );
        })}
      </section>

      {sel && <BookModal book={sel} extra={extra} onClose={() => setSel(null)} onSave={save} />}
    </main>
  );
}

/* ================================================================ GIRLS */
function GirlsFull() {
  return (
    <main>
      <PageIntro eyebrow="Quem faz o clube" title="As girls"
        sub="As leitoras do clube. Carrega numa para ires ao perfil dela — livros do clube lidos, média das reviews, escolhas e estilo preferido."
        right={<Pill bg="#ff7eb6" fg="#191512" font="hand" size={16} rot={-3}>{MBC_GIRLS.length} leitoras, 1 estante ♥</Pill>} />
      <section className="section" style={{ paddingTop: 18 }}>
        <div className="girls-grid">
          {MBC_GIRLS.map((g, i) => {
            const picks = picksBy(g.name).length;
            return (
              <a key={g.name} href={"o-meu-perfil.html?u=" + encodeURIComponent(g.name)}
                className="girl-card" style={{ "--gc": g.color, transform: 'rotate(' + ((i%2?1:-1)*0.9) + 'deg)', textDecoration: "none", color: "inherit" }}>
                <div className="girl-top">
                  <PolaroidPhoto name={g.name} w={96} rot={i % 2 ? 3 : -3} style={{ marginTop: 8, marginBottom: 6 }} />
                  <div>
                    <h3 className="girl-name">{g.name}</h3>
                    <span className="girl-genre">{g.style}</span>
                  </div>
                </div>
                <div className="girl-reading" style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span className="girl-count" style={{ color: g.color }}>{g.clubRead}</span>
                    <span className="micro">livros do clube</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ color: "var(--orange)", fontSize: 14, letterSpacing: 1 }}>{starStr(g.avg)}</div>
                    <span className="micro">média {g.avg.toFixed(1)}</span>
                  </div>
                </div>
                <div className="girl-foot">
                  <span className="micro">{picks} {picks === 1 ? "escolha sua" : "escolhas suas"} · ver perfil →</span>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </main>
  );
}

/* ================================================================ BINGO */

// Bingo square with real cover image + hover overlay (prompt + title + author)
function BingoSqCover({ title, author, color, challenge }) {
  const [cover, setCover] = useState(null);

  useEffect(function() {
    var alive = true;
    fetchBookInfo(title, author).then(function(info) {
      if (alive && info && info.cover) setCover(info.cover);
    });
    return function() { alive = false; };
  }, [title, author]);

  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 8, overflow: "hidden" }}>
      {cover
        ? <img src={cover} alt={title}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        : <div style={{ position: "absolute", inset: 0, background: color, color: "#f6f2e7",
            padding: "9px 11px 10px", display: "flex", flexDirection: "column",
            justifyContent: "space-between", textAlign: "left", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4,
              background: "rgba(255,255,255,0.18)" }} />
            <div style={{ fontFamily: "'DM Serif Display',serif", fontStyle: "italic",
              fontSize: 14, lineHeight: 1.0, display: "-webkit-box", WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical", overflow: "hidden" }}>{title}</div>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 7.5, letterSpacing: ".04em",
              textTransform: "uppercase", opacity: 0.85, whiteSpace: "nowrap", overflow: "hidden",
              textOverflow: "ellipsis" }}>{author}</div>
          </div>
      }
      <div className="bingo-sq-overlay">
        <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 9, letterSpacing: ".08em",
          textTransform: "uppercase", opacity: 0.75, lineHeight: 1.3 }}>{challenge}</div>
        <div>
          <div style={{ fontFamily: "'DM Serif Display',serif", fontStyle: "italic", fontSize: 13,
            lineHeight: 1.1, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
            overflow: "hidden", marginBottom: 3 }}>{title}</div>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 8, letterSpacing: ".04em",
            textTransform: "uppercase", opacity: 0.65, whiteSpace: "nowrap", overflow: "hidden",
            textOverflow: "ellipsis" }}>{author}</div>
        </div>
      </div>
    </div>
  );
}

function BingoEntry({ challenge, color, onClose, onSave, initial }) {
  const [title, setTitle]         = useState(initial ? initial.title : "");
  const [author, setAuthor]       = useState(initial ? (initial.author === "—" ? "" : initial.author) : "");
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selCover, setSelCover]   = useState(null);
  const [selInfo, setSelInfo]     = useState(null);
  const debounceRef = React.useRef(null);

  // Pesquisa sugestões enquanto se escreve o título
  useEffect(() => {
    if (title.length < 3 || selInfo) { setSuggestions([]); setSearching(false); return; }
    clearTimeout(debounceRef.current);
    setSearching(true);
    debounceRef.current = setTimeout(function() {
      fetchBookSuggestions(title).then(function(results) {
        setSuggestions(results);
        setSearching(false);
      });
    }, 500);
    return function() { clearTimeout(debounceRef.current); };
  }, [title]);

  function selectSuggestion(s) {
    setTitle(s.title);
    setAuthor(s.author);
    setSelCover(s.cover);
    setSelInfo({ year: s.year, pages: s.pages, categories: s.categories });
    setSuggestions([]);
  }

  const inputStyle = { border: "2px solid var(--ink)", borderRadius: 10, padding: "10px 12px",
    fontFamily: "'Bricolage Grotesque',sans-serif", fontSize: 15, background: "var(--paper)",
    width: "100%", boxSizing: "border-box", outline: "none" };

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 440 }} onClick={function(e) { e.stopPropagation(); }}>
        <button className="modal-close" onClick={onClose}>&#x2715;</button>
        <div style={{ padding: "30px 28px 28px" }}>
          <span className="micro" style={{ color: "var(--orange)" }}>{initial ? "Editar entrada" : "Marcar quadrado"}</span>
          <h3 style={{ margin: "6px 0 18px", fontFamily: "'DM Serif Display',serif", fontStyle: "italic", fontSize: 26, lineHeight: 1.05 }}>"{challenge}"</h3>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            {/* capa */}
            <div style={{ width: 70, height: 100, flex: "none", position: "relative", borderRadius: 8, overflow: "hidden", boxShadow: "0 6px 16px -6px rgba(25,21,18,.4)" }}>
              {selCover
                ? <img src={selCover} alt={title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                : <MiniCover title={title || "Que livro?"} author={author || "autora"} color={color} />}
            </div>
            {/* campos */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
              <div style={{ position: "relative" }}>
                <input value={title}
                  onChange={function(e) { setTitle(e.target.value); setSelCover(null); setSelInfo(null); }}
                  placeholder="Título do livro" autoFocus style={inputStyle} />
                {searching && (
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10,
                    color: "#aaa", marginTop: 4, paddingLeft: 2 }}>a procurar…</div>
                )}
                {suggestions.length > 0 && (
                  <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 20,
                    background: "#fff", border: "2px solid var(--ink)", borderRadius: 12,
                    boxShadow: "0 8px 24px rgba(25,21,18,.15)", overflow: "hidden" }}>
                    {suggestions.map(function(s, i) {
                      return (
                        <button key={i}
                          onMouseDown={function(e) { e.preventDefault(); selectSuggestion(s); }}
                          style={{ all: "unset", display: "flex", alignItems: "center", gap: 10,
                            padding: "10px 12px", cursor: "pointer", width: "100%", boxSizing: "border-box",
                            borderBottom: i < suggestions.length - 1 ? "1px solid #f0ede6" : "none" }}
                          onMouseEnter={function(e) { e.currentTarget.style.background = "#f9f7f2"; }}
                          onMouseLeave={function(e) { e.currentTarget.style.background = "transparent"; }}>
                          {s.cover
                            ? <img src={s.cover} alt={s.title}
                                style={{ width: 28, height: 40, objectFit: "cover", borderRadius: 3, flexShrink: 0 }} />
                            : <div style={{ width: 28, height: 40, background: color, borderRadius: 3, flexShrink: 0 }} />}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 600,
                              fontSize: 13, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.title}</div>
                            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#8a8270", marginTop: 2 }}>
                              {s.author}{s.year ? " · " + s.year : ""}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <input value={author} onChange={function(e) { setAuthor(e.target.value); }}
                placeholder="Autora" style={inputStyle} />
            </div>
          </div>
          {/* Info do livro selecionado */}
          {selInfo && (selInfo.year || selInfo.pages || (selInfo.categories && selInfo.categories.length > 0)) && (
            <div style={{ marginTop: 10, padding: "10px 12px", background: "#f6f2e7",
              borderRadius: 10, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
              <span className="micro">&#x2713; selecionado:</span>
              {selInfo.year && <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11,
                padding: "2px 7px", background: "#fff", border: "1px solid #d4cfc2", borderRadius: 20, color: "#5a5248" }}>{selInfo.year}</span>}
              {selInfo.pages && <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11,
                padding: "2px 7px", background: "#fff", border: "1px solid #d4cfc2", borderRadius: 20, color: "#5a5248" }}>{selInfo.pages} p&#xe1;g.</span>}
              {selInfo.categories && selInfo.categories.slice(0, 1).map(function(c) { return (
                <span key={c} style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 600,
                  fontSize: 11, padding: "2px 7px", background: "#c2e84f", borderRadius: 20, color: "#191512" }}>{c}</span>
              ); })}
            </div>
          )}
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="btn btn-primary" style={{ padding: "11px 22px", fontSize: 14 }}
              onClick={function() { if (title.trim()) onSave({ title: title.trim(), author: author.trim() || "—", color }); }}>
              {initial ? "Guardar ✓" : "Marcar ✓"}</button>
            <button className="btn btn-ghost" style={{ padding: "11px 22px", fontSize: 14 }} onClick={onClose}>Cancelar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Read-only bingo card popup for another member
function MemberBingoModal({ member, season, onClose }) {
  const marks = getMemberMarksObj(member, season.id);
  const count = countMarks(marksToBools(marks));
  const g = MBC_GIRLS.find(function(x) { return x.name === member; }) || { color: "#191512" };
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 520 }} onClick={function(e) { e.stopPropagation(); }}>
        <button className="modal-close" onClick={onClose}>&#x2715;</button>
        <div style={{ padding: "26px 26px 22px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <MemberAvatar name={member} size={42} border={"3px solid " + g.color} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'DM Serif Display',serif", fontStyle: "italic",
                fontSize: 24, lineHeight: 1 }}>{member}</div>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11,
                opacity: 0.6, marginTop: 3 }}>{season.icon} Bingo de {season.name}</div>
            </div>
            <Pill bg="#191512" fg="#c2e84f" font="mono" size={12}>{count} / 9</Pill>
          </div>
          <div className="bingo-grid bingo-grid-3" style={{ width: "100%", maxWidth: "100%" }}>
            {season.challenges.map(function(sq, i) {
              const mk = marks[i];
              const col = BINGO_COLORS[i % BINGO_COLORS.length];
              return (
                <div key={i} className={"bingo-sq" + (mk ? " marked" : "")} style={{ cursor: "default" }}>
                  {mk
                    ? <BingoSqCover title={mk.title} author={mk.author} color={col} challenge={sq} />
                    : <span className="bingo-sq-text">{sq}</span>
                  }
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function BingoFull() {
  const visSeasons = SEASONS.filter(s => s.status !== "locked");
  const startIdx = Math.max(0, visSeasons.findIndex(s => s.status === "current"));
  const [ai, setAi]     = useState(startIdx);
  const season           = visSeasons[ai];
  const [marks, setMarks] = useState(() => getMyMarks(season.id));
  const [entry, setEntry] = useState(null);
  const [selMember, setSelMember] = useState(null);

  useEffect(() => { setMarks(getMyMarks(season.id)); setEntry(null); setSelMember(null); }, [ai]);

  // Guardar no Supabase ao adicionar/remover
  const addBook = async (i, book) => {
    const next = { ...marks, [i]: book };
    setMarks(next);
    setEntry(null);
    await saveBingoEntry(season.id, i, book.title, book.author);
  };
  const removeBook = async (i) => {
    const n = { ...marks }; delete n[i];
    setMarks(n);
    await removeBingoEntry(season.id, i);
  };

  const myBools = marksToBools(marks);
  const myCount = countMarks(myBools);
  const editable = season.status === "current";
  const locked   = season.status === "locked";
  const myCompletedSquares = myCount >= 9 ? [] : getCompletedLineSquares(myBools);

  // leaderboard of the other members for this season
  const others = MBC_GIRLS.map(g => {
    const bools = getMemberMarks(g.name, season);
    return { g, bools, count: countMarks(bools) };
  }).sort((a, b) => b.count - a.count);

  return (
    <main>
      <PageIntro eyebrow="1 cartão por estação · 4 no ano" title="Bookish Bingo"
        sub="Quatro cartões 3×3, um por estação. Marca um quadrado sempre que leres um livro que encaixe no desafio — e vê como vão as outras." />
      <section className="section" style={{ paddingTop: 18 }}>
        <div className="bingo-tabs">
          {visSeasons.map((s, i) => (
            <button key={s.id} className={"bingo-tab" + (i === ai ? " is-on" : "")}
              style={i === ai ? { background: s.color, borderColor: s.color } : { borderColor: s.color + "88" }}
              onClick={() => setAi(i)}>
              <span style={{ fontSize: 16 }}>{s.icon}</span>{s.name}<span className="micro">{s.range}</span>{s.status === "done" && " 🔒"}</button>
          ))}
        </div>

        {/* my card */}
        <div className="bingo-card" style={{ "--season": season.color }}>
          <div className="bingo-card-head">
            <div>
              <span className="micro" style={{ color: "var(--orange)" }}>{season.icon} {season.range} · o teu cartão</span>
              <h3 className="bingo-card-title">Bingo de {season.name}</h3>
            </div>
            <Pill bg="#191512" fg="#c2e84f" font="mono" size={12}>{myCount} / 9 ✓</Pill>
          </div>
          <div className="bingo-card-body">
            <div className="bingo-grid bingo-grid-3">
            {season.challenges.map((sq, i) => {
              const mk = marks[i];
              return (
                <div key={i} className={"bingo-sq" + (mk ? " marked" : "") + (locked ? " locked" : "")}
                  style={{ cursor: editable ? "pointer" : "default",
                    borderColor: myCompletedSquares.indexOf(i) !== -1 ? "#c2e84f" : undefined,
                    borderWidth: myCompletedSquares.indexOf(i) !== -1 ? 3 : undefined }}
                  onClick={() => { if (editable) setEntry(i); }}>
                  {mk
                    ? <React.Fragment>
                        <BingoSqCover title={mk.title} author={mk.author} color={mk.color || BINGO_COLORS[i % BINGO_COLORS.length]} challenge={sq} />
                        {editable && <button className="sq-remove" title="remover" onClick={(e) => { e.stopPropagation(); removeBook(i); }}>&#x2715;</button>}
                      </React.Fragment>
                    : <span className="bingo-sq-text">{sq}</span>}
                </div>
              );
            })}
            </div>
          </div>
          <p className="bingo-hint hand">{locked ? "esta estação ainda não começou ✦"
            : !editable ? "esta estação já terminou ✦"
            : myCount >= 9 ? "BINGO! 🎉 completaste o cartão ✦"
            : myCompletedSquares.length > 0 ? "linha completa ✦ continua assim!"
            : "carrega num quadrado para marcar ou editar — aparece a capa ✦"}</p>
        </div>

        {/* evolution of the others */}
        <div className="section-head" style={{ margin: "48px 0 22px" }}>
          <div>
            <span className="eyebrow">Como vão as outras</span>
            <h2 className="section-title" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Evolução · {season.name}</h2>
          </div>
        </div>
        <div className="evo-grid">
          {others.map(function(item) {
            var g = item.g; var bools = item.bools; var count = item.count;
            var completedSq = count >= 9 ? [] : getCompletedLineSquares(bools);
            return (
              <div key={g.name} className="evo-card" style={{ cursor: "pointer" }}
                onClick={function() { setSelMember(g.name); }}>
                <div className="evo-top">
                  <div className="evo-av" style={{ background: g.color }}>{g.name[0]}</div>
                  <span className="evo-name">{g.name}{g.name === ME.name ? " (tu)" : ""}</span>
                </div>
                <div className="evo-body">
                  <MiniGrid bools={bools} color={season.color} size={15} gap={4} highlightSquares={completedSq} />
                  <div className="evo-prog">
                    {count >= 9
                      ? <span className="evo-bingo">BINGO 🎉</span>
                      : <span className="evo-count">{count}<span className="micro"> / 9</span></span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {selMember && <MemberBingoModal member={selMember} season={season} onClose={function() { setSelMember(null); }} />}
      {entry != null && <BingoEntry challenge={season.challenges[entry]} color={BINGO_COLORS[entry % BINGO_COLORS.length]}
        initial={marks[entry] || null}
        onClose={() => setEntry(null)} onSave={(book) => addBook(entry, book)} />}
    </main>
  );
}

/* ============================================================ ENCONTROS */
const TAPE_COLORS = ["#ff7eb6","#2d6fe0","#c2e84f","#f4b32c","#8b5cf6","#ff5e2e","#e8362a","#1f6b3b","#0e3a5e","#6e4a2f","#c2386b","#2e8b8b"];

function MeetingCard({ meeting, idx }) {
  const [attended, setAttended]     = useState(null);  // null=loading, true/false
  const [attendees, setAttendees]   = useState([]);
  const [uploading, setUploading]   = useState(false);
  const [photo, setPhoto]           = useState(meeting.photoUrl || null);
  const fileRef = React.useRef();
  const isPast  = meeting.date && new Date(meeting.date) < new Date();
  const tape    = TAPE_COLORS[idx % TAPE_COLORS.length];
  const rot     = idx % 2 === 0 ? -2 : 2;
  const cap     = meeting.restaurant
    ? meeting.monthFull + ' · ' + meeting.restaurant
    : meeting.monthFull;

  useEffect(() => {
    if (!meeting.meetingId || !isPast) return;
    getAttendance(meeting.meetingId).then(list => {
      setAttendees(list);
      setAttended(list.includes(ME.name));
    });
  }, [meeting.meetingId]);

  async function handleToggle() {
    const next = await toggleAttendance(meeting.meetingId);
    setAttended(next);
    setAttendees(prev => next ? [...prev, ME.name] : prev.filter(n => n !== ME.name));
  }

  async function handlePhoto(e) {
    const file = e.target.files[0];
    if (!file || !meeting.meetingId) return;
    setUploading(true);
    const url = await uploadMeetingPhoto(meeting.meetingId, file);
    if (url) setPhoto(url);
    setUploading(false);
  }

  return (
    <figure className="polaroid" style={{ transform: 'rotate(' + rot + 'deg)', position: "relative" }}>
      <Tape w={84} rot={rot < 0 ? 5 : -5} color={tape + "cc"}
        style={{ position: "absolute", top: -12, left: "50%", marginLeft: -42, zIndex: 2 }} />

      {/* Foto */}
      <div className="polaroid-img" style={{ position: "relative", overflow: "hidden", cursor: isPast ? "pointer" : "default" }}
        onClick={() => isPast && fileRef.current && fileRef.current.click()}>
        {photo
          ? <img src={photo} alt={cap} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          : <div style={{ width: "100%", height: "100%", background: "#e8e4d8", display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", gap: 8, color: "#8a8270" }}>
              {isPast
                ? <React.Fragment>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                      <polyline points="21 15 16 10 5 21"/>
                    </svg>
                    <span style={{ fontFamily: "'Caveat',cursive", fontSize: 14 }}>adicionar foto</span>
                  </React.Fragment>
                : <span style={{ fontFamily: "'Caveat',cursive", fontSize: 14 }}>em breve ✦</span>}
            </div>}
        {uploading && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(25,21,18,0.5)", display: "flex",
            alignItems: "center", justifyContent: "center", color: "#fff",
            fontFamily: "'Bricolage Grotesque',sans-serif", fontSize: 13 }}>
            A guardar…
          </div>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />

      <figcaption className="polaroid-cap hand">{cap}</figcaption>

      {/* Botão "Eu fui" + avatares */}
      {isPast && meeting.meetingId && (
        <div style={{ padding: "8px 12px 4px", borderTop: "1px solid #e8e4d8" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <div style={{ display: "flex", marginLeft: -4 }}>
              {attendees.slice(0, 6).map(name => {
                const g = MBC_GIRLS.find(x => x.name === name);
                return (
                  <span key={name} title={name} style={{ width: 22, height: 22, borderRadius: "50%",
                    background: g ? g.color : "#d4cfc2", border: "2px solid #fff",
                    marginLeft: -4, display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700, fontSize: 9, color: "#fff" }}>
                    {name[0]}
                  </span>
                );
              })}
              {attendees.length > 6 && (
                <span style={{ width: 22, height: 22, borderRadius: "50%", background: "#d4cfc2",
                  border: "2px solid #fff", marginLeft: -4, display: "inline-flex",
                  alignItems: "center", justifyContent: "center", fontSize: 8, color: "#5a5248", fontWeight: 700 }}>
                  +{attendees.length - 6}
                </span>
              )}
            </div>
            <button onClick={handleToggle} style={{
              all: "unset", cursor: "pointer",
              fontFamily: "'Bricolage Grotesque',sans-serif", fontSize: 11, fontWeight: 700,
              padding: "4px 10px", borderRadius: 20,
              background: attended ? "#1f6b3b" : "transparent",
              color:      attended ? "#fff"    : "#5a5248",
              border:     "1.5px solid " + (attended ? "#1f6b3b" : "#d4cfc2"),
              transition: "all 0.15s",
            }}>
              {attended ? "✓ Eu fui" : "Eu fui?"}
            </button>
          </div>
        </div>
      )}
    </figure>
  );
}

function EncontrosFull() {
  const [year, setYear] = useState("2026");
  const keep = function(b) { return !b.upcoming || b.current; };
  const m2026 = (window.MBC_BOOKS || []).filter(keep);
  const m2025 = (window.MBC_BOOKS_2025 || []).filter(keep);
  const groups = year === "Todos" ? [{ y: "2026", list: m2026 }, { y: "2025", list: m2025 }]
               : year === "2025"  ? [{ y: "2025", list: m2025 }]
               :                    [{ y: "2026", list: m2026 }];
  return (
    <main>
      <PageIntro eyebrow="Um por mês, sempre" title="Encontros"
        sub="A nossa galeria. Clica numa polaroid para adicionar a foto. Marca que estiveste presente."
        right={
          <div className="year-tabs">
            {["Todos", "2025", "2026"].map(function(y) {
              return <button key={y} className={"year-tab" + (y === year ? " is-on" : "")} onClick={function() { setYear(y); }}>{y}</button>;
            })}
          </div>
        } />
      <section className="section" style={{ paddingTop: 18 }}>
        {groups.map(function(g) {
          return (
            <div key={g.y} style={{ marginBottom: 36 }}>
              {year === "Todos" && <h3 className="year-title">{g.y}</h3>}
              <div className="gallery-grid">
                {g.list.map(function(b, idx) {
                  return <MeetingCard key={(b.meetingId || b.m) + g.y} meeting={b} idx={idx} />;
                })}
              </div>
              {g.list.length === 0 && (
                <p className="hand" style={{ fontSize: 19, color: "var(--orange)" }}>ainda sem encontros em {g.y} ✦</p>
              )}
            </div>
          );
        })}
      </section>
    </main>
  );
}

Object.assign(window, { PageIntro, EstanteFull, GirlsFull, BingoFull, EncontrosFull, starStr, ReviewText, BingoSqCover, MemberBingoModal });
