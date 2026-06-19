import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Scale, Moon, Dumbbell, Utensils, AlertCircle } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const today = new Date().toISOString().split("T")[0];

  const [weightRes, sleepRes, workoutRes, foodRes, profileRes] = await Promise.all([
    supabase
      .from("weight_records")
      .select("weight_kg, body_fat_pct, logged_at")
      .eq("user_id", user!.id)
      .order("logged_at", { ascending: false })
      .limit(1)
      .single(),
    supabase
      .from("sleep_records")
      .select("duration_hours, quality, logged_at")
      .eq("user_id", user!.id)
      .order("logged_at", { ascending: false })
      .limit(1)
      .single(),
    supabase
      .from("workout_records")
      .select("exercise_name, sets, reps, weight_kg, logged_at")
      .eq("user_id", user!.id)
      .order("logged_at", { ascending: false })
      .limit(3),
    supabase
      .from("food_records")
      .select("calories, protein_g, name, meal_type")
      .eq("user_id", user!.id)
      .eq("logged_at", today),
    supabase
      .from("user_profiles")
      .select("name, goal")
      .eq("id", user!.id)
      .single(),
  ]);

  const weight = weightRes.data;
  const sleep = sleepRes.data;
  const workouts = workoutRes.data ?? [];
  const foods = foodRes.data ?? [];
  const profile = profileRes.data;

  const totalCalories = foods.reduce((sum, f) => sum + (f.calories ?? 0), 0);
  const totalProtein = foods.reduce((sum, f) => sum + (f.protein_g ?? 0), 0);

  const goalLabels: Record<string, string> = {
    lose_fat: "減脂",
    gain_muscle: "增肌",
    maintain: "維持體態",
    improve_health: "改善健康",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {profile?.name ? `嗨，${profile.name}` : "今日概覽"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date().toLocaleDateString("zh-TW", { year: "numeric", month: "long", day: "numeric", weekday: "long" })}
          {profile?.goal && ` · 目標：${goalLabels[profile.goal]}`}
        </p>
      </div>

      {!profile && (
        <div className="flex items-center gap-3 p-4 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-sm">
          <AlertCircle size={16} className="shrink-0" />
          <span>
            尚未設定個人檔案。{" "}
            <Link href="/profile" className="underline font-medium">
              立即設定
            </Link>{" "}
            以獲得個人化建議。
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Scale size={16} className="text-muted-foreground" />
            <CardTitle className="text-sm font-medium text-muted-foreground">最近體重</CardTitle>
          </CardHeader>
          <CardContent>
            {weight ? (
              <div>
                <span className="text-3xl font-bold">{weight.weight_kg}</span>
                <span className="text-muted-foreground ml-1">kg</span>
                {weight.body_fat_pct && (
                  <p className="text-sm text-muted-foreground mt-1">體脂 {weight.body_fat_pct}%</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">{weight.logged_at}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">尚無紀錄</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Moon size={16} className="text-muted-foreground" />
            <CardTitle className="text-sm font-medium text-muted-foreground">最近睡眠</CardTitle>
          </CardHeader>
          <CardContent>
            {sleep ? (
              <div>
                <span className="text-3xl font-bold">{sleep.duration_hours?.toFixed(1)}</span>
                <span className="text-muted-foreground ml-1">hr</span>
                {sleep.quality && (
                  <p className="text-sm text-muted-foreground mt-1">品質 {sleep.quality}/5</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">{sleep.logged_at}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">尚無紀錄</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Utensils size={16} className="text-muted-foreground" />
            <CardTitle className="text-sm font-medium text-muted-foreground">今日飲食</CardTitle>
          </CardHeader>
          <CardContent>
            {foods.length > 0 ? (
              <div>
                <span className="text-3xl font-bold">{totalCalories}</span>
                <span className="text-muted-foreground ml-1">kcal</span>
                <p className="text-sm text-muted-foreground mt-1">蛋白質 {totalProtein.toFixed(0)}g</p>
                <p className="text-xs text-muted-foreground mt-1">{foods.length} 筆紀錄</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">今日尚無紀錄</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Dumbbell size={16} className="text-muted-foreground" />
            <CardTitle className="text-sm font-medium text-muted-foreground">最近訓練</CardTitle>
          </CardHeader>
          <CardContent>
            {workouts.length > 0 ? (
              <div className="space-y-1">
                {workouts.map((w, i) => (
                  <p key={i} className="text-sm">
                    {w.exercise_name}
                    {w.weight_kg && <span className="text-muted-foreground"> {w.weight_kg}kg</span>}
                    {w.sets && w.reps && (
                      <span className="text-muted-foreground"> {w.sets}×{w.reps}</span>
                    )}
                  </p>
                ))}
                <p className="text-xs text-muted-foreground">{workouts[0].logged_at}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">尚無紀錄</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="text-center pt-4">
        <Link
          href="/log"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          + 記錄今日資料
        </Link>
      </div>
    </div>
  );
}
