import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { getSession } from "@/lib/auth";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  await connectDB();
  const user = await User.findById(session.userId).select("name email").lean<{
    name: string;
    email: string;
  }>();

  return (
    <DashboardClient
      user={{ name: user?.name ?? "Usuário", email: user?.email ?? "" }}
    />
  );
}
