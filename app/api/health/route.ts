import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "Job Title Normaliser API",
    version: "1.0.0",
    endpoints: [
      {
        method: "POST",
        path: "/api/normalise",
        description: "Normalise a single job title. Returns normalised title, department, seniority band, function area, management flag.",
      },
      {
        method: "POST",
        path: "/api/batch",
        description: "Normalise up to 100 job titles in a single request.",
      },
    ],
    timestamp: new Date().toISOString(),
  });
}
