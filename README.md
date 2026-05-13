# ASTRA — Astronaut Dashboard
## Complete Space Station Neural Command Interface

A fully functional sci-fi themed astronaut dashboard with real-time telemetry, wellness activities, games, and personal memory management.

---

## 🚀 Quick Start

### Prerequisites
- Any modern web browser (Chrome, Firefox, Safari, Edge)
- No server setup required (works offline once loaded)

### Running the Dashboard
1. Navigate to the project folder: `c:\astra-_astronaut_dashboard\astra-_astronaut_dashboard\`
2. Open `index.html` in your browser
3. Or use any local HTTP server:
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js (http-server)
   npx http-server -p 8000
   
   # Using PHP
   php -S localhost:8000
   ```
4. Then navigate to `http://localhost:8000/index.html`

---

## 📋 Page Overview

### 🏠 Dashboard (index.html)
**The command center for mission telemetry**

Features:
- Live UTC clock with millisecond precision
- Mission elapsed time tracker (T+ format)
- Neural telemetry spectrum visualization
- Voice spectrum animated display
- 6-hour emotional states chart
- Critical system status indicators
- O2 and neural stability metrics

Interactive Elements:
- Click **AUDIT_LOGS** → Shows system status notification
- Click **CONNECT_WITH_LOVED_ONES** → Navigate to Memories page

---

### 💚 Wellness Hub (wellness.html)
**Mental and physical well-being module**

Features:
- **Guided Breathing Exercise**
  - Box breathing technique (4-4-4-4 seconds)
  - Visual breathing circle with scale animations
  - Synchronized phase transitions
  
- **Cosmic Memory Match Game**
  - 8 pairs of cosmic symbols (16 tiles total)
  - Flip tiles to find matches
  - Real-time score tracking
  - Completion celebration notification
  
- **Mood Logging System**
  - Quick mood selector (6 emotions)
  - localStorage persistence
  - Historical tracking
  
- **Wellness Activities** (UI only, expandable)
  - Zero-G Meditation
  - Solar Soundscape
  - Mission Journal
  - Orbit Puzzle
  - Star Tracker
  
- **7-Day Trend Chart**
  - Mood vs Stress vs Focus
  - Multi-line area chart with gradients

Interactive Elements:
- Click any mood button → Logged with timestamp
- Click tiles in memory game → Flip to find pairs
- Click activity buttons → Notification of activation

---

### 🎮 Games Module (games.html)
**Cognitive entertainment and training**

Features:
- 9 integrated space-themed games
- Full-screen modal game player
- In-game iframe support
- Crew leaderboard

Games Included:
1. **Pac-Man** (Nebula Consumer) - Arcade maze game
2. **Doodle Jump** (Lunar Bounce) - Vertical platformer
3. **Crossy Road** (Orbital Crossing) - Infinite terrain navigation
4. **Tower Blocks** (Station Constructor) - Stacking puzzle
5. **Chess** (Astra Chess Sim) - Strategic combat
6. **3D Cube** (The Cube) - Spatial reasoning
7. **Rabbit Run** (Lunar Rabbit Run) - Speed evasion
8. **Table Tennis** (Line Tennis Sim) - Sports reflex
9. **Car Driving** (Rover Explorer) - Vehicle simulation

Interactive Elements:
- Click any game card → Opens in modal
- Click **LAUNCH_SIM** or **PLAY_NOW** → Launches game
- Click modal close button (X) → Returns to dashboard

---

### 👨‍🚀 Profile Page (profile.html)
**Astronaut credentials and mission status**

Features:
- Commander profile hero section
- Personal statistics:
  - EVA Hours: 126.4
  - Days in Orbit: 1,284
  - Dockings Led: 17
  - Fitness Score: 92/100
  
- Active Mission Queue (4 missions)
  - ISS-07 Orbital Maintenance (IN PROGRESS)
  - Lunar Gateway Insertion (SCHEDULED)
  - Exobiology Sampling (PENDING)
  - Deep-Space Relay Calibration (QUEUED)
  
- Certification Status (4 certifications)
  - Visual indicators (✓ certified, △ needs recert)
  
- 12-Week Performance Chart
  - Efficiency vs Accuracy vs Sleep Quality

---

### 💭 Memories Module (memories.html)
**Personal archive and family connection**

Features:
- 8 Memory Categories (dynamically generated)
  - Family Photos
  - Video Messages
  - Journal Entries
  - Music Library
  - Timelines
  - Location Memories
  - Mission Highlights
  - Letters from Family
  
- Interactive memory cards
- Hover effects and smooth animations
- Secure communication indicators

Interactive Elements:
- Hover over memory cards → Expand effect
- Click memory card → Shows category activation notification

---

## 🎨 Design System

