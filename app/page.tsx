import { Prelaunch } from "@/components/prelaunch/prelaunch";

export const revalidate = 3600;

export default function HomePage() {
  return <Prelaunch renderedAt={Date.now()} />;
}
