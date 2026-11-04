# Porównanie frontendów: `bell_manager_web` i `bell_manager_web_mirror`

Data: 2025-11-04

## Założenie projektu

Oba repozytoria to frontend webowy do systemu zarządzania odtwarzaniem muzycznych dzwonków szkolnych. Aplikacja komunikuje się z backendem `bell_manager_server` przez REST API (`/api/v1`), ze specyfikacją OpenAPI.

| Repozytorium | Remote |
|--------------|--------|
| `bell_manager_web` | Forgejo: `ssh://forgejo@git.pufereq.pl:3022/bell_manager/bell_manager_web.git` |
| `bell_manager_web_mirror` | GitHub: `git@github.com:AirexSource/bell_manager_web_mirror` |

## Stos technologiczny (wspólny rdzeń)

- Vite 8, React 19, TypeScript 6
- TanStack React Query 5
- Orval 8 (klient + hooki z `openapi/openapi.json`)
- Tailwind CSS 4, `@tailwindcss/vite`
- React Router 7, Sonner (toast)
- oxlint, `tsc -b && vite build`

Plik [`openapi/openapi.json`](../openapi/openapi.json) w obu repozytoriach jest **identyczny** (ten sam kontrakt API). Wygenerowany kod w `src/api/generated` jest **gitignore** i nie jest commitowany; lokalnie generowany przez Orval.

## Historia Git

Wspólna baza do commita `1b648df` (*feat: prepare for backend*), potem rozwidlenie:

```
f5a07ad chore: initial commit
1b648df feat: prepare for backend
    ├── bell_manager_web: fb3a067 → 3360e43 (playback cancel, szerszy panel)
    └── bell_manager_web_mirror: PR school-bell UI → trim, stop, confirm delete
```

## Architektura aplikacji

### Warstwa API

| Aspekt | `bell_manager_web` | `bell_manager_web_mirror` |
|--------|-------------------|---------------------------|
| HTTP | `fetch` przez mutator `customFetch` w [`src/api/client.ts`](../src/api/client.ts) | **axios** przez `src/api/mutator.ts` (mirror) |
| Sesja | [`authStorage.ts`](../src/auth/authStorage.ts) + refresh w client | `src/api/session.ts`, osobny `src/api/display-client.ts` dla widoku holu (mirror) |
| Orval | `baseUrl: "/api/v1"`, mutator `customFetch` | `httpClient: "axios"`, `clean: true` |
| Generacja | `npm run generate:api` → `orval` | `scripts/generate-api.mjs` + `postinstall`, `predev`, `prebuild` (mirror) |

### i18n

| | Forgejo | Mirror |
|---|---------|--------|
| Biblioteka | **react-i18next** + [`src/i18n/locales/`](../src/i18n/locales/) | Własny **I18nProvider** + typed keys w `src/i18n/messages.ts` (mirror) |
| Przełącznik | `LanguageSwitcher.tsx` | `language-switcher.tsx` |

### UI i styl

| | Forgejo | Mirror |
|---|---------|--------|
| Komponenty | shadcn/Radix (dialog, sheet, table, slider, switch, dropdown…) | Mniejszy zestaw UI; `field`, `range-slider`, `spinner` |
| Font / motyw | Geist (`@fontsource-variable/geist`), **next-themes** | **Catppuccin** (`src/theme/`), `theme-toggle` |
| Animacje | `GradientBlobsBackground`, countdown | **framer-motion**, **canvas-confetti** (hol) |
| Formularze | react-hook-form + zod | Prostsze formularze inline |
| Konwencja nazw plików | PascalCase | kebab-case |

### Bootstrap (`main.tsx`)

**Forgejo:** `AuthProvider` → `App` → Toaster shadcn.

**Mirror:** `I18nProvider` → `ThemeProvider` → **`ApiAvailabilityGate`** → `AuthProvider` → `App` → `AppToaster`. Przy niedostępnym API użytkownik trafia na `server-unavailable-page` (mirror).

## Mapowanie tras i funkcji

### Trasy publiczne (bez panelu admin)

| Trasa | Forgejo | Mirror |
|-------|---------|--------|
| Logowanie | `/login` | `/login` |
| Strona startowa | `/` (`HomePage`) | — (po zalogowaniu index = dashboard) |
| Kiosk / hol | `/kiosk` — prosty countdown ([`KioskPage`](../src/pages/KioskPage.tsx), [`publicClient`](../src/api/publicClient.ts)) | `/display`, `/tv`, `/kiosk` — ten sam `DisplayPage` (mirror): preset dnia, komunikat okresu, animacje, confetti |
| Token display | brak dedykowanego flow | `?token=` → `sessionStorage`, lub `VITE_DISPLAY_TOKEN` (opis w README mirror) |

### Panel zalogowany

**Forgejo** — moduły rozdzielone:

| Trasa | Strona | Zakres (skrót) |
|-------|--------|----------------|
| `/dashboard` | `DashboardPage` | Przegląd / status |
| `/presets` | `PresetsPage` | Lista presetów |
| `/presets/:id` | `PresetEditPage` | Edycja presetu |
| `/schedule` | `WeeklySchedulePage` | Przypisanie tygodniowe |
| `/media` | `MediaPage` | Biblioteka mediów |
| `/controls` | `ControlsPage` | Głośność, status schedulera, **wymuszone odtwarzanie** |
| `/logs` | `LogsPage` | Logi systemu |
| `/users` | `UsersPage` | Admin: użytkownicy |

Routing: [`src/routes.tsx`](../src/routes.tsx), layout [`AppShell`](../src/components/layout/AppShell.tsx), nawigacja [`nav-items.ts`](../src/components/layout/nav-items.ts).

