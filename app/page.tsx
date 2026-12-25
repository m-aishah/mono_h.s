import { Loader } from "@/components/loader/loader";
import { Prelaunch } from "@/components/prelaunch/prelaunch";

export const revalidate = 3600;

export default function HomePage() {
  return (
    <>
      <Loader />
      <Prelaunch renderedAt={Date.now()} />
    </>
  );
}
