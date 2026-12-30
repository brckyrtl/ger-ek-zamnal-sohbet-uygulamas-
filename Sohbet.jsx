import { useEffect, useRef, useState } from "react";
import { socket } from "./socket.js";

export default function Sohbet({ ad, oda, cik }) {
  const [bagli, setBagli] = useState(false);
  const [mesajlar, setMesajlar] = useState([]);
  const [kullanicilar, setKullanicilar] = useState([]);
  const [yazanlar, setYazanlar] = useState([]);
  const [metin, setMetin] = useState("");
  const [uyari, setUyari] = useState("");
  const son = useRef(null);
  const yazmaSayaci = useRef(null);

  useEffect(() => {
    // İlk bağlantıda ve her yeniden bağlanmada odaya katıl
    function katil() {
      socket.emit("katil", { ad, oda }, (yanit) => {
        if (!yanit.tamam) return cik(yanit.hata);
        setMesajlar(yanit.gecmis);
        setBagli(true);
      });
    }
    function koptu() {
      setBagli(false);
      setYazanlar([]);
    }
    function mesajGeldi(mesaj) {
      setMesajlar((onceki) => [...onceki, mesaj]);
    }
    function listeGeldi(liste) {
      setKullanicilar(liste);
      setYazanlar((onceki) => onceki.filter((k) => liste.includes(k)));
    }
    function yaziyor({ ad: kim, durum }) {
      setYazanlar((onceki) => {
        const digerleri = onceki.filter((k) => k !== kim);
        return durum ? [...digerleri, kim] : digerleri;
      });
    }

    socket.on("connect", katil);
    socket.on("disconnect", koptu);
    socket.on("mesaj", mesajGeldi);
    socket.on("kullanicilar", listeGeldi);
    socket.on("yaziyor", yaziyor);
    socket.connect();

    // Odadan çıkarken dinleyicileri kaldır ve bağlantıyı kapat
    return () => {
      clearTimeout(yazmaSayaci.current);
      socket.off("connect", katil);
      socket.off("disconnect", koptu);
      socket.off("mesaj", mesajGeldi);
      socket.off("kullanicilar", listeGeldi);
      socket.off("yaziyor", yaziyor);
      socket.disconnect();
    };
  }, [ad, oda]);

  // Yeni mesaj gelince en alta kaydır
  useEffect(() => {
    son.current?.scrollIntoView({ block: "nearest" });
  }, [mesajlar]);

  function yaz(olay) {
    setMetin(olay.target.value);
    socket.emit("yaziyor", true);
    clearTimeout(yazmaSayaci.current);
    yazmaSayaci.current = setTimeout(
      () => socket.emit("yaziyor", false), 1500);
  }

  function gonder(olay) {
    olay.preventDefault();
    const giden = metin;
    if (!giden.trim()) return;
    clearTimeout(yazmaSayaci.current);
    socket.emit("yaziyor", false);
    socket.timeout(5000).emit("mesaj", giden, (hata, yanit) => {
      if (hata || !yanit.tamam) return setUyari("Mesaj gönderilemedi.");
      setUyari("");
      setMetin((simdiki) => (simdiki === giden ? "" : simdiki));
    });
  }

  return (
    <main className="sohbet">
      <header>
        <h1># {oda}</h1>
        <span>{bagli ? "Bağlı" : "Bağlanıyor..."}</span>
        <button type="button" onClick={() => cik()}>Çık</button>
      </header>

      <aside>
        <h2>Çevrimiçi ({bagli ? kullanicilar.length : 0})</h2>
        <ul>
          {bagli && kullanicilar.map((k) => (
            <li key={k}>{k}{k === ad && " (sen)"}</li>
          ))}
        </ul>
      </aside>

      <div className="mesajlar" aria-live="polite">
        {mesajlar.map((m) => (
          <p key={m.id} className={m.ad === ad ? "benim" : ""}>
            <strong>{m.ad}</strong>
            <time>
              {new Date(m.zaman).toLocaleTimeString("tr-TR",
                { hour: "2-digit", minute: "2-digit" })}
            </time>
            <span>{m.metin}</span>
          </p>
        ))}
        <div ref={son} />
      </div>

      <p className="durum">
        {uyari || (yazanlar.length > 0 && `${yazanlar.join(", ")} yazıyor...`)}
      </p>

      <form onSubmit={gonder}>
        <input value={metin} onChange={yaz} placeholder="Mesaj yaz..."
          aria-label="Mesaj" maxLength={500} />
        <button type="submit" disabled={!bagli}>Gönder</button>
      </form>
    </main>
  );
}
