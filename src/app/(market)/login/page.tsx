import { AuthForm } from "@/features/auth/AuthForm";

export const metadata = { title: "Sign in | Nexora" };

export default function Login() {
  return <AuthForm signup={false} />;
}
