# ASTRA - Astronaut Dashboard Features

## ✨ Fully Functional Features

### 🏠 Dashboard (index.html)
- **Live UTC Clock**: Real-time UTC timestamp display with live updates
- **Mission Timer**: Continuously tracking T+ mission time (starting at T+72h)
- **Neural Telemetry**: Animated spectrum visualization with random height bars
- **Voice Spectrum**: Radial spectrum animation visualizing audio data
- **Emotional State Charts**: Real-time line charts tracking Stress, Calm, and Fatigue levels
- **Interactive Buttons**:
  - **AUDIT_LOGS**: Shows system status notification
  - **CONNECT_WITH_LOVED_ONES**: Navigates to Memories page
- **Progress Bars**: Visual indicators for Neural Stability (94.2%) and O2 Reserves (87%)
- **Responsive Grid Layout**: 12-column adaptive grid system

### 💚 Wellness Module (wellness.html)
- **Guided Breathing Exercise**: 
  - Interactive breathing circle with pacing (Inhale→Hold→Exhale→Hold)
  - 4-second intervals for each phase matching Box Breathing technique
  - Smooth scale animations synchronized with breathing phases
  
- **Cosmic Memory Match Game**:
  - 16 tiles with 8 matching pairs (🚀🌕🛰️👨‍🚀⭐🪐☄️🌌)
  - Flip tiles to find matches
  - Score tracking (8/8 pairs)
  - Completion notification with celebration emoji
  
- **Mood Logging System**:
  - 6 mood categories (CALM, FOCUSED, TIRED, STRESSED, ANXIOUS, HAPPY)
  - Active state highlighting
  - localStorage persistence
  - Timestamp recording
  
- **Wellness Activities**:
  - Zero-G Meditation
  - Solar Soundscape
  - Mission Journal
  - Orbit Puzzle
  - Star Tracker
  - Connect with Loved Ones (bypassed as requested)

- **7-Day Mood/Stress Chart**: Multi-line chart tracking mood, focus, and stress trends

### 🎮 Games Module (games.html)
- **Game Modal System**: Full-screen iframe player for games
- **Modal Controls**:
  - Launch button to open games in modal
  - Close button to exit games
  - Responsive fullscreen layout
  
- **Integrated Games** (links to space games folder):
  - Pac-Man (Nebula Consumer)
  - Doodle Jump (Lunar Bounce)
  - Crossy Road (Orbital Crossing)
  - Tower Blocks (Station Constructor)
  - Chess (Astra Chess Sim)
  - 3D Cube (The Cube)
  - Rabbit Run (Lunar Rabbit Run)
  - Table Tennis (Line Tennis Sim)
  - Car Driving (Rover Explorer)
  - Red vs Blue (Blue Box)
  
- **Leaderboard System**: Global crew rankings

### 👨‍🚀 Profile Page (profile.html)
- **Commander Profile Section**:
  - Avatar with border
  - Name, Callsign, Service time display
  - Mission stats and certifications badges
  
- **Mission Statistics**:
  - EVA Hours (126.4)
  - Days in Orbit (1284)
  - Dockings Led (17)
  - Fitness Score (92/100)
  
- **Assigned Missions**:
  - ISS-07 Orbital Maintenance (IN PROGRESS)
  - Lunar Gateway Insertion (SCHEDULED)
  - Exobiology Sample (PENDING)
  - Deep-Space Relay (QUEUED)
  
- **Certifications List**:
  - EVA Suit Ops (Level 5 - CERTIFIED)
  - Docking Procedures (Level 5 - CERTIFIED)
  - Medical First Responder (Level 4 - CERTIFIED)
  - Lunar Landing (RECERT REQUIRED)
  
- **12-Week Performance Chart**: Efficiency, Accuracy, and Sleep Quality metrics

### 💭 Memories Module (memories.html)
- **Memory Grid System**: Interactive card layout for personal memories
- **Memory Categories** (dynamically generated):
  - Family Photos
  - Video Messages
  - Journal Entries
  - Music Library
  - Timelines
  - Location Memories
  - Mission Highlights
  - Letters from Family
  
- **Interactive Cards**: Hover effects with notifications on click
- **Secure Communication Link**: Encryption and storage indicators

## 🔧 Technical Features

### Navigation System
- **Active Tab Highlighting**: Current page indicated in navbar and sidebar
- **Persistent Navigation**: Easy switching between all modules
- **Responsive Design**: Mobile-friendly layout

### Data Persistence (localStorage)
- **Mission Start Time**: Preserved across sessions
- **Current Mood**: Last logged mood persists
- **Mood Timestamp**: Records when mood was logged

### Notification System
- **Toast Notifications**: Slide-in from top-right
- **Auto-dismiss**: 3-second default timeout
- **Custom Messages**: Adjustable duration

### Chart Rendering
- **Canvas-based Charts**: High-performance SVG/Canvas rendering
- **Multiple Data Series**: Support for multi-line charts
- **Animated Grid**: Background grid lines with 4 horizontal divisions
- **Gradient Fills**: Smooth color transitions
- **Responsive Scaling**: Adapts to window resize

### Interactive Elements
- **Button Effects**: Pulse animation on click
- **Hover States**: Smooth transitions and color changes
- **Breathing Animation**: Scale transformations synchronized with timing
- **Spectrum Visualization**: Continuous random height generation

## 🎨 Design Features
- **Sci-Fi Theme**: Corporate space station aesthetic
- **Color Scheme**:
  - Primary: Cyan (#22d3ee)
  - Success: Green (#22c55e)
  - Warning: Orange (#f97316)
  - Error: Red (#ef4444)
  - Secondary: Violet (#a78bfa)
  
- **Typography**: Inter font for UI, JetBrains Mono for data
- **Spacing**: 16px base unit grid system
- **Border Radius**: 16px cards, 10px buttons
- **Backdrop Blur**: Modern glassmorphism effects

## 📱 Responsive Breakpoints
- Desktop: Full 12-column grid
- Tablet (max-width: 980px): 6-column grid with hidden sidebar labels
- Mobile: Stack layout

## 🎯 User Experience
- **Immediate Feedback**: All buttons provide visual/audio feedback
- **Status Indicators**: Real-time system status in navbar and footer
- **Accessible Colors**: High contrast text on dark backgrounds
- **Consistent Theming**: Unified design language across all pages

## 🚀 Space Games Integration
All games link to the `space games/` folder:
- Direct iFrame loading
- Modal full-screen display
- Easy navigation back to dashboard
- Game-specific instructions

## 📊 Data Visualization
- Real-time telemetry spectrum
- Biometric trend charts
- Performance metrics with progress bars
- Status indicators with color coding

---

**System Status**: ASTRA_OS V4.2.0_STABLE  
**Mission**: ISS-07  
**Status**: ACTIVE ●
