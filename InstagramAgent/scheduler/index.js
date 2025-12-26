require('dotenv').config();
const Queue = require('bull');
const mongoose = require('mongoose');
const Content = require('../backend/src/models/Content');
const InstagramAccount = require('../backend/src/models/InstagramAccount');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/instagrowth', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Create queue
const contentQueue = new Queue('content posting', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

// Process jobs
contentQueue.process(async (job) => {
  const { contentId } = job.data;
  
  console.log(`Processing content job: ${contentId}`);
  
  try {
    const content = await Content.findById(contentId).populate('accountId');
    if (!content) {
      throw new Error('Content not found');
    }

    if (content.status === 'posted') {
      return { success: true, message: 'Already posted' };
    }

    // Compliance checks
    const account = content.accountId;
    const now = new Date();
    const lastAction = account.lastActionAt ? new Date(account.lastActionAt) : null;

    if (lastAction) {
      const timeSinceLastAction = (now - lastAction) / 1000;
      const minDelay = account.complianceSettings?.minDelaySeconds || 30;

      if (timeSinceLastAction < minDelay) {
        const waitTime = minDelay - timeSinceLastAction;
        console.log(`Compliance delay: waiting ${waitTime} seconds`);
        await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
      }
    }

    // Check daily limit
    if (account.actionsToday >= (account.complianceSettings?.actionsPerHour || 20)) {
      throw new Error('Daily action limit reached');
    }

    // Post to Instagram (placeholder)
    console.log(`Posting content ${contentId} to Instagram account ${account.username}`);
    
    // TODO: Implement actual Instagram posting
    // await postToInstagram(account, content);

    // Update content
    content.status = 'posted';
    content.postedAt = new Date();
    await content.save();

    // Update account
    account.lastActionAt = new Date();
    account.actionsToday += 1;
    await account.save();

    console.log(`Content ${contentId} posted successfully`);
    return { success: true, message: 'Content posted successfully' };
  } catch (error) {
    console.error('Error processing content job:', error);
    throw error;
  }
});

// Reset daily action counts (run daily at midnight)
setInterval(async () => {
  try {
    await InstagramAccount.updateMany({}, { $set: { actionsToday: 0 } });
    console.log('Daily action counts reset');
  } catch (error) {
    console.error('Error resetting action counts:', error);
  }
}, 24 * 60 * 60 * 1000); // 24 hours

console.log('Scheduler service started');

