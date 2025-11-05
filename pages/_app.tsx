import type { AppProps } from "next/app";
import { useEffect } from "react";
import "../styles/globals.css";
import useGameStore from "../store/gameStore";

const App = ({ Component, pageProps }: AppProps) => {
  const uiScale = useGameStore((state) => state.uiScale);

  useEffect(() => {
    document.documentElement.style.setProperty("--ui-scale", uiScale.toString());
  }, [uiScale]);

  return <Component {...pageProps} />;
};

export default App;
