"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ESRS_TOPICS, scoreHeatColor } from "@/lib/esrs/model";
import { loadHmFinalFixture } from "@/lib/fixtures/hm-final";
import type { TopicScore } from "@/lib/esrs/types";

type Step = "landing" | "chat" | "analyzing" | "results";
type ChatPhase = "ask-company" | "ask-report" | "ready";
type ToastKind = "pdf" | "email" | null;

type ChatMsg = {
  id: string;
  role: "assistant" | "user";
  text: string;
};

const ANALYZE_STEPS = [
  "PDF metin çıkarma…",
  "ESRS indikatör eşleştirme…",
  "PAMT (P20 / A30 / M30 / T20) skorlama…",
  "Sources kanıt izi derleme…",
  "Heat map ve özet hazırlanıyor…",
];

const SAMPLE_REPORT = "HM Group Annual & Sustainability Report 2025.pdf";

const HEAT_COLS = ["Skor", "Policy", "Action", "Metric", "Target"] as const;

function heatValue(t: TopicScore, col: (typeof HEAT_COLS)[number]): number {
  switch (col) {
    case "Skor":
      return t.weightedScore;
    case "Policy":
      return t.policy;
    case "Action":
      return t.action;
    case "Metric":
      return t.metric;
    case "Target":
      return t.target;
  }
}

