import { contactEmail } from "../config/env.server";
import { LearnerLayout } from "../layouts/LearnerLayout";
export function loader() {
  const email = contactEmail();
  if (!email) throw new Response(null, { status: 404 });
  return email;
}
export default function Contact({ loaderData: email }: { loaderData: string }) {
  return (
    <LearnerLayout>
      <section className="study">
        <h1>Contact</h1>
        <a className="underline" href={"mailto:" + email}>
          {email}
        </a>
      </section>
    </LearnerLayout>
  );
}
