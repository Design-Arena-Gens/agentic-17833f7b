import Head from "next/head";
import dynamic from "next/dynamic";

const GameClient = dynamic(() => import("../components/GameClient"), { ssr: false });

const HomePage = () => {
  return (
    <>
      <Head>
        <title>Voxel Sandbox</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content="Block-based sandbox experience inspired by classic voxel survival games."
        />
      </Head>
      <GameClient />
    </>
  );
};

export default HomePage;
