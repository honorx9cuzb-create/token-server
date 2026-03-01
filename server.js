import express from "express";
import cors from "cors";
import { Expo } from "expo-server-sdk";

const app = express();
app.use(cors());
app.use(express.json());

const expo = new Expo();

app.get("/", (_, res) => res.send("Notify server OK ✅"));

/**
 * POST /send
 * body: { toExpoPushToken: string, title: string, body: string, data?: object }
 */
app.post("/send", async (req, res) => {
  try {
    const { toExpoPushToken, title, body, data } = req.body;

    if (!Expo.isExpoPushToken(toExpoPushToken)) {
      return res.status(400).json({ error: "Invalid Expo push token" });
    }

    const messages = [
      {
        to: toExpoPushToken,
        sound: "default",
        title: title || "New message",
        body: body || "",
        data: data || {},
      },
    ];

    const chunks = expo.chunkPushNotifications(messages);
    const tickets = [];
    for (const chunk of chunks) {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    }

    res.json({ ok: true, tickets });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(3001, "0.0.0.0", () => {
  console.log("Notify server running on http://0.0.0.0:3001");
});