import { PaymentTest } from "@/components/PaymentTest";

export default function Home() {
  return (
    <main className="mx-auto grid w-full max-w-md gap-6 px-5 py-8">
      <header>
        <h1 className="font-display text-5xl leading-none font-extrabold">Phatak</h1>
        <p className="mt-2 text-lg">Scan a UPI code and send it to your payment app. This page only tests that step.</p>
      </header>
      <PaymentTest />
    </main>
  );
}
