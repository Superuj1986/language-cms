import { requireAccount } from "../api.server";
import { Navigate, useLocation, useMatch, useParams } from "react-router";
import { type Run, type Review, useReading } from "../reading/data";
import { Player } from "../reading/Player";
import { Results, Explanation } from "../reading/Review";
export async function loader({ request }: { request: Request }) {
  await requireAccount(request);
  return null;
}
export default function Attempt() {
  const { id, number } = useParams();
  const explaining = useMatch("/results/:id/explanation/:number?");
  const results = useLocation().pathname.startsWith("/results/");
  const { data, error, isFetching } = useReading<Run>(
    "attempts/" + id,
    results ? "review" : "practice",
  );
  if (error)
    return (
      <p className="study" role="alert">
        {error.message}
      </p>
    );
  if (!data || isFetching) return <p className="study">Loading exercise…</p>;
  if (data.submittedAt)
    return explaining ? (
      <Explanation
        key={number ?? "all"}
        run={data as Review}
        target={Number(number)}
      />
    ) : (
      <Results run={data as Review} />
    );
  if (results) return <Navigate replace to={"/practice/" + id} />;
  return <Player key={data.id} run={data} />;
}
