# 🎬 FRAME — Cinematic Selfie Studio

A React-based mobile-friendly selfie studio with 10 cinematic CSS filters and Claude AI Director mode.

---

## 🚀 Deploy to Netlify (Free — 2 minutes)

### Option A: Drag & Drop (Easiest — No account needed initially)

1. Install dependencies and build:
```bash
npm install
npm run build
```

2. Go to **https://app.netlify.com/drop**
3. Drag the **`build/`** folder into the browser window
4. Your app is live at a free `.netlify.app` URL instantly!

---

### Option B: GitHub + Netlify (Recommended for updates)

1. Push this folder to a GitHub repo:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/cinematic-studio.git
git push -u origin main
```

2. Go to **https://app.netlify.com** → "Add new site" → "Import from Git"
3. Connect your GitHub repo
4. Build settings are auto-detected from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `build`
5. Click **Deploy** → get your free `https://your-site.netlify.app` URL

---

### Option C: Netlify CLI

```bash
npm install -g netlify-cli
npm install
npm run build
netlify deploy --prod --dir=build
```

---

## 🎞 Features

- **Live camera** with front/back flip
- **10 Cinematic LUTs**: Kodak 5219, Teal & Orange, Film Noir, Bleach Bypass, Neon Night, Golden Reel, Arctic, Dreamstate, Hard Boiled
- **Manual adjustments**: Exposure, Contrast, Saturation, Warmth, Vignette
- **✦ AI Director Mode**: Claude AI describes your photo in the style of Kubrick, Wong Kar-wai, Fincher, Wes Anderson, Villeneuve, or Lynch
- **Gallery**: Save, preview, and download shots
- **Mobile-first** design

---

## 🔧 Local Development

```bash
npm install
npm start
# Opens at http://localhost:3000
```

---

## 📁 Project Structure

```
src/
  App.jsx              # Main app, camera logic, state
  constants.js         # LUT & AI director definitions
  index.css            # Global styles & animations
  components/
    Viewfinder.jsx     # Camera viewfinder with HUD
    FiltersTab.jsx     # LUT strip + adjustment sliders
    AIDirectorTab.jsx  # Claude AI integration
    Gallery.jsx        # Photo gallery grid
    Modal.jsx          # Fullscreen preview
    Toast.jsx          # Notification toasts
```
