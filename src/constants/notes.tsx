import type { ReactNode } from "react";

export const NOTE_RATES_PER_EUR: ReactNode = (
  <>
    Svi tečajevi su iskazani za 1 EUR od uvođenja EUR{" "}
    <strong>(01.01.2023)</strong>.
  </>
);

export const NOTE_PURPOSE: ReactNode = (
  <>
    Srednji tečajevi za euro u odnosu na druge valute koji su objavljeni u
    tečajnoj listi HNB-a imaju za cilj pružiti informaciju o tečaju eura u
    odnosu na druge valute u specifičnom vremenskom razdoblju na datum objave
    tečajne liste i kao takvi se mogu koristiti isključivo u svrhe predviđene
    odredbom članka 17. stavka 2. Zakona o uvođenju eura kao službene valute u
    Republici Hrvatskoj{" "}
    <strong>(&quot;Narodne novine&quot; broj 57/2022 i 88/2022).</strong>
  </>
);

export const NOTE_NOT_FOR_NEW_CONTRACTS: ReactNode =
  "Srednji tečajevi HNB-a nisu namijenjeni za korištenje u pravnim poslovima koji su nastali nakon uvođenja eura kao službene valute u Republici Hrvatskoj, niti bi se oni trebali koristiti, direktno ili indirektno (kao referentna vrijednost) za sklapanje bilo kojih novih pravnih poslova, već je njihovo korištenje ograničeno na pravne poslove u kojima je pozivanje na srednji tečaj HNB-a određeno prije datuma uvođenja eura, osim ako nekim propisom nije drugačije uređeno.";

export const NOTE_LIABILITY: ReactNode =
  "HNB ne može biti odgovoran za korištenje podataka o srednjim tečajevima HNB-a u svrhe za koje to nije namijenjeno.";
