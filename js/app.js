// App State Management
const STATE_KEY = 'tradelab_user_state_v1';

const DEFAULT_STATE = {
  level: 1,
  xp: 0,
  balance: 10000,
  equityCurve: [10000],
  activePositions: [], // { id, type, size, leverage, entry, sl, tp, margin }
  tradeHistory: [],    // { type, size, leverage, entry, exit, pnl, result, date, scenario }
  completedLessons: [], // list of lesson IDs
  unlockedBadges: [],   // list of badge IDs
  gameStreak: 0,
  gameCorrectCount: 0
};

let state = {};

// Load State from LocalStorage
function loadState() {
  const data = localStorage.getItem(STATE_KEY);
  if (data) {
    try {
      state = JSON.parse(data);
      // Ensure backward compatibility if properties are missing
      state = Object.assign({}, DEFAULT_STATE, state);
    } catch (e) {
      state = Object.assign({}, DEFAULT_STATE);
    }
  } else {
    state = Object.assign({}, DEFAULT_STATE);
  }
}

// Save State to LocalStorage
function saveState() {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
  updateGlobalUI();
}

// Reset State
function resetState() {
  if (confirm("Are you sure you want to reset all your progress, balance, and learning history?")) {
    state = Object.assign({}, DEFAULT_STATE);
    state.equityCurve = [10000];
    saveState();
    showToast("Profile Reset", "Your stats and progress have been wiped.", "info");
    location.reload();
  }
}

// Toast Notifications
function showToast(title, message, type = "info") {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
  `;
  container.appendChild(toast);
  
  // Fade out and remove
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 4000);
}

// XP and Leveling Up
function addXP(amount) {
  state.xp += amount;
  let xpNeeded = state.level * 100;
  
  showToast("XP Gained", `+${amount} XP earned!`, "info");
  
  if (state.xp >= xpNeeded) {
    state.xp -= xpNeeded;
    state.level++;
    saveState();
    triggerLevelUpModal();
  } else {
    saveState();
  }
}

function triggerLevelUpModal() {
  const modal = document.getElementById('level-modal');
  const levelText = document.getElementById('level-modal-value');
  const levelTitle = document.getElementById('level-modal-title-text');
  
  if (modal && levelText) {
    levelText.innerText = state.level;
    
    // Choose custom rank name
    let rank = "Novice";
    if (state.level >= 2) rank = "Market Analyst";
    if (state.level >= 4) rank = "Chart Chartist";
    if (state.level >= 6) rank = "Spread Trader";
    if (state.level >= 8) rank = "Market Maker";
    
    if (levelTitle) levelTitle.innerText = `You are now a ${rank}!`;
    modal.classList.add('active');
    
    // Unlock master badge if level is high
    if (state.level >= 4) {
      unlockBadge('master-chartist');
    }
  }
}

function closeLevelModal() {
  const modal = document.getElementById('level-modal');
  if (modal) modal.classList.remove('active');
}

// Badges / Achievements configuration
const BADGES = [
  { id: 'first-green', name: 'Green Start', emoji: '🟢', desc: 'Secure your first profitable trade' },
  { id: 'risk-manager', name: 'Risk Manager', emoji: '🛡️', desc: 'Execute a trade with Stop Loss active' },
  { id: 'high-roller', name: 'High Leverage', emoji: '⚡', desc: 'Enter a trade using 10x leverage or more' },
  { id: 'lesson-rider', name: 'Explorer', emoji: '📚', desc: 'Finish the Support & Resistance lesson' },
  { id: 'chartist', name: 'Scholar', emoji: '🎓', desc: 'Complete all learning modules' },
  { id: 'master-chartist', name: 'Pro Chartist', emoji: '👑', desc: 'Reach trader Level 4' },
  { id: 'streak-master', name: 'Streak Pro', emoji: '🔥', desc: 'Answer 5 candlestick patterns correctly in a row' }
];

function unlockBadge(badgeId) {
  if (state.unlockedBadges.includes(badgeId)) return;
  
  state.unlockedBadges.push(badgeId);
  const badgeObj = BADGES.find(b => b.id === badgeId);
  if (badgeObj) {
    showToast("Achievement Unlocked!", `${badgeObj.emoji} ${badgeObj.name}: ${badgeObj.desc}`, "level-up");
    addXP(50);
  }
  saveState();
}

// UI Global Elements updates
function updateGlobalUI() {
  // Level & XP Bar sidebar
  const lvlBadge = document.getElementById('lvl-badge');
  const xpBar = document.getElementById('xp-bar');
  const xpText = document.getElementById('xp-text');
  
  if (lvlBadge) lvlBadge.innerText = `LVL ${state.level}`;
  if (xpBar && xpText) {
    let xpNeeded = state.level * 100;
    let pct = (state.xp / xpNeeded) * 100;
    xpBar.style.width = `${pct}%`;
    xpText.innerText = `${state.xp}/${xpNeeded} XP`;
  }
  
  // Dashboard indicators
  const dbBalance = document.getElementById('db-balance');
  const dbLevel = document.getElementById('db-level');
  const dbWinrate = document.getElementById('db-winrate');
  const dbTradesCount = document.getElementById('db-trades-count');
  
  if (dbBalance) dbBalance.innerText = `$${state.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (dbLevel) dbLevel.innerText = `Level ${state.level}`;
  
  // Calculate winrate
  if (dbWinrate && dbTradesCount) {
    let totalTrades = state.tradeHistory.length;
    dbTradesCount.innerText = totalTrades;
    if (totalTrades === 0) {
      dbWinrate.innerText = "0%";
    } else {
      let wins = state.tradeHistory.filter(t => t.pnl > 0).length;
      let wr = Math.round((wins / totalTrades) * 100);
      dbWinrate.innerText = `${wr}%`;
    }
  }
}

// SPA Routing
function handleNavigation() {
  const buttons = document.querySelectorAll('.nav-btn');
  const sections = document.querySelectorAll('.view-section');
  
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      if (!targetId) return;
      
      // Toggle nav buttons (syncing all buttons with the same targetId)
      buttons.forEach(b => {
        if (b.getAttribute('data-target') === targetId) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });
      
      // Toggle view panels
      sections.forEach(sec => sec.classList.remove('active'));
      const activeSec = document.getElementById(targetId);
      if (activeSec) {
        activeSec.classList.add('active');
        
        // Trigger specific panel loads
        if (targetId === 'view-dashboard') loadDashboardData();
        if (targetId === 'view-learn') loadLearnData();
        if (targetId === 'view-simulator') triggerSimulatorStart();
        if (targetId === 'view-game') triggerGameStart();
        if (targetId === 'view-glossary') loadGlossaryData();
      }
      
      // Close sidebar menu in mobile
      if (window.innerWidth <= 900) {
        // Mobile sidebar collapsible can be handled here if added
      }
    });
  });
}

