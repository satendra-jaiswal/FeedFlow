const express = require('express');
const router = express.Router();
const { db, dbUtils } = require('./db');
const { startAutomationForUser, stopAutomationForUser } = require('./automation');

// Get current date string
function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

// 1. User Onboarding
router.post('/onboarding', async (req, res) => {
  try {
    const { username, email, boosts, reduces } = req.body;
    
    // Check if user exists
    let user = await dbUtils.get("SELECT * FROM users LIMIT 1");
    let userId;

    if (user) {
      await dbUtils.run(`
        UPDATE users 
        SET username = ?, email = ?
        WHERE id = ?
      `, [username || 'user', email, user.id]);
      userId = user.id;
      console.log(`User ${username} profile updated.`);
    } else {
      const result = await dbUtils.run(`
        INSERT INTO users (username, email, ig_status, automation_active, personalization_score, mode)
        VALUES (?, ?, 'Disconnected', 0, 50, 'Simulation')
      `, [username || 'user', email]);
      userId = result.id;
      console.log(`User ${username} profile created.`);
    }

    // Replace preferences
    await dbUtils.run("DELETE FROM preferences WHERE user_id = ?", [userId]);

    const stmt = db.prepare("INSERT INTO preferences (user_id, topic, type, weight) VALUES (?, ?, ?, ?)");
    if (Array.isArray(boosts)) {
      boosts.forEach(topic => stmt.run(userId, topic, 'boost', 1.0));
    }
    if (Array.isArray(reduces)) {
      reduces.forEach(topic => stmt.run(userId, topic, 'reduce', 1.0));
    }
    stmt.finalize();

    res.json({ success: true, message: 'Onboarding complete', userId });
  } catch (error) {
    console.error('Onboarding API error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. Get User Info
router.get('/user', async (req, res) => {
  try {
    const user = await dbUtils.get("SELECT * FROM users LIMIT 1");
    if (!user) {
      return res.json({ success: false, message: 'No user onboarded yet' });
    }

    const preferences = await dbUtils.all("SELECT topic, type FROM preferences WHERE user_id = ?", [user.id]);
    const boosts = preferences.filter(p => p.type === 'boost').map(p => p.topic);
    const reduces = preferences.filter(p => p.type === 'reduce').map(p => p.topic);

    res.json({
      success: true,
      user: {
        ...user,
        boosts,
        reduces
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Command Dashboard (Stats + Live Console Logs)
router.get('/dashboard', async (req, res) => {
  try {
    const user = await dbUtils.get("SELECT * FROM users LIMIT 1");
    if (!user) {
      return res.json({ success: false, message: 'No user config found' });
    }

    // 1. Get action counts
    const totalActionsRow = await dbUtils.get(
      "SELECT COUNT(*) as total FROM logs WHERE user_id = ? AND action_type IN ('like', 'comment', 'report', 'scroll')",
      [user.id]
    );
    const totalActions = totalActionsRow ? totalActionsRow.total : 0;

    // 2. Get last activity timestamp
    const lastActivityRow = await dbUtils.get(
      "SELECT timestamp FROM logs WHERE user_id = ? ORDER BY id DESC LIMIT 1",
      [user.id]
    );
    const lastActivityTime = lastActivityRow ? lastActivityRow.timestamp : null;

    // 3. Get recent logs for terminal window (last 20 entries)
    const logs = await dbUtils.all(
      "SELECT id, action_type, topic, details, timestamp FROM logs WHERE user_id = ? ORDER BY id DESC LIMIT 20",
      [user.id]
    );

    res.json({
      success: true,
      dashboard: {
        username: user.username,
        ig_username: user.ig_username,
        ig_status: user.ig_status,
        automation_active: user.automation_active === 1,
        speed_preset: user.speed_preset,
        personalization_score: user.personalization_score,
        mode: user.mode,
        last_sync: user.last_sync,
        total_actions: totalActions,
        last_activity_time: lastActivityTime,
        logs: logs.reverse() // send in chronological order for terminal streaming
      }
    });
  } catch (error) {
    console.error('Dashboard API error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Update Preferences
router.post('/preferences', async (req, res) => {
  try {
    const { boosts, reduces } = req.body;
    const user = await dbUtils.get("SELECT id FROM users LIMIT 1");
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Replace
    await dbUtils.run("DELETE FROM preferences WHERE user_id = ?", [user.id]);

    const stmt = db.prepare("INSERT INTO preferences (user_id, topic, type, weight) VALUES (?, ?, ?, ?)");
    if (Array.isArray(boosts)) {
      boosts.forEach(topic => stmt.run(user.id, topic, 'boost', 1.0));
    }
    if (Array.isArray(reduces)) {
      reduces.forEach(topic => stmt.run(user.id, topic, 'reduce', 1.0));
    }
    stmt.finalize();

    res.json({ success: true, message: 'Preferences updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. Connect Instagram Account
router.post('/connect', async (req, res) => {
  try {
    const { ig_username, ig_password, mode } = req.body;
    const user = await dbUtils.get("SELECT id FROM users LIMIT 1");
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not created yet' });
    }

    // Set connection status
    await dbUtils.run(`
      UPDATE users 
      SET ig_username = ?, ig_password = ?, ig_status = 'Connected', mode = ?, last_sync = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [ig_username, ig_password || 'demo123', mode || 'Simulation', user.id]);

    // Insert sync event
    await dbUtils.run(
      "INSERT INTO logs (user_id, action_type, topic, details) VALUES (?, 'info', NULL, ?)",
      [user.id, `Instagram account linked successfully (@${ig_username}) in ${mode} mode.`]
    );

    res.json({ 
      success: true, 
      message: 'Connected to Instagram account', 
      ig_username, 
      mode 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. Disconnect Instagram
router.post('/disconnect', async (req, res) => {
  try {
    const user = await dbUtils.get("SELECT id FROM users LIMIT 1");
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Stop active automation
    stopAutomationForUser(user.id);

    await dbUtils.run(`
      UPDATE users 
      SET ig_username = NULL, ig_password = NULL, ig_status = 'Disconnected', automation_active = 0 
      WHERE id = ?
    `, [user.id]);

    await dbUtils.run(
      "INSERT INTO logs (user_id, action_type, topic, details) VALUES (?, 'info', NULL, 'Instagram account disconnected.')",
      [user.id]
    );

    res.json({ success: true, message: 'Disconnected from Instagram account' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. Toggle Automation Engine
router.post('/automation/toggle', async (req, res) => {
  try {
    const { active, speed_preset } = req.body;
    const user = await dbUtils.get("SELECT * FROM users LIMIT 1");
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isActive = active ? 1 : 0;
    const speed = speed_preset || user.speed_preset;

    await dbUtils.run(`
      UPDATE users 
      SET automation_active = ?, speed_preset = ? 
      WHERE id = ?
    `, [isActive, speed, user.id]);

    if (isActive === 1) {
      await startAutomationForUser(user.id);
      await dbUtils.run(
        "INSERT INTO logs (user_id, action_type, topic, details) VALUES (?, 'info', NULL, ?)",
        [user.id, `Automation engine toggled to ACTIVE. Speed preset: ${speed}.`]
      );
    } else {
      stopAutomationForUser(user.id);
      await dbUtils.run(
        "INSERT INTO logs (user_id, action_type, topic, details) VALUES (?, 'info', NULL, 'Automation engine toggled to PAUSED.')",
        [user.id]
      );
    }

    res.json({ 
      success: true, 
      automation_active: isActive === 1,
      speed_preset: speed,
      message: isActive === 1 ? 'Automation activated' : 'Automation paused'
    });
  } catch (error) {
    console.error('Toggle automation error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 8. Analytics Data (Personalization Progress + Topic breakdown)
router.get('/analytics', async (req, res) => {
  try {
    const user = await dbUtils.get("SELECT id FROM users LIMIT 1");
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Fetch relevance scores for past 7 records
    const history = await dbUtils.all(
      "SELECT date, relevance_score, actions_count FROM analytics WHERE user_id = ? ORDER BY date DESC LIMIT 7",
      [user.id]
    );

    // Fetch topic logs to build interaction breakdown chart
    const logs = await dbUtils.all(`
      SELECT topic, action_type, COUNT(*) as count 
      FROM logs 
      WHERE user_id = ? AND topic IS NOT NULL AND action_type IN ('like', 'comment', 'report', 'scroll')
      GROUP BY topic, action_type
    `, [user.id]);

    // Format logs into categorized counts
    const topicBreakdown = {};
    logs.forEach(log => {
      if (!topicBreakdown[log.topic]) {
        topicBreakdown[log.topic] = { likes: 0, skips: 0 };
      }
      if (log.action_type === 'like' || log.action_type === 'comment') {
        topicBreakdown[log.topic].likes += log.count;
      } else if (log.action_type === 'report' || log.action_type === 'scroll') {
        topicBreakdown[log.topic].skips += log.count;
      }
    });

    res.json({
      success: true,
      history: history.reverse(),
      topicBreakdown
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
