import Link from "next/link";
import Desk, { CLOSE_TO_HOME } from "@/components/Desk";

export default function NotFound() {
  return (
    <Desk title="Not found" close={CLOSE_TO_HOME} stickers={["ghost"]}>
      <div className="pagehead">
        <h1>Nothing here</h1>
        <p className="lead">No page has that address.</p>
        <p>
          <Link className="button" href="/">
            Go home
          </Link>
        </p>
      </div>
    </Desk>
  );
}