// 1. DASHBOARD LOAD DATA
function loadDashboardData() {
  updateGlobalUI();
  
  // Render Equity Curve
  const chartWrapper = document.getElementById('equity-chart');
  if (chartWrapper) {
    chartWrapper.innerHTML = '';
    
    // Draw columns
    let curve = state.equityCurve || [10000];
    let max = Math.max(...curve);
    let min = Math.min(...curve);
    let diff = max - min;
    if (diff === 0) diff = 1000;
    
    // Limit to last 20 steps
    let recentCurve = curve.slice(-20);
    recentCurve.forEach((balanceVal, index) => {
      let bar = document.createElement('div');
      bar.className = 'equity-bar';
      
      let pct = ((balanceVal - min) / diff) * 80 + 10; // scale between 10% and 90% height
      bar.style.height = `${pct}%`;
      
      // Custom green or red tint based on direction
      if (index > 0) {
        if (balanceVal >= recentCurve[index - 1]) {
          bar.style.borderColor = 'var(--color-green)';
          bar.style.background = 'var(--color-green-glow)';
        } else {
          bar.style.borderColor = 'var(--color-red)';
          bar.style.background = 'var(--color-red-glow)';
        }
      }
      
      bar.innerHTML = `
        <div class="equity-bar-tooltip">Trade #${curve.length - recentCurve.length + index}<br><strong>$${balanceVal.toFixed(0)}</strong></div>
      `;
      chartWrapper.appendChild(bar);
    });
  }
  
  // Render achievements badges
  const badgeGrid = document.getElementById('badge-grid');
  if (badgeGrid) {
    badgeGrid.innerHTML = '';
    BADGES.forEach(badge => {
      let isUnlocked = state.unlockedBadges.includes(badge.id);
      let div = document.createElement('div');
      div.className = `badge-item ${isUnlocked ? 'unlocked' : ''}`;
      div.title = badge.desc;
      div.innerHTML = `
        <div class="badge-circle">${badge.emoji}</div>
        <div class="badge-name">${badge.name}</div>
      `;
      
      div.addEventListener('click', () => {
        showToast(badge.name, badge.desc, isUnlocked ? 'success' : 'info');
      });
      badgeGrid.appendChild(div);
    });
  }
  
  // Render recent trades
  const recentTableBody = document.querySelector('#recent-trades-table tbody');
  if (recentTableBody) {
    recentTableBody.innerHTML = '';
    
    let recentHistory = [...state.tradeHistory].reverse().slice(0, 5);
    if (recentHistory.length === 0) {
      recentTableBody.innerHTML = `<tr><td colspan="5" class="empty-state">No trades executed yet. Open the Simulator to paper trade!</td></tr>`;
    } else {
      recentHistory.forEach(trade => {
        let tr = document.createElement('tr');
        let pnlClass = trade.pnl > 0 ? 'profit' : 'loss';
        let sign = trade.pnl > 0 ? '+' : '';
        tr.innerHTML = `
          <td><span class="pos-type ${trade.type}">${trade.type.toUpperCase()}</span></td>
          <td>${trade.leverage}x</td>
          <td>$${trade.entry.toFixed(2)} → $${trade.exit.toFixed(2)}</td>
          <td><span class="pos-pnl ${pnlClass}">${sign}$${trade.pnl.toFixed(2)}</span></td>
          <td>${trade.scenario ? trade.scenario.replace('_', ' ') : 'default'}</td>
        `;
        recentTableBody.appendChild(tr);
      });
    }
  }
}

// 2. LEARN LOAD DATA
let currentLessonIdx = 0;
function loadLearnData() {
  const sidebar = document.getElementById('lessons-list-sidebar');
  if (!sidebar) return;
  
  sidebar.innerHTML = '';
  LESSONS.forEach((lesson, index) => {
    let card = document.createElement('div');
    card.className = `lesson-card-item ${index === currentLessonIdx ? 'active' : ''}`;
    
    let isCompleted = state.completedLessons.includes(lesson.id);
    let completeBadge = isCompleted ? `<span class="lesson-badge-completed">Passed</span>` : '';
    
    card.innerHTML = `
      <div class="lesson-card-header">
        <span class="lesson-num">Module ${index + 1}</span>
        ${completeBadge}
      </div>
      <div class="lesson-card-title">${lesson.title}</div>
    `;
    
    card.addEventListener('click', () => {
      currentLessonIdx = index;
      loadLessonContent();
      // Update sidebar visual active state
      document.querySelectorAll('.lesson-card-item').forEach((item, i) => {
        item.classList.toggle('active', i === index);
      });
    });
    
    sidebar.appendChild(card);
  });
  
  loadLessonContent();
}

