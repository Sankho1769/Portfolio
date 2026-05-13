# ASTRA Dashboard - Developer Quick Reference

## 🔧 Core Files & Their Purposes

### HTML Files
- **index.html** (Dashboard)
  - Main telemetry and system status
  - Entry point for the application
  
- **wellness.html** (Wellness Hub)
  - Breathing exercises and meditation
  - Memory game and mood logging
  
- **games.html** (Game Collection)
  - Modal-based game player
  - Links to 9 space games
  
- **profile.html** (Astronaut Profile)
  - Mission statistics and history
  - Crew member details
  
- **memories.html** (Memory Archive)
  - Personal memory collection
  - Family communication hub

### CSS
- **css/styles.css** (2,254 lines)
  - Complete design system
  - Responsive grid layouts
  - Animation keyframes
  - Component styling

### JavaScript
- **js/app.js** (167 lines)
  - Shared functionality
  - Clock and timer system
  - Chart rendering
  - Notification system
  
- **js/games.js** (207 lines)
  - Memory game logic
  - Breathing animation controller
  - Mood logging
  - Dynamic DOM generation

---

## 🎨 CSS Variables & Theme

Located in `:root` selector:

```css
--bg: #0b0f1a                    /* Main background */
--panel: rgba(15,23,42,.6)       /* Card background */
--panel-2: rgba(15,23,42,.45)    /* Lighter panel background */
--border: rgba(34,211,238,.12)   /* Subtle border */
--border-strong: rgba(34,211,238,.3)  /* Accent border */

--text: #e2e8f0                  /* Primary text */
--muted: #64748b                 /* Secondary text */
--dim: #94a3b8                   /* Tertiary text */

--cyan: #22d3ee                  /* Primary accent */
--green: #22c55e                 /* Success indicator */
--orange: #f97316                /* Warning indicator */
--red: #ef4444                   /* Error indicator */
--violet: #a78bfa                /* Secondary accent */

--radius: 16px                   /* Border radius */
```

To change theme, modify these values only.

---

## 📊 JavaScript API Reference

### Clock & Timer
```javascript
// Automatically updates every second
// Shows UTC time in format: HH:MM:SS UTC

// Mission time persists in localStorage
localStorage.getItem('mission_start_time')
// Returns: timestamp in milliseconds
```

### Mood Logging
```javascript
// Saves mood to localStorage
localStorage.setItem('current_mood', moodValue)
localStorage.setItem('mood_timestamp', dateString)

// Retrieve last mood
localStorage.getItem('current_mood')
```

### Chart Rendering
```javascript
// Canvas charts auto-render from data-chart attribute
<canvas data-chart='[
  {"color":"#22d3ee","data":[60,62,68...]},
  {"color":"#22c55e","data":[40,42,45...]}
]'></canvas>

// Manual render:
drawChart(canvas, seriesArray)
```

### Notifications
```javascript
// Show toast notification
showNotification(message, duration)

// Example:
showNotification('System online', 3000)

// Auto-dismiss after duration (default 3000ms)
```

### Game Modal
```javascript
// Open game in modal
playGame(gameUrl)

// Example:
playGame('space games/Chess-Game/index.html')

// Close game
closeGame()
```

---

## 🔄 Adding New Features

### Adding a New Wellness Activity

1. **Edit wellness.html** - Add button in activities section:
```html
<div class="span-4">
  <div class="game-card">
    <div>
      <div class="emoji">🌟</div>
      <h4>NEW_ACTIVITY</h4>
      <p>Description of activity</p>
    </div>
    <button class="btn">LAUNCH</button>
  </div>
</div>
```

2. **Add handler in games.js**:
```javascript
document.querySelectorAll('.game-card button').forEach(btn=>{
  btn.addEventListener('click', function() {
    // Your logic here
  });
});
```

### Adding a New Game

1. **Create game folder** in `space games/` directory
2. **Create index.html** for the game
3. **Add entry to games.html**:
```html
<div class="game-preview">
  <div class="placeholder-img">🎮</div>
  <div class="overlay"></div>
  <div class="content">
    <div class="tag">CATEGORY</div>
    <h3>GAME_NAME</h3>
    <p>Game description</p>
    <button class="btn ghost" onclick="playGame('space games/folder/index.html')">
      PLAY_NOW
    </button>
  </div>
</div>
```

### Adding a New Chart

1. **Create canvas element**:
```html
<canvas data-chart='[
  {"color":"#22d3ee","data":[...values...]},
  {"color":"#22c55e","data":[...values...]}
]'></canvas>
```

2. **Chart auto-renders** via app.js

### Adding LocalStorage Persistence

