import type { Metadata } from "next";
import Stage from "@/components/Stage";
import UpiCheckoutCard from "@/components/UpiCheckoutCard";

const title = "Buy me a coffee — Support Meowsic";
const description = "Help Surya Siddharth keep Meowsic free and ad-free on Android.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/support" },
  openGraph: { title, description, url: "/support", images: ["/meowsic-logo.png"] },
};

export default function SupportPage() {
  return (
    <Stage coffee>
      <h1>Buy me a <em>coffee.</em></h1>
      <p className="intro">Your support helps me keep Meowsic free and ad-free.</p>
      <UpiCheckoutCard />
    </Stage>
  );
}
