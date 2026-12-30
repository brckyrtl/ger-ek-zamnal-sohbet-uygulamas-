import { useState } from "react";

export default function Giris({ girisYap, hata }) {
  const [ad, setAd] = useState("");
  const [oda, setOda] = useState("genel");

  function gonder(olay) {
    olay.preventDefault();
    if (ad.trim() && oda.trim()) {
      girisYap({ ad: ad.trim(), oda: oda.trim() });
    }
  }

  return (
    <main className="giris">
      <h1>Sohbet</h1>
      {hata && <p className="hata" role="alert">{hata}</p>}
      <form onSubmit={gonder}>
        <label>
          Adın
          <input value={ad} onChange={(e) => setAd(e.target.value)}
            maxLength={20} required />
        </label>
        <label>
          Oda
          <input value={oda} onChange={(e) => setOda(e.target.value)}
            maxLength={30} required />
        </label>
        <button type="submit">Odaya gir</button>
      </form>
    </main>
  );
}
