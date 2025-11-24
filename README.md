# 🎴 Get Eleven Solitaire - Multiplayer Web Edition

A fun, competitive web-based solitaire game where you race against friends or AI to clear all cards!

## 🎮 Game Modes

### 1. Single Player
Practice your skills and beat your own high score!

### 2. VS Computer 🤖
Race against an AI opponent with THREE difficulty levels:

#### 😊 Easy Mode
- AI moves every 4-7 seconds
- Relaxed pace, perfect for beginners
- Great for learning strategies

#### 😐 Medium Mode  
- AI moves every 2-5 seconds
- Balanced challenge
- Default difficulty

#### 😈 Hard Mode
- AI moves every 1-3 seconds
- Fast and aggressive
- Ultimate challenge!

**AI Features:**
- Finds optimal card combinations
- Prioritizes larger groups for more points
- Uses bonus cards strategically
- Adapts based on difficulty level

### 3. Multiplayer Online 🌐
Play with friends in real-time!
- Create or join rooms with custom codes
- See opponent's progress live
- First to clear all cards wins!

## 🚀 Quick Start

### Option 1: Play Locally (No Server)
Just open `index.html` in your browser!
- Single Player works immediately
- VS AI works immediately
- Multiplayer requires server (see below)

### Option 2: Run Multiplayer Server

1. **Install Node.js** (if you don't have it)
   Download from: https://nodejs.org

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open in browser:**
   ```
   http://localhost:3000
   ```

5. **Play with friends:**
   - Share the URL with friends on your local network
   - Or use port forwarding/ngrok for internet play

## 📖 How to Play

### Objective
Remove all cards from the pyramid by making groups that sum to exactly **11**.

### Card Values
- **1-10**: Face value
- **Jack (shown as 11)**: Value of 11

### Rules
1. **Select cards** by clicking them (they turn yellow)
2. **Only available cards** (with green dot) can be selected
3. **Click REMOVE** when your selection sums to 11
4. **Draw cards** from the deck to the waste pile
5. **Earn bonus cards** every 5 successful removals
6. **Use bonus cards** to remove any single card
7. **Beat the timer** (3 minutes) or your opponent!

### Example Combinations
- **11** (Jack alone)
- **1 + 10**
- **2 + 9**
- **3 + 8**
- **4 + 7**
- **5 + 6**
- **1 + 2 + 8**
- **2 + 4 + 5**
- **1 + 3 + 7**

## 🎯 Game Features

### Visual Feedback
- ✅ **Green dots** = Available cards
- 🟡 **Yellow border** = Selected cards
- 📊 **Live progress bars** for both players
- ⏰ **Timer** with warning at 30 seconds
- 🌟 **Bonus card counter**

### Scoring System
```
Points = Number of cards removed × 10
```

### Combo System
Make 5 successful removals in a row to earn a ⭐ **BONUS CARD**!

### Strategy Tips
1. **Clear from the top** - Expose more cards
2. **Go for larger groups** - More points!
3. **Save bonus cards** - Use when stuck
4. **Watch opponent's progress** - Stay ahead!
5. **Build combos** - Earn bonus cards

## 🛠️ Technical Details

### Files Structure
```
web_game/
├── index.html          # Main game interface
├── game.js             # Game logic & AI
├── server.js           # Multiplayer server
├── package.json        # Dependencies
└── README.md          # This file
```

### Technologies Used
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Backend**: Node.js, Express
- **Real-time**: Socket.IO
- **AI**: Heuristic algorithm

### AI Algorithm
The computer opponent uses a smart heuristic:
1. Finds all possible combinations that sum to 11
2. Prioritizes larger groups (more points)
3. Uses bonus cards when no moves available
4. Makes decisions every 2-5 seconds for natural gameplay

## 🌐 Hosting for Online Play

### Option 1: Local Network
1. Find your computer's IP address:
   - Windows: `ipconfig` in Command Prompt
   - Mac/Linux: `ifconfig` in Terminal
2. Friends connect to: `http://YOUR_IP:3000`

### Option 2: ngrok (Internet Play)
1. Install ngrok: https://ngrok.com
2. Start your server: `npm start`
3. In another terminal: `ngrok http 3000`
4. Share the ngrok URL with friends!

### Option 3: Deploy to Cloud
Deploy to:
- **Heroku** (free tier available)
- **Render**
- **Railway**
- **Vercel** (with serverless functions)

## 🎨 Customization

### Change Timer
In `game.js`, modify:
```javascript
timeRemaining: 180  // Change to desired seconds
```

### Adjust AI Difficulty
In `game.js`, find `initAI()`:
```javascript
// Faster AI (harder):
2000 + Math.random() * 1000  // 2-3 seconds

// Slower AI (easier):
3000 + Math.random() * 4000  // 3-7 seconds
```

### Change Colors
Edit the CSS in `index.html` - all colors are at the top!

### Modify Pyramid Size
In `game.js`, find `setupPyramid()`:
```javascript
for (let row = 0; row < 7; row++)  // Change 7 to desired rows
```

## 🐛 Troubleshooting

### Multiplayer not working?
- Make sure Node.js is installed
- Run `npm install` first
- Check if port 3000 is available
- Disable firewall for local network play

### AI too fast/slow?
- Adjust timing in `initAI()` function
- Modify `makeAIMove()` complexity

### Performance issues?
- Close other browser tabs
- Try a different browser (Chrome recommended)
- Reduce pyramid size for slower devices

## 📱 Mobile Support
The game is responsive and works on:
- Desktop browsers
- Tablets
- Mobile phones (landscape recommended)

## 🎯 Future Enhancements Ideas
- [ ] Tournament mode
- [ ] Leaderboards
- [ ] Different difficulty levels
- [ ] Power-ups and special cards
- [ ] Sound effects and music
- [ ] Replay system
- [ ] Chat feature in multiplayer
- [ ] Custom themes

## 📄 License
Free to use and modify for personal or educational purposes!

## 🙏 Credits
Game concept inspired by Webkinz's "Get Eleven Solitaire"

---

**Have fun racing your friends! 🎉**

If you enjoy the game, consider adding more features or sharing it with others!
