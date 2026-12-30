import { createChatServer } from "./chat.js";

const { http } = createChatServer();

http.listen(3001, "127.0.0.1", () => {
  console.log("Sohbet sunucusu çalışıyor: http://127.0.0.1:3001");
});
