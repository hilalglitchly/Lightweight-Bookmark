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
    <img src="icons/icon128.png" alt="Lightweight Bookmark Logo" width="80" height="80">
  </a>

  <h3 align="center">Lightweight Bookmark</h3>

  <p align="center">
    A fast, minimal, keyboard-first Manifest V3 bookmark manager extension for Chromium browsers (Chrome, Brave, Edge).
    <br />
    <a href="#usage"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="https://github.com/hilalglitchly/Lightweight-Bookmark/issues/new?labels=bug">Report Bug</a>
    ·
    <a href="https://github.com/hilalglitchly/Lightweight-Bookmark/issues/new?labels=enhancement">Request Feature</a>
    <br />
    <br />
    🌐 <strong>English</strong> · <a href="README.id.md">Bahasa Indonesia</a>
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li>
      <a href="#usage">Usage</a>
      <ul>
        <li><a href="#keyboard-shortcuts">Keyboard Shortcuts</a></li>
      </ul>
    </li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->
## About The Project

**Lightweight Bookmark** is a zero-dependency browser extension built to make browsing, searching, and organizing bookmarks effortless without slowing down your browser.

### Key Highlights
- **Fast & Lightweight**: Pure Vanilla JS using `DocumentFragment` batch rendering and debounced search (`150ms`) for instant UI updates.
- **Auto Light & Dark Mode**: Adapts automatically to your browser/OS theme (`prefers-color-scheme`) with glassmorphism header styling.
- **Quick Bookmarking & Duplicate Guard**: Save the current tab from the popup `+` button (automatically checks for duplicates and shows where it is already saved) or right-click any webpage via **Bookmark this tab** and pick a target folder directly from sub-menus.
- **Folder Management & Drag-and-Drop**: Create folders/subfolders, rename inline, pin a custom Home folder, and reorder items in any folder with hold-and-drag.
- **Safe Deletion**: Confirmation modal prevents accidental deletion of bookmarks or non-empty folders.
- **Hardened Security**: Strict `content_security_policy`, protocol validation (`isSafeUrl`) blocking `javascript:` / `data:` URLs, zero `innerHTML` usage in DOM rendering, and 100% offline/local execution with no external network requests.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

* [![HTML5][HTML5-badge]][HTML5-url]
* [![CSS3][CSS3-badge]][CSS3-url]
* [![JavaScript][JS-badge]][JS-url]
* [![Chrome Extensions MV3][MV3-badge]][mv3-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## Getting Started

Install **Lightweight Bookmark** locally in any Chromium-based browser (Brave, Google Chrome, Microsoft Edge) in under a minute.

### Prerequisites

* A Chromium-based browser (`Brave`, `Google Chrome`, or `Microsoft Edge`)
* `git` (optional, or download the repository as a ZIP file)

### Installation

1. Clone the repository (or download and extract the ZIP from GitHub)
   ```sh
   git clone https://github.com/hilalglitchly/Lightweight-Bookmark.git
   ```
2. Open your browser's extensions page:
   - Brave: `brave://extensions`
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the cloned `Lightweight Bookmark` folder.
5. *(Optional)* Pin the extension icon to your toolbar, or press `Alt + B` anytime to open the popup.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE -->
## Usage

- **Open Bookmarks**: Click the toolbar icon or press `Alt + B` (customizable at `chrome://extensions/shortcuts` or `brave://extensions/shortcuts`).
- **Search & Open**: Start typing immediately (the search bar auto-focuses). The top match is auto-selected so you can press `Enter` right away to open it, or `Ctrl + Enter` / `Cmd + Enter` to open in a background tab.
- **Open in Background Tab**: Middle-click or `Ctrl + Click` (`Cmd + Click` on macOS) any bookmark.
- **Bookmark Current Tab**:
  - Click `+` in the popup header to save to the active folder (alerts you if the URL is already saved elsewhere).
  - Or right-click any webpage → **Bookmark this tab** → choose a folder from the sub-menu.
- **Organize Folders**:
  - Click the New Folder button (or press `Alt + N`) to create a folder in the current view.
  - Right-click a folder for **Open All in New Tabs**, **New Subfolder**, **Rename**, or **Delete**.
  - Hold and drag any item in folder view to reorder it.
  - Click the Pin icon to set the current folder as your default Home view.

### Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Alt + B` | Open / close the extension popup globally |
| `Alt + N` / `Ctrl + Shift + N` | Create a new folder |
| `ArrowUp` / `ArrowDown` | Move selection up / down |
| `Enter` | Open selected item / confirm New Folder dialog |
| `Ctrl + Enter` / `Cmd + Enter` | Open selected bookmark in a background tab |
| `ArrowLeft` | Navigate back to parent folder |
| `Delete` / `Backspace` | Open delete confirmation for the selected item |
| `Escape` | Close active modal / context menu / clear search |

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->
## Roadmap

- [x] Folder navigation, breadcrumbs, and pinned Home folder
- [x] Debounced instant search with auto-selected first result
- [x] Drag-and-drop bookmark reordering
- [x] Right-click webpage context menu with folder sub-menus
- [x] Delete confirmation modal & New Folder creation
- [x] Duplicate URL detection & `Ctrl/Cmd + Click` background open
- [x] Auto Light/Dark theme support & high-contrast extension icon
- [x] Security hardening (CSP, URL protocol validation, zero `innerHTML`)
- [x] Domain & parent folder subtitle in search results, middle-click folder Open All, and 10+ tab confirmation
- [x] Toast "Undo" action after deleting a single bookmark
- [x] Drag bookmarks directly onto folders to move them across folders
- [x] Accessibility enhancements (`role="dialog"`, `inert` background containment, `aria-selected`)

See the [open issues](https://github.com/hilalglitchly/Lightweight-Bookmark/issues) for a full list of proposed features and known issues.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag `enhancement`.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
## License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for more information.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
## Contact

**hilalglitchly** — [@hilalglitchly](https://github.com/hilalglitchly)

Project Link: [https://github.com/hilalglitchly/Lightweight-Bookmark](https://github.com/hilalglitchly/Lightweight-Bookmark)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->
## Acknowledgments

* [Best-README-Template](https://github.com/othneildrew/Best-README-Template)
* [Chrome Extensions Manifest V3 Documentation](https://developer.chrome.com/docs/extensions/mv3/)
* [Shields.io](https://shields.io)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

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
