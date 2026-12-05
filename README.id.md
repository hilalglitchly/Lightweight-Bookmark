<a id="readme-top"></a>

<div align="center">

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]
[![Manifest V3][mv3-shield]][mv3-url]

</div>

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <a href="https://github.com/hilalglitchly/Lightweight-Bookmark">
    <img src="icons/icon128.png" alt="Logo Lightweight Bookmark" width="80" height="80">
  </a>

  <h3 align="center">Lightweight Bookmark</h3>

  <p align="center">
    Ekstensi pengelola bookmark Manifest V3 yang cepat, minimalis, dan mengutamakan keyboard untuk browser berbasis Chromium (Chrome, Brave, Edge).
    <br />
    <a href="#penggunaan"><strong>Lihat dokumentasi »</strong></a>
    <br />
    <br />
    <a href="https://github.com/hilalglitchly/Lightweight-Bookmark/issues/new?labels=bug">Laporkan Bug</a>
    ·
    <a href="https://github.com/hilalglitchly/Lightweight-Bookmark/issues/new?labels=enhancement">Usulkan Fitur</a>
    <br />
    <br />
    🌐 <a href="README.md">English</a> · <strong>Bahasa Indonesia</strong>
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Daftar Isi</summary>
  <ol>
    <li>
      <a href="#tentang-proyek">Tentang Proyek</a>
      <ul>
        <li><a href="#dibuat-dengan">Dibuat Dengan</a></li>
      </ul>
    </li>
    <li>
      <a href="#memulai">Memulai</a>
      <ul>
        <li><a href="#prasyarat">Prasyarat</a></li>
        <li><a href="#instalasi">Instalasi</a></li>
      </ul>
    </li>
    <li>
      <a href="#penggunaan">Penggunaan</a>
      <ul>
        <li><a href="#pintasan-keyboard">Pintasan Keyboard</a></li>
      </ul>
    </li>
    <li><a href="#peta-jalan-roadmap">Peta Jalan (Roadmap)</a></li>
    <li><a href="#berkontribusi">Berkontribusi</a></li>
    <li><a href="#lisensi">Lisensi</a></li>
    <li><a href="#kontak">Kontak</a></li>
    <li><a href="#ucapan-terima-kasih">Ucapan Terima Kasih</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->
## Tentang Proyek

**Lightweight Bookmark** adalah ekstensi browser tanpa dependensi eksternal yang dibuat untuk menjelajah, mencari, dan merapikan bookmark dengan cepat tanpa membebani browser.

### Keunggulan Utama
- **Cepat & Ringan**: Dibangun dengan Vanilla JS murni menggunakan batch rendering `DocumentFragment` dan pencarian ter-debounce (`150ms`) agar UI tetap responsif.
- **Mode Terang & Gelap Otomatis**: Mengikuti tema browser/OS (`prefers-color-scheme`) secara otomatis dengan header glassmorphism.
- **Simpan Cepat & Cegah Duplikat**: Simpan tab aktif lewat tombol `+` di popup (otomatis mengecek duplikat dan memberi tahu folder tempat URL sudah tersimpan) atau klik kanan halaman web → **Bookmark this tab** lalu pilih folder langsung dari submenu.
- **Kelola Folder & Drag-and-Drop**: Buat folder/subfolder, ubah nama secara inline, sematkan folder Beranda favorit, dan atur ulang urutan item dengan tahan-dan-geser (*hold and drag*).
- **Penghapusan Aman**: Modal konfirmasi mencegah penghapusan bookmark atau folder berisi tautan secara tidak sengaja.
- **Keamanan Terjaga**: Dilengkapi `content_security_policy` ketat, validasi protokol URL (`isSafeUrl`) untuk memblokir URL `javascript:` / `data:`, nol penggunaan `innerHTML` saat merender DOM, serta berjalan 100% lokal tanpa permintaan jaringan keluar.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

### Dibuat Dengan

