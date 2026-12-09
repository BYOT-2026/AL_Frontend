import { redirect } from "next/navigation";

/** Product entry opens on login. Foundation demos live in Storybook. */
export default function HomePage() {
  redirect("/login");
}
