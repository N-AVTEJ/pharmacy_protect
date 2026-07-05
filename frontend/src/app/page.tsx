import { redirect } from "next/navigation";

export default function Home() {
  // Directly route users to dashboard for now
  redirect("/dashboard");
}
