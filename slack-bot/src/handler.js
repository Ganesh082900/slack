require('dotenv').config();
const { App } = require('@slack/bolt');
const axios = require('axios');

const app = new App({
    token: process.env.SLACK_BOT_TOKEN,
    signingSecret: process.env.SLACK_SIGNING_SECRET,
    socketMode: true,                  
    appToken: process.env.SLACK_APP_TOKEN 
});

function cleanMessage(text) {
    if (!text) return "";
    return text.replace(/<@.*?>/g, "").trim();
}

app.message(async ({ message, say, client, logger }) => {
    try {
        // Ignore messages not coming from a DM with the bot
        if (message.channel_type !== 'im') {
            return;
        }

        const userId = message.user;
        const rawText = message.text;
        const query = cleanMessage(rawText);

        logger.info(`User ${userId} asked: "${query}"`);

        // Acknowledge the message quickly
        // await say(`Got your question! Thinking… 🤔`);

        // Call knowledge base API
        let runAgentResponse = "";

        try {
            const response = await axios.post(process.env.RUNAGENT_BASE_API, {
                user_id: userId,
                question: query
            });

            runAgentResponse = response.data.answer;
        } catch (error) {
            runAgentResponse = `This is the API response. (${error.message})`;
        }

        // Reply back in DM
        await say({
            text: `${runAgentResponse}`
        });

    } catch (err) {
        console.error("DM handler error:", err);
    }
});

(async () => {
    await app.start();
    console.log("⚡️ Jessica Bot (Socket Mode) is running!");
})();
