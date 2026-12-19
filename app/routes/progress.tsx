import { requireAccount } from "../api.server";
import { Link } from "react-router";
import { type HistoryItem, useReading } from "../reading/data";
export async function loader({ request }: { request: Request }) {
  await requireAccount(request);
  return null;
}
export default function Progress() {
  const { data, error } = useReading<HistoryItem[]>("attempts");
  return (
    <section className="study">
      <p className="eyebrow">IELTS Academic · Reading</p>
      <h1>My progress</h1>
      {error && <p role="alert">{error.message}</p>}
      {!error && !data && <p>Loading attempts…</p>}
      {!data?.length && data && (
        <p>
          Start your first{" "}
          <Link className="underline" to="/practice">
            Reading exercise
          </Link>
          .
        </p>
      )}
      {data?.map((a) => (
        <article key={a.id} className="entry row">
          <div>
            <p className="eyebrow">
              {new Date(a.startedAt).toLocaleString("en-GB")}
            </p>
            <h2>{a.title}</h2>
          </div>
          <span>
            {a.submittedAt ? a.score + " / " + a.total : "In progress"}
          </span>
          <Link
            className="outline-link"
            to={(a.submittedAt ? "/results/" : "/practice/") + a.id}
          >
            {a.submittedAt ? "Review" : "Resume"}
          </Link>
        </article>
      ))}
    </section>
  );
}
