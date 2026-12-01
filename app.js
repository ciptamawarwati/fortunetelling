import { calculateSaju } from "./vendor/ssaju.mjs";

// ---- Kamus istilah (Korea/Hanzi -> Indonesia) ----
const EL = {
  "목": { id: "Kayu",  c: "var(--wood)",  trait: "tumbuh dan berkembang, idealis, suka menolong, dan punya rasa ingin maju" },
  "화": { id: "Api",   c: "var(--fire)",  trait: "hangat, ekspresif, penuh semangat, dan mudah menarik perhatian" },
  "토": { id: "Tanah", c: "var(--earth)", trait: "stabil, bisa dipercaya, sabar, dan pandai menjadi penengah" },
  "금": { id: "Logam", c: "var(--metal)", trait: "tegas, berprinsip, rapi, dan punya rasa keadilan yang kuat" },
  "수": { id: "Air",   c: "var(--water)", trait: "cerdas, luwes, intuitif, dan pandai beradaptasi" },
};
const STEM = {
  "甲": ["Jia", "목", "+"], "乙": ["Yi", "목", "-"], "丙": ["Bing", "화", "+"], "丁": ["Ding", "화", "-"],
  "戊": ["Wu", "토", "+"], "己": ["Ji", "토", "-"], "庚": ["Geng", "금", "+"], "辛": ["Xin", "금", "-"],
  "壬": ["Ren", "수", "+"], "癸": ["Gui", "수", "-"],
};
const BRANCH = {
  "子": "Tikus", "丑": "Kerbau", "寅": "Macan", "卯": "Kelinci", "辰": "Naga", "巳": "Ular",
  "午": "Kuda", "未": "Kambing", "申": "Monyet", "酉": "Ayam", "戌": "Anjing", "亥": "Babi",
};
const TEN = {
  "비견": ["Teman Sejajar", "kemandirian dan rekan setara; cocok untuk kerja sama sekaligus bersaing sehat"],
  "겁재": ["Perebut Harta", "persaingan dan keberanian; waspadai pengeluaran dan keputusan terburu-buru"],
  "식신": ["Dewa Makanan", "kreativitas, kenikmatan hidup, dan hasil kerja yang terlihat"],
  "상관": ["Pelukai Pejabat", "ekspresi diri dan ide baru; jaga ucapan agar tidak menyinggung"],
  "편재": ["Harta Tak Terduga", "peluang usaha dan rezeki dari arah yang tidak disangka"],
  "정재": ["Harta Tetap", "penghasilan stabil; kerja keras yang tekun akan berbuah"],
  "편관": ["Tekanan & Tantangan", "ujian dan tuntutan disiplin yang menguatkan diri"],
  "정관": ["Jabatan & Tanggung Jawab", "reputasi, aturan, dan kepercayaan dari atasan"],
  "편인": ["Intuisi", "belajar hal unik, ide tak biasa, dan kebutuhan waktu menyendiri"],
  "정인": ["Dukungan & Ilmu", "bantuan orang lain, belajar, dan perlindungan"],
};
const STAGE = {
  "장생": "Lahir", "목욕": "Mandi", "관대": "Berpakaian", "건록": "Mandiri", "제왕": "Puncak", "쇠": "Menurun",
  "병": "Sakit", "사": "Diam", "묘": "Simpan", "절": "Putus", "태": "Janin", "양": "Diasuh",
};
const GEUK = {
  "관격": ["Struktur Jabatan", "Anda cocok di lingkungan yang teratur, memegang tanggung jawab, dan membangun reputasi."],
  "재격": ["Struktur Harta", "Anda punya naluri praktis soal uang, usaha, dan mengelola sumber daya."],
  "인수격": ["Struktur Ilmu", "Kekuatan Anda ada di belajar, riset, dokumen, mengajar, dan konseling."],
  "식상격": ["Struktur Ekspresi", "Bakat Anda menonjol di kreativitas, komunikasi, seni, dan menciptakan hal baru."],
  "비겁격": ["Struktur Kemandirian", "Anda mandiri, berjiwa pejuang, dan kuat ketika bekerja dengan rekan setara."],
  "종왕격": ["Struktur Sangat Kuat", "Energi diri Anda sangat dominan; paling baik bila diarahkan ke satu tujuan besar."],
  "종약격": ["Struktur Mengikuti", "Anda luwes mengikuti arus dan berkembang dengan dukungan lingkungan yang tepat."],
  "기타": ["Struktur Campuran", "Unsur-unsur dalam bagan Anda cukup beragam tanpa satu pola yang dominan."],
};
const STRENGTH = {
  strong: ["Kuat", "Energi diri Anda besar. Anda cenderung percaya diri dan tahan banting; tantangannya adalah mau mendengar orang lain dan menyalurkan energi ke hal yang produktif."],
  weak: ["Lembut", "Energi diri Anda lebih halus. Anda peka dan mudah bekerja sama; dukungan dari orang sekitar dan rutinitas yang menjaga stamina akan sangat membantu."],
  neutral: ["Seimbang", "Energi diri Anda cukup seimbang, sehingga Anda bisa menyesuaikan diri dengan banyak situasi."],
};

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const elKey = s => String(s ?? "").trim().charAt(0);
const tenName = k => (TEN[k] ? TEN[k][0] : k);
const tenMean = k => (TEN[k] ? TEN[k][1] : "");
const stemLabel = h => (STEM[h] ? `${STEM[h][0]} (${EL[STEM[h][1]].id} ${STEM[h][2] === "+" ? "Yang" : "Yin"})` : h);
const elTag = k => (EL[k] ? `<span class="tag" style="background:${EL[k].c}">${EL[k].id}</span>` : esc(k));
const ganzhiLabel = g => {
  const s = STEM[g?.[0]], b = BRANCH[g?.[1]];
  return s && b ? `${esc(g)} <span class="note">${s[0]} ${b}</span>` : esc(g);
};

