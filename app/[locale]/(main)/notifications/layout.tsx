import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Outside loading.tsx on purpose: nothing has streamed yet, so signed-out
// visitors (and crawlers) get a real redirect instead of a 200 with a skeleton.
export default async function NotificationsAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await cookies()).has("token")) redirect("/login");

  return children;
}
