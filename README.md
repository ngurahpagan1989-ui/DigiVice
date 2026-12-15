# Digi-Pulse D3 Pro Ultimate (PWA & Online Link Tanpa Database)

Game Digivice HD 2.5D Volumetrik & Retro LCD dengan koleksi **2.048 Digimon unik**, duel sinematik (*VS Intro, Special Cut-In, Adu Beam Clash, Guard/Parry, Capture 3-Denyut, KO Data-Dissolve*), serta fitur **Online Multiplayer & Install ke HP (PWA)** sepenuhnya **tanpa database atau server backend**.

## Fitur Online & HP (Zero Database)
- **Install ke Layar Utama HP (PWA)**: Mendukung Android (Chrome/Edge/Samsung Internet) & iOS (Safari *Add to Home Screen*) dengan tampilan layar penuh (*standalone*), ikon HD, dan **Service Worker offline-first** (`sw.js`).
- **Live Room P2P (`📡 ROOM`)**: Buat 4 digit Kode Room dan hubungkan 2 HP langsung lewat WebRTC (*Live PvP Duel, Live DNA Jogress, Live Trade & Emote*).
- **Link Duel / DNA Jogress / Gift (`🔗 LINK`)**: Kirim link tantangan, DNA Jogress, atau hadiah Digimon langsung via WhatsApp/Telegram tanpa server.
- **Global Daily Raid & Arena (`🏆 RAID`)**: Boss Raid Mythic & 3 Penantang Arena harian seragam sedunia berbasis tanggal UTC.
- **Backup & Pindah HP (`📲 APP`)**: Save otomatis tersimpan di `LocalStorage` + cerminan `IndexedDB`, plus ekspor/impor Kode Save & file `.json`.

## Cara Online-kan Gratis (1 Menit) & Install di HP
Karena 100% statis tanpa database, cukup pilih salah satu hosting HTTPS gratis:

### Opsi 1: GitHub Pages (Paling Mudah)
1. Push seluruh isi folder `Digivice` ini ke repository GitHub kamu.
2. Buka **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main` / `root`) → Save**.
3. Tunggu ±1 menit, lalu buka link `https://<username>.github.io/<nama-repo>/` di browser HP kamu!

### Opsi 2: Netlify Drop / Cloudflare Pages / Vercel
1. Buka [app.netlify.com/drop](https://app.netlify.com/drop) (atau Cloudflare Pages / Vercel).
2. Tarik (*drag & drop*) folder `Digivice` ke halaman tersebut.
3. Langsung dapat link `https://...` siap dibagikan ke teman & diinstall!

### Cara Install ke HP
- **Android (Chrome / Edge)**: Buka link HTTPS → tekan tombol **`📲`** di kanan atas Digivice (atau menu `⋮` → **Install App / Tambahkan ke Layar Utama**).
- **iPhone / iPad (Safari)**: Buka link HTTPS → ketuk tombol **Share (`⬆️`)** di bawah → pilih **Tambah ke Layar Utama (*Add to Home Screen*)**.
