# ECHOES – An Interactive Journey Through Memory

A poetic, immersive experience built with Three.js, where players traverse shifting memories to rediscover forgotten moments and accept what time has changed.

![ECHOES](https://img.shields.io/badge/Three.js-Interactive-blue)
![Status](https://img.shields.io/badge/Status-Complete-green)

---

## 🌟 Core Concept

ECHOES is a meditative exploration through five surreal memory spaces, each symbolizing a layer of the mind — **nostalgia**, **denial**, **longing**, **acceptance**, and **release**. Through cursor-guided movement and moments of stillness, players navigate an emotional journey of remembrance and letting go.

---

## 🎭 The Journey

### **Phase 1 – Nostalgia**
*"It used to be brighter here."*
*"Do you remember the sound of rain on glass?"*

Explore a soft golden space filled with floating photo fragments and faint laughter. Touching each fragment restores its color briefly before it fades again — a reminder that some memories brighten when we revisit them, but never stay as vivid as they once were.

**Mechanics:**
- 20 floating photo fragments in grayscale
- Move near fragments to restore their color temporarily
- Colors fade back after a few seconds
- Advance when 10+ fragments have been touched

---

### **Phase 2 – Denial**
*"Not everything can be the same forever."*

A looping corridor of mirrored walls. Every turn leads back to the start. The harder you try to escape, the more trapped you become. Only by standing still for a moment does a hidden doorway appear — acceptance is the only way forward.

**Mechanics:**
- Infinite looping corridor with reflective walls
- Movement creates the illusion of progress
- Standing still for 3 seconds reveals a glowing portal
- Automatic progression through the portal

---

### **Phase 3 – Longing**
*"You reach for what's gone… and it echoes back."*

A vast, quiet field under a twilight sky. Faint voices call from afar, represented by glowing echoes. Chasing them causes them to scatter like startled birds. Pausing lets them approach, circling you gently before being absorbed — a metaphor for how we must let memories come to us rather than desperately grasping for them.

**Mechanics:**
- 5 glowing echo entities around the field
- Echoes scatter when you chase them
- Standing still makes echoes approach in circular patterns
- Each echo absorbed brings you closer to completion
- Advance when all echoes have been collected

---

### **Phase 4 – Acceptance**
*"Maybe remembering is enough."*

A frozen lake reflects the player's form. Walking across the ice, it slowly melts into gentle ripples of light. At the center, a floating music box plays a calm melody, representing peace with the past.

**Mechanics:**
- Frozen lake with 100 ice tiles
- Ice tiles melt as you walk near them, creating ripple effects
- Rotating music box at the center emits a soft glow
- Reach the center to complete this phase

---

### **Phase 5 – Release**
*"You can let go now."*
*"The echoes will stay."*

The world dissolves into floating particles. The player's sphere expands into a soft white glow that drifts upward. Final messages fade in:
- **"Memories don't fade. They transform."**
- **"And so do you."**

**Mechanics:**
- 200 dissolving white particles fill the space
- Player sphere slowly expands and glows brighter
- Scene gradually fades to pure white
- Final poetic messages appear

---

## 🎨 Aesthetic

- **Visual Style:** Transparent glass landscapes, slow-moving fog, soft particles
- **Color Palette:** Soft blue-gray transitioning to warm white across the journey
- **Lighting:** Ambient with subtle lens flares and glowing particles
- **Atmosphere:** Meditative, dreamlike, emotional

**Color Progression:**
1. **Nostalgia:** Golden (#D4AF37)
2. **Denial:** Blue-gray (#6B7AA1)
3. **Longing:** Twilight blue (#4A5F7F)
4. **Acceptance:** Ice blue (#8EB8D1)
5. **Release:** Warm white (#F5F5F5 → #FFFFFF)

---

## 🎮 Interaction

### Controls
- **Mouse/Cursor Movement:** Guide the player sphere through space
- **Standing Still:** Trigger special events (Phase 2 & 3)
- **Proximity:** Interact with objects by moving near them

### Mechanics
- Objects glow faintly when approached
- Standing still for 3 seconds triggers memory playback
- Touching specific fragments advances the phase
- Smooth, meditative movement with no sudden actions

---

## 🎵 Themes

- **Memory and Impermanence:** How memories change and fade with time
- **Letting Go:** The necessity of releasing what cannot be held
- **Emotional Reconciliation:** Making peace with the past
- **The Beauty of Transience:** Finding meaning in what doesn't last

---

## 🛠️ Technical Details

### Built With
- **Three.js (r128)** - 3D graphics and rendering
- **Vanilla JavaScript** - Core logic and interactions
- **CSS3** - UI overlays and text animations

### Architecture
```
app.js
├── Phase Management System
│   ├── Phase initialization and cleanup
│   ├── Transition logic
│   └── Phase-specific update loops
├── Player System
│   ├── Sphere creation with glow
│   ├── Cursor-based movement
│   └── Stillness detection
├── Interaction System
│   ├── Proximity detection
│   ├── Color restoration (Phase 1)
│   ├── Echo behavior (Phase 3)
│   └── Ice melting (Phase 4)
└── Particle System
    ├── Ambient particles
    ├── Effect particles (sparkles, ripples)
    └── Dissolve particles (Phase 5)
```

### Key Features
- **Phase-based progression:** Each phase is completely self-contained
- **Memory-efficient cleanup:** Proper disposal of geometries and materials
- **Smooth transitions:** Fade effects between phases
- **Responsive design:** Adapts to different screen sizes
- **Mobile support:** Touch event handling

---

## 🚀 Getting Started

### Installation
1. Clone this repository
2. Open `index.html` in a modern web browser
3. No build process required!

### Requirements
- Modern web browser with WebGL support
- JavaScript enabled
- Recommended: Desktop or tablet for best experience

---

## 📖 How to Experience ECHOES

1. **Begin** by moving your cursor to explore the golden memory space
2. **Touch** the floating fragments to bring back their color
3. **Stand still** when you feel trapped, and a way forward will appear
4. **Pause** to let the echoes approach rather than chasing them
5. **Walk** across the frozen lake and watch it transform
6. **Let go** as the world dissolves into light

*The journey takes approximately 5-10 minutes.*

---

## 🎯 Future Enhancements (Optional)

- [ ] Add ambient soundtrack (A Winged Victory for the Sullen-inspired)
- [ ] Implement WebGL lens flare effects
- [ ] Add more sophisticated glass/reflection materials
- [ ] Create sound effects for each interaction
- [ ] Add optional narration
- [ ] Implement save/resume functionality
- [ ] Add accessibility options (high contrast mode, reduced motion)

---

## 📝 Credits

**Concept & Design:** ECHOES - An Interactive Journey Through Memory
**Development:** Three.js Interactive Experience
**Inspiration:** Meditative exploration games, memory studies, poetry

---

## 📄 License

This project is open source and available for educational and personal use.

---

## 🌊 "Memories don't fade. They transform. And so do you."

---

**Made with ♡ and Three.js**