function render(r) {
  const p = r.pillarDetails;
  const dm = r.dayStem, dmInfo = STEM[dm], dmEl = dmInfo ? EL[dmInfo[1]] : null;
  const order = [["hour", "Jam"], ["day", "Hari"], ["month", "Bulan"], ["year", "Tahun"]];

  const pillarsHtml = order.map(([k, t]) => {
    const d = p[k];
    return `<div class="pillar ${k === "day" ? "me" : ""}">
      <div class="ttl">Pilar ${t}${k === "day" ? " (Anda)" : ""}</div>
      <div class="hz">${esc(d.stem)}<br>${esc(d.branch)}</div>
      <div class="nm">${esc(STEM[d.stem]?.[0] ?? d.stemKo)} · ${esc(BRANCH[d.branch] ?? d.branchKo)}</div>
      <div class="nm">${elTag(STEM[d.stem]?.[1])}</div>
    </div>`;
  }).join("");

  const fe = r.fiveElements || {};
  const norm = {};
  for (const [k, v] of Object.entries(fe)) norm[elKey(k)] = (norm[elKey(k)] || 0) + v;
  const maxV = Math.max(1, ...Object.values(norm));
  const barsHtml = ["목", "화", "토", "금", "수"].map(k => `
    <div class="bar"><span>${EL[k].id}</span>
      <div class="track"><div class="fill" style="width:${((norm[k] || 0) / maxV) * 100}%;background:${EL[k].c}"></div></div>
      <span>${norm[k] || 0}</span></div>`).join("");
  const topV = Math.max(...["목", "화", "토", "금", "수"].map(k => norm[k] || 0));
  const strongestList = ["목", "화", "토", "금", "수"].filter(k => (norm[k] || 0) === topV).map(k => EL[k].id);
  const missing = ["목", "화", "토", "금", "수"].filter(k => !norm[k]);

  const adv = r.advanced;
  const st = STRENGTH[adv.dayStrength.strength] || STRENGTH.neutral;
  const gk = GEUK[adv.geukguk] || [adv.geukguk, ""];
  const yong = (adv.yongsin || []).map(h => `${esc(h)} ${elTag(STEM[h]?.[1])}`).join(" ");

  const cur = r.daeun.current;
  const seyunNow = r.seyun.find(y => y.year === r.currentYear);
  const daeunRows = r.daeun.list.map(d => `
    <tr class="${cur && d.startAge === cur.startAge ? "now" : ""}">
      <td>${d.startAge}–${d.endAge} th</td><td>${d.startYear}</td><td>${ganzhiLabel(d.ganzhi)}</td>
      <td>${esc(tenName(d.stemTenGod))} / ${esc(tenName(d.branchTenGod))}</td><td>${esc(STAGE[d.stage12] ?? d.stage12)}</td></tr>`).join("");
  const seyunRows = r.seyun.map(y => `
    <tr class="${y.year === r.currentYear ? "now" : ""}">
      <td>${y.year}</td><td>${ganzhiLabel(y.ganzhi)}</td>
      <td>${esc(tenName(y.tenGodStem))} / ${esc(tenName(y.tenGodBranch))}</td><td>${esc(STAGE[y.stage12] ?? y.stage12)}</td></tr>`).join("");
  const wolunRows = r.wolun.map(m => `
    <tr><td>${m.month}</td><td>${ganzhiLabel(m.ganzhi)}</td>
      <td>${esc(tenName(m.stemTenGod))}</td><td class="note">${esc(tenMean(m.stemTenGod))}</td></tr>`).join("");

  const n = r.input;
  const pad = v => String(v).padStart(2, "0");

  return `
  <section class="card">
    <h2>Ringkasan untuk Anda</h2>
    <p class="note">Lahir ${n.day}-${pad(n.month)}-${n.year} pukul ${pad(n.hour)}:${pad(n.minute)} (${esc(n.timezone)}) · ${n.gender === "남" ? "Laki-laki" : "Perempuan"} · usia ${r.currentAge} tahun</p>
    <p><b>Elemen diri Anda: ${esc(dm)} ${dmInfo ? esc(stemLabel(dm)) : ""}.</b>
      ${dmEl ? `Orang dengan elemen ${dmEl.id} digambarkan ${dmEl.trait}.` : ""}</p>
    <p><b>${esc(gk[0])}.</b> ${esc(gk[1])}</p>
    <p>Elemen paling banyak dalam bagan Anda: <b>${strongestList.join(", ")}</b> (${strongestList.length > 1 ? "masing-masing " : ""}${topV}).
      ${missing.length ? `Elemen yang tidak muncul: ${missing.map(k => EL[k].id).join(", ")}.` : "Kelima elemen hadir dalam bagan Anda."}</p>
    ${seyunNow ? `<p><b>Tahun ${seyunNow.year} (${esc(seyunNow.ganzhi)}):</b> tema utamanya ${esc(tenMean(seyunNow.tenGodStem))}. Di sisi lain juga ada ${esc(tenMean(seyunNow.tenGodBranch))}.</p>` : ""}
    ${cur ? `<p><b>Siklus 10 tahunan saat ini (${esc(cur.ganzhi)}, usia ${cur.startAge}–${cur.endAge}):</b> ${esc(tenMean(cur.stemTenGod))}.</p>` : ""}
  </section>

  <section class="card">
    <h2>Empat Pilar Anda</h2>
    <div class="pillars">${pillarsHtml}</div>
    <p class="note">Setiap pilar terdiri dari satu Batang Langit (atas) dan satu Cabang Bumi (bawah, berupa shio). Pilar Hari menggambarkan diri Anda.</p>
  </section>

  <section class="card">
    <h2>Keseimbangan Lima Elemen</h2>
    <div class="bars">${barsHtml}</div>
  </section>

  <section class="card">
    <h2>Analisis Lanjutan</h2>
    <dl class="kv">
      <dt>Kekuatan diri</dt><dd><b>${st[0]}</b> (skor ${adv.dayStrength.score}). ${st[1]}</dd>
      <dt>Struktur bagan</dt><dd>${esc(gk[0])} <span class="note">(${esc(adv.geukguk)})</span></dd>
      <dt>Elemen penyeimbang</dt><dd>${yong || "-"} <div class="note">Elemen yang dianggap membantu menyeimbangkan bagan Anda (용신).</div></dd>
    </dl>
  </section>

  <section class="card">
    <h2>Siklus Keberuntungan 10 Tahunan</h2>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Usia</th><th>Mulai</th><th>Pilar</th><th>Energi</th><th>Fase</th></tr></thead>
      <tbody>${daeunRows}</tbody></table></div>
  </section>

  <section class="card">
    <h2>Keberuntungan Tahunan</h2>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Tahun</th><th>Pilar</th><th>Energi</th><th>Fase</th></tr></thead>
      <tbody>${seyunRows}</tbody></table></div>
  </section>

  <section class="card">
    <h2>Keberuntungan Bulanan ${r.currentYear}</h2>
    <p class="note">Bulan di sini mengikuti kalender musim (jieqi): bulan ke-1 dimulai sekitar 4 Februari.</p>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Bulan</th><th>Pilar</th><th>Energi</th><th>Artinya</th></tr></thead>
      <tbody>${wolunRows}</tbody></table></div>
  </section>

  <section class="card">
    <details>
      <summary>Hasil asli dari ssaju (bahasa Korea)</summary>
      <pre>${esc(r.toMarkdown())}</pre>
    </details>
  </section>`;
}

const $ = id => document.getElementById(id);
$("unknown").addEventListener("change", e => { $("time").disabled = e.target.checked; });

$("f").addEventListener("submit", e => {
  e.preventDefault();
  $("err").textContent = "";
  try {
    const [y, m, d] = $("date").value.split("-").map(Number);
    if (!y || !m || !d) throw new Error("Tanggal lahir wajib diisi.");
    let hour = 12, minute = 0;
    if (!$("unknown").checked && $("time").value) [hour, minute] = $("time").value.split(":").map(Number);
    const result = calculateSaju({
      year: y, month: m, day: d, hour, minute,
      gender: $("gender").value, calendar: "solar", timezone: $("tz").value,
    });
    $("out").innerHTML = render(result);
    $("out").classList.remove("hidden");
    $("out").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    $("err").textContent = "Gagal menghitung: " + (err?.message || err);
  }
});
