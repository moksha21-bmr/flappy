# 🎮 Flappy Friend — Setup Guide

## 📁 Project Structure

```
flappy-friend/
├── index.html        ← Main game file
├── style.css         ← All styles & animations
├── game.js           ← Game logic
├── assets/           ← PUT YOUR FILES HERE
│   ├── friend.png    ← Your friend's face image
│   ├── song.mp3      ← Background music (loops during game)
│   ├── gameover.mp3  ← Audio played after game over
│   ├── click.mp3     ← (optional) button click sound
│   └── flap.mp3      ← (optional) flap sound
└── README.md
```

---

## 🖼️ Adding Your Assets

1. Open the `assets/` folder
2. Add the files with **EXACTLY** these names:
   - `friend.png`  → Your friend's face photo (square crop works best!)
   - `song.mp3`    → Background music that plays during the game
   - `gameover.mp3` → Funny audio that plays when you die
   - `click.mp3`   → (Optional) Button click sound
   - `flap.mp3`    → (Optional) Flap sound effect

> **Tip:** If you don't add click.mp3 or flap.mp3, the game uses built-in beep sounds automatically!

---

## 🚀 Running in VS Code — Step by Step

### Step 1: Install VS Code
- Download from: https://code.visualstudio.com/
- Install and open it

### Step 2: Install Live Server Extension
1. Open VS Code
2. Press `Ctrl + Shift + X` (opens Extensions panel)
3. Search for **"Live Server"** by Ritwick Dey
4. Click **Install**

### Step 3: Open the Project Folder
1. In VS Code, go to **File → Open Folder**
2. Select your `flappy-friend` folder
3. Click **Open**

### Step 4: Add Your Assets
- In the VS Code file explorer on the left, open the `assets` folder
- Drag and drop your files in:
  - Your friend's photo → rename to `friend.png`
  - Your song → rename to `song.mp3`
  - Your game over audio → rename to `gameover.mp3`

### Step 5: Launch the Game!
1. Right-click on `index.html` in the file explorer
2. Select **"Open with Live Server"**
3. Your browser will open automatically at `http://127.0.0.1:5500`
4. 🎮 Game is running!

> **Important:** You MUST use Live Server (not just double-clicking the HTML file) because audio files need a local server to load properly in modern browsers!

---

## 🎮 How to Play

| Action | Control |
|--------|---------|
| Flap / Jump | `SPACE`, `↑ Arrow`, or **Click/Tap** anywhere on canvas |
| Pause | `ESC` or click the ⏸ button |
| Resume | Click ▶ RESUME button |
| Restart | Click 🔁 button anytime |

---

## 🎨 Customizing

### Change pipe gap (easier/harder):
In `game.js`, find:
```js
const PIPE_GAP = 170;
```
- Increase number → easier
- Decrease number → harder

### Change game speed:
```js
const PIPE_SPEED = 3;
```

### Change gravity:
```js
const GRAVITY = 0.45;
```

### Change jump strength:
```js
const JUMP_VEL = -9;
```
(More negative = jumps higher)

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| No music / sounds | Make sure you're using Live Server, not opening the file directly |
| Friend image not showing | Check the file is named exactly `friend.png` in the `assets/` folder |
| Game over audio not playing | Make sure `gameover.mp3` is in `assets/` folder |
| Browser blocks autoplay | Click anywhere on the page first, then it will work |

---

## 🎉 Have Fun!

Challenge your friend to beat your high score! 🏆
