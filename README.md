# Portfolio Assets Folder

Place your personal media and documents here to replace the placeholders in `index.html`:

- `profile.jpg` — Your profile photograph (recommended square crop, e.g., `600x600px`). Then replace the SVG placeholder inside `.profile-card` in `index.html` with:
  ```html
  <img src="assets/profile.jpg" alt="Masetty Sabareesh" class="profile-photo" />
  ```
- `resume.pdf` — Your latest resume PDF. Then remove `data-placeholder="true"` from the `#download-resume-btn` link in `index.html`.
- Optional project images (e.g., `project-career.png`, `project-attendance.png`, `project-navigation.png`, `project-sos.png`). Replace the inline `<svg>` inside each `.project-media` container with an `<img class="project-img" ... />`.