function loadLessonContent() {
  const lesson = LESSONS[currentLessonIdx];
  if (!lesson) return;
  
  const title = document.getElementById('lesson-title-text');
  const body = document.getElementById('lesson-body-content');
  const interactiveBox = document.getElementById('lesson-interactive-sandbox');
  
  if (title) title.innerText = lesson.title;
  if (body) body.innerHTML = lesson.content;
  
  // Mount interactive sandbox demo
  if (interactiveBox) {
    interactiveBox.innerHTML = '';
    
    if (lesson.interactiveType === 'order_book_demo') {
      interactiveBox.innerHTML = `
        <div class="sandbox-title">Interactive Bid-Ask Order Book</div>
        <div class="interactive-demonstrator">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; padding:16px; height:100%; font-size:0.85rem; font-family:monospace;">
            <!-- Buyers -->
            <div style="background:var(--color-green-glow); border:1px solid hsla(145, 80%, 45%, 0.2); border-radius:6px; padding:10px; display:flex; flex-direction:column; gap:6px;">
              <div style="font-weight:bold; color:var(--color-green); border-bottom:1px solid hsla(145,80%,45%,0.3); padding-bottom:4px;">BIDS (Buyers)</div>
              <div style="display:flex; justify-content:space-between;"><span>$50,000</span><span>0.42 BTC</span></div>
              <div style="display:flex; justify-content:space-between;"><span>$49,990</span><span>1.55 BTC</span></div>
              <div style="display:flex; justify-content:space-between;"><span>$49,980</span><span>3.10 BTC</span></div>
              <div style="margin-top:auto; font-size:0.75rem; color:var(--text-muted);">Highest buyer bid price is at top.</div>
            </div>
            <!-- Sellers -->
            <div style="background:var(--color-red-glow); border:1px solid hsla(355, 85%, 55%, 0.2); border-radius:6px; padding:10px; display:flex; flex-direction:column; gap:6px;">
              <div style="font-weight:bold; color:var(--color-red); border-bottom:1px solid hsla(355,85%,55%,0.3); padding-bottom:4px;">ASKS (Sellers)</div>
              <div style="display:flex; justify-content:space-between; color:var(--text-secondary);"><span>$50,010</span><span>0.18 BTC</span></div>
              <div style="display:flex; justify-content:space-between; color:var(--text-secondary);"><span>$50,020</span><span>0.88 BTC</span></div>
              <div style="display:flex; justify-content:space-between; color:var(--text-secondary);"><span>$50,030</span><span>2.41 BTC</span></div>
              <div style="margin-top:auto; font-size:0.75rem; color:var(--text-muted);">Lowest seller ask price is at top.</div>
            </div>
          </div>
        </div>
      `;
    } else if (lesson.interactiveType === 'anatomy_demo') {
      interactiveBox.innerHTML = `
        <div class="sandbox-title">Interactive Candlestick Anatomy</div>
        <div class="interactive-demonstrator">
          <div class="anatomy-demo">
            <div class="candle-model">
              <div class="candle-wick"></div>
              <div id="demo-candle-body" class="candle-body"></div>
            </div>
            <div class="anatomy-labels">
              <div class="anatomy-label-item">🟢 <span id="label-top-wick">Upper Shadow:</span> Highest Price ($110)</div>
              <div class="anatomy-label-item">🟢 <span id="label-body-top">Top of Body:</span> Close Price ($100)</div>
              <div class="anatomy-label-item">🟢 <span id="label-body-bottom">Bottom of Body:</span> Open Price ($80)</div>
              <div class="anatomy-label-item">🟢 <span id="label-bot-wick">Lower Shadow:</span> Lowest Price ($70)</div>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:8px;">Click candle body to toggle Bullish / Bearish!</div>
            </div>
          </div>
        </div>
      `;
      
      // Wire up toggle logic
      const candle = document.getElementById('demo-candle-body');
      if (candle) {
        let isBull = true;
        candle.addEventListener('click', () => {
          isBull = !isBull;
          const wick = document.querySelector('.candle-wick');
          const tWick = document.getElementById('label-top-wick');
          const bTop = document.getElementById('label-body-top');
          const bBot = document.getElementById('label-body-bottom');
          const botWick = document.getElementById('label-bot-wick');
          
          if (isBull) {
            candle.style.background = 'var(--color-green)';
            candle.style.boxShadow = '0 0 15px var(--color-green-glow)';
            wick.style.background = 'var(--color-green)';
            
            tWick.style.color = 'var(--color-green)';
            bTop.innerText = 'Top of Body:'; bTop.style.color = 'var(--color-green)';
            bBot.innerText = 'Bottom of Body:'; bBot.style.color = 'var(--color-green)';
            botWick.style.color = 'var(--color-green)';
            
            tWick.nextSibling.textContent = ' Highest Price ($110)';
            bTop.nextSibling.textContent = ' Close Price ($100) [UP]';
            bBot.nextSibling.textContent = ' Open Price ($80)';
          } else {
            candle.style.background = 'var(--color-red)';
            candle.style.boxShadow = '0 0 15px var(--color-red-glow)';
            wick.style.background = 'var(--color-red)';
            
            tWick.style.color = 'var(--color-red)';
            bTop.innerText = 'Top of Body:'; bTop.style.color = 'var(--color-red)';
            bBot.innerText = 'Bottom of Body:'; bBot.style.color = 'var(--color-red)';
            botWick.style.color = 'var(--color-red)';
            
            tWick.nextSibling.textContent = ' Highest Price ($110)';
            bTop.nextSibling.textContent = ' Open Price ($100)';
            bBot.nextSibling.textContent = ' Close Price ($80) [DOWN]';
          }
        });
      }
    } else if (lesson.interactiveType === 'sr_demo') {
      interactiveBox.innerHTML = `
        <div class="sandbox-title">Support & Resistance Demonstration</div>
        <div class="interactive-demonstrator">
          <div class="sr-demo" id="sr-click-demo">
            <div class="sr-line resistance-line"><span>RESISTANCE CEILING ($120.00)</span></div>
            <div class="sr-line support-line"><span>SUPPORT FLOOR ($80.00)</span></div>
            
            <svg style="width:100%; height:100%;" id="sr-path-svg">
              <path d="M 10 150 Q 80 50, 150 118 T 290 50 T 430 140 T 570 52" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>
            </svg>
            <div style="position:absolute; bottom:10px; left:16px; font-size:0.75rem; color:var(--text-muted);">Bounce patterns form between supply and demand zones.</div>
          </div>
        </div>
      `;
    } else if (lesson.interactiveType === 'indicators_demo') {
      interactiveBox.innerHTML = `
        <div class="sandbox-title">RSI Levels Explorer</div>
        <div class="interactive-demonstrator" style="display:flex; flex-direction:column; justify-content:center; padding:20px; gap:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span>Drag RSI Value:</span>
            <span id="rsi-val-badge" style="font-weight:bold; font-family:monospace; background:var(--color-purple-glow); color:var(--color-purple); padding:4px 8px; border-radius:6px; font-size:1.1rem;">50</span>
          </div>
          <input type="range" id="rsi-demo-slider" min="0" max="100" value="50" style="width:100%; accent-color:var(--color-purple);">
          <div id="rsi-assessment-text" style="font-size:0.9rem; text-align:center; padding:10px; border-radius:6px; background:var(--bg-dark);">RSI is neutral. The market is balanced.</div>
        </div>
      `;
      
      const rsiSlider = document.getElementById('rsi-demo-slider');
      const rsiBadge = document.getElementById('rsi-val-badge');
      const rsiAssess = document.getElementById('rsi-assessment-text');
      
      if (rsiSlider && rsiBadge && rsiAssess) {
        rsiSlider.addEventListener('input', () => {
          let val = parseInt(rsiSlider.value);
          rsiBadge.innerText = val;
          if (val > 70) {
            rsiBadge.style.color = 'var(--color-red)';
            rsiAssess.innerHTML = '⚠️ <strong>OVERBOUGHT (>70)</strong>: Market momentum is extremely high. Trend is overextended, correction or pullback likely.';
            rsiAssess.style.color = 'var(--color-red)';
          } else if (val < 30) {
            rsiBadge.style.color = 'var(--color-green)';
            rsiAssess.innerHTML = '📈 <strong>OVERSOLD (<30)</strong>: Price has dropped fast. Sellers are exhausted, potential recovery bounce incoming.';
            rsiAssess.style.color = 'var(--color-green)';
          } else {
            rsiBadge.style.color = 'var(--color-purple)';
            rsiAssess.innerHTML = 'RSI is neutral. Price is trading in normal parameters.';
            rsiAssess.style.color = 'var(--text-secondary)';
          }
        });
      }
    } else if (lesson.interactiveType === 'risk_demo') {
      interactiveBox.innerHTML = `
        <div class="sandbox-title">Interactive Risk & Sizing Calculator</div>
        <div class="interactive-demonstrator" style="display:flex; flex-direction:column; padding:16px; gap:8px; font-size:0.85rem;">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
            <div>
              <label>Account Balance</label>
              <input type="number" id="calc-bal" value="10000" class="form-input" style="padding:6px; font-size:0.85rem; margin-top:2px;">
            </div>
            <div>
              <label>Risk Percentage (%)</label>
              <input type="number" id="calc-risk" value="2" class="form-input" style="padding:6px; font-size:0.85rem; margin-top:2px;">
            </div>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:4px;">
            <div>
              <label>Stop Loss Distance ($)</label>
              <input type="number" id="calc-sl-dist" value="50" class="form-input" style="padding:6px; font-size:0.85rem; margin-top:2px;">
            </div>
            <div style="display:flex; flex-direction:column; justify-content:center;">
              <div style="font-weight:bold; color:var(--color-blue); margin-top:10px;">Max Allowed Loss: <span id="calc-max-loss">$200.00</span></div>
            </div>
          </div>
          <div id="calc-result-box" style="margin-top:auto; background:var(--bg-dark); padding:10px; border-radius:6px; text-align:center; font-weight:bold; font-size:0.95rem; border:1px solid var(--border-light);">
            Recommended Position Size: <span style="color:var(--color-green);" id="calc-size-rec">4.00 Units</span>
          </div>
        </div>
      `;
      
      const cBal = document.getElementById('calc-bal');
      const cRisk = document.getElementById('calc-risk');
      const cSL = document.getElementById('calc-sl-dist');
      
      const updateRecSize = () => {
        if (!cBal || !cRisk || !cSL) return;
        let bal = parseFloat(cBal.value) || 0;
        let riskPct = parseFloat(cRisk.value) || 0;
        let slDist = parseFloat(cSL.value) || 0;
        
        let maxL = (bal * riskPct) / 100;
        document.getElementById('calc-max-loss').innerText = `$${maxL.toFixed(2)}`;
        
        if (slDist <= 0) {
          document.getElementById('calc-size-rec').innerText = 'Invalid Stop Loss';
        } else {
          let recSize = maxL / slDist;
          document.getElementById('calc-size-rec').innerText = `${recSize.toFixed(2)} Units`;
        }
      };
      
      [cBal, cRisk, cSL].forEach(elem => elem.addEventListener('input', updateRecSize));
    } else {
      interactiveBox.innerHTML = `<div style="text-align:center; color:var(--text-muted); padding:32px;">No interactive sandbox for this module. Ready for the Quiz?</div>`;
    }
  }
  
  // Render Quiz Question
  loadQuiz();
}

