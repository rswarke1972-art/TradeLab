const LESSONS = [
  {
    id: "intro-markets",
    title: "Introduction to Markets",
    summary: "Learn the absolute basics of order books, bid-ask spreads, and financial instruments.",
    content: `
      <p>Financial trading is the process of buying and selling financial assets with the goal of making a profit. These assets can include <strong>Stocks</strong> (shares of ownership in a company), <strong>Forex</strong> (foreign currencies, traded in pairs like EUR/USD), and <strong>Cryptocurrencies</strong> (digital currencies like Bitcoin).</p>
      
      <h3>How Prices Move: The Order Book</h3>
      <p>In any market, price is determined by supply and demand. This interaction is recorded in the <strong>Order Book</strong>, which is a real-time list of buy orders (Bids) and sell orders (Asks) placed by market participants.</p>
      
      <ul>
        <li><strong>Bid (Buyers):</strong> The highest price buyers are willing to pay for an asset.</li>
        <li><strong>Ask (Sellers):</strong> The lowest price sellers are willing to accept for an asset.</li>
        <li><strong>Spread:</strong> The difference between the highest Bid and the lowest Ask. In highly liquid markets, the spread is tiny (pennies), while in illiquid markets, it can be quite large.</li>
      </ul>
      
      <h3>Types of Orders</h3>
      <p>When entering a trade, you have two primary ways to buy or sell:</p>
      <ol>
        <li><strong>Market Order:</strong> Executes immediately at the best available current market price. Use this when speed of entry is more important than the exact price.</li>
        <li><strong>Limit Order:</strong> Specifies the exact price at which you want to buy or sell. The trade only executes if the market price reaches your specified price.</li>
      </ol>
    `,
    interactiveType: "order_book_demo",
    quiz: {
      question: "If Bitcoin's highest buyer (Bid) is at $50,000 and the lowest seller (Ask) is at $50,010, what is the bid-ask spread?",
      options: [
        "$50,000",
        "$10",
        "$50,010",
        "0.1%"
      ],
      correctIndex: 1,
      explanation: "The spread is the difference between the lowest seller's Ask ($50,010) and the highest buyer's Bid ($50,000), which equals $10. Tight spreads indicate high liquidity and lower trading costs."
    }
  },
  {
    id: "candlestick-basics",
    title: "Understanding Candlesticks",
    summary: "Master the visual language of Japanese candlesticks: wicks, bodies, open, and close.",
    content: `
      <p>In financial charts, price movement over time is most commonly represented by <strong>Japanese Candlesticks</strong>. Each candlestick tells a story about the battle between buyers (bulls) and sellers (bears) during a specific time frame (e.g., 5 minutes, 1 hour, or 1 day).</p>
      
      <h3>Anatomy of a Candlestick</h3>
      <p>A standard candlestick has three primary components:</p>
      <ul>
        <li><strong>Real Body:</strong> The thick colored section in the middle. It shows the range between the Opening price and Closing price of the period.</li>
        <li><strong>Upper Wick (Shadow):</strong> The thin line extending above the body, representing the highest price reached during the period.</li>
        <li><strong>Lower Wick (Shadow):</strong> The thin line extending below the body, representing the lowest price reached during the period.</li>
      </ul>
      
      <h3>Bullish vs. Bearish Candles</h3>
      <ul>
        <li><strong>Bullish Candle (usually Green or White):</strong> Indicates that the price went up. The Close price is <em>higher</em> than the Open price. The Open is at the bottom of the body, and the Close is at the top.</li>
        <li><strong>Bearish Candle (usually Red or Black):</strong> Indicates that the price went down. The Close price is <em>lower</em> than the Open price. The Open is at the top of the body, and the Close is at the bottom.</li>
      </ul>
    `,
    interactiveType: "anatomy_demo",
    quiz: {
      question: "On a standard RED (bearish) candlestick, where is the opening price located relative to the closing price?",
      options: [
        "The opening price is at the top of the real body, and the closing price is at the bottom.",
        "The opening price is at the bottom of the real body, and the closing price is at the top.",
        "The opening price is at the top of the upper wick.",
        "The opening price is at the bottom of the lower wick."
      ],
      correctIndex: 0,
      explanation: "For a bearish (red) candle, price falls during the period. Therefore, the open price is at the top of the real body, and the close price is at the bottom of the body. Wicks represent the price extremes (High and Low) reached during that time."
    }
  },
  {
    id: "support-resistance",
    title: "Support & Resistance",
    summary: "Identify key supply and demand levels to find logical entry and exit zones.",
    content: `
      <p>Markets do not move in straight lines. They wave up and down, establishing pivot levels. Two of the most important concepts in technical analysis are <strong>Support</strong> and <strong>Resistance</strong>.</p>
      
      <h3>Support (The Floor)</h3>
      <p>Support is a price level where a downtrend tends to pause due to a concentration of buying interest (demand). Think of support as a floor that keeps the price from falling further. When price approaches support, buyers see a bargain and step in, while sellers hesitate to sell at cheap prices.</p>
      
      <h3>Resistance (The Ceiling)</h3>
      <p>Resistance is a price level where an uptrend tends to pause due to a concentration of selling interest (supply). Think of resistance as a ceiling that prevents the price from rising higher. When price approaches resistance, sellers see an opportunity to take profits, and buyers refuse to buy at expensive peaks.</p>
      
      <h3>Role Reversal</h3>
      <p>A classic principle in charting is that <strong>once support is broken, it often turns into resistance</strong>. Conversely, when resistance is broken to the upside, it frequently becomes a support level on a subsequent retest.</p>
    `,
    interactiveType: "sr_demo",
    quiz: {
      question: "What is the common market behavior when a major resistance level is broken to the upside?",
      options: [
        "It will immediately crash to zero.",
        "It is likely to act as a support level when price pulls back to retest it.",
        "It makes it impossible to draw trendlines.",
        "It guarantees the price will range sideways forever."
      ],
      correctIndex: 1,
      explanation: "This is known as a 'Role Reversal'. Once a resistance ceiling is broken, it becomes a support floor because market participants who missed the initial breakout wait for a pullback to buy near that same level, creating fresh demand."
    }
  },
  {
    id: "indicators-basics",
    title: "Technical Indicators",
    summary: "Unlock the power of Moving Averages and the Relative Strength Index (RSI).",
    content: `
      <p>Technical indicators are mathematical calculations based on historical price, volume, or open interest. They help traders filter market noise, identify trend strength, and find momentum shifts.</p>
      
      <h3>1. Moving Averages (MA)</h3>
      <p>A Moving Average smooths out price action by filtering out short-term fluctuations. The two most common types are:</p>
      <ul>
        <li><strong>Simple Moving Average (SMA):</strong> The average price over a set number of periods (e.g., 50-day average).</li>
        <li><strong>Exponential Moving Average (EMA):</strong> Similar to SMA but places greater weight on recent prices, making it react faster to current trends.</li>
        <li><em>Crosses:</em> A 'Golden Cross' occurs when a short-term MA (e.g., 50 MA) crosses above a long-term MA (e.g., 200 MA), signaling a bullish trend. A 'Death Cross' is the opposite, signaling a bearish trend.</li>
      </ul>
      
      <h3>2. Relative Strength Index (RSI)</h3>
      <p>The RSI is a momentum oscillator that measures the speed and change of price movements on a scale from 0 to 100.</p>
      <ul>
        <li><strong>Oversold (< 30):</strong> Suggests the asset has fallen too far, too fast, and might be ripe for a bullish rebound or relief rally.</li>
        <li><strong>Overbought (> 70):</strong> Suggests the asset has risen too quickly and may experience a cooling-off period or a bearish pullback.</li>
      </ul>
    `,
    interactiveType: "indicators_demo",
    quiz: {
      question: "An asset is trending upward, but its RSI value reaches 82. What does this suggest?",
      options: [
        "The asset is technically oversold and will likely rally further.",
        "The asset is overbought, suggesting the uptrend is extended and could pull back soon.",
        "The moving averages are about to form a Death Cross.",
        "The asset's price has frozen."
      ],
      correctIndex: 1,
      explanation: "An RSI above 70 is considered 'overbought', indicating that momentum is very strong but may be overextended. A reading of 82 is deep inside overbought territory, warning traders to exercise caution in placing new buy orders, as a correction or consolidation is likely."
    }
  },
  {
    id: "risk-management",
    title: "Risk Management",
    summary: "The secret to survival: Learn stop losses, position sizing, and the 2% rule.",
    content: `
      <p>The most important truth in trading is simple: <strong>No trading strategy is 100% accurate.</strong> Professional traders focus far more on managing risk than predicting the future. Without risk management, a single bad trade can wipe out your entire account.</p>
      
      <h3>The Golden Rules of Survival</h3>
      <ul>
        <li><strong>1. Always Use a Stop Loss (SL):</strong> A Stop Loss is a pending order that automatically closes your trade at a predetermined price if the trade goes against you, capping your maximum loss.</li>
        <li><strong>2. The 1% - 2% Risk Rule:</strong> You should never risk losing more than 1% to 2% of your total account balance on a single trade. For example, on a $10,000 account, a 2% risk limit means your trade must be stopped out before losing more than $200.</li>
        <li><strong>3. Risk-to-Reward Ratio (R:R):</strong> Aim for trades where the potential profit (Take Profit) is at least twice the size of the potential loss (Stop Loss). An R:R of 1:2 means if you risk $100, you stand to make $200. If your R:R is 1:2, you only need to be right 40% of the time to remain highly profitable!</li>
      </ul>
      
      <h3>How to Size Your Positions</h3>
      <p>To calculate the number of units to buy/sell:</p>
      <div style="background: var(--bg-dark); padding: 12px; border-radius: 8px; font-family: monospace; border: 1px solid var(--border-light); margin: 12px 0;">
        Position Size = (Account Balance × Risk %) / Distance to Stop Loss
      </div>
    `,
    interactiveType: "risk_demo",
    quiz: {
      question: "If you have a $10,000 account and practice the 2% risk rule, and your stop loss is set at a distance of $50, how much capital are you risking, and what is your max loss?",
      options: [
        "Risking $500, max loss is $500",
        "Risking the whole $10,000",
        "Risking $200, which is your maximum loss if stopped out",
        "Risking $50, max loss is $200"
      ],
      correctIndex: 2,
      explanation: "Under the 2% risk rule, the maximum money you can lose on a single trade is 2% of $10,000 = $200. Your position sizing must be calculated so that if the price hits your $50 stop loss distance, your total loss is exactly $200."
    }
  },
  {
    id: "trading-psychology",
    title: "Psychology & Discipline",
    summary: "Conquer the mental battles: Fear, greed, revenge trading, and FOMO.",
    content: `
      <p>A trader can have the best strategy and perfect indicators, but they will still lose money if they cannot control their emotions. Trading psychology is the study of how fear, greed, and ego affect trading decisions.</p>
      
      <h3>The Four Emotional Traps</h3>
      <ol>
        <li><strong>Greed:</strong> Wanting to get rich too quickly. Greed leads to over-leveraging (using too much buying power), ignoring stop losses, and staying in trades too long.</li>
        <li><strong>Fear:</strong> Fear of losing money or being wrong. Fear leads to closing winning trades too early (fear of losing gains) or hesitation to pull the trigger on valid trade setups.</li>
        <li><strong>FOMO (Fear of Missing Out):</strong> Seeing a price rise rapidly and jumping in at the very top out of panic of being left behind. FOMO trades almost always execute right before a reversal.</li>
        <li><strong>Revenge Trading:</strong> After experiencing a loss, immediately entering another trade (often with larger sizes) to try and win the money back. This is emotional gambling and typically doubles the losses.</li>
      </ol>
      
      <h3>Building a Trading Plan</h3>
      <p>To succeed, treat trading like a business: maintain a trading journal, set rules for when to shut down for the day, and execute your strategy systematically like a machine.</p>
    `,
    interactiveType: "psychology_demo",
    quiz: {
      question: "After losing three trades in a row, a trader immediately enters a massive trade with 10x leverage to 'win back' their losses. What psychological trap did they fall into?",
      options: [
        "FOMO (Fear of Missing Out)",
        "Overconfidence",
        "Revenge Trading",
        "Risk-Aversion"
      ],
      correctIndex: 2,
      explanation: "This is revenge trading. It is driven by anger and frustration over losses. Instead of stepping back and evaluating their plan, the trader acts impulsively to recover losses, exposing themselves to catastrophic account wipeouts."
    }
  }
];
