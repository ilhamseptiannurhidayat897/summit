---
name: "SUMMIT — Dark Outdoor Adventure"
description: "Sistem desain Dark Outdoor Adventure untuk aplikasi pendamping pendakian SUMMIT: tenang, imersif, berfokus pada keterbacaan malam/luar ruang dan kesiapan perjalanan."
---

## Overview

SUMMIT (*"Your Journey, Better Prepared."*) adalah aplikasi pendamping pendakian privat yang menggabungkan penemuan gunung, prakiraan cuaca pegunungan, perencanaan perjalanan, peta jalur GPX resmi, dan jurnal pendakian dalam satu pengalaman terpadu.

Pendekatan visualnya adalah **Dark Outdoor Adventure**: modern, imersif, tenang, dan nyaman dipandang dalam waktu lama—terinspirasi aplikasi luar ruang profesional tanpa kesan kaku atau korporat. Antarmuka mengutamakan permukaan hijau gelap bernuansa hutan malam (`#101713` hingga `#24342A`), aksen hijau alami (`#21B66F` dan `#8BCB9D`), fotografi gunung beresolusi tinggi dengan lapisan gelap lembut, serta tipografi tegas yang nyaman dibaca di tenda maupun di meja persiapan.

---

## Colors

Palet warna SUMMIT berakar pada lanskap pegunungan malam dan vegetasi hutan tropis Indonesia. Latar utama **Deep Forest (`#101713`)**, latar sekunder **Pine Shadow (`#151E18`)**, kartu **Moss Slate (`#19231D`)**, dan permukaan terangkat **Canopy Elevated (`#24342A`)** menciptakan kedalaman tonal tanpa hitam pekat. Aksen **Primary Green (`#21B66F`)** dan **Soft Green (`#8BCB9D`)** memandu aksi utama serta jalur peta, sementara **Warm Amber (`#E6A86B`)** menyorot peringatan cuaca dan elevasi.

- **Main Background (`#101713`):** Latar belakang kanvas utama yang tenang dan ramah mata.
- **Secondary Background (`#151E18`):** Latar sekunder untuk bilah samping, panel peta, dan area pengelompokan.
- **Card Background (`#19231D`):** Permukaan kartu konten dengan garis tepi halus `#2D3B31`.
- **Elevated Surface (`#24342A`):** Permukaan terangkat untuk modal, dropdown, panel aktif, dan kontrol peta.
- **Primary Green (`#21B66F`) & Soft Green (`#8BCB9D`):** Aksen hijau alami untuk tombol primer, jalur GPX aktif, dan indikator status positif.
- **Text Hierarchy (`#F0F3EF`, `#A3AEA5`, `#78847B`):** Teks utama cerah lembut, teks sekunder untuk metadata, dan teks redup untuk keterangan pelengkap.
- **Warning (`#E6A86B`) & Error (`#E57373`):** Kuning-jingga hangat untuk peringatan cuaca/jalur dan merah lembut yang mudah dibaca pada latar gelap.

```yaml
colors:
  bg-main: "#101713"
  bg-secondary: "#151E18"
  surface-elevated: "#24342A"
  primary-green: "#21B66F"
  primary-hover: "#28C97C"
  soft-green: "#8BCB9D"
  text-primary: "#F0F3EF"
  text-secondary: "#A3AEA5"
  text-muted: "#78847B"
  border-subtle: "#2D3B31"
  forest-green: "#21B66F"
  sage-green: "#8BCB9D"
  warm-cream: "#101713"
  soft-white: "#F0F3EF"
  earth-orange: "#E6A86B"
  charcoal: "#101713"
  muted-gray: "#78847B"
  primary: "#21B66F"
  on-primary: "#071A10"
  primary-container: "#183827"
  on-primary-container: "#8BCB9D"
  secondary: "#8BCB9D"
  on-secondary: "#0A1E13"
  secondary-container: "#1E3026"
  on-secondary-container: "#CFE8D5"
  accent: "#E6A86B"
  on-accent: "#241404"
  accent-container: "#2D2216"
  on-accent-container: "#F3C796"
  surface: "#101713"
  surface-card: "#19231D"
  surface-container-low: "#151E18"
  surface-container: "#24342A"
  on-surface: "#F0F3EF"
  on-surface-muted: "#A3AEA5"
  outline: "#78847B"
  outline-variant: "#2D3B31"
  success: "#21B66F"
  on-success: "#071A10"
  warning: "#E6A86B"
  on-warning: "#241404"
  error: "#E57373"
  on-error: "#260909"
  error-container: "#341B1B"
  on-error-container: "#F4BABA"
```

