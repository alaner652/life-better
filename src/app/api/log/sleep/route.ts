import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { sleep_start, sleep_end, duration_hours, quality, logged_at } = body;

  const { data, error } = await supabase
    .from("sleep_records")
    .insert({
      user_id: user.id,
      sleep_start: sleep_start || null,
      sleep_end: sleep_end || null,
      duration_hours: duration_hours ? Number(duration_hours) : null,
      quality: quality ? Number(quality) : null,
      logged_at: logged_at ?? new Date().toISOString().split("T")[0],
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
