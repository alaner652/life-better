import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { exercise_name, sets, reps, weight_kg, notes, logged_at } = body;

  if (!exercise_name?.trim()) {
    return NextResponse.json({ error: "動作名稱不能為空" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("workout_records")
    .insert({
      user_id: user.id,
      exercise_name: exercise_name.trim(),
      sets: sets ? Number(sets) : null,
      reps: reps ? Number(reps) : null,
      weight_kg: weight_kg ? Number(weight_kg) : null,
      notes: notes?.trim() || null,
      logged_at: logged_at ?? new Date().toISOString().split("T")[0],
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
