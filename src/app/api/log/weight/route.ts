import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { weight_kg, body_fat_pct, logged_at } = body;

  if (!weight_kg || Number(weight_kg) <= 0) {
    return NextResponse.json({ error: "請輸入有效體重" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("weight_records")
    .insert({
      user_id: user.id,
      weight_kg: Number(weight_kg),
      body_fat_pct: body_fat_pct ? Number(body_fat_pct) : null,
      source: "manual",
      logged_at: logged_at ?? new Date().toISOString().split("T")[0],
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
