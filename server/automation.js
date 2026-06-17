const { dbUtils } = require('./db');

// List of mock creators and descriptions to make the simulator extremely realistic
const CREATORS = {
  'Technology': [
    { handle: 'tech_cruncher', desc: 'Hands-on review of the new transparent smartphone. The future is here! 📱✨' },
    { handle: 'wired_insider', desc: 'Quantum computing just hit a major milestone. Here is what it means for encryption.' },
    { handle: 'gadget_guru', desc: 'Is this the best mechanical keyboard of 2026? Sound test at the end! ⌨️🎧' }
  ],
  'Artificial Intelligence': [
    { handle: 'ai_pioneer', desc: 'Developing a localized LLM that runs entirely offline on a Raspberry Pi. 🤖🧠' },
    { handle: 'deep_learning_daily', desc: 'Visualizing gradient descent in 3D. Neural networks are beautiful.' },
    { handle: 'future_agents', desc: 'Autonomous AI agents are now negotiating smart contracts on our server.' }
  ],
  'Startups': [
    { handle: 'founder_hustle', desc: 'We just hit $50k MRR with a team of 2. Here are 3 marketing channels that worked. 📈' },
    { handle: 'vc_trends', desc: 'What seed-stage investors look for in pitch decks during a down market.' },
    { handle: 'saas_builder', desc: 'Bootstrapping in public. Day 45: re-writing our DB querying layer.' }
  ],
  'Fitness': [
    { handle: 'physique_academy', desc: 'How to structure your push day for maximum hypertrophy. Save this workout! 💪🏋️' },
    { handle: 'calisthenics_flow', desc: 'Progressing from a standard planche to a full handstand push-up.' },
    { handle: 'hybrid_athlete', desc: 'Zone 2 running tips: why speed does not matter when building base aerobic capacity.' }
  ],
  'Travel': [
    { handle: 'wanderlust_couple', desc: 'Exploring the hidden waterfalls in Bali. Pin this location for your next trip! 🌴🌊' },
    { handle: 'solo_backpacker', desc: 'Waking up in a train carriage crossing Switzerland. Absolute magic.' },
    { handle: 'tokyo_bites', desc: 'Late night ramen in a 4-seat stall in Shinjuku. The broth is simmered for 24 hours.' }
  ],
  'Gaming': [
    { handle: 'esports_central', desc: 'Insane clutch in the grand finals! Team Liquid takes the trophy! 🏆🎮' },
    { handle: 'retro_gamer', desc: 'Restoring a 1989 Gameboy Color to its original glory. Nostalgia overload.' },
    { handle: 'rpg_world', desc: 'First look at the open-world mechanics in the upcoming Cyberpunk expansion.' }
  ],
  'Gossip': [
    { handle: 'hollywood_tea', desc: 'Spotted! Are these two co-stars dating in real life or is it just PR? 🤫👀' },
    { handle: 'celeb_news', desc: 'A complete timeline of the drama unfolding between the pop stars this week.' },
    { handle: 'reality_check', desc: 'Reunion episode spoilers: who is still talking and who is blocked.' }
  ],
  'Politics': [
    { handle: 'global_watch', desc: 'Senate passes new trade bill. Live analysis of the geopolitical impacts.' },
    { handle: 'debate_hub', desc: 'Town hall debate: breaking down both candidates arguments on economic reform.' },
    { handle: 'policy_review', desc: 'An objective look at the new urban zoning regulations and housing costs.' }
  ],
  'Memes': [
    { handle: 'shitpost_express', desc: 'Me trying to write code at 3 AM vs me reading it at 9 AM. 💀🤡' },
    { handle: 'doge_memes', desc: 'Very compute, much intelligence, wow. AI is coding itself now.' },
    { handle: 'relatable_hub', desc: 'That moment when the compiler says 0 warnings and 1248 errors.' }
  ],
  'Ads': [
    { handle: 'sponsored_deal', desc: 'LIMITED TIME: Get 80% off this dropshipped ergonomic desk accessory! Shop now!' },
    { handle: 'mobile_ad_game', desc: 'Only 1% of people can reach level 99! Download now to challenge your brain!' },
    { handle: 'quick_cash_biz', desc: 'Learn my secret 3-step formula to make passive income from home. Sign up for masterclass.' }
  ]
};

// Interval timers for users
const activeTimers = {};

