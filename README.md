# ESG Olgunluk Analizi ve Yapay Zeka Platformu (GO-153)

İş birimi **görsel prototip** (varsayılan `/`) + MVP laboratuvarı (`/mvp`). Prototip canlı LLM/DB/e-posta/PDF üretmez; H&M FINAL fixture ile tıklanabilir akış gösterir.

## Hızlı başlangıç (görsel demo)

```bash
npm install
npm run dev
```

Tarayıcı: **[https://localhost:3000](https://localhost:3000)** (varsayılan `dev` HTTPS — şirket HTTP engeli için).

İlk açılışta self-signed sertifika uyarısı çıkabilir → **Advanced / devam et** ile kabul edin. HTTP gerekirse: `npm run dev:http` → `http://localhost:3000`.

- **/** — görsel prototip (landing → yükle → simüle analiz → skor / heat map / Sources / mock PDF & e-posta)
- **/mvp** — fonksiyonel MVP akışı (API + fixture / heuristic / AI)

İsteğe bağlı AI (yalnızca `/mvp`):

```bash
cp .env.example .env.local
# OPENAI_API_KEY=...
```

## Görsel prototip akışı

1. Ana ekran (ESRS / ESG olgunluk)
2. Firma + rapor seçimi
3. Simüle “analiz ediliyor” durumu
4. Sonuç: **51.2 / Established**, topic skorları, PAMT P20/A30/M30/T20, heat map, Sources
5. **PDF rapor indir** / **E-posta bildirimi** → mock toast + modal (Q4 hedef)

## MVP laboratuvarı (`/mvp`) akışı

1. Firma adı
2. PDF(ler) + opsiyonel serbest metin
3. Mod: **Demo Fixture (H&M FINAL)** · Heuristic stub · AI
4. **Analiz** veya **Analiz + Heat Map**
5. ESRS Olgunluk Özeti · Sources · Excel indir

## Gömülü model

- Seviye → skor: Absence 0 … Aspirational 100
- PAMT: Policy 20% / Action 30% / Metric 30% / Target 20%
- Topic’ler: E1–E5, S1–S4, G1
- Promptlar: `src/lib/prompts/` (analiz + görsel)
- Altın demo: `src/lib/fixtures/hm-final.json` ← FINAL workbook özeti

## AI entegrasyon noktası

`src/lib/ai/analyze.ts` — `callLlmAssessments` LLM çıktısını skor motoruna bağlar. Anahtar yoksa heuristic fallback.

## Kapsam dışı (bilinçli)

Tam dashboard, e-posta, ERP, tedarikçi portalı, maskeleme motoru, sektör ortalaması / geçmiş grafikler, admin kriter paneli.

Ayrıntılı run notu (Project store): `docs/mvp-ilk-dilim.md`
