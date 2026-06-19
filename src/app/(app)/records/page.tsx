import { createClient } from "@/lib/supabase/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

const mealTypeLabel: Record<string, string> = {
  breakfast: "早餐",
  lunch: "午餐",
  dinner: "晚餐",
  snack: "點心",
};

function EmptyState({ label }: { label: string }) {
  return <p className="text-sm text-muted-foreground py-8 text-center">尚無{label}紀錄</p>;
}

export default async function RecordsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [logsRes, foodRes, workoutRes, sleepRes, weightRes] = await Promise.all([
    supabase
      .from("daily_logs")
      .select("id, logged_at, raw_text, created_at")
      .eq("user_id", user!.id)
      .order("logged_at", { ascending: false })
      .limit(30),
    supabase
      .from("food_records")
      .select("id, logged_at, name, calories, protein_g, meal_type")
      .eq("user_id", user!.id)
      .order("logged_at", { ascending: false })
      .limit(50),
    supabase
      .from("workout_records")
      .select("id, logged_at, exercise_name, sets, reps, weight_kg")
      .eq("user_id", user!.id)
      .order("logged_at", { ascending: false })
      .limit(50),
    supabase
      .from("sleep_records")
      .select("id, logged_at, duration_hours, quality, sleep_start, sleep_end")
      .eq("user_id", user!.id)
      .order("logged_at", { ascending: false })
      .limit(30),
    supabase
      .from("weight_records")
      .select("id, logged_at, weight_kg, body_fat_pct, source")
      .eq("user_id", user!.id)
      .order("logged_at", { ascending: false })
      .limit(30),
  ]);

  const logs = logsRes.data ?? [];
  const foods = foodRes.data ?? [];
  const workouts = workoutRes.data ?? [];
  const sleeps = sleepRes.data ?? [];
  const weights = weightRes.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">歷史紀錄</h1>
        <p className="text-sm text-muted-foreground mt-1">最近 30-50 筆資料</p>
      </div>

      <Tabs defaultValue="food">
        <TabsList>
          <TabsTrigger value="food">飲食 <Badge variant="secondary" className="ml-1 text-xs">{foods.length}</Badge></TabsTrigger>
          <TabsTrigger value="workout">訓練 <Badge variant="secondary" className="ml-1 text-xs">{workouts.length}</Badge></TabsTrigger>
          <TabsTrigger value="sleep">睡眠 <Badge variant="secondary" className="ml-1 text-xs">{sleeps.length}</Badge></TabsTrigger>
          <TabsTrigger value="weight">體重 <Badge variant="secondary" className="ml-1 text-xs">{weights.length}</Badge></TabsTrigger>
          <TabsTrigger value="logs">日誌 <Badge variant="secondary" className="ml-1 text-xs">{logs.length}</Badge></TabsTrigger>
        </TabsList>

        <TabsContent value="food" className="mt-4">
          {foods.length === 0 ? (
            <EmptyState label="飲食" />
          ) : (
            <div className="divide-y divide-border">
              {foods.map((f) => (
                <div key={f.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{f.name}</span>
                      {f.meal_type && (
                        <Badge variant="outline" className="text-xs">{mealTypeLabel[f.meal_type]}</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {f.calories && `${f.calories} kcal`}
                      {f.protein_g && ` · 蛋白質 ${f.protein_g}g`}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{f.logged_at}</span>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="workout" className="mt-4">
          {workouts.length === 0 ? (
            <EmptyState label="訓練" />
          ) : (
            <div className="divide-y divide-border">
              {workouts.map((w) => (
                <div key={w.id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-medium text-sm">{w.exercise_name}</span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {w.weight_kg && `${w.weight_kg} kg`}
                      {w.sets && w.reps && ` · ${w.sets}×${w.reps}`}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{w.logged_at}</span>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="sleep" className="mt-4">
          {sleeps.length === 0 ? (
            <EmptyState label="睡眠" />
          ) : (
            <div className="divide-y divide-border">
              {sleeps.map((s) => (
                <div key={s.id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-medium text-sm">
                      {s.duration_hours ? `${s.duration_hours} 小時` : "—"}
                    </span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {s.quality && `品質 ${s.quality}/5`}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{s.logged_at}</span>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="weight" className="mt-4">
          {weights.length === 0 ? (
            <EmptyState label="體重" />
          ) : (
            <div className="divide-y divide-border">
              {weights.map((w) => (
                <div key={w.id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-medium text-sm">{w.weight_kg} kg</span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {w.body_fat_pct && `體脂 ${w.body_fat_pct}%`}
                      {w.source === "apple_health" && " · Apple Health"}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{w.logged_at}</span>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="logs" className="mt-4">
          {logs.length === 0 ? (
            <EmptyState label="文字日誌" />
          ) : (
            <div className="divide-y divide-border">
              {logs.map((l) => (
                <div key={l.id} className="py-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-muted-foreground">{l.logged_at}</span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{l.raw_text}</p>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
