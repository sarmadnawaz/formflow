import { Card } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { embedToken, ensureCustomer, ensureProductConnection, fastnConfigured, FastnError, iframeSrc } from "@/lib/fastn";

export const metadata = { title: "Integrations" };

export default async function IntegrationsPage() {
  const { user, workspace } = await requireSession();

  let src: string | null = null;
  let problem: string | null = null;
  if (!fastnConfigured()) {
    problem = "Integrations are not configured on this server yet.";
  } else {
    try {
      await ensureCustomer(workspace, user);
      await ensureProductConnection(workspace, user);
      src = iframeSrc(await embedToken(workspace, user));
    } catch (e) {
      console.error("fastn embed failed", e instanceof FastnError ? { status: e.status, body: e.body } : e);
      problem = "We could not load your integrations. Please refresh in a moment.";
    }
  }

  return (
    <>
      {src ? (
        // Break out of the dashboard's max-w-6xl column so the hub gets the full window.
        <div className="relative left-1/2 -mt-4 w-[min(calc(100vw-3rem),96rem)] -translate-x-1/2">
          <Card className="overflow-hidden shadow-sm">
            <iframe
              src={src}
              title="Formflow integrations"
              className="block h-[calc(100dvh-7rem)] min-h-[640px] w-full border-0"
              allow="clipboard-write"
            />
          </Card>
        </div>
      ) : (
        <Card className="px-6 py-12 text-center text-sm text-slate-500">{problem}</Card>
      )}
    </>
  );
}
