import { Link, useNavigate } from "react-router";

import { Button } from "~/components/Button";

import { useStart, RequestError } from "./data";
export function Start({
  id,
  label = "Start or resume",
}: {
  id: string;
  label?: string;
}) {
  const start = useStart(),
    navigate = useNavigate();
  return (
    <div>
      <Button
        disabled={start.isPending}
        onClick={() =>
          start.mutate(id, { onSuccess: (r) => navigate("/practice/" + r.id) })
        }
      >
        {start.isPending ? "Opening…" : label}
      </Button>
      {start.error instanceof RequestError && start.error.status === 401 ? (
        <p className="mt-3">
          <Link to="/login" className="underline">
            Sign in
          </Link>{" "}
          to save your practice.
        </p>
      ) : (
        start.error && <p role="alert">{start.error.message}</p>
      )}
    </div>
  );
}
