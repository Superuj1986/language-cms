import { requireAccount } from "@/api.server";
export { default } from "@/reading/Attempt";
export async function loader({ request }: { request: Request }) {
  await requireAccount(request);
  return null;
}
