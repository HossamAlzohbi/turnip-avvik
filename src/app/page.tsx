import { redirect } from "next/navigation";

// Forsiden sender rett til lista over avvik.
export default function Forside() {
  redirect("/avvik");
}
