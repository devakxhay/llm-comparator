import prisma from "@/lib/prisma";
import { getModelsName } from "@/app/actions/api/ollama.api";
import TestSuiteClient from "@/components/TestSuiteClient";
import PageShell from "@/components/layout/PageShell";

export const revalidate = 0; // Dynamic rendering

export default async function TestSuitePage() {
  // 1. Fetch available models from Ollama
  const models = await getModelsName();

  // 2. Fetch past test suite runs (recognized by 'Manual Test -' session prefix)
  const runs = await prisma.benchmarkRun.findMany({
    where: {
      sessionId: {
        startsWith: "Manual Test -",
      },
    },
    include: {
      testResults: {
        orderBy: {
          id: "asc",
        },
      },
      model: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <PageShell
      gradients={[
        {
          position: "top-[-10%] left-[-15%]",
          color: "bg-violet-900/10",
        },
        {
          position: "bottom-[-10%] right-[-15%]",
          color: "bg-indigo-900/10",
        },
      ]}
      maxWidth="max-w-[1500px]"
    >
      <div className="mt-8">
        <TestSuiteClient models={models} initialRuns={runs} />
      </div>
    </PageShell>
  );
}
