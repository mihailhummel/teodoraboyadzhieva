import { notFound } from "next/navigation";

/** Any unknown path inside a locale renders the localized 404 page within the site layout. */
export default function CatchAll() {
  notFound();
}
