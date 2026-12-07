/** Shown inside the panel while an admin page loads its data. Every admin page reads the session at request time. */
export default function PanelLoading() {
  return (
    <div aria-busy="true" role="status" aria-label="Зареждане">
      <div className="h-10 w-64 animate-pulse rounded-[3px_18px_3px_18px] bg-forest-900/[0.08]" />
      <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded-full bg-forest-900/[0.06]" />
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-[3px_22px_3px_22px] bg-forest-900/[0.07]" />
        ))}
      </div>
      <div className="mt-8 h-64 animate-pulse rounded-[3px_22px_3px_22px] bg-forest-900/[0.05]" />
    </div>
  );
}
