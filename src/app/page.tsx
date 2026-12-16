import HomeClient from "@/components/HomeClient";
import release from "../../public/version.json";

export default function HomePage() {
  return <HomeClient initialVersion={release} />;
}
