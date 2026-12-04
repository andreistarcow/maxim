import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="fallback-page">
      <span>404</span>
      <h1>
        This page
        <br />
        is off the grid.
      </h1>
      <p>The project may have moved or is no longer published.</p>
      <Link className="primary-button" href="/">
        Back to the work
      </Link>
    </main>
  );
}
