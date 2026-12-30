import express from "express";
import { fileURLToPath } from "node:url";
import { createChatServer } from "./chat.js";

const { http } = createChatServer();
const app = express();
app.use(express.static(fileURLToPath(new URL("./dist", import.meta.url))));

// /socket.io isteklerini Socket.IO yanıtlar, diğerlerini Express
http.on("request", (istek, yanit) => {
  if (!istek.url.startsWith("/socket.io")) app(istek, yanit);
});

const port = process.env.PORT || 3001;
http.listen(port, "0.0.0.0", () => {
  console.log("Sohbet sunucusu çalışıyor, port: " + port);
});
