import { getAllUserData } from "@/lib/data";
import { Timeline } from "@/components/Timeline";

export const dynamic = "force-static";
export const revalidate = false;

export default function HomePage() {
  const usersData = getAllUserData();

  return <Timeline usersData={usersData} />;
}