const titleById = Object.fromEntries(ESRS_TOPICS.map((t) => [t.id, t.title]));

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function DemoPrototype() {
  const [step, setStep] = useState<Step>("landing");
  const [chatPhase, setChatPhase] = useState<ChatPhase>("ask-company");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [companyName, setCompanyName] = useState("");
  const [companyDraft, setCompanyDraft] = useState("");
  const [reportLabel, setReportLabel] = useState("");
  const [filePicked, setFilePicked] = useState(false);
  const [analyzePct, setAnalyzePct] = useState(0);
  const [analyzeLabel, setAnalyzeLabel] = useState(ANALYZE_STEPS[0]);
  const [toast, setToast] = useState<ToastKind>(null);
  const [modal, setModal] = useState<ToastKind>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const result = useMemo(
    () =>
      loadHmFinalFixture({
        companyName: companyName || "H&M",
        runKind: "heatmap",
      }),
    [companyName],
  );

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, chatPhase, step]);

  useEffect(() => {
    if (step !== "analyzing") return;
    setAnalyzePct(0);
    setAnalyzeLabel(ANALYZE_STEPS[0]);
    let pct = 0;
    const id = window.setInterval(() => {
      pct += 8 + Math.random() * 10;
      if (pct >= 100) {
        pct = 100;
        setAnalyzePct(100);
        setAnalyzeLabel("Tamamlandı");
        window.clearInterval(id);
        window.setTimeout(() => setStep("results"), 420);
        return;
      }
      setAnalyzePct(Math.floor(pct));
      const idx = Math.min(
        ANALYZE_STEPS.length - 1,
        Math.floor((pct / 100) * ANALYZE_STEPS.length),
      );
      setAnalyzeLabel(ANALYZE_STEPS[idx]);
    }, 280);
    return () => window.clearInterval(id);
  }, [step]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  function openChat(prefillHm = false) {
    if (prefillHm) {
      setCompanyName("H&M");
      setCompanyDraft("H&M");
      setReportLabel(SAMPLE_REPORT);
      setFilePicked(true);
      setChatPhase("ready");
      setMessages([
        {
          id: uid(),
          role: "assistant",
          text: "Merhaba — ESRS olgunluk analizine başlayalım. Analiz edilecek firmanın adını yazar mısınız?",
        },
        { id: uid(), role: "user", text: "H&M" },
        {
          id: uid(),
          role: "assistant",
          text: "Teşekkürler. Şimdi sürdürülebilirlik / yıllık raporunu (PDF) yükleyin veya örnek raporu kullanın.",
        },
        {
          id: uid(),
          role: "user",
          text: `Rapor: ${SAMPLE_REPORT}`,
        },
        {
          id: uid(),
          role: "assistant",
          text: "Hazır. Analizi başlattığınızda skor, heat map ve Sources fixture ile simüle edilecek (canlı motor değil).",
        },
      ]);
    } else {
      setCompanyName("");
      setCompanyDraft("");
      setReportLabel("");
      setFilePicked(false);
      setChatPhase("ask-company");
      setMessages([
        {
          id: uid(),
          role: "assistant",
          text: "Merhaba — ESRS olgunluk analizine başlayalım. Analiz edilecek firmanın adını yazar mısınız?",
        },
      ]);
    }
    setStep("chat");
  }

  function submitCompany(e: React.FormEvent) {
    e.preventDefault();
    const name = companyDraft.trim();
    if (!name) return;
    setCompanyName(name);
    setMessages((prev) => [
      ...prev,
      { id: uid(), role: "user", text: name },
      {
        id: uid(),
        role: "assistant",
        text: "Teşekkürler. Şimdi sürdürülebilirlik / yıllık raporunu (PDF) yükleyin veya örnek raporu kullanın.",
      },
    ]);
    setChatPhase("ask-report");
  }

  function attachReport(label: string) {
    setReportLabel(label);
    setFilePicked(true);
    setMessages((prev) => [
      ...prev,
      { id: uid(), role: "user", text: `Rapor: ${label}` },
      {
        id: uid(),
        role: "assistant",
        text: "Hazır. Analizi başlattığınızda skor, heat map ve Sources fixture ile simüle edilecek (canlı motor değil).",
      },
    ]);
    setChatPhase("ready");
  }

  function startAnalysis() {
    setStep("analyzing");
  }

  function resetDemo() {
    setStep("landing");
    setChatPhase("ask-company");
    setMessages([]);
    setCompanyName("");
    setCompanyDraft("");
    setReportLabel("");
    setFilePicked(false);
    setToast(null);
    setModal(null);
    setAnalyzePct(0);
  }

  return (
    <div className="demo-shell relative min-h-screen overflow-x-hidden text-ink">
      <div className="pointer-events-none fixed inset-0 -z-10 demo-atmosphere" aria-hidden />

      <div className="sticky top-0 z-40 border-b border-lagoon/20 bg-fog/95 px-4 py-2.5 backdrop-blur-md sm:px-6">
        <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber/20 px-2 py-1 font-semibold text-lagoon">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-aqua" />
            Prototip — görsel demo; canlı motor değil
          </span>
          <span className="font-medium text-ink/75">GO-153 · TY-149336 · iş birimi sunumu</span>
        </p>
      </div>

      {step === "landing" && (
        <section className="relative isolate min-h-[calc(100vh-3rem)] overflow-hidden">
          <div className="demo-hero-plane absolute inset-0 -z-10 min-h-full" aria-hidden />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-abyss/40 to-transparent" aria-hidden />
          <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col justify-end px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
            <div className="animate-fade-up relative max-w-3xl">
              <p className="font-display text-5xl font-semibold tracking-tight text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.35)] sm:text-7xl md:text-8xl">
                ESRS
              </p>
              <h1 className="mt-1 font-display text-3xl font-medium leading-[1.05] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.3)] sm:text-5xl">
                ESG olgunluk
              </h1>
              <p className="mt-6 max-w-xl text-lg font-semibold leading-relaxed text-white sm:text-xl [text-shadow:0_1px_12px_rgba(0,0,0,0.45)]">
                Tedarikçi ve iştirak raporlarından ölçülebilir ESRS olgunluk skoru — Policy, Action,
                Metric, Target harmanı ile.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openChat(false)}
                  className="animate-fade-up-delay rounded-md bg-aqua px-6 py-3.5 text-sm font-semibold text-abyss transition hover:bg-aqua/90 sm:text-base"
                >
                  Analize başla
                </button>
                <button
                  type="button"
                  onClick={() => openChat(true)}
                  className="rounded-md border-2 border-white bg-white/20 px-5 py-3.5 text-sm font-semibold text-white shadow-sm backdrop-blur transition hover:bg-white/30 sm:text-base"
                >
                  H&M demo örneği
                </button>
              </div>
            </div>
            <p className="mt-10 max-w-2xl text-base font-semibold text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.4)]">
              Marka yüzeyi · chatbot benzeri tek akış · Q4 hedef yetenekler görsel olarak
            </p>
          </div>
        </section>
      )}

      {step === "chat" && (
        <section className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-2xl flex-col px-4 py-8 sm:px-6 sm:py-10">
          <button
            type="button"
            onClick={() => setStep("landing")}
            className="mb-4 self-start text-sm font-medium text-ink/80 transition hover:text-lagoon"
          >
            ← Ana ekran
          </button>

          <div className="animate-fade-up mb-4">
            <h2 className="font-display text-2xl text-ink sm:text-3xl">Analiz asistanı</h2>
            <p className="mt-1.5 text-base text-ink/80">
              Chatbot benzeri adım · firma adı → rapor yükleme · canlı parse yok
            </p>
          </div>

          <div className="animate-fade-up-delay flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-xl border border-lagoon/15 bg-panel/70 shadow-[0_12px_40px_-24px_rgba(7,18,28,0.35)]">
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "rounded-br-md bg-lagoon text-fog"
                        : "rounded-bl-md bg-fog text-ink ring-1 ring-lagoon/10"
                    }`}
                  >
                    {m.role === "assistant" && (
                      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-aqua">
                        Asistan
                      </span>
                    )}
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <div className="border-t border-lagoon/10 bg-fog/80 px-4 py-3 sm:px-5">
              {chatPhase === "ask-company" && (
                <form onSubmit={submitCompany} className="flex flex-wrap gap-2">
                  <input
                    autoFocus
                    value={companyDraft}
                    onChange={(e) => setCompanyDraft(e.target.value)}
                    placeholder="Firma adı (örn. H&M, LCW)"
                    className="min-w-0 flex-1 rounded-lg border border-lagoon/20 bg-white px-3 py-2.5 text-sm outline-none ring-aqua/40 focus:ring-2"
                    aria-label="Firma adı"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-lagoon px-4 py-2.5 text-sm font-semibold text-fog hover:bg-lagoon/90"
                  >
                    Gönder
                  </button>
                </form>
              )}

              {chatPhase === "ask-report" && (
                <div className="space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,application/pdf"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) attachReport(f.name);
                    }}
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg bg-lagoon px-4 py-2.5 text-sm font-semibold text-fog hover:bg-lagoon/90"
                    >
                      Rapor yükle (PDF)
                    </button>
                    <button
                      type="button"
                      onClick={() => attachReport(SAMPLE_REPORT)}
                      className="rounded-lg border border-lagoon/25 bg-white px-4 py-2.5 text-sm font-medium text-lagoon hover:bg-panel"
                    >
                      Örnek rapor kullan
                    </button>
                  </div>
                  <p className="text-sm text-ink/75">
                    Yükleme yalnızca UI — gerçek parse / LLM yok.
                  </p>
                </div>
              )}

              {chatPhase === "ready" && (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={startAnalysis}
                    className="rounded-lg bg-aqua px-5 py-2.5 text-sm font-semibold text-abyss hover:bg-aqua/90"
                  >
                    Analizi başlat
                  </button>
                  <p className="text-sm font-medium text-ink/80">
                    {companyName}
                    {filePicked ? ` · ${reportLabel}` : ""}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {step === "analyzing" && (
        <section className="mx-auto flex min-h-[70vh] max-w-lg flex-col justify-center px-4 py-16 sm:px-6">
          <div className="animate-fade-up text-center">
            <p className="font-display text-2xl text-ink sm:text-3xl">{companyName}</p>
            <p className="mt-2 text-base font-medium text-ink/80">
              ESRS olgunluk analizi simüle ediliyor…
            </p>
          </div>
          <div className="animate-fade-up-delay mt-10">
            <div className="h-2 overflow-hidden rounded-full bg-lagoon/15">
              <div
                className="h-full rounded-full bg-aqua transition-all duration-300 ease-out"
                style={{ width: `${analyzePct}%` }}
              />
            </div>
            <div className="mt-3 flex justify-between text-sm font-medium text-ink/75">
              <span className="animate-pulse-soft">{analyzeLabel}</span>
              <span>{analyzePct}%</span>
            </div>
          </div>
          <p className="mt-8 text-center text-sm font-medium text-ink/75">
            Canlı LLM / veritabanı çağrısı yok — görsel ilerleme durumu.
          </p>
        </section>
      )}

      {step === "results" && (
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="animate-fade-up mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-aqua">
                Sonuçlar · fixture
              </p>
              <h2 className="mt-1 font-display text-3xl text-ink sm:text-4xl">
                {result.companyName} — ESRS olgunluk
              </h2>
              <p className="mt-2 max-w-xl text-base leading-relaxed text-ink/80">
                Genel skor H&M FINAL workbook ile hizalı. PAMT ağırlıkları: Policy %20 · Action %30 ·
                Metric %30 · Target %20.
              </p>
            </div>
            <button
              type="button"
              onClick={resetDemo}
              className="text-sm font-medium text-ink/75 underline-offset-2 hover:text-lagoon hover:underline"
            >
              Demo’yu başa al
            </button>
          </div>

          <div className="animate-fade-up grid gap-4 sm:grid-cols-3">
            <div className="border-l-4 border-aqua bg-panel/90 px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-ink/70">
                Genel ESRS skoru
              </div>
              <div className="font-display text-4xl text-lagoon">{result.overall.score}</div>
            </div>
            <div className="border-l-4 border-amber bg-panel/90 px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-ink/70">
                Olgunluk seviyesi
              </div>
              <div className="font-display text-3xl text-ink">{result.overall.level}</div>
            </div>
            <div className="border-l-4 border-lagoon/40 bg-panel/90 px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-ink/70">
                PAMT ipucu
              </div>
              <div className="mt-1 text-sm font-semibold text-ink">P20 · A30 · M30 · T20</div>
              <div className="mt-1 text-sm text-ink/75">EcoVadis-esinli harman</div>
            </div>
          </div>

          <div className="animate-fade-up-delay mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setToast("pdf");
                setModal("pdf");
              }}
              className="rounded-md bg-lagoon px-4 py-2.5 text-sm font-semibold text-fog hover:bg-lagoon/90"
            >
              PDF rapor indir
            </button>
            <button
              type="button"
              onClick={() => {
                setToast("email");
                setModal("email");
              }}
              className="rounded-md border border-lagoon/25 bg-panel px-4 py-2.5 text-sm font-medium text-lagoon hover:bg-fog"
            >
              E-posta bildirimi
            </button>
            <span className="self-center text-sm font-medium text-ink/75">
              Q4 hedef yetenekler · mock / prototip
            </span>
          </div>

          <div className="mt-10 overflow-x-auto animate-fade-up-delay">
            <h3 className="mb-3 font-display text-xl text-ink">Konu skorları (E1–E5 · S1–S4 · G1)</h3>
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-lagoon/20 text-ink/70">
                  <th className="py-2 pr-2 font-semibold">Konu</th>
                  <th className="py-2 pr-2 font-semibold">Ağırlıklı</th>
                  <th className="py-2 pr-2 font-semibold">Seviye</th>
                  <th className="py-2 pr-2 font-semibold">P</th>
                  <th className="py-2 pr-2 font-semibold">A</th>
                  <th className="py-2 pr-2 font-semibold">M</th>
                  <th className="py-2 font-semibold">T</th>
                </tr>
              </thead>
              <tbody>
                {result.topics.map((t) => (
                  <tr key={t.topic} className="border-b border-lagoon/10">
                    <td className="py-2.5 pr-2">
                      <span className="font-semibold">{t.topic}</span>
                      <span className="ml-2 text-ink/75">{titleById[t.topic]}</span>
                    </td>
                    <td className="py-2.5 pr-2 font-medium">{t.weightedScore.toFixed(1)}</td>
                    <td className="py-2.5 pr-2">{t.maturityLevel}</td>
                    <td className="py-2.5 pr-2">{t.policy.toFixed(1)}</td>
                    <td className="py-2.5 pr-2">{t.action.toFixed(1)}</td>
                    <td className="py-2.5 pr-2">{t.metric.toFixed(1)}</td>
                    <td className="py-2.5">{t.target.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-12 animate-fade-up">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="font-display text-xl text-ink">
                  {result.companyName} — ESRS olgunluk heat map
                </h3>
                <p className="text-base text-ink/80">Konu × PAMT · 0–100 ölçeği</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="border border-lagoon/15 bg-panel px-2 py-2 text-left font-semibold text-ink">
                      Topic
                    </th>
                    {HEAT_COLS.map((c) => (
                      <th
                        key={c}
                        className="border border-lagoon/15 bg-panel px-2 py-2 text-center font-semibold text-ink"
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.topics.map((t) => (
                    <tr key={t.topic}>
                      <td className="border border-lagoon/15 px-2 py-2 font-medium text-ink">
                        <span className="text-ink/70">
                          {t.topic.startsWith("E")
                            ? "ENV"
                            : t.topic.startsWith("S")
                              ? "SOC"
                              : "GOV"}
                        </span>{" "}
                        {t.topic}
                      </td>
                      {HEAT_COLS.map((c) => {
                        const v = heatValue(t, c);
                        return (
                          <td
                            key={c}
                            className="border border-lagoon/15 px-2 py-2 text-center font-medium text-white"
                            style={{ backgroundColor: scoreHeatColor(v) }}
                            title={`${t.topic} ${c}: ${v}`}
                          >
                            {v.toFixed(1)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm font-medium text-ink/75">Yeşil güçlü · Kırmızı zayıf</p>
          </div>

          <div className="mt-12 animate-fade-up-delay">
            <h3 className="font-display text-xl text-ink">Sources — kanıt izi</h3>
            <p className="mb-4 text-base text-ink/80">
              {result.sources.length} örnek kayıt (gerçekçi alıntılar; canlı motor değil)
            </p>
            <ul className="max-h-[480px] space-y-3 overflow-y-auto pr-1">
              {result.sources.slice(0, 12).map((s, i) => (
                <li
                  key={`${s.indicatorRef}-${i}`}
                  className="border-b border-lagoon/10 pb-3 text-sm last:border-0"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink/70">
                    <span className="font-semibold text-lagoon">{s.sheetName}</span>
                    <span>·</span>
                    <span>{s.indicatorRef || "—"}</span>
                    <span className="ml-auto rounded bg-panel px-1.5 py-0.5 font-medium text-ink">
                      {s.confidence || "—"}
                    </span>
                  </div>
                  <p className="mt-1 text-ink">{s.infoSummary}</p>
                  <p className="mt-1 text-xs font-medium text-ink/70">
                    {s.documentName}
                    {s.pageOrUrl ? ` · ${s.pageOrUrl}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {result.gapNote && (
            <p className="mt-10 border-l-2 border-amber/60 bg-amber/5 px-4 py-3 text-base text-ink">
              {result.gapNote}
            </p>
          )}

          <footer className="mt-14 border-t border-lagoon/15 pt-6 text-sm text-ink/75">
            Prototip UI · canlı LLM / DB / e-posta / PDF binary yok. Fonksiyonel MVP laboratuvarı:{" "}
            <a className="font-medium text-lagoon underline-offset-2 hover:underline" href="/mvp">
              /mvp
            </a>
          </footer>
        </section>
      )}

      {toast && (
        <div
          role="status"
          className="animate-fade-up fixed bottom-6 right-4 z-50 max-w-sm rounded-md border border-lagoon/20 bg-ink px-4 py-3 text-sm text-fog shadow-lg sm:right-6"
        >
          {toast === "pdf" ? (
            <>
              <strong className="font-semibold">PDF hazır (mock)</strong>
              <p className="mt-1 text-fog/75">
                Gerçek PDF üretilmedi — Q4 hedef yetenek. Prototip başarı bildirimi.
              </p>
            </>
          ) : (
            <>
              <strong className="font-semibold">E-posta kuyruğa alındı (mock)</strong>
              <p className="mt-1 text-fog/75">
                Gerçek gönderim yok — bildirim UI’si. Prototip başarı bildirimi.
              </p>
            </>
          )}
        </div>
      )}

      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-abyss/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setModal(null)}
        >
          <div
            className="animate-fade-up w-full max-w-md border border-lagoon/20 bg-fog p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-amber">
              Prototip / mock
            </p>
            <h3 className="mt-2 font-display text-2xl text-ink">
              {modal === "pdf" ? "PDF rapor indir" : "E-posta bildirimi"}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-ink/80">
              {modal === "pdf"
                ? "Bu düğme Q4’te PDF özet rapor indirmeyi temsil eder. Bu demoda dosya üretilmez."
                : "Bu düğme Q4’te analiz tamamlanınca e-posta bildirimini temsil eder. Bu demoda e-posta gönderilmez."}
            </p>
            <button
              type="button"
              className="mt-6 rounded-md bg-lagoon px-4 py-2 text-sm font-semibold text-fog"
              onClick={() => setModal(null)}
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
