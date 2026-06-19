"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import type { UserProfile } from "@/lib/supabase/types";

type FormState = {
  name: string;
  birth_year: string;
  gender: string;
  height_cm: string;
  weight_kg: string;
  body_fat_pct: string;
  training_experience: string;
  goal: string;
};

const emptyForm: FormState = {
  name: "",
  birth_year: "",
  gender: "",
  height_cm: "",
  weight_kg: "",
  body_fat_pct: "",
  training_experience: "",
  goal: "",
};

function profileToForm(p: UserProfile): FormState {
  return {
    name: p.name ?? "",
    birth_year: p.birth_year?.toString() ?? "",
    gender: p.gender ?? "",
    height_cm: p.height_cm?.toString() ?? "",
    weight_kg: p.weight_kg?.toString() ?? "",
    body_fat_pct: p.body_fat_pct?.toString() ?? "",
    training_experience: p.training_experience ?? "",
    goal: p.goal ?? "",
  };
}

export default function ProfilePage() {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function set(k: keyof FormState, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) setForm(profileToForm(data));
      setLoading(false);
    }
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      setError("未登入，請重新整理頁面");
      return;
    }

    const payload = {
      id: user.id,
      name: form.name || null,
      birth_year: form.birth_year ? Number(form.birth_year) : null,
      gender: (form.gender || null) as UserProfile["gender"],
      height_cm: form.height_cm ? Number(form.height_cm) : null,
      weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
      body_fat_pct: form.body_fat_pct ? Number(form.body_fat_pct) : null,
      training_experience: (form.training_experience || null) as UserProfile["training_experience"],
      goal: (form.goal || null) as UserProfile["goal"],
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("user_profiles")
      .upsert(payload, { onConflict: "id" });

    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-32 bg-muted rounded animate-pulse" />
        <div className="h-64 bg-muted rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">個人健康檔案</h1>
        <p className="text-sm text-muted-foreground mt-1">設定後不需重複輸入，系統以此計算你的個人化建議</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {success && (
          <div className="flex items-center gap-2 p-3 rounded-md bg-green-50 border border-green-200 text-green-800 text-sm">
            <CheckCircle2 size={16} />
            已儲存！
          </div>
        )}
        {error && (
          <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">{error}</p>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">基本資料</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-2">
              <Label htmlFor="name">姓名 / 暱稱</Label>
              <Input
                id="name"
                placeholder="例如：小明"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="birth-year">出生年份</Label>
              <Input
                id="birth-year"
                type="number"
                placeholder="例如：1999"
                min="1930"
                max={new Date().getFullYear()}
                value={form.birth_year}
                onChange={(e) => set("birth_year", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>性別</Label>
              <Select value={form.gender} onValueChange={(v) => set("gender", v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="選擇性別" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">男</SelectItem>
                  <SelectItem value="female">女</SelectItem>
                  <SelectItem value="other">其他</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">身體數據</CardTitle>
            <CardDescription className="text-xs">初始設定值，實際數據以日誌紀錄為準</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="height">身高 (cm)</Label>
              <Input
                id="height"
                type="number"
                placeholder="例如：175"
                min="100"
                max="250"
                value={form.height_cm}
                onChange={(e) => set("height_cm", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-weight">體重 (kg)</Label>
              <Input
                id="profile-weight"
                type="number"
                placeholder="例如：75"
                min="20"
                max="300"
                step="0.1"
                value={form.weight_kg}
                onChange={(e) => set("weight_kg", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="body-fat">體脂率 (%)</Label>
              <Input
                id="body-fat"
                type="number"
                placeholder="例如：18"
                min="1"
                max="60"
                step="0.1"
                value={form.body_fat_pct}
                onChange={(e) => set("body_fat_pct", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">訓練與目標</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>訓練經驗</Label>
              <Select value={form.training_experience} onValueChange={(v) => set("training_experience", v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="選擇程度" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">新手（＜1 年）</SelectItem>
                  <SelectItem value="intermediate">中級（1-3 年）</SelectItem>
                  <SelectItem value="advanced">進階（3 年以上）</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>主要目標</Label>
              <Select value={form.goal} onValueChange={(v) => set("goal", v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="選擇目標" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lose_fat">減脂</SelectItem>
                  <SelectItem value="gain_muscle">增肌</SelectItem>
                  <SelectItem value="maintain">維持體態</SelectItem>
                  <SelectItem value="improve_health">改善健康</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving} className="w-full">
          {saving ? "儲存中..." : "儲存個人檔案"}
        </Button>
      </form>
    </div>
  );
}
