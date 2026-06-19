import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { raw_text, logged_at } = await request.json();

  if (!raw_text?.trim()) {
    return NextResponse.json({ error: "內容不能為空" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("daily_logs")
    .insert({
      user_id: user.id,
      raw_text: raw_text.trim(),
      logged_at: logged_at ?? new Date().toISOString().split("T")[0],
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
