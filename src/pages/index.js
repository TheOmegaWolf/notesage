import Head from "next/head";
import Analyze from "@/pages/analyze";
export default function Home() {
  return (
    <>
      <Head>
        <title>Text Analyzer - AI Powered</title>
        <meta name="description" content="Analyze any text with AI-powered insights and descriptions" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: '#f5f5f5',
        padding: '20px 0'
      }}>
        <main>
          <Analyze/>
        </main>
      </div>
    </>
  );
}
