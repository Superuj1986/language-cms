import { Link } from "react-router";
import { LearnerLayout } from "../layouts/LearnerLayout";
export function meta() {
  return [{ title: "Language | IELTS practice" }];
}
export default function Home() {
  return (
    <LearnerLayout>
      <p className="mb-4 text-sm font-semibold tracking-widest text-blue-600">
        IELTS ACADEMIC
      </p>
      <h1 className="text-4xl font-bold tracking-tight">Your study account</h1>
      <p className="my-6 leading-7">
        Create an account or sign in to manage your profile. Reading practice is
        coming next.
      </p>
      <div className="flex items-center gap-6">
        <Link
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white"
          to="/signup"
        >
          Create account
        </Link>
        <Link className="font-medium underline" to="/login">
          Sign in
        </Link>
      </div>
    </LearnerLayout>
  );
}