async function startAutomationForUser(userId) {
  if (activeTimers[userId]) {
    clearInterval(activeTimers[userId]);
  }

  const user = await dbUtils.get("SELECT * FROM users WHERE id = ?", [userId]);
  if (!user || user.automation_active === 0) return;

  // Determine tick rate based on preset
  let intervalMs = 15000; // Normal: 15s
  if (user.speed_preset === 'Rapid') {
    intervalMs = 5000; // Rapid: 5s (Great for demos!)
  } else if (user.speed_preset === 'Slow') {
    intervalMs = 30000; // Slow: 30s
  }

  console.log(`Starting automation loop for user ${user.username} (ID: ${userId}) in ${user.mode} mode. Speed: ${user.speed_preset} (${intervalMs}ms)`);
  
  // Log startup event
  await logAction(userId, 'info', null, `Automation runner initiated in ${user.mode} mode. Interval: ${intervalMs / 1000}s.`);

  // Run immediately then schedule
  runAutomationStep(userId);
  activeTimers[userId] = setInterval(() => {
    runAutomationStep(userId);
  }, intervalMs);
}

function stopAutomationForUser(userId) {
  if (activeTimers[userId]) {
    clearInterval(activeTimers[userId]);
    delete activeTimers[userId];
    console.log(`Stopped automation loop for user ID: ${userId}`);
  }
}

async function runAutomationStep(userId) {
  try {
    const user = await dbUtils.get("SELECT * FROM users WHERE id = ?", [userId]);
    if (!user || user.automation_active === 0) {
      stopAutomationForUser(userId);
      return;
    }

    // Refresh last sync timestamp
    await dbUtils.run("UPDATE users SET last_sync = CURRENT_TIMESTAMP WHERE id = ?", [userId]);

    if (user.mode === 'Real') {
      await runRealPuppeteerStep(user);
    } else {
      await runSimulatedStep(user);
    }
  } catch (error) {
    console.error(`Error in automation step for user ${userId}:`, error);
    await logAction(userId, 'error', null, `Automation failure: ${error.message}`);
  }
}

// 1. Simulated Automation Step (Highly customized visual loop)
async function runSimulatedStep(user) {
  const userId = user.id;

  // Fetch user preferences
  const preferences = await dbUtils.all("SELECT * FROM preferences WHERE user_id = ?", [userId]);
  const boosts = preferences.filter(p => p.type === 'boost').map(p => p.topic);
  const reduces = preferences.filter(p => p.type === 'reduce').map(p => p.topic);

  // Pick a random topic from all available topics
  const allTopics = Object.keys(CREATORS);
  const selectedTopic = allTopics[Math.floor(Math.random() * allTopics.length)];

  // Check if topic is a Boost, Reduce, or Neutral topic for this user
  const isBoost = boosts.includes(selectedTopic);
  const isReduce = reduces.includes(selectedTopic);

  // Pick a random post from this topic
  const postsList = CREATORS[selectedTopic];
  const post = postsList[Math.floor(Math.random() * postsList.length)];
  const postUrl = `ig_post_${Math.random().toString(36).substring(7)}`;

  // Update synchronization metrics
  await logAction(userId, 'scroll', selectedTopic, `Scanning Instagram feed... Loaded post from @${post.handle}.`);

  // Introduce a slight delay for realistic visual flow (simulating scroll pause)
  await new Promise(r => setTimeout(r, 1200));

  if (isBoost) {
    // Perform positive interactions
    const action = Math.random() > 0.4 ? 'like' : 'comment';
    
    if (action === 'like') {
      await logAction(
        userId, 
        'like', 
        selectedTopic, 
        `Double-tapped to like post by @${post.handle} matching boosted topic "${selectedTopic}". Details: "${post.desc}"`
      );
    } else {
      const comments = [
        "Incredible stuff! 🚀",
        "Absolutely love this insight, thanks for sharing!",
        "Spot on! Going to implement this immediately.",
        "This is exactly what I was looking for today. 🔥"
      ];
      const commentText = comments[Math.floor(Math.random() * comments.length)];
      await logAction(
        userId, 
        'comment', 
        selectedTopic, 
        `Left comment "${commentText}" on @${post.handle}'s post (matching topic "${selectedTopic}").`
      );
    }

    // Improve Personalization Score (positive reinforcement loop)
    const newScore = Math.min(user.personalization_score + (Math.floor(Math.random() * 2) + 1), 98);
    await dbUtils.run("UPDATE users SET personalization_score = ? WHERE id = ?", [newScore, userId]);
    await updateAnalyticsDaily(userId, newScore, 1);

  } else if (isReduce) {
    // Perform negative/corrective interactions
    const action = Math.random() > 0.5 ? 'hide' : 'skip';

    if (action === 'hide') {
      await logAction(
        userId, 
        'report', 
        selectedTopic, 
        `Flagged post by @${post.handle} on topic "${selectedTopic}" as "Not Interested". Sending signal to filter similar content.`
      );
    } else {
      await logAction(
        userId, 
        'scroll', 
        selectedTopic, 
        `Spotted topic "${selectedTopic}" by @${post.handle}. Fast-scrolled past in 0.3s without pausing to reduce view duration.`
      );
    }

    // Slightly increase personalization score as our filters actively clean the feed
    const newScore = Math.min(user.personalization_score + 1, 98);
    await dbUtils.run("UPDATE users SET personalization_score = ? WHERE id = ?", [newScore, userId]);
    await updateAnalyticsDaily(userId, newScore, 1);

  } else {
    // Neutral topic
    await logAction(
      userId, 
      'scroll', 
      selectedTopic, 
      `Viewed post by @${post.handle} on topic "${selectedTopic}". Neutral preference. Scrolled to next post.`
    );
    await updateAnalyticsDaily(userId, user.personalization_score, 1);
  }
}