### Color Palette
- **Primary (Cyan)**: `#22d3ee` - Main accent and focus
- **Success (Green)**: `#22c55e` - Positive indicators
- **Warning (Orange)**: `#f97316` - Caution alerts
- **Error (Red)**: `#ef4444` - System issues
- **Secondary (Violet)**: `#a78bfa` - Secondary UI elements
- **Background**: `#0b0f1a` - Deep space black
- **Text**: `#e2e8f0` - High contrast white

### Typography
- **UI Font**: Inter (400, 600, 700, 800, 900 weights)
- **Data Font**: JetBrains Mono (monospace for telemetry)

### Spacing
- Base unit: 16px
- Card padding: 20px
- Gap between items: 16px or 24px
- Radius: 16px (cards), 10px (buttons)

---

## 🔧 Features & Technology

### Frontend Stack
- **HTML5**: Semantic markup
- **CSS3**: Grid, Flexbox, Animations, Backdrop-filter
- **JavaScript**: Vanilla JS (no frameworks)

### Key Technologies
- **Canvas API**: Real-time chart rendering
- **localStorage**: Data persistence
- **CSS Animations**: Breathing, spectrum, pulse effects
- **CSS Grid**: Responsive layouts
- **Media Queries**: Mobile-responsive design

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## 📱 Responsive Design

- **Desktop (980px+)**: Full 12-column grid, sidebar visible
- **Tablet (620px-980px)**: 6-column grid, compact sidebar
- **Mobile (<620px)**: Stack layout, full-width elements

---

## 💾 Data Storage (localStorage)

The dashboard persists the following data:
```javascript
// Mission start time (persists across sessions)
localStorage.mission_start_time = timestamp

// Current mood logging
localStorage.current_mood = "CALM"
localStorage.mood_timestamp = "2024-05-13T..."

// Game progress (extensible)
// Memory game scores
// Breathing session history
```

---

## 🎯 Interactive Features

### Button Actions
| Button | Action | Location |
|--------|--------|----------|
| AUDIT_LOGS | Shows system status | Dashboard |
| CONNECT_WITH_LOVED_ONES | Navigate to Memories | Dashboard/Wellness |
| Mood buttons (6) | Log mood with timestamp | Wellness |
| Memory tiles | Flip and match pairs | Wellness |
| Game cards | Launch game in modal | Games |
| Memory cards | Show category info | Memories |

### Visual Feedback
- **Buttons**: Opacity change on click, scale transform
- **Cards**: Lift effect on hover (translateY)
- **Active States**: Highlighted in cyan with underline
- **Notifications**: Slide-in toast from top-right

---

## 🎮 Game Integration

Games are loaded via iFrame modal:

```javascript
// Usage
playGame('space games/Chess-Game/index.html')

// File structure
space games/
├── Pac-Man-Game/
├── Doodle-Jump-Game/
├── Crossy-Road-Game/
├── Tower-Blocks/
├── Chess-Game/
├── cube/
├── rabbit_run/
├── table_tanis/
├── blue_box/
└── car_dtiving/
```

---

## 🚨 System Requirements

### Hardware
- Processor: Any modern CPU
- RAM: 512MB minimum
- Storage: ~50MB

### Software
- Browser: Latest version recommended
- JavaScript: Must be enabled
- Cookies: Required for localStorage

---

## 🔐 Privacy & Security

- No external data transmission
- All data stored locally in browser
- localStorage is domain-specific
- No tracking or analytics

---

## 📖 File Structure

```
astra-_astronaut_dashboard/
├── index.html           # Dashboard (main entry point)
├── wellness.html        # Wellness & mindfulness
├── games.html          # Game collection & player
├── profile.html        # Astronaut profile & stats
├── memories.html       # Personal memories & archive
├── css/
│   └── styles.css      # Complete styling system
├── js/
│   ├── app.js          # Shared functionality
│   └── games.js        # Game-specific features
├── assets/
│   └── astronaut-hero.jpg
├── space games/        # Game collection
└── FEATURES.md         # Feature documentation
```

---

## 🎯 Usage Tips

1. **First Time?** Start with the Dashboard to see telemetry
2. **Stress Relief?** Go to Wellness for breathing exercise and games
3. **Gaming?** Visit Games page for full collection
4. **Need Home?** Click Memories page for family connection
5. **Profile?** Check your stats and mission assignments

---

## 🔄 Future Expandability

The dashboard is built for easy expansion:
- Add new wellness activities
- Integrate real mission data
- Add multiplayer game features
- Connect to actual telemetry systems
- Add biometric data integration
- Implement real communication system

---

## 📞 Support

This is a fully self-contained web application. No external dependencies required. All features work offline once loaded.

---

**ASTRA OS V4.2.0_STABLE**  
Mission: ISS-07  
Status: ACTIVE ●

*Neural Command Interface Ready*
