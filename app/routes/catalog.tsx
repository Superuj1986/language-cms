import { Link, useLocation } from "react-router";
import { useReading, type Lesson } from "../reading/data";
import { Start } from "../reading/Start";
export default function Catalog() {
  const learn = useLocation().pathname.startsWith("/learn");
  const { data, error } = useReading<Lesson[]>("tests");
  return (
    <section className="study">
      <p className="eyebrow">IELTS Academic · Reading</p>
      <h1>{learn ? "Learn" : "Practice"}</h1>
      <p className="intro">
        {learn
          ? "Read a short lesson, then try it in a passage."
          : "Work at your own pace. Sign in to save each answer and return later."}
      </p>
      {error && <p role="alert">{error.message}</p>}
      {!error && !data && <p>Loading exercises…</p>}
      {data?.length === 0 && <p>More lessons are on the way.</p>}
      {data?.map((test) => (
        <article className="entry" key={test.id} id={"lesson-" + test.id}>
          <h2>{test.title}</h2>
          {learn && <p className="prose">{test.lesson}</p>}
          <div className="actions">
            <Start
              id={test.id}
              label={learn ? "Try this exercise" : undefined}
            />
            {!learn && (
              <Link className="text-link" to={"/learn#lesson-" + test.id}>
                Read lesson
              </Link>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