* [![HTML5][HTML5-badge]][HTML5-url]
* [![CSS3][CSS3-badge]][CSS3-url]
* [![JavaScript][JS-badge]][JS-url]
* [![Chrome Extensions MV3][MV3-badge]][mv3-url]

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

<!-- GETTING STARTED -->
## Memulai

Pasang **Lightweight Bookmark** secara lokal di browser berbasis Chromium (Brave, Google Chrome, Microsoft Edge) dalam waktu kurang dari satu menit.

### Prasyarat

* Browser berbasis Chromium (`Brave`, `Google Chrome`, atau `Microsoft Edge`)
* `git` (opsional, atau unduh repositori sebagai file ZIP)

### Instalasi

1. Clone repositori ini (atau unduh dan ekstrak file ZIP dari GitHub)
   ```sh
   git clone https://github.com/hilalglitchly/Lightweight-Bookmark.git
   ```
2. Buka halaman ekstensi di browser Anda:
   - Brave: `brave://extensions`
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
3. Aktifkan **Developer mode** di pojok kanan atas.
4. Klik **Load unpacked** lalu pilih folder `Lightweight Bookmark` hasil clone.
5. *(Opsional)* Sematkan ikon ekstensi ke toolbar, atau tekan `Alt + B` kapan saja untuk membuka popup.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

<!-- USAGE -->
## Penggunaan

- **Buka Bookmark**: Klik ikon di toolbar atau tekan `Alt + B` (dapat dikustomisasi di `chrome://extensions/shortcuts` atau `brave://extensions/shortcuts`).
- **Cari & Buka**: Langsung ketik saat popup terbuka (kolom pencarian otomatis terfokus). Hasil teratas langsung terpilih otomatis sehingga Anda bisa menekan `Enter` untuk membuka di tab aktif, atau `Ctrl + Enter` / `Cmd + Enter` di tab baru (*background*).
- **Buka di Tab Background**: Klik tengah (*middle-click*) atau `Ctrl + Klik` (`Cmd + Klik` di macOS) pada bookmark mana saja.
- **Simpan Tab Aktif**:
  - Klik `+` di header popup untuk menyimpan ke folder yang sedang dibuka (ekstensi akan memberi tahu jika URL sudah tersimpan).
  - Atau klik kanan halaman web mana saja → **Bookmark this tab** → pilih folder tujuan di submenu.
- **Atur Folder**:
  - Klik tombol Folder Baru (atau tekan `Alt + N`) untuk membuat folder di lokasi saat ini.
  - Klik kanan folder untuk **Open All in New Tabs**, **New Subfolder**, **Rename**, atau **Delete**.
  - Tahan dan geser item di tampilan folder untuk mengatur ulang urutannya.
  - Klik ikon Pin untuk menetapkan folder saat ini sebagai tampilan Beranda default.

### Pintasan Keyboard

| Pintasan | Aksi |
| :--- | :--- |
| `Alt + B` | Buka / tutup popup ekstensi dari mana saja |
| `Alt + N` / `Ctrl + Shift + N` | Buat folder baru |
| `ArrowUp` / `ArrowDown` | Pindah pilihan ke atas / bawah |
| `Enter` | Buka item terpilih / konfirmasi dialog Folder Baru |
| `Ctrl + Enter` / `Cmd + Enter` | Buka bookmark terpilih di tab background |
| `ArrowLeft` | Kembali ke folder induk |
| `Delete` / `Backspace` | Buka konfirmasi hapus untuk item yang dipilih |
| `Escape` | Tutup modal / tutup context menu / bersihkan pencarian |

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

<!-- ROADMAP -->
## Peta Jalan (Roadmap)

