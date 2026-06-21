class TradingSimulator {
  constructor(canvasId, uiCallbacks) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.uiCallbacks = uiCallbacks; // callback functions like onTradeClosed, onPriceUpdate, onBalanceUpdate
    
    // Core Simulator State
    this.scenario = 'bull';
    this.price = 100.00;
    this.candles = [];
    this.maxCandles = 60;
    this.currentLiveTicks = 0;
    this.ticksPerCandle = 10; // how many price ticks form one candle
    this.tickInterval = null;
    this.speed = 1; // 1x, 2x, 5x, 0 (paused)
    
    // Technical Indicator settings
    this.showSMA = true;
    this.showEMA = false;
    this.showRSI = true;
    
    // Chart Drawing State
    this.candleWidth = 12;
    this.candleGap = 4;
    this.paddingRight = 60;
    this.paddingLeft = 10;
    this.paddingTop = 30;
    this.paddingBottom = 40;
    
    // Technical Analysis Drawing Tool
    this.drawingMode = 'none'; // 'horizontal_line', 'none'
    this.horizontalLines = []; // array of prices
    
    // Interactive Draggers for SL/TP of active position
    this.hoveredDragger = null; // 'sl' or 'tp'
    this.draggingDragger = null; // 'sl' or 'tp'
    
    // Scenario-specific momentum variables
    this.scenarioTrend = 0.05; // base upward trend
    this.volatility = 0.3; // noise size
    this.newsStage = 0; // for news events
    this.flashCrashStage = 0; // for flash crash events
    
    this.initEvents();
    this.reset();
  }
  
  reset() {
    this.price = this.getStartingPrice();
    this.candles = [];
    this.currentLiveTicks = 0;
    this.newsStage = 0;
    this.flashCrashStage = 0;
    this.horizontalLines = [];
    
    // Generate historical candles
    let tempPrice = this.price - (this.maxCandles * this.scenarioTrend * 3);
    for (let i = 0; i < this.maxCandles; i++) {
      let open = tempPrice;
      let close = open + (Math.random() - 0.5 + this.scenarioTrend) * open * this.volatility * 0.02;
      let high = Math.max(open, close) + Math.random() * open * this.volatility * 0.01;
      let low = Math.min(open, close) - Math.random() * open * this.volatility * 0.01;
      
      this.candles.push({ open, high, low, close });
      tempPrice = close;
    }
    
    this.price = this.candles[this.candles.length - 1].close;
    this.startLiveCandle();
    
    this.draw();
  }
  
  getStartingPrice() {
    switch (this.scenario) {
      case 'flash_crash': return 150.00;
      case 'news_event': return 80.00;
      case 'range': return 100.00;
      default: return 100.00;
    }
  }
  
  setScenario(scenarioName) {
    this.scenario = scenarioName;
    
    // Configure scenario drift and volatility
    switch(scenarioName) {
      case 'bull':
        this.scenarioTrend = 0.06;
        this.volatility = 0.25;
        break;
      case 'bear':
        this.scenarioTrend = -0.06;
        this.volatility = 0.25;
        break;
      case 'range':
        this.scenarioTrend = 0;
        this.volatility = 0.15;
        break;
      case 'high_vol':
        this.scenarioTrend = 0.01;
        this.volatility = 0.65;
        break;
      case 'low_vol':
        this.scenarioTrend = 0.005;
        this.volatility = 0.08;
        break;
      case 'news_event':
        this.scenarioTrend = 0.01;
        this.volatility = 0.25;
        this.newsStage = 1; // start cycle
        break;
      case 'flash_crash':
        this.scenarioTrend = -0.01;
        this.volatility = 0.25;
        this.flashCrashStage = 1; // start cycle
        break;
    }
    this.reset();
  }
  
  startLiveCandle() {
    let lastClose = this.candles[this.candles.length - 1].close;
    this.currentCandle = {
      open: lastClose,
      high: lastClose,
      low: lastClose,
      close: lastClose
    };
    this.currentLiveTicks = 0;
  }
  
  start() {
    if (this.tickInterval) clearInterval(this.tickInterval);
    
    const tickTime = 200 / this.speed;
    this.tickInterval = setInterval(() => {
      this.tick();
    }, tickTime);
  }
  
  pause() {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
  }
  
  setSpeed(speedMultiplier) {
    this.speed = speedMultiplier;
    if (speedMultiplier === 0) {
      this.pause();
    } else {
      this.start();
    }
  }
  
  tick() {
    // Generate next price point
    let drift = this.scenarioTrend * 0.02 * this.price;
    let noise = (Math.random() - 0.5) * this.volatility * 0.25 * this.price * 0.1;
    
    // Scenario adjustments
    if (this.scenario === 'range') {
      // Pull price back to center if it deviates too much
      let center = 100.00;
      let deviation = this.price - center;
      drift -= deviation * 0.02; // elastic force
    } else if (this.scenario === 'news_event') {
      if (this.newsStage > 0 && this.newsStage < 15) {
        // Prepare for news
        this.newsStage++;
      } else if (this.newsStage >= 15 && this.newsStage < 18) {
        // Boom! News release positive spike
        drift = this.price * 0.08; 
        noise = (Math.random() - 0.2) * this.price * 0.03;
        this.newsStage++;
      } else if (this.newsStage >= 18 && this.newsStage < 30) {
        // High volatility aftermath
        drift = -this.price * 0.01;
        noise = (Math.random() - 0.5) * this.price * 0.04;
        this.newsStage++;
      } else if (this.newsStage >= 30) {
        // Reset news stage cycle
        this.newsStage = 1;
      }
    } else if (this.scenario === 'flash_crash') {
      if (this.flashCrashStage > 0 && this.flashCrashStage < 20) {
        this.flashCrashStage++;
      } else if (this.flashCrashStage >= 20 && this.flashCrashStage < 23) {
        // Flash crash down spike!
        drift = -this.price * 0.12; 
        noise = (Math.random() - 0.8) * this.price * 0.02;
        this.flashCrashStage++;
      } else if (this.flashCrashStage >= 23 && this.flashCrashStage < 28) {
        // Sharp bounce recovery
        drift = this.price * 0.07;
        noise = (Math.random() - 0.3) * this.price * 0.01;
        this.flashCrashStage++;
      } else if (this.flashCrashStage >= 28) {
        // Cool down
        this.flashCrashStage = 1;
      }
    }
    
    let change = drift + noise;
    this.price += change;
    if (this.price < 1) this.price = 1; // prevent negative prices
    
    // Update live candle
    this.currentCandle.close = this.price;
    if (this.price > this.currentCandle.high) this.currentCandle.high = this.price;
    if (this.price < this.currentCandle.low) this.currentCandle.low = this.price;
    
    this.currentLiveTicks++;
    
    // Check active positions SL/TP and liquidations
    this.checkPositions();
    
    // Inform UI of price update
    if (this.uiCallbacks.onPriceUpdate) {
      let percentChange = (change / (this.price - change)) * 100;
      this.uiCallbacks.onPriceUpdate(this.price, percentChange);
    }
    
    // Close candle if tick threshold met
    if (this.currentLiveTicks >= this.ticksPerCandle) {
      this.candles.push(Object.assign({}, this.currentCandle));
      if (this.candles.length > this.maxCandles) {
        this.candles.shift();
      }
      this.startLiveCandle();
    }
    
    this.draw();
  }
  
  checkPositions() {
    if (this.uiCallbacks.checkPositionsTrigger) {
      this.uiCallbacks.checkPositionsTrigger(this.price);
    }
  }
  
  // TECHNICAL INDICATORS CALCULATIONS
  getSMA(period) {
    let sma = [];
    for (let i = 0; i < this.candles.length; i++) {
      if (i < period - 1) {
        sma.push(null);
      } else {
        let sum = 0;
        for (let j = 0; j < period; j++) {
          sum += this.candles[i - j].close;
        }
        sma.push(sum / period);
      }
    }
    return sma;
  }
  
  getEMA(period) {
    let ema = [];
    let k = 2 / (period + 1);
    let prevEma = null;
    
    for (let i = 0; i < this.candles.length; i++) {
      if (i < period - 1) {
        ema.push(null);
      } else if (i === period - 1) {
        // simple average to start
        let sum = 0;
        for (let j = 0; j < period; j++) {
          sum += this.candles[i - j].close;
        }
        prevEma = sum / period;
        ema.push(prevEma);
      } else {
        let currentEma = this.candles[i].close * k + prevEma * (1 - k);
        ema.push(currentEma);
        prevEma = currentEma;
      }
    }
    return ema;
  }
  
  getRSI(period = 14) {
    let rsi = [];
    let gains = [];
    let losses = [];
    
    for (let i = 1; i < this.candles.length; i++) {
      let diff = this.candles[i].close - this.candles[i - 1].close;
      gains.push(diff > 0 ? diff : 0);
      losses.push(diff < 0 ? -diff : 0);
    }
    
    for (let i = 0; i < this.candles.length; i++) {
      if (i < period) {
        rsi.push(null);
      } else if (i === period) {
        let avgGain = gains.slice(0, period).reduce((a,b)=>a+b, 0) / period;
        let avgLoss = losses.slice(0, period).reduce((a,b)=>a+b, 0) / period;
        let rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi.push(100 - (100 / (1 + rs)));
      } else {
        // Wilder's smoothing technique
        let idx = i - 1; // map to gains/losses offset by 1
        let prevRsiIndex = i - 1;
        
        let avgGain = (rsi[prevRsiIndex] !== null) 
          ? (rsi[prevRsiIndex]) // approximate smoothing
          : 50; 
        
        // Custom calculation for accurate RSI array
        let sumGain = 0;
        let sumLoss = 0;
        for (let j = i - period; j < i; j++) {
          let diff = this.candles[j].close - this.candles[j-1].close;
          if (diff > 0) sumGain += diff;
          else sumLoss += -diff;
        }
        let rs = sumLoss === 0 ? 100 : sumGain / sumLoss;
        rsi.push(100 - (100 / (1 + rs)));
      }
    }
    return rsi;
  }
  
  // CANVAS DRAWING LOGIC
  draw() {
    let width = this.canvas.clientWidth;
    let height = this.canvas.clientHeight;
    this.canvas.width = width;
    this.canvas.height = height;
    
    this.ctx.clearRect(0, 0, width, height);
    
    // Split height if RSI is enabled
    let mainHeight = height;
    let rsiHeight = 0;
    if (this.showRSI) {
      rsiHeight = 100;
      mainHeight = height - rsiHeight - 15;
    }
    
    // Draw grid background on main chart
    this.drawGrid(0, 0, width - this.paddingRight, mainHeight);
    
    // Find min and max price inside visible candles to scale chart
    let visibleCandles = [...this.candles, this.currentCandle];
    let minPrice = Infinity;
    let maxPrice = -Infinity;
    
    for (let c of visibleCandles) {
      if (c.low < minPrice) minPrice = c.low;
      if (c.high > maxPrice) maxPrice = c.high;
    }
    
    // Add margin to scale
    let pricePadding = (maxPrice - minPrice) * 0.1;
    if (pricePadding === 0) pricePadding = 1.0;
    minPrice -= pricePadding;
    maxPrice += pricePadding;
    
    this.minPrice = minPrice;
    this.maxPrice = maxPrice;
    
    const getX = (index) => {
      return this.paddingLeft + index * (this.candleWidth + this.candleGap);
    };
    
    const getY = (priceVal) => {
      let pct = (priceVal - minPrice) / (maxPrice - minPrice);
      return mainHeight - this.paddingBottom + pct * (this.paddingTop + this.paddingBottom - mainHeight);
    };
    
    // Draw candlestick pattern indicators
    this.drawCandles(visibleCandles, getX, getY);
    
    // Draw technical indicators
    if (this.showSMA) this.drawIndicatorLine(this.getSMA(20), '#00c8ff', getX, getY);
    if (this.showEMA) this.drawIndicatorLine(this.getEMA(9), '#b54cff', getX, getY);
    
    // Draw technical drawing tools (Horizontal Lines)
    this.drawHorizontalLines(getY, width - this.paddingRight);
    
    // Draw Active Orders (TP, SL, Entry)
    this.drawActiveOrders(getY, width - this.paddingRight);
    
    // Draw current price line
    this.drawPriceLine(this.price, getY, width - this.paddingRight);
    
    // Draw axis ticks and labels
    this.drawPriceScale(minPrice, maxPrice, getY, width);
    
    // Draw RSI pane if toggled
    if (this.showRSI) {
      this.drawRSIPane(visibleCandles, mainHeight + 15, width, rsiHeight, getX);
    }
  }
  
  drawGrid(x, y, w, h) {
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    this.ctx.lineWidth = 1;
    
    // Vertical gridlines
    let stepsX = 8;
    for (let i = 1; i < stepsX; i++) {
      let gridX = x + (w / stepsX) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(gridX, y);
      this.ctx.lineTo(gridX, y + h);
      this.ctx.stroke();
    }
    
    // Horizontal gridlines
    let stepsY = 6;
    for (let i = 1; i < stepsY; i++) {
      let gridY = y + (h / stepsY) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(x, gridY);
      this.ctx.lineTo(x + w, gridY);
      this.ctx.stroke();
    }
  }
  
  drawCandles(visibleCandles, getX, getY) {
    for (let i = 0; i < visibleCandles.length; i++) {
      let c = visibleCandles[i];
      let cx = getX(i) + this.candleWidth / 2;
      let oY = getY(c.open);
      let cY = getY(c.close);
      let hY = getY(c.high);
      let lY = getY(c.low);
      
      let isBullish = c.close >= c.open;
      let themeColor = isBullish ? '#00e676' : '#ff3d71';
      
      this.ctx.strokeStyle = themeColor;
      this.ctx.lineWidth = 1.5;
      
      // Draw wick
      this.ctx.beginPath();
      this.ctx.moveTo(cx, hY);
      this.ctx.lineTo(cx, lY);
      this.ctx.stroke();
      
      // Draw body
      this.ctx.fillStyle = isBullish ? '#00e676' : '#ff3d71';
      let bodyHeight = Math.abs(cY - oY);
      if (bodyHeight < 1) bodyHeight = 1; // ensure always visible
      
      this.ctx.fillRect(
        getX(i),
        Math.min(oY, cY),
        this.candleWidth,
        bodyHeight
      );
    }
  }
  
  drawIndicatorLine(values, color, getX, getY) {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 1.8;
    this.ctx.beginPath();
    
    let firstPoint = true;
    for (let i = 0; i < values.length; i++) {
      let val = values[i];
      if (val === null) continue;
      
      let cx = getX(i) + this.candleWidth / 2;
      let cy = getY(val);
      
      if (firstPoint) {
        this.ctx.moveTo(cx, cy);
        firstPoint = false;
      } else {
        this.ctx.lineTo(cx, cy);
      }
    }
    this.ctx.stroke();
  }
  
  drawHorizontalLines(getY, widthBound) {
    this.ctx.lineWidth = 1;
    for (let priceLevel of this.horizontalLines) {
      let lineY = getY(priceLevel);
      if (lineY < this.paddingTop || lineY > this.canvas.clientHeight - this.paddingBottom) continue;
      
      this.ctx.strokeStyle = 'hsla(200, 100%, 50%, 0.4)';
      this.ctx.setLineDash([4, 4]);
      this.ctx.beginPath();
      this.ctx.moveTo(this.paddingLeft, lineY);
      this.ctx.lineTo(widthBound, lineY);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
      
      // Label
      this.ctx.fillStyle = '#00c8ff';
      this.ctx.font = '10px Outfit';
      this.ctx.fillText(`$${priceLevel.toFixed(2)}`, widthBound - 50, lineY - 4);
    }
  }
  
  drawPriceLine(price, getY, widthBound) {
    let lineY = getY(price);
    
    this.ctx.strokeStyle = 'hsla(210, 20%, 98%, 0.15)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(this.paddingLeft, lineY);
    this.ctx.lineTo(widthBound, lineY);
    this.ctx.stroke();
    
    // Glowing dot at end of price line
    let dotX = getY(price);
    let endX = getX => getX(this.candles.length);
    let finalX = this.paddingLeft + (this.candles.length) * (this.candleWidth + this.candleGap) + this.candleWidth / 2;
    
    let isBullish = this.currentCandle.close >= this.currentCandle.open;
    let accent = isBullish ? '#00e676' : '#ff3d71';
    
    this.ctx.fillStyle = accent;
    this.ctx.beginPath();
    this.ctx.arc(finalX, lineY, 4, 0, 2 * Math.PI);
    this.ctx.shadowColor = accent;
    this.ctx.shadowBlur = 10;
    this.ctx.fill();
    this.ctx.shadowBlur = 0; // reset
  }
  
  drawActiveOrders(getY, widthBound) {
    if (!this.uiCallbacks.getActivePosition) return;
    
    let pos = this.uiCallbacks.getActivePosition();
    if (!pos) return;
    
    // Entry price line (Solid Blue)
    let entryY = getY(pos.entry);
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(this.paddingLeft, entryY);
    this.ctx.lineTo(widthBound, entryY);
    this.ctx.stroke();
    
    // Draw text indicator
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '10px Outfit';
    this.ctx.fillText(`${pos.type.toUpperCase()} ENTRY: $${pos.entry.toFixed(2)}`, this.paddingLeft + 10, entryY - 4);
    
    // Stop Loss Line (Red Dash)
    if (pos.sl) {
      let slY = getY(pos.sl);
      let isHovered = this.hoveredDragger === 'sl';
      this.ctx.strokeStyle = isHovered ? '#ff1744' : 'rgba(255, 61, 113, 0.6)';
      this.ctx.lineWidth = isHovered ? 2 : 1;
      this.ctx.setLineDash([6, 3]);
      this.ctx.beginPath();
      this.ctx.moveTo(this.paddingLeft, slY);
      this.ctx.lineTo(widthBound, slY);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
      
      this.ctx.fillStyle = isHovered ? '#ff1744' : '#ff3d71';
      this.ctx.fillRect(widthBound - 85, slY - 9, 85, 18);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = 'bold 9px Outfit';
      this.ctx.fillText(`SL: $${pos.sl.toFixed(2)} ↕`, widthBound - 80, slY + 3);
    }
    
    // Take Profit Line (Green Dash)
    if (pos.tp) {
      let tpY = getY(pos.tp);
      let isHovered = this.hoveredDragger === 'tp';
      this.ctx.strokeStyle = isHovered ? '#00e676' : 'rgba(0, 230, 118, 0.6)';
      this.ctx.lineWidth = isHovered ? 2 : 1;
      this.ctx.setLineDash([6, 3]);
      this.ctx.beginPath();
      this.ctx.moveTo(this.paddingLeft, tpY);
      this.ctx.lineTo(widthBound, tpY);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
      
      this.ctx.fillStyle = isHovered ? '#00c853' : '#00e676';
      this.ctx.fillRect(widthBound - 85, tpY - 9, 85, 18);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = 'bold 9px Outfit';
      this.ctx.fillText(`TP: $${pos.tp.toFixed(2)} ↕`, widthBound - 80, tpY + 3);
    }
  }
  
  drawPriceScale(minPrice, maxPrice, getY, width) {
    let rightEdge = width - this.paddingRight;
    
    // Draw Y axis line
    this.ctx.strokeStyle = 'var(--border-light)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(rightEdge, 0);
    this.ctx.lineTo(rightEdge, this.canvas.clientHeight);
    this.ctx.stroke();
    
    // Draw numbers on Y scale
    let steps = 5;
    this.ctx.fillStyle = 'var(--text-muted)';
    this.ctx.font = '10px Outfit';
    this.ctx.textAlign = 'left';
    
    for (let i = 0; i <= steps; i++) {
      let priceVal = minPrice + ((maxPrice - minPrice) * (i / steps));
      let py = getY(priceVal);
      
      if (py > this.canvas.clientHeight - this.paddingBottom || py < this.paddingTop) continue;
      
      this.ctx.fillText(`$${priceVal.toFixed(2)}`, rightEdge + 8, py + 3);
      
      // Tick mark
      this.ctx.beginPath();
      this.ctx.moveTo(rightEdge, py);
      this.ctx.lineTo(rightEdge + 4, py);
      this.ctx.stroke();
    }
    
    // Draw current price scale box (floating badge)
    let liveY = getY(this.price);
    this.ctx.fillStyle = 'var(--bg-element)';
    this.ctx.fillRect(rightEdge, liveY - 10, this.paddingRight, 20);
    this.ctx.strokeStyle = 'var(--color-blue)';
    this.ctx.strokeRect(rightEdge, liveY - 10, this.paddingRight, 20);
    
    this.ctx.fillStyle = 'var(--text-primary)';
    this.ctx.font = 'bold 10px Outfit';
    this.ctx.fillText(`$${this.price.toFixed(2)}`, rightEdge + 6, liveY + 3);
  }
  
  drawRSIPane(visibleCandles, startY, width, paneHeight, getX) {
    let rightEdge = width - this.paddingRight;
    let rsiData = this.getRSI(14);
    
    // Background
    this.ctx.fillStyle = 'hsla(223, 20%, 9%, 0.9)';
    this.ctx.fillRect(0, startY, rightEdge, paneHeight);
    
    // Border
    this.ctx.strokeStyle = 'var(--border-light)';
    this.ctx.strokeRect(0, startY, rightEdge, paneHeight);
    
    // 70 and 30 reference lines
    this.ctx.strokeStyle = 'rgba(255, 61, 113, 0.15)';
    this.ctx.lineWidth = 1.5;
    let y70 = startY + paneHeight * 0.3;
    this.ctx.beginPath();
    this.ctx.moveTo(0, y70);
    this.ctx.lineTo(rightEdge, y70);
    this.ctx.stroke();
    
    this.ctx.strokeStyle = 'rgba(0, 230, 118, 0.15)';
    let y30 = startY + paneHeight * 0.7;
    this.ctx.beginPath();
    this.ctx.moveTo(0, y30);
    this.ctx.lineTo(rightEdge, y30);
    this.ctx.stroke();
    
    // Labels 70 & 30
    this.ctx.fillStyle = 'var(--text-muted)';
    this.ctx.font = '9px Outfit';
    this.ctx.fillText('70', rightEdge + 8, y70 + 3);
    this.ctx.fillText('30', rightEdge + 8, y30 + 3);
    
    // Draw RSI Line
    this.ctx.strokeStyle = '#b54cff';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    
    let firstPoint = true;
    for (let i = 0; i < visibleCandles.length; i++) {
      let rsiVal = rsiData[i];
      if (rsiVal === null || rsiVal === undefined) continue;
      
      let cx = getX(i) + this.candleWidth / 2;
      // Invert scale (0 at bottom, 100 at top)
      let pct = (100 - rsiVal) / 100;
      let cy = startY + pct * paneHeight;
      
      if (firstPoint) {
        this.ctx.moveTo(cx, cy);
        firstPoint = false;
      } else {
        this.ctx.lineTo(cx, cy);
      }
    }
    this.ctx.stroke();
    
    // Label RSI title
    this.ctx.fillStyle = '#b54cff';
    this.ctx.font = '9px Outfit';
    this.ctx.fillText('RSI (14)', 10, startY + 14);
  }
  
  // EVENT LISTENERS FOR INTERACTING WITH CHART CANVAS
  initEvents() {
    this.canvas.addEventListener('mousedown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      if (this.drawingMode === 'horizontal_line') {
        let priceClicked = this.getPriceFromY(mouseY);
        this.horizontalLines.push(priceClicked);
        this.drawingMode = 'none';
        
        let toolBtn = document.getElementById('draw-line-btn');
        if (toolBtn) toolBtn.classList.remove('active');
        
        this.draw();
        return;
      }
      
      // Check if clicking SL/TP draggers
      let pos = this.uiCallbacks.getActivePosition ? this.uiCallbacks.getActivePosition() : null;
      if (pos) {
        let rightEdge = this.canvas.clientWidth - this.paddingRight;
        
        // SL dragger collision
        if (pos.sl) {
          let slY = this.getYFromPrice(pos.sl);
          if (mouseX >= rightEdge - 85 && mouseX <= rightEdge && Math.abs(mouseY - slY) <= 12) {
            this.draggingDragger = 'sl';
            return;
          }
        }
        
        // TP dragger collision
        if (pos.tp) {
          let tpY = this.getYFromPrice(pos.tp);
          if (mouseX >= rightEdge - 85 && mouseX <= rightEdge && Math.abs(mouseY - tpY) <= 12) {
            this.draggingDragger = 'tp';
            return;
          }
        }
      }
    });
    
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      let rightEdge = this.canvas.clientWidth - this.paddingRight;
      
      // Update cursor logic
      if (this.drawingMode === 'horizontal_line') {
        this.canvas.style.cursor = 'crosshair';
        return;
      }
      
      let pos = this.uiCallbacks.getActivePosition ? this.uiCallbacks.getActivePosition() : null;
      if (pos && this.draggingDragger === null) {
        let matched = false;
        
        // Check SL
        if (pos.sl) {
          let slY = this.getYFromPrice(pos.sl);
          if (mouseX >= rightEdge - 85 && mouseX <= rightEdge && Math.abs(mouseY - slY) <= 12) {
            this.hoveredDragger = 'sl';
            this.canvas.style.cursor = 'ns-resize';
            matched = true;
          }
        }
        
        // Check TP
        if (pos.tp) {
          let tpY = this.getYFromPrice(pos.tp);
          if (mouseX >= rightEdge - 85 && mouseX <= rightEdge && Math.abs(mouseY - tpY) <= 12) {
            this.hoveredDragger = 'tp';
            this.canvas.style.cursor = 'ns-resize';
            matched = true;
          }
        }
        
        if (!matched) {
          this.hoveredDragger = null;
          this.canvas.style.cursor = 'default';
        }
      }
      
      // Handle drag
      if (this.draggingDragger !== null && pos) {
        let nextPrice = this.getPriceFromY(mouseY);
        if (this.draggingDragger === 'sl') {
          pos.sl = nextPrice;
          let inputSL = document.getElementById('order-sl');
          if (inputSL) inputSL.value = nextPrice.toFixed(2);
        } else if (this.draggingDragger === 'tp') {
          pos.tp = nextPrice;
          let inputTP = document.getElementById('order-tp');
          if (inputTP) inputTP.value = nextPrice.toFixed(2);
        }
        this.draw();
      }
    });
    
    this.canvas.addEventListener('mouseup', () => {
      this.draggingDragger = null;
      this.canvas.style.cursor = 'default';
    });
    
    this.canvas.addEventListener('mouseleave', () => {
      this.draggingDragger = null;
      this.canvas.style.cursor = 'default';
    });
  }
  
  getPriceFromY(y) {
    let mainHeight = this.canvas.clientHeight;
    if (this.showRSI) mainHeight -= 115;
    
    let drawHeight = mainHeight - this.paddingTop - this.paddingBottom;
    let pct = (mainHeight - this.paddingBottom - y) / drawHeight;
    return this.minPrice + pct * (this.maxPrice - this.minPrice);
  }
  
  getYFromPrice(priceVal) {
    let mainHeight = this.canvas.clientHeight;
    if (this.showRSI) mainHeight -= 115;
    
    let pct = (priceVal - this.minPrice) / (this.maxPrice - this.minPrice);
    return mainHeight - this.paddingBottom + pct * (this.paddingTop + this.paddingBottom - mainHeight);
  }
}