function loadQuiz() {
  const lesson = LESSONS[currentLessonIdx];
  if (!lesson) return;
  
  const qBox = document.getElementById('lesson-quiz-box');
  if (!qBox) return;
  
  qBox.innerHTML = `
    <div class="quiz-header">📝 Module Assessment</div>
    <div class="quiz-question">${lesson.quiz.question}</div>
    <div class="quiz-options" id="quiz-options-container"></div>
    <div class="quiz-feedback" id="quiz-feedback-box"></div>
    <div class="quiz-actions" id="quiz-actions-container"></div>
  `;
  
  const optContainer = document.getElementById('quiz-options-container');
  const feedBox = document.getElementById('quiz-feedback-box');
  
  lesson.quiz.options.forEach((opt, index) => {
    let btn = document.createElement('button');
    btn.className = 'quiz-opt-btn';
    btn.innerText = opt;
    btn.setAttribute('id', `quiz-opt-${index}`);
    
    btn.addEventListener('click', () => {
      // Disable options once clicked
      document.querySelectorAll('.quiz-opt-btn').forEach(b => b.disabled = true);
      
      let isCorrect = index === lesson.quiz.correctIndex;
      if (isCorrect) {
        btn.classList.add('correct');
        feedBox.className = 'quiz-feedback correct';
        feedBox.innerHTML = `<strong>Correct!</strong> ${lesson.quiz.explanation}`;
        
        // Award XP and flag completion
        if (!state.completedLessons.includes(lesson.id)) {
          state.completedLessons.push(lesson.id);
          addXP(30);
          
          // Badge checks
          if (lesson.id === 'support-resistance') {
            unlockBadge('lesson-rider');
          }
          if (state.completedLessons.length === LESSONS.length) {
            unlockBadge('chartist');
          }
        }
      } else {
        btn.classList.add('incorrect');
        // highlight correct one too
        document.getElementById(`quiz-opt-${lesson.quiz.correctIndex}`).classList.add('correct');
        
        feedBox.className = 'quiz-feedback incorrect';
        feedBox.innerHTML = `<strong>Incorrect.</strong> ${lesson.quiz.explanation}`;
      }
      
      saveState();
      
      // Render next action button
      const actions = document.getElementById('quiz-actions-container');
      if (actions) {
        let nextBtn = document.createElement('button');
        nextBtn.className = 'level-modal-btn';
        nextBtn.style.padding = '8px 20px';
        nextBtn.innerText = currentLessonIdx < LESSONS.length - 1 ? 'Next Lesson' : 'Review Dashboard';
        
        nextBtn.addEventListener('click', () => {
          if (currentLessonIdx < LESSONS.length - 1) {
            currentLessonIdx++;
            loadLearnData();
          } else {
            // go dashboard
            const dbBtn = document.querySelector('[data-target="view-dashboard"]');
            if (dbBtn) dbBtn.click();
          }
        });
        actions.appendChild(nextBtn);
      }
    });
    
    optContainer.appendChild(btn);
  });
}

