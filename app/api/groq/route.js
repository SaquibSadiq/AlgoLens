export async function POST() {
  return new Response(
    JSON.stringify({ error: "AI Tutor mode has been disabled" }),
    {
      status: 404,
      headers: { "Content-Type": "application/json" },
    }
  );
}