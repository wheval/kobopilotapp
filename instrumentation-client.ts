import { initBotId } from "botid/client/core";

/**
 * Vercel BotID: attaches invisible challenge headers to the requests listed here.
 * The chat route checks them with checkBotId() before spending any AI credit.
 */
initBotId({
  protect: [{ path: "/api/chat", method: "POST" }],
});
