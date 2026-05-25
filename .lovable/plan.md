This is a large multi-part request. Here's the scoped plan before I start implementing.

## 1. Rebrand to "MediLink Pro"
- Replace "Elaathi" everywhere: `SiteHeader.tsx`, `index.tsx`, `__root.tsx` meta, all route `head()` titles, footer, auth pages, prescription PDF header, Jitsi room prefix (`elaathi-` → `medilink-`).

## 2. Fix video call runtime error
- Current error: `Cannot set property attributeName of #<MutationRecord> which has only a getter` — caused by Jitsi iframe MutationObserver clash. Fix by lazy-mounting iframe only after a short delay + using `key` to remount cleanly, and adding `sandbox` attributes. Also show clear "Patient: X" / "Doctor: Dr. Y" labels in the consultation header (role + name for both sides).

## 3. Multilingual support (7 languages)
- Add `i18next` + `react-i18next` + `i18next-browser-languagedetector`.
- Create `src/lib/i18n.ts` with translation resources for: English, Hindi, Tamil, Telugu, Kannada, Malayalam, Punjabi.
- Add `LanguageSwitcher` dropdown in `SiteHeader`.
- Translate all primary UI strings (nav, landing hero, auth forms, dashboard labels, buttons, consultation page, pharmacy, prescription). Persist choice in localStorage.

## 4. Patient-side prescription view (parity with doctor)
- Already exists via `/prescription/$id` (print view) and the read-only sidebar in `consultation.$id`. Add a dedicated "My Prescriptions" tab in patient dashboard listing all prescriptions with download/print links + "Order on Medi-Kart" button.

## 5. Hospital face-to-face booking: token instead of video
- When `appointment_type === 'in_person'`, do NOT show video iframe. Instead generate a counseling token (short code) with scheduled time + reason, and display it on patient dashboard.
- Add `token_code` column to consultations (nullable). Auto-generate on doctor accept for in-person bookings.
- Consultation page renders a "Token Card" (token #, time, doctor/clinic, patient name, reason) for in-person, instead of Jitsi.

## 6. Hospital-side video call structure (parity with doctor)
- Hospital dashboard currently lacks the consultation list/video flow that doctors have. Mirror doctor's pending/active/completed tabs for the clinic's bookings (clinic_id = clinic owned by hospital user). Hospital can accept, set time, and join video for video bookings, or issue token for in-person.

## 7. Digital Health Records
- New table `health_records` (patient_id, title, category [allergy/condition/medication/surgery/lab/vaccination/note], description, record_date, file_url nullable, created_at).
- RLS: patient owns; doctor can SELECT records where a consultation exists between them (via security-definer function `has_active_consultation_with(patient_id)`).
- New route `/health-records` for patients: CRUD their records.
- In doctor's consultation page, add a "Patient History" panel showing the patient's health records (read-only).

## 8. Smooth UX polish & error sweep
- Add `aria-describedby` to dialogs to clear the radix warnings.
- Wrap risky async with toasts and guards. Ensure all `Link` `to` paths exist.

## Technical notes
- Site name constant: introduce `src/lib/brand.ts` exporting `BRAND_NAME = "MediLink Pro"` to avoid drift.
- i18n keys grouped by namespace (`common`, `nav`, `auth`, `landing`, `dashboard`, `consultation`, `pharmacy`, `records`).
- Migration single file: add `token_code` column + `health_records` table + RLS + helper function.

## Out of scope (will not touch unless asked)
- Full translation of every minor string (will translate the visible/primary surface; long-tail strings remain English).
- Redesign of pages — only minor adjustments.

Approve and I'll implement.