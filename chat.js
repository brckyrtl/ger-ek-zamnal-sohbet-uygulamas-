import { createServer } from "node:http";
import { Server } from "socket.io";

const GECMIS_SINIRI = 50;
const ODA_SINIRI = 100;

// Metni temizler; geçersizse boş döndürür
function temizle(deger, sinir) {
  if (typeof deger !== "string") return "";
  const metin = deger.trim();
  return metin.length <= sinir ? metin : "";
}

export function createChatServer() {
  const http = createServer();
  const io = new Server(http, { maxHttpBufferSize: 10_000 });
  const gecmisler = new Map(); // oda adı -> son mesajlar (bellekte)

  // Odadaki çevrimiçi kullanıcılar
  const kullanicilar = (oda) =>
    [...io.sockets.sockets.values()]
      .filter((s) => s.data.oda === oda)
      .map((s) => s.data.ad);

  io.on("connection", (socket) => {
    socket.on("katil", (veri, cevap) => {
      if (typeof cevap !== "function") return;
      const ad = temizle(veri?.ad, 20);
      const oda = temizle(veri?.oda, 30).toLocaleLowerCase("tr");

      if (socket.data.oda) {
        return cevap({ tamam: false, hata: "Zaten bir odadasın." });
      }
      if (!ad || !oda) {
        return cevap({ tamam: false, hata: "Ad ve oda adı gerekli." });
      }
      const kucuk = ad.toLocaleLowerCase("tr");
      if (kullanicilar(oda).some((k) => k.toLocaleLowerCase("tr") === kucuk)) {
        return cevap({ tamam: false, hata: "Bu ad odada kullanılıyor." });
      }

      socket.data = { ad, oda };
      socket.join("oda:" + oda);
      cevap({ tamam: true, gecmis: gecmisler.get(oda) ?? [] });
      io.to("oda:" + oda).emit("kullanicilar", kullanicilar(oda));
    });

    socket.on("mesaj", (veri, cevap) => {
      if (typeof cevap !== "function") return;
      const { ad, oda } = socket.data;
      const metin = temizle(veri, 500);
      if (!oda || !metin) return cevap({ tamam: false });

      const mesaj = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        ad,
        metin,
        zaman: Date.now(),
      };
      const gecmis = [...(gecmisler.get(oda) ?? []), mesaj];
      gecmisler.set(oda, gecmis.slice(-GECMIS_SINIRI));
      // Oda sayısı sınırı aşılırsa en eski odanın geçmişini sil
      if (gecmisler.size > ODA_SINIRI) {
        gecmisler.delete(gecmisler.keys().next().value);
      }

      io.to("oda:" + oda).emit("mesaj", mesaj);
      cevap({ tamam: true });
    });

    socket.on("yaziyor", (durum) => {
      const { ad, oda } = socket.data;
      if (!oda) return;
      socket.to("oda:" + oda).emit("yaziyor", { ad, durum: durum === true });
    });

    socket.on("disconnect", () => {
      const { oda } = socket.data;
      if (oda) {
        io.to("oda:" + oda).emit("kullanicilar", kullanicilar(oda));
      }
    });
  });

  return { http, io };
}
