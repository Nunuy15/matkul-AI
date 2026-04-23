import { useState, useCallback, useEffect, useRef } from "react";

// ============ CONSTANTS ============
const COLORS = {
  bg: "#0D1B2A",
  surface: "#1B2838",
  card: "#1E3048",
  cardHover: "#243B55",
  primary: "#48A9A6",
  secondary: "#2E6B9E",
  accent: "#E07A5F",
  gold: "#D4A843",
  green: "#2D936C",
  red: "#C44536",
  text: "#E8F4F8",
  muted: "#8899AA",
  border: "#2A4060",
  white: "#FFFFFF",
};

// ============ TAB NAVIGATION ============
const TABS = [
  { id: "truth", label: "Tabel Kebenaran", icon: "⊤" },
  { id: "inference", label: "Aturan Inferensi", icon: "⊢" },
  { id: "fol", label: "Logika Predikat", icon: "∀" },
  { id: "chaining", label: "Forward/Backward", icon: "⇄" },
  { id: "resolution", label: "Resolusi", icon: "∅" },
];

// ============ TRUTH TABLE SIMULATOR ============
function TruthTableSim() {
  const [op, setOp] = useState("AND");
  const ops = {
    "NOT": { unary: true, fn: (p) => !p, sym: "¬P" },
    "AND": { unary: false, fn: (p, q) => p && q, sym: "P ∧ Q" },
    "OR": { unary: false, fn: (p, q) => p || q, sym: "P ∨ Q" },
    "IMPL": { unary: false, fn: (p, q) => !p || q, sym: "P → Q" },
    "BIIMPL": { unary: false, fn: (p, q) => p === q, sym: "P ↔ Q" },
  };
  const cur = ops[op];

  const [customP, setCustomP] = useState(null);
  const [customQ, setCustomQ] = useState(null);

  const rows = cur.unary
    ? [[true], [false]]
    : [[true, true], [true, false], [false, true], [false, false]];

  const boolStr = (v) => v ? "T" : "F";

  return (
    <div>
      <h3 style={{ color: COLORS.primary, margin: "0 0 8px", fontSize: 15, fontWeight: 600 }}>Pilih Operator:</h3>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        {Object.keys(ops).map(k => (
          <button key={k} onClick={() => { setOp(k); setCustomP(null); setCustomQ(null); }}
            style={{
              padding: "8px 18px", borderRadius: 8, border: `2px solid ${op === k ? COLORS.primary : COLORS.border}`,
              background: op === k ? COLORS.primary + "22" : COLORS.surface, color: op === k ? COLORS.primary : COLORS.muted,
              cursor: "pointer", fontWeight: 600, fontSize: 14, transition: "all 0.2s",
            }}>
            {ops[k].sym}
          </button>
        ))}
      </div>

      {/* Interactive Test */}
      <div style={{ background: COLORS.surface, borderRadius: 12, padding: 16, marginBottom: 20, border: `1px solid ${COLORS.border}` }}>
        <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 10 }}>🧪 Coba sendiri — klik untuk toggle nilai:</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <button onClick={() => setCustomP(v => v === null ? true : !v)}
            style={{
              padding: "10px 24px", borderRadius: 8, border: `2px solid ${customP ? COLORS.green : customP === false ? COLORS.red : COLORS.border}`,
              background: customP ? COLORS.green + "22" : customP === false ? COLORS.red + "22" : COLORS.card,
              color: customP ? COLORS.green : customP === false ? COLORS.red : COLORS.muted,
              cursor: "pointer", fontWeight: 700, fontSize: 16, minWidth: 80,
            }}>
            P = {customP === null ? "?" : boolStr(customP)}
          </button>
          {!cur.unary && (
            <button onClick={() => setCustomQ(v => v === null ? true : !v)}
              style={{
                padding: "10px 24px", borderRadius: 8, border: `2px solid ${customQ ? COLORS.green : customQ === false ? COLORS.red : COLORS.border}`,
                background: customQ ? COLORS.green + "22" : customQ === false ? COLORS.red + "22" : COLORS.card,
                color: customQ ? COLORS.green : customQ === false ? COLORS.red : COLORS.muted,
                cursor: "pointer", fontWeight: 700, fontSize: 16, minWidth: 80,
              }}>
              Q = {customQ === null ? "?" : boolStr(customQ)}
            </button>
          )}
          <div style={{ fontSize: 22, color: COLORS.primary }}>→</div>
          <div style={{
            padding: "10px 24px", borderRadius: 8, minWidth: 100, textAlign: "center",
            background: (customP !== null && (cur.unary || customQ !== null))
              ? (cur.unary ? cur.fn(customP) : cur.fn(customP, customQ)) ? COLORS.green + "22" : COLORS.red + "22"
              : COLORS.card,
            border: `2px solid ${(customP !== null && (cur.unary || customQ !== null))
              ? (cur.unary ? cur.fn(customP) : cur.fn(customP, customQ)) ? COLORS.green : COLORS.red
              : COLORS.border}`,
            color: (customP !== null && (cur.unary || customQ !== null))
              ? (cur.unary ? cur.fn(customP) : cur.fn(customP, customQ)) ? COLORS.green : COLORS.red
              : COLORS.muted,
            fontWeight: 700, fontSize: 16,
          }}>
            {cur.sym} = {(customP !== null && (cur.unary || customQ !== null))
              ? boolStr(cur.unary ? cur.fn(customP) : cur.fn(customP, customQ))
              : "?"}
          </div>
        </div>
      </div>

      {/* Truth Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, borderRadius: 10, overflow: "hidden" }}>
          <thead>
            <tr>
              <th style={thStyle}>P</th>
              {!cur.unary && <th style={thStyle}>Q</th>}
              <th style={thStyle}>{cur.sym}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const result = cur.unary ? cur.fn(row[0]) : cur.fn(row[0], row[1]);
              const isActive = customP !== null && row[0] === customP && (cur.unary || (customQ !== null && row[1] === customQ));
              return (
                <tr key={i} style={{
                  background: isActive ? COLORS.primary + "15" : i % 2 === 0 ? COLORS.card : COLORS.surface,
                  transition: "background 0.3s",
                }}>
                  <td style={tdStyle}>{boolStr(row[0])}</td>
                  {!cur.unary && <td style={tdStyle}>{boolStr(row[1])}</td>}
                  <td style={{ ...tdStyle, color: result ? COLORS.green : COLORS.red, fontWeight: 700 }}>
                    {boolStr(result)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thStyle = {
  padding: "10px 16px", background: COLORS.secondary, color: COLORS.white,
  fontSize: 14, fontWeight: 600, textAlign: "center",
};
const tdStyle = {
  padding: "10px 16px", color: COLORS.text, fontSize: 14, textAlign: "center",
  borderBottom: `1px solid ${COLORS.border}`,
};

// ============ INFERENCE RULES SIMULATOR ============
function InferenceSim() {
  const [selected, setSelected] = useState(0);
  const [step, setStep] = useState(0);

  const rules = [
    {
      name: "Modus Ponens",
      formula: "P → Q, P ⊢ Q",
      steps: [
        { text: "Premis 1 (Aturan): Jika hujan, maka jalan basah", formula: "Hujan → JalanBasah" },
        { text: "Premis 2 (Fakta): Sekarang hujan", formula: "Hujan = True" },
        { text: "Cocokkan: P = Hujan (True), P → Q berlaku", formula: "Hujan → JalanBasah ✓" },
        { text: "Kesimpulan: Jalan basah!", formula: "JalanBasah = True ✓", final: true },
      ]
    },
    {
      name: "Modus Tollens",
      formula: "P → Q, ¬Q ⊢ ¬P",
      steps: [
        { text: "Premis 1: Jika hujan, maka jalan basah", formula: "Hujan → JalanBasah" },
        { text: "Premis 2: Jalan TIDAK basah", formula: "¬JalanBasah = True" },
        { text: "Karena Q (JalanBasah) False, maka P (Hujan) harus False", formula: "¬Q → ¬P" },
        { text: "Kesimpulan: Tidak hujan!", formula: "¬Hujan = True ✓", final: true },
      ]
    },
    {
      name: "Silogisme Hipotetik",
      formula: "P → Q, Q → R ⊢ P → R",
      steps: [
        { text: "Premis 1: Jika belajar, maka paham", formula: "Belajar → Paham" },
        { text: "Premis 2: Jika paham, maka lulus", formula: "Paham → Lulus" },
        { text: "Rantai implikasi: Belajar → Paham → Lulus", formula: "Transitif" },
        { text: "Kesimpulan: Jika belajar, maka lulus!", formula: "Belajar → Lulus ✓", final: true },
      ]
    },
    {
      name: "Resolusi",
      formula: "(P ∨ Q), (¬P ∨ R) ⊢ (Q ∨ R)",
      steps: [
        { text: "Klausa 1: P atau Q", formula: "P ∨ Q" },
        { text: "Klausa 2: bukan-P atau R", formula: "¬P ∨ R" },
        { text: "P dan ¬P saling mengeliminasi (komplementer)", formula: "P ⊗ ¬P → eliminasi" },
        { text: "Hasil resolusi: Q atau R", formula: "Q ∨ R ✓", final: true },
      ]
    },
  ];

  const rule = rules[selected];

  return (
    <div>
      <h3 style={{ color: COLORS.primary, margin: "0 0 8px", fontSize: 15, fontWeight: 600 }}>Pilih Aturan Inferensi:</h3>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        {rules.map((r, i) => (
          <button key={i} onClick={() => { setSelected(i); setStep(0); }}
            style={{
              padding: "8px 16px", borderRadius: 8,
              border: `2px solid ${selected === i ? COLORS.accent : COLORS.border}`,
              background: selected === i ? COLORS.accent + "22" : COLORS.surface,
              color: selected === i ? COLORS.accent : COLORS.muted,
              cursor: "pointer", fontWeight: 600, fontSize: 13, transition: "all 0.2s",
            }}>
            {r.name}
          </button>
        ))}
      </div>

      {/* Formula display */}
      <div style={{
        background: COLORS.secondary + "22", borderRadius: 10, padding: "12px 18px",
        marginBottom: 20, borderLeft: `4px solid ${COLORS.secondary}`,
      }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>Formula:</div>
        <div style={{ fontSize: 20, color: COLORS.primary, fontWeight: 700, fontFamily: "Georgia, serif" }}>{rule.formula}</div>
      </div>

      {/* Steps */}
      <div style={{ marginBottom: 20 }}>
        {rule.steps.map((s, i) => (
          <div key={i} style={{
            display: "flex", gap: 12, marginBottom: 10, opacity: i <= step ? 1 : 0.25,
            transition: "all 0.4s ease",
            transform: i <= step ? "translateX(0)" : "translateX(20px)",
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
              background: i <= step ? (s.final ? COLORS.green : COLORS.primary) : COLORS.border,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: COLORS.white, fontWeight: 700, fontSize: 14,
              transition: "background 0.3s",
            }}>
              {s.final && i <= step ? "✓" : i + 1}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: COLORS.text, fontSize: 13, marginBottom: 3 }}>{s.text}</div>
              <div style={{
                color: s.final && i <= step ? COLORS.green : COLORS.gold,
                fontSize: 15, fontWeight: 600, fontFamily: "Georgia, serif",
              }}>
                {s.formula}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={() => setStep(0)} disabled={step === 0}
          style={btnStyle(step === 0)}>
          ⟲ Reset
        </button>
        <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
          style={btnStyle(step === 0)}>
          ← Mundur
        </button>
        <button onClick={() => setStep(s => Math.min(rule.steps.length - 1, s + 1))}
          disabled={step >= rule.steps.length - 1}
          style={{
            ...btnStyle(step >= rule.steps.length - 1),
            background: step < rule.steps.length - 1 ? COLORS.primary : COLORS.card,
            color: step < rule.steps.length - 1 ? COLORS.white : COLORS.muted,
          }}>
          Langkah Berikutnya →
        </button>
      </div>
    </div>
  );
}

