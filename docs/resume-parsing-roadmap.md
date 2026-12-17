# Resume Parsing & Import — Improvement Roadmap

This document captures the current architecture of Career Connect's **Resume Upload & Import** feature (Option A — Deterministic Heuristic Parser) and outlines the planned roadmap to evolve it toward a production-grade, LinkedIn-style parsing pipeline.

---

## 1. Current Implementation (v1 — Option A: Heuristic Parser)

**Endpoint:** `POST /api/v1/resumes/import`  
**Core files:**
- `server/src/middleware/multer.middleware.ts` (`uploadResumeDocument`: in-memory Multer upload, 5 MB limit, `.pdf` and `.docx` only)
- `server/src/utils/resumeParser.ts` (`extractTextFromResumeFile` + `parseResumeTextToContent`)
- `server/src/service/resume.service.ts` (`importResumeService`)
- `client/src/features/resumes/components/UploadResumeModal.tsx`

### How it works today
1. **Text & Link Extraction:**
   - `.pdf` files are parsed with `unpdf`'s `getDocumentProxy()` to reconstruct visual lines from `(x, y)` text coordinates and extract page-1 hyperlink annotations (LinkedIn, GitHub, Portfolio).
   - `.docx` files are parsed with `mammoth.extractRawText`.
   - Files with little or no extractable text (e.g., scanned image-only PDFs) are rejected with a clear `400 Bad Request` error.
2. **Section Segmentation & Field Extraction:**
   - Normalized lines are split into sections using heading matchers supporting both **Traditional Bangladeshi CV** conventions (`Career Objective`, `Academic Qualifications`, `CGPA/GPA`, `Date of Birth`, `Nationality`, `Permanent Address`, `References: Available upon request`) and **international resume** conventions (`Summary`, `Work Experience`, `Education`, `Skills`, `Projects`, `Certifications`, `Languages`).
   - Extracted fields are validated against the canonical `resumeContentSchema` (Zod) and persisted directly into the `Resume` table so the user lands straight in `/resume-builder/[resumeId]/edit`.

### Known Limitations of v1
- **Multi-column layouts:** Side-by-side two-column PDFs (e.g., Canva/Figma exports) can interleave left-column and right-column lines during plain text extraction.
- **Scanned / image-only PDFs:** No OCR layer yet, so camera scans or flattened image PDFs cannot be imported.
- **Creative / non-standard headings & tables:** Unlabeled sections or heavily stylized tables may place lines into the wrong section or fall back to summary/uncategorized fields.
- **No entity normalization:** Company names, job titles, and skills are extracted verbatim rather than normalized against a taxonomy.
- **No merge/diff UI:** Importing always creates a new resume rather than letting users preview/merge fields into an existing resume.

---

## 2. Planned Upgrade Path (LinkedIn-Style Multi-Stage Pipeline)

Because the parser output is already decoupled behind `parseResumeTextToContent()` and validated against `resumeContentSchema`, each stage below can be upgraded incrementally without changing the database schema or the Resume Editor UI.

### Phase A — Layout-Aware Document Extraction
- **Goal:** Accurately read two-column CVs, sidebars, and academic tables before section parsing.
- **Approach:**
  - Use PDF.js / `unpdf` text item coordinates (`x`, `y`, `width`, `fontSize`, `fontName`) instead of flat merged text.
  - Detect column gutters by clustering `x`-coordinates and sort reading order column-by-column, top-to-bottom.
  - Use relative font size / bold weight signals to identify section headers and candidate name reliably.
  - For `.docx`, parse structural XML (`mammoth.convertToHtml` or `docx` XML) to preserve table cells (especially Bangladeshi academic qualification tables) and heading styles (`h1`–`h3`).

### Phase B — OCR Fallback for Scanned PDFs & Images
- **Goal:** Support scanned CVs and photo/image exports commonly uploaded by local applicants.
- **Approach:**
  - Detect low text density (e.g., `< 30` extractable characters per page) and automatically route pages to an OCR engine.
  - Candidate engines:
    - **Self-hosted / zero-API-cost:** `tesseract.js` or native Tesseract worker queue (supports English + Bengali `ben` traineddata).
    - **Managed / higher accuracy:** Google Cloud Vision Document Text Detection, AWS Textract, or Gemini multimodal PDF input.
  - Run OCR in a background job queue (e.g., BullMQ + Redis) with a progress status endpoint so large scanned PDFs do not block HTTP workers.

### Phase C — Structured LLM Extraction (Option B) with Heuristic Fallback
- **Goal:** Achieve ~95%+ accuracy on arbitrary resume formats, creative layouts, and mixed Bangla/English CVs.
- **Approach:**
  - Send extracted text (or the raw PDF directly to a multimodal model like Gemini 2.5 Flash) with **Structured Outputs / JSON Schema** matching `resumeContentSchema`.
  - Keep the v1 heuristic parser (`parseResumeTextToContent`) as an automatic fallback whenever:
    - `LLM_API_KEY` is not configured (local dev / CI),
    - the provider times out or hits a rate limit, or
    - the LLM response fails `resumeContentSchema.safeParse()`.
  - Add per-field or per-section confidence metadata in `parseSummary` so the UI can highlight fields that need user verification.

### Phase D — Taxonomy Normalization & Entity Linking
- **Goal:** Improve job matching and search quality across Career Connect.
- **Approach:**
  - Normalize extracted skills against a canonical skills dictionary (e.g., `ReactJS` / `React.js` → `React`, `Postgres` → `PostgreSQL`).
  - Normalize degrees (`B.Sc.`, `BSc in CSE` → degree + department) and date formats (`Jan 2022` → ISO-friendly month/year).
  - Optionally link extracted companies/universities to Career Connect's `Company` records or standardized institution lists.

### Phase E — Import Review & Merge UX
- **Goal:** Let users update an *existing* resume or Career Connect profile from an uploaded CV without losing manual edits.
- **Approach:**
  - Add a **Review Imported Data** step (or side-by-side diff modal) showing:
    - Extracted sections with completeness indicators,
    - Warnings for missing/ambiguous fields,
    - Option to **Create New Resume** vs. **Merge into Existing Resume** (section-by-section checkboxes).
  - Optionally offer a one-click **"Also update my Career Connect profile"** sync for contact info and education.

---

## 3. Operational, Security & Cost Guardrails for Future Phases

When introducing OCR or LLM parsing in production:
1. **Rate limiting & quotas:** Limit imports per user (e.g., 10 imports/hour) to prevent abuse and control LLM token spend.
2. **PII & privacy:**
   - Keep uploads in memory or short-lived encrypted storage; delete raw uploaded files immediately after parsing unless the user explicitly opts in to store the original file.
   - Disable model training on user data in the LLM provider agreement and document this in the Career Connect privacy policy.
3. **Evaluation benchmark:**
   - Maintain an anonymized golden test corpus of 20–30 real-world resumes (Bangladeshi traditional CVs, two-column Canva PDFs, ATS single-column PDFs, `.docx` files, and scanned PDFs) and measure field-level extraction accuracy before shipping parser changes.
4. **Timeout & fallback guarantees:**
   - Enforce strict timeouts (e.g., 10–15s) on external AI/OCR calls and gracefully fall back to the deterministic Option A parser so uploads never fail due to third-party outages.