**Mirror** — mniej tras, więcej w jednym ekranie:

| Trasa | Strona | Zakres (skrót) |
|-------|--------|----------------|
| `/` | `dashboard-page` | Dashboard |
| `/schedules` | `schedules-page` | Lista harmonogramów (presety) |
| `/schedules/new`, `/schedules/:presetId` | `schedule-editor-page` | Tworzenie / edycja |
| `/sounds` | `sounds-page` | Upload, rename, delete, podgląd, **trim**, play/stop — media + odtwarzanie w jednym |
| `/calendar` | `calendar-page` | Widok kalendarza przypisań |
| `/admin` | `admin-users-page` | Admin: użytkownicy |

Routing inline w `App.tsx`, layout `app-layout.tsx` (mirror).

### Macierz: funkcja vs repozytorium

| Funkcja | Forgejo | Mirror |
|---------|:-------:|:------:|
| Presety / harmonogramy lekcji | tak | tak |
| Przypisanie tygodniowe | tak (`/schedule`) | tak (`/calendar` + edytor) |
| Biblioteka mediów (osobna strona) | tak | w `/sounds` |
| Trim audio (range slider) | ograniczone / inne UI | tak (`media-trim-editor`) |
| Stop odtwarzania | tak (ostatni commit) | tak |
| Kontrola głośności (dedykowana strona) | tak (`/controls`) | brak osobnej strony |
| Wymuszone odtwarzanie (force play) | tak (`ForcePlaybackDialog`) | częściowo w `/sounds` |
| Logi systemu | tak | **brak** |
| Użytkownicy (admin) | tak | tak |
| Widok holu / TV (dopracowany) | podstawowy kiosk | **tak** |
| Bramka „serwer niedostępny” | brak | tak |
| README / onboarding dev | krótki | rozbudowany |

## Endpointy API a UI (orientacyjnie)

Oba fronty korzystaj z tych samych tagów Orval (auth, health, logs, media, playback, presets, scheduler, sounds, users, volume, weekly-assignments). Różnica leży w **tym, które tagi mają dedykowane ekrany**:

- **Tylko Forgejo** eksponuje w nawigacji: **logs**, **volume/playback/scheduler** jako `/controls`, **media** osobno od presetów.
- **Mirror** konsoliduje **media + playback + sounds** w `/sounds` i nie ma UI na **logs**.

## Jakość inżynierska

### Mocne strony Forgejo

- Pełniejsze pokrycie operacji szkolnych (logi, głośność, wymuszenie dzwonka).
- Spójny ekosystem shadcn + zod — wygodna rozbudowa formularzy.
- Alias `@/`, wydzielony plik tras.

### Mocne strony mirror

- Automatyczna regeneracja klienta API przy `install` / `dev` / `build`.
- Typed i18n, motyw Catppuccin, theme toggle.
- Display token, osobny klient axios dla kiosku.
- Lepszy UX mediów (trim, confirm dialogs przy usuwaniu przypisanego harmonogramu).

### Ryzyka utrzymania dwóch forków

- Podwójna praca przy każdej zmianie OpenAPI i UX.
- Różne mutatory (fetch vs axios) i systemy tłumaczeń utrudniają przenoszenie kodu 1:1.
- Różne ścieżki URL (`/presets` vs `/schedules`) — ten sam backend, inna mentalna mapa dla użytkownika.

## Rekomendacja źródła prawdy

Dla **pełnego systemu zarządzania dzwonkami** (operator + administrator + opcjonalnie ekran w holu):

1. **Repozytorium kanoniczne:** **`bell_manager_web` (Forgejo)** — jedyne z dedykowanymi modułami logs, controls, media i weekly schedule; bliżej pełnego cyklu operacyjnego w szkole.
2. **`bell_manager_web_mirror`** — traktować jako **fork eksperymentalny / mirror GitHub** z gotowymi wzorcami UX do selektywnego przeniesienia, a nie jako równorówny produkt.

**Wyjątek:** jeśli priorytetem produktowym jest wyłącznie **ekran w korytarzu** i uproszczony panel (bez logów i osobnej strony controls), mirror ma przewagę na `/display` — nadal bez modułu logów.

### Checklista elementów warte importu z mirror → Forgejo (przyszłe PR-y)

- [ ] Stack widoku holu: `DisplayPage`, `display-client`, `display-session`, README token flow
- [ ] `media-trim-editor` + `range-slider` + hook `use-media-duration`
- [ ] `ApiAvailabilityGate` + `server-unavailable-page`
- [ ] `scripts/generate-api.mjs` (postinstall / predev) — bez zmiany mutatora na axios, jeśli zostaje fetch
- [ ] Wzorce confirm dialog przy destrukcyjnych akcjach na harmonogramach

Import **całego** drzewa mirror do Forgejo nie jest zalecany (konflikt i18n, stylu, axios vs fetch, tras).

## Skrypty developerskie

| Skrypt | Forgejo | Mirror |
|--------|---------|--------|
| `npm run dev` | vite | predev: generate API, potem vite |
| `npm run generate:api:full` | fetch z `:8000` + orval | to samo (własny wrapper generate) |
| `npm run lint` | oxlint | oxlint z ignore `src/api/generated/**` |

Backend musi nasłuchiwać na `127.0.0.1:8000` przy `generate:api:full` (zgodnie z README / AGENTS.md).

## Podsumowanie jednym zdaniem

**Ten sam backend i OpenAPI, dwa rozjechane fronty:** Forgejo to szerszy panel administracyjny pod szkołę; mirror to dopracowany kiosk/hol i zwarty flow dźwięków, kosztem braku logów i osobnej strony controls.