- [x] Navigasi folder, breadcrumb, dan pin folder Beranda
- [x] Pencarian instan ter-debounce dengan hasil pertama otomatis terpilih
- [x] Atur ulang urutan bookmark via drag-and-drop
- [x] Menu klik kanan halaman web dengan submenu folder
- [x] Modal konfirmasi hapus & pembuatan folder baru
- [x] Deteksi URL duplikat & `Ctrl/Cmd + Klik` untuk buka di tab background
- [x] Dukungan tema Terang/Gelap otomatis & ikon ekstensi kontras tinggi
- [x] Penguatan keamanan (CSP, validasi protokol URL, nol `innerHTML`)
- [x] Subtitle domain & folder induk di hasil pencarian, klik tengah folder Open All, serta konfirmasi untuk 10+ tab
- [x] Tombol "Undo" pada toast setelah menghapus satu bookmark
- [x] Drag bookmark langsung ke folder untuk memindahkannya antar folder
- [x] Peningkatan aksesibilitas (`role="dialog"`, `inert` pada latar belakang, `aria-selected`)

Lihat [daftar issues](https://github.com/hilalglitchly/Lightweight-Bookmark/issues) untuk daftar lengkap fitur yang diusulkan dan masalah yang diketahui.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

<!-- CONTRIBUTING -->
## Berkontribusi

Kontribusi adalah hal yang membuat komunitas open-source menjadi tempat yang luar biasa untuk belajar, menginspirasi, dan berkarya. Setiap kontribusi Anda sangat dihargai.

Jika Anda punya saran perbaikan, silakan fork repositori ini dan buat *pull request*, atau buka issue baru dengan label `enhancement`.

1. Fork proyek ini
2. Buat branch fitur (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan Anda (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buka Pull Request

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

<!-- LICENSE -->
## Lisensi

Didistribusikan di bawah Lisensi MIT. Lihat [`LICENSE`](LICENSE) untuk informasi lebih lanjut.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

<!-- CONTACT -->
## Kontak

**hilalglitchly** — [@hilalglitchly](https://github.com/hilalglitchly)

Tautan Proyek: [https://github.com/hilalglitchly/Lightweight-Bookmark](https://github.com/hilalglitchly/Lightweight-Bookmark)

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

<!-- ACKNOWLEDGMENTS -->
## Ucapan Terima Kasih

* [Best-README-Template](https://github.com/othneildrew/Best-README-Template)
* [Dokumentasi Chrome Extensions Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)
* [Shields.io](https://shields.io)

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
[contributors-shield]: https://img.shields.io/github/contributors/hilalglitchly/Lightweight-Bookmark.svg?style=for-the-badge
[contributors-url]: https://github.com/hilalglitchly/Lightweight-Bookmark/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/hilalglitchly/Lightweight-Bookmark.svg?style=for-the-badge
[forks-url]: https://github.com/hilalglitchly/Lightweight-Bookmark/network/members
[stars-shield]: https://img.shields.io/github/stars/hilalglitchly/Lightweight-Bookmark.svg?style=for-the-badge
[stars-url]: https://github.com/hilalglitchly/Lightweight-Bookmark/stargazers
[issues-shield]: https://img.shields.io/github/issues/hilalglitchly/Lightweight-Bookmark.svg?style=for-the-badge
[issues-url]: https://github.com/hilalglitchly/Lightweight-Bookmark/issues
[license-shield]: https://img.shields.io/github/license/hilalglitchly/Lightweight-Bookmark.svg?style=for-the-badge
[license-url]: https://github.com/hilalglitchly/Lightweight-Bookmark/blob/main/LICENSE
[mv3-shield]: https://img.shields.io/badge/Manifest-V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white
[mv3-url]: https://developer.chrome.com/docs/extensions/mv3/intro/

[HTML5-badge]: https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white
[HTML5-url]: https://developer.mozilla.org/docs/Web/HTML
[CSS3-badge]: https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white
[CSS3-url]: https://developer.mozilla.org/docs/Web/CSS
[JS-badge]: https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black
[JS-url]: https://developer.mozilla.org/docs/Web/JavaScript
[MV3-badge]: https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white