// 3. SIMULATOR LOGIC & WIRE UP
let simInstance = null;
function triggerSimulatorStart() {
  if (!simInstance) {
    simInstance = new TradingSimulator('sim-canvas', {
      getActivePosition: () => {
        return state.activePositions[0] || null; // supports 1 active position for simplicity
      },
      checkPositionsTrigger: (currentPrice) => {
        processActiveTrades(currentPrice);
      },
      onPriceUpdate: (price, changePct) => {
        updateSimulatorPriceUI(price, changePct);
      }
    });
    
    // Bind controls
    document.getElementById('sim-play-btn').addEventListener('click', () => {
      simInstance.setSpeed(1);
      toggleActiveSpeedButton('sim-play-btn');
    });
    document.getElementById('sim-fast-btn').addEventListener('click', () => {
      simInstance.setSpeed(2.5);
      toggleActiveSpeedButton('sim-fast-btn');
    });
    document.getElementById('sim-super-btn').addEventListener('click', () => {
      simInstance.setSpeed(5);
      toggleActiveSpeedButton('sim-super-btn');
    });
    document.getElementById('sim-pause-btn').addEventListener('click', () => {
      simInstance.setSpeed(0);
      toggleActiveSpeedButton('sim-pause-btn');
    });
    
    // Bind Indicator Toggles
    const smaToggle = document.getElementById('toggle-sma-btn');
    smaToggle.addEventListener('click', () => {
      simInstance.showSMA = !simInstance.showSMA;
      smaToggle.classList.toggle('active', simInstance.showSMA);
      simInstance.draw();
    });
    const emaToggle = document.getElementById('toggle-ema-btn');
    emaToggle.addEventListener('click', () => {
      simInstance.showEMA = !simInstance.showEMA;
      emaToggle.classList.toggle('active', simInstance.showEMA);
      simInstance.draw();
    });
    const rsiToggle = document.getElementById('toggle-rsi-btn');
    rsiToggle.addEventListener('click', () => {
      simInstance.showRSI = !simInstance.showRSI;
      rsiToggle.classList.toggle('active', simInstance.showRSI);
      simInstance.draw();
    });
    
    // Bind Drawing tool
    const drawLineBtn = document.getElementById('draw-line-btn');
    drawLineBtn.addEventListener('click', () => {
      simInstance.drawingMode = simInstance.drawingMode === 'horizontal_line' ? 'none' : 'horizontal_line';
      drawLineBtn.classList.toggle('active', simInstance.drawingMode === 'horizontal_line');
    });
    
    // Scenario change
    document.getElementById('sim-scenario-select').addEventListener('change', (e) => {
      simInstance.setScenario(e.target.value);
    });
    
    // Trade Tab toggles
    document.querySelectorAll('.trade-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.trade-tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        let mode = e.target.getAttribute('data-mode');
        // Configure form placeholders
      });
    });
    
    // Trade execution triggers
    document.getElementById('buy-order-btn').addEventListener('click', () => placeOrder('long'));
    document.getElementById('sell-order-btn').addEventListener('click', () => placeOrder('short'));
  }
  
  // Set initial scenario UI
  document.getElementById('sim-scenario-select').value = simInstance.scenario;
  
  // Load balances
  updateSimulatorBalanceUI();
  renderPositionsTable();
  
  // Start engine if not running
  simInstance.start();
  toggleActiveSpeedButton('sim-play-btn');
}

