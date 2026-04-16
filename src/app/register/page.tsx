import { redirect } from "next/navigation";

/** L’inscription publique est désactivée : les comptes sont créés par l’administrateur. */
export default function RegisterPage() {
  redirect("/login");
}