---

## Typography

Sistem tipografi memadukan **Plus Jakarta Sans** untuk judul editorial dan penanda nama gunung dengan **Inter** untuk teks isi, metrik elevasi, dan elemen antarmuka. Seluruh angka ketinggian (`mdpl`), jarak (`km`), durasi, dan suhu menggunakan `tabular-nums` agar sejajar rapi saat dipindai cepat.

Gunakan ikon **Material Symbols Outlined** dengan ketebalan garis tipis (`wght: 300`, `FILL: 0`) agar selaras dengan karakter editorial yang ringan dan presisi.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 23px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 21px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
```

---

## Layout & Spacing

Tata letak **mobile-first** (kanvas acuan `390px`) menggunakan struktur kolom tunggal yang lapang dengan margin halaman `20px` dan ritme jarak berbasis kelipatan `4px`/`8px`. Pada viewport desktop (`≥ 1024px`), konten berpusat dengan lebar maksimum `1200px`, di mana kartu gunung dan prakiraan cuaca beradaptasi ke grid 2–3 kolom serta navigasi bawah beralih menjadi bilah samping atau header atas yang ringkas.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

---

## Elevation & Depth

Hierarki permukaan mengandalkan **kontras tonal** antara latar utama (`#101713`), latar sekunder (`#151E18`), kartu (`#19231D`), dan permukaan terangkat (`#24342A`), diperkuat oleh **garis tepi tipis (1px)** menggunakan `outline-variant` (`#2D3B31`) alih-alih bayangan tebal. Jika bayangan digunakan pada kartu melayang atau bilah navigasi bawah, gunakan bayangan gelap yang terukur (`0 4px 20px rgba(0, 0, 0, 0.28)`) tanpa efek neon atau gradien mencolok.

---

## Shapes

Bahasa bentuk memadukan ketegasan struktural dengan kelembutan organik. Kartu informasi utama menggunakan sudut membulat `14px` hingga `18px` (`rounded-md`, `rounded-lg`, `rounded-xl`), sedangkan tombol aksi utama, lencana status, dan chip filter menggunakan sudut kapsul penuh (`rounded-full`) atau membulat lembut (`rounded-md`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 14px
  lg: 16px
  xl: 18px
  full: 9999px
```

---

## Motion & Micro-interaction

Gerakan terasa ringan, tenang, dan terukur seperti kompas mekanis. Umpan balik tekan tombol berlangsung singkat (`100ms`), sementara transisi kartu atau panel penjelajahan melambat secara halus (`220ms`). Tidak ada animasi berulang yang mengganggu keterbacaan di luar ruang.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

---

## Voice & Content Strategy

- **Nada bicara:** Tenang, informatif, dan dapat dipercaya seperti pemandu gunung berpengalaman. Hindari hiperbola pemasaran.
- **Bahasa & Kapitalisasi:** Bahasa Indonesia yang natural dan baku-santai. Gunakan *sentence case* untuk judul kartu, tombol, dan label navigasi; gunakan huruf kapital hanya pada nama merek **SUMMIT** dan singkatan resmi (`GPX`, `MDPL`).
- **Label aksi:** Gunakan kata kerja yang jelas tujuannya (`Mulai Rencana`, `Lihat Jalur di Peta`, `Catat Pendakian`).
- **Angka & Satuan:** Selalu sertakan satuan metrik Indonesia (`2.914 mdpl`, `8,4 km`, `6 jam 30 mnt`, `14°C`).

---

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Do's and Don'ts

- **Do:** Gunakan ruang kosong yang lega, batas kartu 1px `outline-variant` (`#2D3B31`), dan fotografi gunung dengan lapisan gelap lembut untuk teks di atas gambar.
- **Do:** Tampilkan jalur GPX resmi dari administrator dengan kontras tinggi di atas peta topografi gelap beserta titik awal, pos/checkpoints, dan titik akhir.
- **Don't:** Jangan gunakan latar hitam murni (`#000000`), efek neon berlebihan, gradien warna-warni, atau bayangan berat.
- **Don't:** Jangan gunakan teks redup (`#78847B`) untuk informasi penting yang membutuhkan keterbacaan tinggi; gunakan `on-surface` (`#F0F3EF`) atau `on-surface-muted` (`#A3AEA5`).