function toggleActiveSpeedButton(id) {
  ['sim-play-btn', 'sim-fast-btn', 'sim-super-btn', 'sim-pause-btn'].forEach(btnId => {
    document.getElementById(btnId).classList.toggle('active', btnId === id);
  });
}

function updateSimulatorPriceUI(price, pct) {
  const pDisp = document.getElementById('sim-price-val');
  const pctDisp = document.getElementById('sim-price-change');
  
  if (pDisp && pctDisp) {
    pDisp.innerText = `$${price.toFixed(2)}`;
    
    let isUp = pct >= 0;
    pDisp.className = `sim-price ${isUp ? 'up' : 'down'}`;
    
    let sign = isUp ? '+' : '';
    pctDisp.innerText = `${sign}${pct.toFixed(2)}%`;
    pctDisp.className = `sim-change ${isUp ? 'up' : 'down'}`;
  }
}

function updateSimulatorBalanceUI() {
  const amt = document.getElementById('sim-balance-amount');
  if (amt) {
    amt.innerText = `$${state.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}

function placeOrder(type) {
  if (state.activePositions.length > 0) {
    showToast("Position Limit", "You can only hold one active position at a time.", "error");
    return;
  }
  
  const sizeInput = document.getElementById('order-size');
  const levInput = document.getElementById('order-leverage');
  const slInput = document.getElementById('order-sl');
  const tpInput = document.getElementById('order-tp');
  
  let size = parseFloat(sizeInput.value) || 0;
  let leverage = parseFloat(levInput.value) || 1;
  let sl = parseFloat(slInput.value) || 0;
  let tp = parseFloat(tpInput.value) || 0;
  let currentPrice = simInstance.price;
  
  // Validation
  let margin = size / leverage;
  if (size <= 0) {
    showToast("Invalid Sizing", "Please enter a trade size greater than $0.", "error");
    return;
  }
  if (margin > state.balance) {
    showToast("Insufficient Margin", `Margin required is $${margin.toFixed(2)} but your balance is $${state.balance.toFixed(2)}. Lower size or increase leverage.`, "error");
    return;
  }
  
  // Set SL/TP validation
  if (type === 'long') {
    if (sl > 0 && sl >= currentPrice) {
      showToast("Invalid Stop Loss", "Long Stop Loss must be lower than the current price.", "error");
      return;
    }
    if (tp > 0 && tp <= currentPrice) {
      showToast("Invalid Take Profit", "Long Take Profit must be higher than the current price.", "error");
      return;
    }
  } else {
    // short
    if (sl > 0 && sl <= currentPrice) {
      showToast("Invalid Stop Loss", "Short Stop Loss must be higher than the current price.", "error");
      return;
    }
    if (tp > 0 && tp >= currentPrice) {
      showToast("Invalid Take Profit", "Short Take Profit must be lower than the current price.", "error");
      return;
    }
  }
  
  // Execute position
  let newPosition = {
    id: Date.now(),
    type: type,
    size: size,
    leverage: leverage,
    entry: currentPrice,
    sl: sl > 0 ? sl : null,
    tp: tp > 0 ? tp : null,
    margin: margin
  };
  
  state.balance -= margin;
  state.activePositions.push(newPosition);
  
  // Badge unlock checks
  if (leverage >= 10) {
    unlockBadge('high-roller');
  }
  if (sl > 0) {
    unlockBadge('risk-manager');
  }
  
  saveState();
  updateSimulatorBalanceUI();
  renderPositionsTable();
  simInstance.draw();
  
  showToast("Order Opened", `Entered ${type.toUpperCase()} position of $${size} (${leverage}x leverage) at $${currentPrice.toFixed(2)}.`, "success");
}

function processActiveTrades(currentPrice) {
  if (state.activePositions.length === 0) return;
  
  let pos = state.activePositions[0];
  let pnlPct = 0;
  
  if (pos.type === 'long') {
    pnlPct = (currentPrice - pos.entry) / pos.entry;
  } else {
    pnlPct = (pos.entry - currentPrice) / pos.entry;
  }
  
  let grossPnl = pos.size * pnlPct;
  
  // Liquidation check
  // Position liquidates when loss reaches 95% of margin collateral
  let marginLossPct = grossPnl / pos.margin;
  if (marginLossPct <= -0.95) {
    liquidatePosition(pos);
    return;
  }
  
  // Trigger Stop Loss
  if (pos.sl) {
    if (pos.type === 'long' && currentPrice <= pos.sl) {
      closePosition(pos, pos.sl, "Stop Loss Triggered");
      return;
    }
    if (pos.type === 'short' && currentPrice >= pos.sl) {
      closePosition(pos, pos.sl, "Stop Loss Triggered");
      return;
    }
  }
  
  // Trigger Take Profit
  if (pos.tp) {
    if (pos.type === 'long' && currentPrice >= pos.tp) {
      closePosition(pos, pos.tp, "Take Profit Triggered");
      return;
    }
    if (pos.type === 'short' && currentPrice <= pos.tp) {
      closePosition(pos, pos.tp, "Take Profit Triggered");
      return;
    }
  }
  
  // Update live table display (without redrawing whole canvas unless needed)
  updateLivePnLDisplay(grossPnl);
}

function updateLivePnLDisplay(grossPnl) {
  const pnlSpan = document.getElementById('live-pnl-span');
  if (pnlSpan) {
    let isProf = grossPnl >= 0;
    let sign = isProf ? '+' : '';
    pnlSpan.innerText = `${sign}$${grossPnl.toFixed(2)}`;
    pnlSpan.className = isProf ? 'pos-pnl profit' : 'pos-pnl loss';
  }
}

function closePosition(pos, exitPrice, reason = "Manual Close") {
  let pnlPct = 0;
  if (pos.type === 'long') {
    pnlPct = (exitPrice - pos.entry) / pos.entry;
  } else {
    pnlPct = (pos.entry - exitPrice) / pos.entry;
  }
  
  let netPnl = pos.size * pnlPct;
  let returns = pos.margin + netPnl;
  if (returns < 0) returns = 0; // prevent negative additions
  
  state.balance += returns;
  state.activePositions = [];
  
  // Add to History
  state.tradeHistory.push({
    type: pos.type,
    size: pos.size,
    leverage: pos.leverage,
    entry: pos.entry,
    exit: exitPrice,
    pnl: netPnl,
    result: netPnl >= 0 ? 'win' : 'loss',
    date: new Date().toLocaleTimeString(),
    scenario: simInstance.scenario
  });
  
  // Update equity curve
  state.equityCurve.push(state.balance);
  
  // Achievements unlocks
  if (netPnl > 0) {
    unlockBadge('first-green');
    addXP(25);
  } else {
    addXP(10);
  }
  
  saveState();
  updateSimulatorBalanceUI();
  renderPositionsTable();
  if (simInstance) simInstance.draw();
  
  let styleType = netPnl >= 0 ? 'success' : 'error';
  showToast(reason, `Net PnL: ${netPnl >= 0 ? '+' : ''}$${netPnl.toFixed(2)} (Exit at $${exitPrice.toFixed(2)})`, styleType);
}

function liquidatePosition(pos) {
  state.activePositions = [];
  
  // Loss is total margin
  let netPnl = -pos.margin;
  
  state.tradeHistory.push({
    type: pos.type,
    size: pos.size,
    leverage: pos.leverage,
    entry: pos.entry,
    exit: simInstance.price,
    pnl: netPnl,
    result: 'liquidation',
    date: new Date().toLocaleTimeString(),
    scenario: simInstance.scenario
  });
  
  state.equityCurve.push(state.balance);
  
  saveState();
  updateSimulatorBalanceUI();
  renderPositionsTable();
  if (simInstance) simInstance.draw();
  
  showToast("LIQUIDATION", `Your position hit liquidation levels. Margin of $${pos.margin.toFixed(2)} lost.`, "error");
}

function renderPositionsTable() {
  const tableBody = document.querySelector('#active-positions-table tbody');
  if (!tableBody) return;
  
  tableBody.innerHTML = '';
  if (state.activePositions.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="7" class="empty-state">No open positions. Use the order panel to open one!</td></tr>`;
    return;
  }
  
  state.activePositions.forEach(pos => {
    let tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="pos-type ${pos.type}">${pos.type.toUpperCase()}</span></td>
      <td>$${pos.size}</td>
      <td>${pos.leverage}x</td>
      <td>$${pos.entry.toFixed(2)}</td>
      <td>$${pos.sl ? pos.sl.toFixed(2) : '-'}</td>
      <td><span id="live-pnl-span" class="pos-pnl profit">$0.00</span></td>
      <td><button class="close-btn" id="close-pos-btn">Close</button></td>
    `;
    
    tr.querySelector('#close-pos-btn').addEventListener('click', () => {
      closePosition(pos, simInstance.price);
    });
    
    tableBody.appendChild(tr);
  });
}


// 4. CANDLESTICK PATTERN GAME INTEGRATION
let gameInstance = null;
function triggerGameStart() {
  if (!gameInstance) {
    gameInstance = new CandlestickPatternGame('game-canvas', {
      onNewCard: (pattern) => {
        // Reset card flip view
        const flashCardElem = document.getElementById('game-flashcard');
        if (flashCardElem) flashCardElem.classList.remove('flipped');
        
        // Load details to back of card
        document.getElementById('card-back-name').innerText = pattern.name;
        document.getElementById('card-back-desc').innerText = pattern.desc;
        
        // Clear assessment banner
        const resBanner = document.getElementById('game-result-banner');
        if (resBanner) {
          resBanner.style.display = 'none';
        }
        
        // Reset button borders
        document.querySelectorAll('.game-btn').forEach(btn => btn.style.borderColor = 'var(--border-light)');
      },
      onAnswerRevealed: (isCorrect, correctType, description, score, total) => {
        // Update score UI
        document.getElementById('game-score-correct').innerText = score;
        document.getElementById('game-score-total').innerText = total;
        
        // Flip card to show details
        const flashCardElem = document.getElementById('game-flashcard');
        if (flashCardElem) flashCardElem.classList.add('flipped');
        
        // Result banner
        const resBanner = document.getElementById('game-result-banner');
        if (resBanner) {
          resBanner.style.display = 'block';
          resBanner.className = isCorrect ? 'quiz-feedback correct' : 'quiz-feedback incorrect';
          resBanner.innerHTML = isCorrect 
            ? `🎉 <strong>Correct!</strong> This is indeed a ${correctType.toUpperCase()} candlestick formation.`
            : `❌ <strong>Incorrect.</strong> The pattern is ${correctType.toUpperCase()}.`;
        }
        
        // XP and streaks logic
        if (isCorrect) {
          state.gameStreak++;
          addXP(10);
          
          if (state.gameStreak >= 5) {
            unlockBadge('streak-master');
          }
        } else {
          state.gameStreak = 0;
        }
        
        saveState();
      }
    });
    
    // Bind buttons
    document.getElementById('opt-bullish').addEventListener('click', () => gameInstance.makeGuess('bullish'));
    document.getElementById('opt-bearish').addEventListener('click', () => gameInstance.makeGuess('bearish'));
    document.getElementById('opt-neutral').addEventListener('click', () => gameInstance.makeGuess('neutral'));
    
    document.getElementById('game-next-btn').addEventListener('click', () => {
      gameInstance.loadNextCard();
    });
  }
}


// 5. GLOSSARY LOAD & SEARCH DATA
const GLOSSARY_ITEMS = [
  { word: "Bid Price", def: "The highest price a buyer is willing to pay for an asset. It sits on the left side of the order book." },
  { word: "Ask Price", def: "The lowest price a seller is willing to accept for an asset. It sits on the right side of the order book." },
  { word: "Spread", def: "The difference between the Bid and Ask prices. Highly liquid markets feature very tight spreads." },
  { word: "Leverage", def: "Using borrowed funds (e.g. 10x) to trade larger volumes than your capital allows, multiplying profits and risks." },
  { word: "Liquidation", def: "The process of a broker closing your trade because price went against you and wiped out your collateral margin." },
  { word: "Stop Loss (SL)", def: "An automated order set to close a trade at a specific price to prevent further losses if the market drops." },
  { word: "Take Profit (TP)", def: "An automated order set to close a trade at a target price to secure profits once the market rallies." },
  { word: "Margin", def: "The collateral amount required to hold a leveraged trade. Higher leverage requires smaller margin." },
  { word: "RSI", def: "Relative Strength Index. A momentum indicator from 0 to 100. Over 70 suggests overbought, under 30 oversold." },
  { word: "Support", def: "A historical price zone where buyers historically entered the market, acting as a floor that keeps price up." },
  { word: "Resistance", def: "A historical price zone where sellers historically took profits, acting as a ceiling that pushes price down." },
  { word: "Drawdown", def: "The percentage drop in your account balance from its highest peak to its lowest valley." },
  { word: "Slippage", def: "The difference between the price you requested in a market order and the actual execution price." },
  { word: "Moving Average", def: "An indicator that calculates the average price of an asset over N candles to smooth out volatility." }
];

function loadGlossaryData() {
  const gGrid = document.getElementById('glossary-grid');
  const search = document.getElementById('glossary-search');
  
  if (!gGrid) return;
  
  const renderList = (filterQuery = '') => {
    gGrid.innerHTML = '';
    
    let filtered = GLOSSARY_ITEMS.filter(item => 
      item.word.toLowerCase().includes(filterQuery.toLowerCase()) || 
      item.def.toLowerCase().includes(filterQuery.toLowerCase())
    );
    
    if (filtered.length === 0) {
      gGrid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:32px; color:var(--text-muted);">No terms matched your search.</div>`;
      return;
    }
    
    filtered.forEach(item => {
      let card = document.createElement('div');
      card.className = 'glossary-card';
      card.innerHTML = `
        <div class="glossary-word">${item.word}</div>
        <div class="glossary-definition">${item.def}</div>
      `;
      gGrid.appendChild(card);
    });
  };
  
  // Bind input search listener once
  if (search && !search.dataset.bound) {
    search.dataset.bound = "true";
    search.addEventListener('input', (e) => {
      renderList(e.target.value);
    });
  }
  
  renderList();
}