function btnStyle(disabled) {
  return {
    padding: "8px 18px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
    background: COLORS.card, color: disabled ? COLORS.muted : COLORS.text,
    cursor: disabled ? "default" : "pointer", fontWeight: 600, fontSize: 13,
    opacity: disabled ? 0.5 : 1, transition: "all 0.2s",
  };
}

// ============ FOL CONVERTER ============
function FOLSim() {
  const [input, setInput] = useState("");
  const [results, setResults] = useState([]);

  const examples = [
    { nl: "Semua manusia akan mati", fol: "∀x (Manusia(x) → Mortal(x))", hint: "Universal + Implikasi" },
    { nl: "Ada mahasiswa yang rajin", fol: "∃x (Mahasiswa(x) ∧ Rajin(x))", hint: "Existential + Konjungsi" },
    { nl: "Ali adalah dosen", fol: "Dosen(Ali)", hint: "Predikat + Konstanta" },
    { nl: "Semua kucing suka ikan", fol: "∀x (Kucing(x) → Suka(x, Ikan))", hint: "Universal + Predikat 2-tempat" },
    { nl: "Tidak ada siswa yang malas", fol: "¬∃x (Siswa(x) ∧ Malas(x))", hint: "Negasi Existential" },
    { nl: "Setiap dosen mengajar minimal satu MK", fol: "∀x (Dosen(x) → ∃y (MK(y) ∧ Mengajar(x,y)))", hint: "Nested Quantifier" },
  ];

  const [revealed, setRevealed] = useState(new Set());
  const [quiz, setQuiz] = useState(null);
  const [quizAnswer, setQuizAnswer] = useState("");
  const [quizFeedback, setQuizFeedback] = useState(null);

  const startQuiz = () => {
    const idx = Math.floor(Math.random() * examples.length);
    setQuiz(idx);
    setQuizAnswer("");
    setQuizFeedback(null);
  };

  const checkQuiz = () => {
    const correct = examples[quiz].fol;
    const answer = quizAnswer.trim();
    // Simple check - normalize spaces
    const norm = s => s.replace(/\s+/g, " ").trim().toLowerCase();
    if (norm(answer) === norm(correct)) {
      setQuizFeedback({ correct: true, msg: "Benar! Jawaban Anda tepat." });
    } else {
      setQuizFeedback({ correct: false, msg: `Jawaban yang tepat: ${correct}` });
    }
  };

  return (
    <div>
      <h3 style={{ color: COLORS.primary, margin: "0 0 12px", fontSize: 15, fontWeight: 600 }}>
        Konversi Bahasa Alami → First-Order Logic
      </h3>

      {/* Examples */}
      <div style={{ marginBottom: 20 }}>
        {examples.map((ex, i) => (
          <div key={i} style={{
            background: COLORS.surface, borderRadius: 10, padding: "12px 16px",
            marginBottom: 8, border: `1px solid ${COLORS.border}`, cursor: "pointer",
            transition: "all 0.2s",
          }} onClick={() => setRevealed(s => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; })}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ color: COLORS.text, fontSize: 14 }}>
                <span style={{ color: COLORS.muted, marginRight: 8 }}>#{i + 1}</span>
                "{ex.nl}"
              </div>
              <span style={{ color: COLORS.muted, fontSize: 12 }}>{revealed.has(i) ? "▲" : "▼ Lihat FOL"}</span>
            </div>
            {revealed.has(i) && (
              <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${COLORS.border}` }}>
                <div style={{ color: COLORS.primary, fontSize: 17, fontWeight: 700, fontFamily: "Georgia, serif", marginBottom: 4 }}>
                  {ex.fol}
                </div>
                <div style={{
                  display: "inline-block", padding: "3px 10px", borderRadius: 6,
                  background: COLORS.gold + "22", color: COLORS.gold, fontSize: 11, fontWeight: 600,
                }}>
                  {ex.hint}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quiz Mode */}
      <div style={{
        background: COLORS.card, borderRadius: 12, padding: 18,
        border: `1px solid ${COLORS.accent}40`,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h4 style={{ color: COLORS.accent, margin: 0, fontSize: 14, fontWeight: 600 }}>🧠 Tantangan: Tulis FOL sendiri!</h4>
          <button onClick={startQuiz} style={{
            padding: "6px 14px", borderRadius: 6, border: `1px solid ${COLORS.accent}`,
            background: COLORS.accent + "22", color: COLORS.accent, cursor: "pointer",
            fontWeight: 600, fontSize: 12,
          }}>
            {quiz !== null ? "Soal Baru" : "Mulai"}
          </button>
        </div>
        {quiz !== null && (
          <div>
            <div style={{ color: COLORS.text, fontSize: 14, marginBottom: 10 }}>
              Konversikan ke FOL: <strong style={{ color: COLORS.gold }}>"{examples[quiz].nl}"</strong>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              <input value={quizAnswer} onChange={e => setQuizAnswer(e.target.value)}
                placeholder="Tulis formula FOL di sini..."
                style={{
                  flex: 1, padding: "10px 14px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
                  background: COLORS.surface, color: COLORS.text, fontSize: 14, fontFamily: "Georgia, serif",
                  outline: "none",
                }}
                onKeyDown={e => e.key === "Enter" && checkQuiz()}
              />
              <button onClick={checkQuiz} style={{
                padding: "10px 18px", borderRadius: 8, border: "none",
                background: COLORS.primary, color: COLORS.white, cursor: "pointer",
                fontWeight: 600, fontSize: 13,
              }}>Periksa</button>
            </div>
            <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 8 }}>
              Simbol: ∀ ∃ ¬ ∧ ∨ → ↔ (bisa copy-paste)
            </div>
            {quizFeedback && (
              <div style={{
                padding: "10px 14px", borderRadius: 8,
                background: quizFeedback.correct ? COLORS.green + "22" : COLORS.red + "22",
                border: `1px solid ${quizFeedback.correct ? COLORS.green : COLORS.red}`,
                color: quizFeedback.correct ? COLORS.green : COLORS.red,
                fontSize: 13, fontWeight: 600,
              }}>
                {quizFeedback.correct ? "✓ " : "✗ "}{quizFeedback.msg}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ============ FORWARD/BACKWARD CHAINING ============
function ChainingSim() {
  const [mode, setMode] = useState("forward");
  const [step, setStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const timerRef = useRef(null);

  const kb = [
    { id: "R1", cond: ["demam", "batuk"], result: "flu", text: "Jika demam DAN batuk → flu" },
    { id: "R2", cond: ["flu", "sesak_napas"], result: "periksa_dokter", text: "Jika flu DAN sesak napas → periksa dokter" },
    { id: "R3", cond: ["demam", "ruam_kulit"], result: "alergi", text: "Jika demam DAN ruam kulit → alergi" },
  ];
  const initFacts = ["demam", "batuk", "sesak_napas"];

  const forwardSteps = [
    { facts: ["demam", "batuk", "sesak_napas"], fired: [], msg: "Fakta awal: demam, batuk, sesak napas", highlight: null },
    { facts: ["demam", "batuk", "sesak_napas"], fired: ["R1"], msg: "R1 cocok (demam ∧ batuk) → cek...", highlight: "R1" },
    { facts: ["demam", "batuk", "sesak_napas", "flu"], fired: ["R1"], msg: "R1 fired! Tambah fakta: flu", highlight: "flu" },
    { facts: ["demam", "batuk", "sesak_napas", "flu"], fired: ["R1", "R2"], msg: "R2 cocok (flu ∧ sesak_napas) → cek...", highlight: "R2" },
    { facts: ["demam", "batuk", "sesak_napas", "flu", "periksa_dokter"], fired: ["R1", "R2"], msg: "R2 fired! Tambah fakta: periksa_dokter", highlight: "periksa_dokter" },
    { facts: ["demam", "batuk", "sesak_napas", "flu", "periksa_dokter"], fired: ["R1", "R2"], msg: "R3 tidak cocok (ruam_kulit = False). Selesai!", highlight: "R3_fail" },
  ];

  const backwardSteps = [
    { goal: "periksa_dokter", stack: ["periksa_dokter"], msg: "Goal: periksa_dokter = ?", highlight: null },
    { goal: "periksa_dokter", stack: ["periksa_dokter"], msg: "Cari aturan → R2 (flu ∧ sesak_napas → periksa_dokter)", highlight: "R2" },
    { goal: "sesak_napas", stack: ["periksa_dokter", "sesak_napas"], msg: "Cek premis: sesak_napas = True ✓ (fakta langsung)", highlight: "sesak_napas" },
    { goal: "flu", stack: ["periksa_dokter", "flu"], msg: "Cek premis: flu = ? → Telusuri R1", highlight: "R1" },
    { goal: "demam", stack: ["periksa_dokter", "flu", "demam"], msg: "R1 butuh: demam = True ✓, batuk = True ✓", highlight: "demam_batuk" },
    { goal: "flu", stack: ["periksa_dokter", "flu"], msg: "R1 terpenuhi → flu = True ✓", highlight: "flu" },
    { goal: "periksa_dokter", stack: ["periksa_dokter"], msg: "R2 terpenuhi → periksa_dokter = True ✓ TERBUKTI!", highlight: "proven" },
  ];

  const steps = mode === "forward" ? forwardSteps : backwardSteps;
  const curStep = steps[Math.min(step, steps.length - 1)];

  useEffect(() => {
    if (autoPlay && step < steps.length - 1) {
      timerRef.current = setTimeout(() => setStep(s => s + 1), 1500);
      return () => clearTimeout(timerRef.current);
    } else {
      setAutoPlay(false);
    }
  }, [autoPlay, step, steps.length]);

  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        {["forward", "backward"].map(m => (
          <button key={m} onClick={() => { setMode(m); setStep(0); setAutoPlay(false); }}
            style={{
              padding: "10px 24px", borderRadius: 8, flex: 1,
              border: `2px solid ${mode === m ? (m === "forward" ? COLORS.green : COLORS.accent) : COLORS.border}`,
              background: mode === m ? (m === "forward" ? COLORS.green : COLORS.accent) + "22" : COLORS.surface,
              color: mode === m ? (m === "forward" ? COLORS.green : COLORS.accent) : COLORS.muted,
              cursor: "pointer", fontWeight: 700, fontSize: 14,
            }}>
            {m === "forward" ? "⟹ Forward Chaining" : "⟸ Backward Chaining"}
          </button>
        ))}
      </div>

      {/* Knowledge Base */}
      <div style={{ background: COLORS.surface, borderRadius: 10, padding: 14, marginBottom: 16, border: `1px solid ${COLORS.border}` }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 8, fontWeight: 600 }}>Knowledge Base:</div>
        {kb.map(r => {
          const isFired = mode === "forward" && curStep.fired?.includes(r.id);
          const isHighlight = curStep.highlight === r.id;
          const isFail = curStep.highlight === r.id + "_fail";
          return (
            <div key={r.id} style={{
              padding: "6px 12px", borderRadius: 6, marginBottom: 4,
              background: isFired ? COLORS.green + "18" : isHighlight ? COLORS.gold + "18" : isFail ? COLORS.red + "18" : "transparent",
              borderLeft: `3px solid ${isFired ? COLORS.green : isHighlight ? COLORS.gold : isFail ? COLORS.red : "transparent"}`,
              transition: "all 0.3s",
            }}>
              <span style={{ color: COLORS.primary, fontWeight: 700, marginRight: 8 }}>{r.id}:</span>
              <span style={{ color: COLORS.text, fontSize: 13 }}>{r.text}</span>
              {isFired && <span style={{ marginLeft: 8, color: COLORS.green, fontSize: 12 }}>✓ fired</span>}
              {isFail && <span style={{ marginLeft: 8, color: COLORS.red, fontSize: 12 }}>✗ tidak cocok</span>}
            </div>
          );
        })}
      </div>

      {/* Facts / Goal */}
      <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200, background: COLORS.surface, borderRadius: 10, padding: 14, border: `1px solid ${COLORS.border}` }}>
          <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 8, fontWeight: 600 }}>
            {mode === "forward" ? "Fakta Saat Ini:" : "Goal Stack:"}
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {(mode === "forward" ? curStep.facts : curStep.stack)?.map((f, i) => (
              <span key={i} style={{
                padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                background: (curStep.highlight === f || curStep.highlight === "proven") ? COLORS.green + "30" : COLORS.primary + "20",
                color: (curStep.highlight === f || curStep.highlight === "proven") ? COLORS.green : COLORS.primary,
                border: `1px solid ${(curStep.highlight === f || curStep.highlight === "proven") ? COLORS.green : COLORS.primary}40`,
                transition: "all 0.3s",
              }}>
                {f.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Current message */}
      <div style={{
        background: curStep.highlight === "proven" || curStep.highlight === "periksa_dokter"
          ? COLORS.green + "15" : COLORS.gold + "12",
        borderRadius: 10, padding: "12px 16px", marginBottom: 16,
        borderLeft: `4px solid ${curStep.highlight === "proven" || curStep.highlight === "periksa_dokter"
          ? COLORS.green : COLORS.gold}`,
      }}>
        <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>
          <span style={{ color: COLORS.muted, marginRight: 8 }}>Step {step + 1}/{steps.length}:</span>
          {curStep.msg}
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button onClick={() => { setStep(0); setAutoPlay(false); }} style={btnStyle(false)}>⟲ Reset</button>
        <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} style={btnStyle(step === 0)}>←</button>
        <button onClick={() => setStep(s => Math.min(steps.length - 1, s + 1))}
          disabled={step >= steps.length - 1}
          style={{
            ...btnStyle(step >= steps.length - 1),
            background: step < steps.length - 1 ? COLORS.primary : COLORS.card,
            color: step < steps.length - 1 ? COLORS.white : COLORS.muted,
          }}>
          Langkah →
        </button>
        <button onClick={() => { setStep(0); setTimeout(() => setAutoPlay(true), 100); }}
          style={{ ...btnStyle(false), background: COLORS.gold + "22", color: COLORS.gold, borderColor: COLORS.gold }}>
          ▶ Auto-Play
        </button>
      </div>
    </div>
  );
}

// ============ RESOLUTION SIMULATOR ============
function ResolutionSim() {
  const [step, setStep] = useState(0);

  const steps = [
    {
      clauses: [
        { id: 1, text: "P ∨ Q", source: "KB", active: false },
        { id: 2, text: "¬P ∨ R", source: "KB", active: false },
        { id: 3, text: "¬Q ∨ R", source: "KB", active: false },
      ],
      msg: "Knowledge Base: 3 klausa awal. Goal: Buktikan R = True",
      action: null,
    },
    {
      clauses: [
        { id: 1, text: "P ∨ Q", source: "KB", active: false },
        { id: 2, text: "¬P ∨ R", source: "KB", active: false },
        { id: 3, text: "¬Q ∨ R", source: "KB", active: false },
        { id: 4, text: "¬R", source: "Negasi Goal", active: true, isNew: true },
      ],
      msg: "Step 1: Negasikan goal → Tambahkan ¬R (Klausa 4)",
      action: "negate",
    },
    {
      clauses: [
        { id: 1, text: "P ∨ Q", source: "KB", active: false },
        { id: 2, text: "¬P ∨ R", source: "KB", active: true, highlight: true },
        { id: 3, text: "¬Q ∨ R", source: "KB", active: false },
        { id: 4, text: "¬R", source: "Negasi", active: true, highlight: true },
        { id: 5, text: "¬P", source: "Resolusi(2,4)", active: true, isNew: true },
      ],
      msg: "Step 2: Resolusi Kl.2 (¬P∨R) + Kl.4 (¬R) → R dan ¬R eliminasi → ¬P",
      action: "resolve",
      pair: [2, 4],
    },
    {
      clauses: [
        { id: 1, text: "P ∨ Q", source: "KB", active: true, highlight: true },
        { id: 2, text: "¬P ∨ R", source: "KB", active: false },
        { id: 3, text: "¬Q ∨ R", source: "KB", active: false },
        { id: 4, text: "¬R", source: "Negasi", active: false },
        { id: 5, text: "¬P", source: "Resolusi(2,4)", active: true, highlight: true },
        { id: 6, text: "Q", source: "Resolusi(1,5)", active: true, isNew: true },
      ],
      msg: "Step 3: Resolusi Kl.1 (P∨Q) + Kl.5 (¬P) → P dan ¬P eliminasi → Q",
      action: "resolve",
      pair: [1, 5],
    },
    {
      clauses: [
        { id: 1, text: "P ∨ Q", source: "KB", active: false },
        { id: 2, text: "¬P ∨ R", source: "KB", active: false },
        { id: 3, text: "¬Q ∨ R", source: "KB", active: true, highlight: true },
        { id: 4, text: "¬R", source: "Negasi", active: false },
        { id: 5, text: "¬P", source: "Resolusi(2,4)", active: false },
        { id: 6, text: "Q", source: "Resolusi(1,5)", active: true, highlight: true },
        { id: 7, text: "R", source: "Resolusi(3,6)", active: true, isNew: true },
      ],
      msg: "Step 4: Resolusi Kl.3 (¬Q∨R) + Kl.6 (Q) → Q dan ¬Q eliminasi → R",
      action: "resolve",
      pair: [3, 6],
    },
    {
      clauses: [
        { id: 1, text: "P ∨ Q", source: "KB", active: false },
        { id: 2, text: "¬P ∨ R", source: "KB", active: false },
        { id: 3, text: "¬Q ∨ R", source: "KB", active: false },
        { id: 4, text: "¬R", source: "Negasi", active: true, highlight: true },
        { id: 5, text: "¬P", source: "Resolusi(2,4)", active: false },
        { id: 6, text: "Q", source: "Resolusi(1,5)", active: false },
        { id: 7, text: "R", source: "Resolusi(3,6)", active: true, highlight: true },
        { id: 8, text: "{ }", source: "Resolusi(7,4)", active: true, isNew: true, isEmpty: true },
      ],
      msg: "Step 5: Resolusi Kl.7 (R) + Kl.4 (¬R) → KLAUSA KOSONG! R = True TERBUKTI!",
      action: "proven",
    },
  ];

  const cur = steps[step];

  return (
    <div>
      <h3 style={{ color: COLORS.primary, margin: "0 0 12px", fontSize: 15, fontWeight: 600 }}>
        Pembuktian dengan Resolusi (Refutasi)
      </h3>

      {/* Clauses */}
      <div style={{ marginBottom: 16 }}>
        {cur.clauses.map((cl, i) => (
          <div key={cl.id} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "8px 14px",
            borderRadius: 8, marginBottom: 6,
            background: cl.isEmpty ? COLORS.green + "22" : cl.isNew ? COLORS.gold + "18" : cl.highlight ? COLORS.primary + "15" : COLORS.surface,
            border: `1px solid ${cl.isEmpty ? COLORS.green : cl.isNew ? COLORS.gold + "60" : cl.highlight ? COLORS.primary + "40" : COLORS.border}`,
            transition: "all 0.4s",
            transform: cl.isNew ? "scale(1)" : "scale(1)",
            opacity: cl.active || !cur.clauses.some(c => c.active) ? 1 : 0.4,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
              background: cl.isEmpty ? COLORS.green : cl.isNew ? COLORS.gold : COLORS.card,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: cl.isEmpty || cl.isNew ? COLORS.bg : COLORS.muted,
              fontWeight: 700, fontSize: 12,
            }}>
              {cl.id}
            </div>
            <div style={{
              fontSize: cl.isEmpty ? 22 : 17, fontWeight: 700, fontFamily: "Georgia, serif",
              color: cl.isEmpty ? COLORS.green : cl.isNew ? COLORS.gold : COLORS.text,
              flex: 1,
            }}>
              {cl.text}
            </div>
            <div style={{
              fontSize: 10, color: COLORS.muted, padding: "2px 8px",
              background: COLORS.bg + "80", borderRadius: 4,
            }}>
              {cl.source}
            </div>
          </div>
        ))}
      </div>

      {/* Message */}
      <div style={{
        background: cur.action === "proven" ? COLORS.green + "20" : COLORS.card,
        borderRadius: 10, padding: "12px 16px", marginBottom: 16,
        borderLeft: `4px solid ${cur.action === "proven" ? COLORS.green : COLORS.primary}`,
      }}>
        <div style={{
          fontSize: 13, fontWeight: 500,
          color: cur.action === "proven" ? COLORS.green : COLORS.text,
        }}>
          {cur.msg}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ background: COLORS.surface, borderRadius: 10, height: 6, marginBottom: 16, overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 10, transition: "width 0.4s ease",
          width: `${((step + 1) / steps.length) * 100}%`,
          background: cur.action === "proven" ? COLORS.green : COLORS.primary,
        }} />
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={() => setStep(0)} style={btnStyle(false)}>⟲ Reset</button>
        <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} style={btnStyle(step === 0)}>←</button>
        <button onClick={() => setStep(s => Math.min(steps.length - 1, s + 1))}
          disabled={step >= steps.length - 1}
          style={{
            ...btnStyle(step >= steps.length - 1),
            background: step < steps.length - 1 ? COLORS.primary : COLORS.card,
            color: step < steps.length - 1 ? COLORS.white : COLORS.muted,
          }}>
          Langkah Berikutnya →
        </button>
      </div>
    </div>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [activeTab, setActiveTab] = useState("truth");

  const renderContent = () => {
    switch (activeTab) {
      case "truth": return <TruthTableSim />;
      case "inference": return <InferenceSim />;
      case "fol": return <FOLSim />;
      case "chaining": return <ChainingSim />;
      case "resolution": return <ResolutionSim />;
      default: return null;
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: COLORS.bg, color: COLORS.text,
      fontFamily: "'Segoe UI', Calibri, sans-serif",
    }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${COLORS.primary}15, ${COLORS.secondary}20)`,
        borderBottom: `1px solid ${COLORS.border}`,
        padding: "20px 20px 16px",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10, background: COLORS.primary + "25",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20,
            }}>🧠</div>
            <div>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: COLORS.white, fontFamily: "Georgia, serif" }}>
                Simulasi Representasi Pengetahuan
              </h1>
              <div style={{ fontSize: 12, color: COLORS.muted }}>
                Pertemuan 4 — Kecerdasan Buatan — Universitas PERTIBA
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`,
        overflowX: "auto", WebkitOverflowScrolling: "touch",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", gap: 0, minWidth: "max-content", padding: "0 8px" }}>
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "12px 18px", border: "none", cursor: "pointer",
                background: activeTab === tab.id ? COLORS.primary + "18" : "transparent",
                color: activeTab === tab.id ? COLORS.primary : COLORS.muted,
                borderBottom: `3px solid ${activeTab === tab.id ? COLORS.primary : "transparent"}`,
                fontWeight: 600, fontSize: 13, whiteSpace: "nowrap",
                transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6,
              }}>
              <span style={{ fontSize: 16, fontFamily: "Georgia, serif" }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
        <div style={{
          background: COLORS.card, borderRadius: 14, padding: 24,
          border: `1px solid ${COLORS.border}`,
          boxShadow: `0 4px 20px ${COLORS.bg}80`,
        }}>
          {renderContent()}
        </div>

        {/* Footer */}
        <div style={{ textAlign: "center", padding: "20px 0 10px", color: COLORS.muted, fontSize: 11 }}>
          Simulasi Interaktif — Mata Kuliah Kecerdasan Buatan — Nurita Evitarina, M.Kom.
        </div>
      </div>
    </div>
  );
}
