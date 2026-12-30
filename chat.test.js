import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { io as baglan } from "socket.io-client";
import { createChatServer } from "./chat.js";

test("odaya katılma, mesajlaşma ve aynı ad kontrolü", async () => {
  const { http, io } = createChatServer();
  http.listen(0, "127.0.0.1");
  await once(http, "listening");
  const adres = `http://127.0.0.1:${http.address().port}`;
  const istemciler = [1, 2, 3].map(() =>
    baglan(adres, { transports: ["websocket"] }));
  const [ayse, ali, taklit] = istemciler;
  const gonder = (s, olay, veri) => s.timeout(2000).emitWithAck(olay, veri);

  try {
    await gonder(ayse, "katil", { ad: "Ayşe", oda: "genel" });
    await gonder(ali, "katil", { ad: "Ali", oda: "genel" });

    const red = await gonder(taklit, "katil", { ad: "ayşe", oda: "Genel" });
    assert.equal(red.tamam, false);

    const gelen = new Promise((tamam) => ali.once("mesaj", tamam));
    await gonder(ayse, "mesaj", "Merhaba");
    assert.equal((await gelen).metin, "Merhaba");

    assert.equal((await gonder(ayse, "mesaj", "   ")).tamam, false);

    const sonradan = await gonder(taklit, "katil", { ad: "Can", oda: "genel" });
    assert.equal(sonradan.gecmis.length, 1);
  } finally {
    istemciler.forEach((s) => s.disconnect());
    io.close();
  }
});