// PAGE INITIALIZATION
window.addEventListener('DOMContentLoaded', () => {
  loadState();
  handleNavigation();
  
  // Navigate to Dashboard on startup
  const dbBtn = document.querySelector('[data-target="view-dashboard"]');
  if (dbBtn) dbBtn.click();
  
  // Level modal close
  const lvlClose = document.getElementById('level-modal-close-btn');
  if (lvlClose) {
    lvlClose.addEventListener('click', closeLevelModal);
  }
  
  // Profile Reset bind
  const resetBtn = document.getElementById('profile-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', resetState);
  }
  
  // Register Service Worker and PWA Install
  initTradePwa();
});

// ==========================================================================
// PWA REGISTRATION & INSTALLATION HANDLER (CONJECTURA STYLE)
// ==========================================================================
let deferredTradePrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredTradePrompt = e;
  const pwaInstallBtn = document.getElementById('pwa-install-btn');
  if (pwaInstallBtn) {
    pwaInstallBtn.classList.remove('hide');
  }
  if (window.location.search.includes('install=true') || window.location.hash.includes('install')) {
    deferredTradePrompt.prompt();
  }
});

window.addEventListener('appinstalled', () => {
  deferredTradePrompt = null;
  const pwaInstallBtn = document.getElementById('pwa-install-btn');
  if (pwaInstallBtn) {
    pwaInstallBtn.classList.add('hide');
  }
  console.log('TradeLab PWA installed successfully');
});

function initTradePwa() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js')
        .then(reg => console.log('TradeLab Service Worker registered:', reg.scope))
        .catch(err => console.log('TradeLab Service Worker registration failed:', err));
    });
  }

  const pwaInstallBtn = document.getElementById('pwa-install-btn');
  if (pwaInstallBtn) {
    if (deferredTradePrompt) {
      pwaInstallBtn.classList.remove('hide');
    }
    pwaInstallBtn.addEventListener('click', () => {
      if (deferredTradePrompt) {
        deferredTradePrompt.prompt();
        deferredTradePrompt.userChoice.then((choiceResult) => {
          if (choiceResult.outcome === 'accepted') {
            console.log('User accepted the TradeLab PWA install prompt');
          }
          deferredTradePrompt = null;
          pwaInstallBtn.classList.add('hide');
        });
      }
    });
  }
}

