// Chooses between the normal demo and the self-guided user test (?test), and holds the language.
import { useEffect, useState } from "react";
import App from "./App";
import { TestFlow } from "./TestFlow";
import type { Lang } from "./types";

const IS_TEST = new URLSearchParams(window.location.search).has("test");

// Start in the browser's language when we have it.
function browserLang(): Lang {
  const l = navigator.language.slice(0, 2);
  return l === "fr" || l === "ko" ? l : "en";
}

export default function Root() {
  const [lang, setLang] = useState<Lang>(browserLang);
  // Screen readers pick their voice from <html lang>, so keep it in sync with the UI language.
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  return IS_TEST ? <TestFlow lang={lang} onLang={setLang} /> : <App lang={lang} onLang={setLang} />;
}