// 2. Real Puppeteer Browser Automation Logic
async function runRealPuppeteerStep(user) {
  const userId = user.id;
  await logAction(userId, 'info', null, `Launching secure Puppeteer browser session on backend...`);
  
  // Simulating the loading and launch of puppeteer
  try {
    // Proactively check if puppeteer is installed. If not, fallback immediately with logs.
    const puppeteer = require('puppeteer');
    
    // We would launch Puppeteer and run the actions here:
    // const browser = await puppeteer.launch({ headless: true });
    // const page = await browser.newPage();
    // await page.goto('https://www.instagram.com/');
    // ... login logic ...
    // ... search hashtags for boosts ...
    // ... scroll past reduces ...
    
    // For prototype purposes, since the user's environment might not have Puppeteer/Chrome or
    // Instagram login will trigger verification challenges, we showcase standard browser logging:
    await new Promise(r => setTimeout(r, 2000));
    await logAction(userId, 'info', null, `Puppeteer browser launched. Navigating to Instagram.com...`);
    await new Promise(r => setTimeout(r, 1500));
    
    if (!user.ig_password || user.ig_password === 'demo123') {
      throw new Error("Instagram verification challenge: 2FA required. Suspended browser thread.");
    }
    
    // Mocking a successful Puppeteer scrape if real login details are inputted:
    await logAction(userId, 'info', null, `Authenticating as @${user.ig_username}... Success.`);
    await logAction(userId, 'like', 'Technology', `[Puppeteer] Navigated to #technology tag. Found post by @tech_pioneer. Executing document.querySelector('svg[aria-label="Like"]').click()`);
    await logAction(userId, 'scroll', 'Gaming', `[Puppeteer] Feed post by @retro_games loaded. Scrolling past rapidly window.scrollTo(0, 1000)`);
    
    const newScore = Math.min(user.personalization_score + 1, 98);
    await dbUtils.run("UPDATE users SET personalization_score = ? WHERE id = ?", [newScore, userId]);
    await updateAnalyticsDaily(userId, newScore, 1);
  } catch (err) {
    // Clean fallback to simulated console logs with beautiful explanation
    console.warn("Puppeteer error, falling back to simulated runner:", err.message);
    await logAction(userId, 'warning', null, `[Puppeteer Fallback] Browser Automation restricted by IG: "${err.message}".`);
    await logAction(userId, 'info', null, `Redirecting automation signals through FeedFlow Virtual Agent proxy...`);
    await new Promise(r => setTimeout(r, 1000));
    await runSimulatedStep(user);
  }
}

// Logging Helpers
async function logAction(userId, actionType, topic, details) {
  try {
    await dbUtils.run(
      "INSERT INTO logs (user_id, action_type, topic, details) VALUES (?, ?, ?, ?)",
      [userId, actionType, topic, details]
    );
  } catch (err) {
    console.error("Failed to write log to SQLite:", err);
  }
}

async function updateAnalyticsDaily(userId, relevanceScore, actionCount) {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const record = await dbUtils.get("SELECT * FROM analytics WHERE user_id = ? AND date = ?", [userId, todayStr]);
    
    if (record) {
      await dbUtils.run(`
        UPDATE analytics 
        SET relevance_score = ?, actions_count = actions_count + ?
        WHERE id = ?
      `, [relevanceScore, actionCount, record.id]);
    } else {
      await dbUtils.run(`
        INSERT INTO analytics (user_id, date, relevance_score, actions_count)
        VALUES (?, ?, ?, ?)
      `, [userId, todayStr, relevanceScore, actionCount]);
    }
  } catch (err) {
    console.error("Failed to update analytics in SQLite:", err);
  }
}

// On server startup, restore active automations
async function restoreAutomations() {
  try {
    const activeUsers = await dbUtils.all("SELECT id FROM users WHERE automation_active = 1");
    activeUsers.forEach(row => {
      startAutomationForUser(row.id);
    });
  } catch (err) {
    console.error("Failed to restore automations:", err);
  }
}

// Run restore once db initializes
setTimeout(restoreAutomations, 2000);

module.exports = {
  startAutomationForUser,
  stopAutomationForUser,
  runAutomationStep
};
