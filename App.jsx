import { useState } from "react";
import Giris from "./Giris.jsx";
import Sohbet from "./Sohbet.jsx";

export default function App() {
  const [oturum, setOturum] = useState(null);
  const [hata, setHata] = useState("");

  function cik(mesaj = "") {
    setHata(mesaj);
    setOturum(null);
  }

  if (!oturum) {
    return (
      <Giris
        hata={hata}
        girisYap={(bilgi) => {
          setHata("");
          setOturum(bilgi);
        }}
      />
    );
  }

  return <Sohbet ad={oturum.ad} oda={oturum.oda} cik={cik} />;
}
