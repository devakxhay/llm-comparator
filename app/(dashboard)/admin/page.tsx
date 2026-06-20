import { getModelsName } from "@/app/actions/api/ollama.api"
import { addBenchmarkRun } from "@/app/actions/benchmark.actions"
import prisma from "@/lib/prisma"
import AdminTable from "@/components/AdminTable"
import InferenceUI from "@/components/InferenceUI"
import AddRunForm from "@/components/AddRunForm"
import PageShell from "@/components/layout/PageShell"

export const revalidate = 0;

export default async function AdminPage() {
  const models = await getModelsName();
  const runs = await prisma.benchmarkRun.findMany({
    orderBy: { createdAt: "desc" },
    include: { testResults: true, model: true },
  });

  return (
    <PageShell
      gradients={[
        {
          position: "top-[-10%] right-[-10%]",
          color: "bg-amber-900/10",
        },
      ]}
      maxWidth="max-w-7xl"
    >
      <h1 className="text-3xl font-extrabold text-zinc-100 tracking-tight pt-4">Admin Control Center</h1>

      <div className="space-y-10 mt-6">
        <InferenceUI models={models} />

        <AddRunForm models={models} action={addBenchmarkRun} />

        <AdminTable runs={runs} models={models} />
      </div>
    </PageShell>
  );
}