import {LoginForm} from "./LoginForm";

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{recuperada?: string}>;
}) {
  const {recuperada} = await searchParams;
  return <LoginForm recuperada={recuperada === "1"} />;
}