```javascript
// Save data
localStorage.setItem('key', value)

// Load data
const value = localStorage.getItem('key')

// Delete data
localStorage.removeItem('key')

// Clear all
localStorage.clear()
```

---

## 🎯 Common Modifications

### Change Color Theme
Edit `css/styles.css` `:root` variables:
```css
:root {
  --cyan: #your-color;
  /* ... other colors */
}
```

### Change Font
```css
:root {
  --font-family: 'Your Font', sans-serif;
}
```

### Modify Card Padding
```css
.card {
  padding: 30px;  /* default is 20px */
}
```

### Change Border Radius
```css
:root {
  --radius: 20px;  /* default is 16px */
}
```

### Adjust Animation Speed
```css
.breath-circle {
  animation: breathe 6s infinite ease-in-out;  /* default 8s */
}
```

---

## 🧪 Debug Mode

Add to console to enable debug logging:

```javascript
// Log all local storage
console.table(localStorage)

// Check mission time
console.log(localStorage.getItem('mission_start_time'))

// Monitor mood changes
document.querySelectorAll('[data-mood]').forEach(b => {
  b.addEventListener('click', () => {
    console.log('Mood logged:', b.dataset.mood)
  })
})

// Check charts
document.querySelectorAll('canvas').forEach(c => {
  console.log('Chart found:', c.getAttribute('data-chart'))
})
```

---

## 📱 Responsive Breakpoints

```css
/* Mobile */
@media(max-width:620px) {
  /* Stack layout */
}

/* Tablet */
@media(max-width:980px) {
  /* 6-column grid */
}

/* Desktop */
@media(min-width:980px) {
  /* 12-column grid */
}
```

---

## 🔐 localStorage Limits

- **Size Limit**: ~5-10MB per domain
- **Persistence**: Until explicitly cleared
- **Private Browsing**: May not persist
- **Clearing**: Use DevTools or `localStorage.clear()`

---

## ⚡ Performance Tips

1. **Minimize DOM Queries**: Cache selectors
```javascript
// ❌ Bad
for(let i=0; i<1000; i++) {
  document.querySelector('.card')
}

// ✅ Good
const card = document.querySelector('.card')
```

2. **Use Event Delegation**: Single listener on parent
```javascript
// ✅ Good
document.body.addEventListener('click', (e) => {
  if(e.target.matches('.btn')) {
    // Handle click
  }
})
```

3. **Debounce Updates**: Prevent excessive renders
```javascript
let timeout
window.addEventListener('resize', () => {
  clearTimeout(timeout)
  timeout = setTimeout(() => {
    // Redraw charts
  }, 250)
})
```

---

## 🐛 Common Issues & Solutions

### Clock not updating?
- Check if script loaded: `window.tickClock` should exist
- Verify `[data-clock]` element is present
- Check interval: should fire every 1000ms

### Chart not rendering?
- Verify canvas has `id="name"` or `data-chart` attribute
- Check data is valid JSON in data-chart
- Ensure chartWrap parent has height set

### Mood not saving?
- Check localStorage is enabled
- Verify `[data-mood]` buttons exist
- Check browser console for errors

### Game modal not opening?
- Verify `playGame()` function exists
- Check game URL is correct
- Ensure modal div has id="game-modal"
- Verify iframe has id="game-frame"

### localStorage not working?
- Check browser privacy settings
- Try incognito/private mode
- Clear browser cache
- Check available storage quota

---

## 📚 Learning Resources

### CSS Grid
- Used for main layout system
- 12-column responsive grid
- Grid template areas for sections

### Canvas API
- Used for real-time chart rendering
- Handles line and area charts
- Responsive resizing

### LocalStorage API
- Persistent key-value store
- ~5-10MB per domain
- Synchronous API

### Event Delegation
- Single listener on parent element
- Handles dynamically added elements
- Improves performance

---

## 🚀 Deployment Checklist

- [ ] All links verified
- [ ] GameURLs correct
- [ ] Assets paths updated
- [ ] localStorage keys consistent
- [ ] Mobile responsive tested
- [ ] Browsers tested
- [ ] Performance optimized
- [ ] Accessibility checked
- [ ] Error handling added
- [ ] Documentation updated

---

## 📞 Need Help?

### File Locations
- Main files: `/`
- Styles: `/css/styles.css`
- Scripts: `/js/app.js`, `/js/games.js`
- Games: `/space games/`
- Docs: `FEATURES.md`, `README.md`, `IMPLEMENTATION_SUMMARY.md`

### Key Code Sections
- Clock logic: `app.js` lines 3-10
- Breathing animation: `games.js` lines 36-52
- Memory game: `games.js` lines 5-32
- Chart rendering: `app.js` lines 49-86

---

**Last Updated**: May 2024  
**Version**: 1.0.0  
**Status**: Production Ready
