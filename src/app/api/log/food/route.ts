import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { name, calories, protein_g, fat_g, carbs_g, meal_type, logged_at } = body;

  if (!name?.trim()) {
    return NextResponse.json({ error: "食物名稱不能為空" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("food_records")
    .insert({
      user_id: user.id,
      name: name.trim(),
      calories: calories ? Number(calories) : null,
      protein_g: protein_g ? Number(protein_g) : null,
      fat_g: fat_g ? Number(fat_g) : null,
      carbs_g: carbs_g ? Number(carbs_g) : null,
      meal_type: meal_type || null,
      logged_at: logged_at ?? new Date().toISOString().split("T")[0],
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
