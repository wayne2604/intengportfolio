# James Vincent Calunsag — Portfolio Website

A modern, dark-themed portfolio with 3D particle background, smooth animations, and responsive design.

---

## 📁 File Structure

```
portfolio/
├── index.html    ← Main HTML (all sections & content)
├── style.css     ← Complete stylesheet (variables, layout, animations)
├── script.js     ← Three.js 3D scene, scroll reveals, interactions
└── README.md     ← This file
```

## 🚀 Getting Started

1. Open the `portfolio/` folder
2. Open `index.html` in any browser — it works as-is with no build step
3. Edit files directly to customize

## 🎨 Customization Guide

### Change Colors
Edit CSS variables at the top of `style.css`:
```css
--accent-1: #6c5ce7;   /* Purple — primary accent */
--accent-2: #00cec9;   /* Teal — secondary accent */
--accent-3: #fd79a8;   /* Pink — tertiary */
```

### Add Your Photo
In `index.html`, find the `about__image-placeholder` div and replace it with:
```html
<img src="your-photo.jpg" alt="James Vincent Calunsag" style="width:100%;height:100%;object-fit:cover;" />
```

### Add/Edit Projects
Copy any `<article class="project-card">` block and modify the title, description, tags, and links. For the project image, either:
- Replace the placeholder div with an `<img>` tag
- Change the gradient class (gradient-1 through gradient-6)
- Add your own gradient in CSS

### Add Certifications
Copy any `<div class="cert-card">` block and update the title, issuer, date, and link.

### Connect the Contact Form
The form currently shows a success animation but doesn't send data. To make it functional:
- **Formspree**: Change the form's action to `https://formspree.io/f/YOUR_ID`
- **EmailJS**: Add their SDK and modify the submit handler in `script.js`
- **Netlify Forms**: Add `data-netlify="true"` to the `<form>` tag

### Update Social Links
Search for `github.com`, `linkedin.com`, `facebook.com`, and `your.email@example.com` in `index.html` and replace with your actual URLs.

### Adjust 3D Background
In `script.js`, tweak:
- `PARTICLE_COUNT` — number of particles (default: 1800)
- `palette` array — particle colors
- `threshold` — line connection distance
- `material.size` — particle size

## 🔧 Tech Stack

- **HTML5** — Semantic markup
- **CSS3** — Custom properties, Grid, Flexbox, animations
- **Vanilla JS** — No framework dependency
- **Three.js** (r128) — 3D particle background (loaded via CDN)
- **Google Fonts** — Syne, DM Sans, JetBrains Mono

## 📱 Responsive Breakpoints

- Desktop: 1200px+
- Tablet: 768px - 1199px
- Mobile: < 768px

## ✨ Features

- 3D interactive particle network background
- Custom animated cursor (desktop only)
- Smooth scroll reveal animations
- Rotating title typewriter effect
- Card tilt on hover (3D perspective)
- Animated stat counters
- Mobile hamburger menu with full-screen overlay
- Glassmorphism card design
- Noise texture overlay for depth
- Active nav link highlighting on scroll
- Fully responsive across all devices

## 📄 License

Free to use and modify. Built for James Vincent Calunsag.
