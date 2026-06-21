const PATTERNS = [
  {
    id: "hammer",
    name: "Hammer",
    type: "bullish",
    desc: "A small real body near the top of the price range with a long lower wick (at least 2x the body) and little or no upper wick.",
    draw: (ctx, cx, cy) => {
      // Draw wick
      ctx.strokeStyle = '#00e676';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 20);
      ctx.lineTo(cx, cy + 50);
      ctx.stroke();
      
      // Draw body
      ctx.fillStyle = '#00e676';
      ctx.fillRect(cx - 15, cy - 30, 30, 20);
    }
  },
  {
    id: "shooting_star",
    name: "Shooting Star",
    type: "bearish",
    desc: "A small real body near the bottom of the price range with a long upper wick (at least 2x the body) and little or no lower wick.",
    draw: (ctx, cx, cy) => {
      // Draw wick
      ctx.strokeStyle = '#ff3d71';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 50);
      ctx.lineTo(cx, cy + 20);
      ctx.stroke();
      
      // Draw body
      ctx.fillStyle = '#ff3d71';
      ctx.fillRect(cx - 15, cy + 10, 30, 20);
    }
  },
  {
    id: "doji",
    name: "Doji",
    type: "neutral",
    desc: "A candlestick where the opening and closing prices are virtually equal, representing complete indecision between bulls and bears.",
    draw: (ctx, cx, cy) => {
      // Draw wick
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 45);
      ctx.lineTo(cx, cy + 45);
      ctx.stroke();
      
      // Draw horizontal cross line (body)
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy);
      ctx.lineTo(cx + 15, cy);
      ctx.stroke();
    }
  },
  {
    id: "bullish_engulfing",
    name: "Bullish Engulfing",
    type: "bullish",
    desc: "A two-candle pattern where a small bearish red candle is followed by a much larger bullish green candle that completely overlays or 'engulfs' it.",
    draw: (ctx, cx, cy) => {
      // Left candle (small red)
      ctx.strokeStyle = '#ff3d71';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 25, cy - 25);
      ctx.lineTo(cx - 25, cy + 25);
      ctx.stroke();
      ctx.fillStyle = '#ff3d71';
      ctx.fillRect(cx - 35, cy - 10, 20, 20);
      
      // Right candle (large green engulfing)
      ctx.strokeStyle = '#00e676';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 25, cy - 45);
      ctx.lineTo(cx + 25, cy + 45);
      ctx.stroke();
      ctx.fillStyle = '#00e676';
      ctx.fillRect(cx + 15, cy - 35, 20, 70);
    }
  },
  {
    id: "bearish_engulfing",
    name: "Bearish Engulfing",
    type: "bearish",
    desc: "A two-candle pattern where a small bullish green candle is followed by a much larger bearish red candle that completely overlays or 'engulfs' it.",
    draw: (ctx, cx, cy) => {
      // Left candle (small green)
      ctx.strokeStyle = '#00e676';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 25, cy - 25);
      ctx.lineTo(cx - 25, cy + 25);
      ctx.stroke();
      ctx.fillStyle = '#00e676';
      ctx.fillRect(cx - 35, cy - 10, 20, 20);
      
      // Right candle (large red engulfing)
      ctx.strokeStyle = '#ff3d71';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 25, cy - 45);
      ctx.lineTo(cx + 25, cy + 45);
      ctx.stroke();
      ctx.fillStyle = '#ff3d71';
      ctx.fillRect(cx + 15, cy - 35, 20, 70);
    }
  },
  {
    id: "marubozu_green",
    name: "Bullish Marubozu",
    type: "bullish",
    desc: "A long solid green body with no upper or lower wicks. It shows that buyers controlled the price from the opening bell to the close.",
    draw: (ctx, cx, cy) => {
      ctx.fillStyle = '#00e676';
      ctx.fillRect(cx - 16, cy - 45, 32, 90);
    }
  },
  {
    id: "marubozu_red",
    name: "Bearish Marubozu",
    type: "bearish",
    desc: "A long solid red body with no upper or lower wicks. It shows that sellers controlled the price from the opening bell to the close.",
    draw: (ctx, cx, cy) => {
      ctx.fillStyle = '#ff3d71';
      ctx.fillRect(cx - 16, cy - 45, 32, 90);
    }
  },
  {
    id: "spinning_top",
    name: "Spinning Top",
    type: "neutral",
    desc: "A small real body located vertically in the center, between long and symmetrical upper and lower wicks, illustrating indecision.",
    draw: (ctx, cx, cy) => {
      // Draw wick
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 45);
      ctx.lineTo(cx, cy + 45);
      ctx.stroke();
      
      // Draw body in center
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 12, cy - 10, 24, 20);
    }
  }
];

class CandlestickPatternGame {
  constructor(canvasId, uiCallbacks) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.uiCallbacks = uiCallbacks; // onScoreUpdate, onAnswerRevealed, grantXP
    
    this.score = 0;
    this.total = 0;
    this.currentIdx = 0;
    this.shuffledPatterns = [];
    this.answered = false;
    
    this.init();
  }
  
  init() {
    this.shuffledPatterns = [...PATTERNS].sort(() => Math.random() - 0.5);
    this.score = 0;
    this.total = 0;
    this.currentIdx = 0;
    this.loadNextCard();
  }
  
  loadNextCard() {
    this.answered = false;
    
    if (this.currentIdx >= this.shuffledPatterns.length) {
      // reshuffle
      this.shuffledPatterns = [...PATTERNS].sort(() => Math.random() - 0.5);
      this.currentIdx = 0;
    }
    
    this.currentPattern = this.shuffledPatterns[this.currentIdx];
    this.drawCardPattern();
    
    if (this.uiCallbacks.onNewCard) {
      this.uiCallbacks.onNewCard(this.currentPattern);
    }
  }
  
  drawCardPattern() {
    let w = this.canvas.clientWidth;
    let h = this.canvas.clientHeight;
    this.canvas.width = w;
    this.canvas.height = h;
    
    this.ctx.clearRect(0, 0, w, h);
    
    // Draw background placeholder axes to look grid-like
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(0, h / 2);
    this.ctx.lineTo(w, h / 2);
    this.ctx.moveTo(w / 2, 0);
    this.ctx.lineTo(w / 2, h);
    this.ctx.stroke();
    
    // Call pattern drawing callback
    this.currentPattern.draw(this.ctx, w / 2, h / 2);
  }
  
  makeGuess(guessType) {
    if (this.answered) return;
    this.answered = true;
    
    this.total++;
    let isCorrect = this.currentPattern.type === guessType;
    if (isCorrect) {
      this.score++;
    }
    
    if (this.uiCallbacks.onAnswerRevealed) {
      this.uiCallbacks.onAnswerRevealed(isCorrect, this.currentPattern.type, this.currentPattern.desc, this.score, this.total);
    }
    
    this.currentIdx++;
  }
}
