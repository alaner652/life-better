"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

function SuccessMessage({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div className="flex items-center gap-2 p-3 rounded-md bg-green-50 border border-green-200 text-green-800 text-sm">
      <CheckCircle2 size={16} className="shrink-0" />
      <span className="flex-1">{message}</span>
      <button onClick={onDismiss} className="text-green-600 hover:text-green-800 text-xs">✕</button>
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">{message}</p>
  );
}

function TextLogForm() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/log/text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ raw_text: text }),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error);
      return;
    }

    setText("");
    setSuccess(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {success && <SuccessMessage message="已儲存！" onDismiss={() => setSuccess(false)} />}
      {error && <ErrorMessage message={error} />}
      <div className="space-y-2">
        <Label htmlFor="raw-text">流水帳</Label>
        <Textarea
          id="raw-text"
          placeholder={"例如：\n早餐四顆蛋與豆漿\n午餐牛肉飯\n晚上胸推 80kg 5x5\n睡眠 6 小時"}
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <p className="text-xs text-muted-foreground">
          自由輸入今日飲食、訓練、睡眠任何內容，之後 AI 解析時會自動轉為結構化資料。
        </p>
      </div>
      <Button type="submit" disabled={loading || !text.trim()}>
        {loading ? "儲存中..." : "儲存日誌"}
      </Button>
    </form>
  );
}

function FoodForm() {
  const empty = { name: "", calories: "", protein_g: "", fat_g: "", carbs_g: "", meal_type: "" };
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function set(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/log/food", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error);
      return;
    }

    setForm(empty);
    setSuccess(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {success && <SuccessMessage message="飲食紀錄已新增！" onDismiss={() => setSuccess(false)} />}
      {error && <ErrorMessage message={error} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 space-y-2">
          <Label htmlFor="food-name">食物名稱 *</Label>
          <Input
            id="food-name"
            placeholder="例如：雞胸肉、燕麥"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>餐別</Label>
          <Select value={form.meal_type} onValueChange={(v) => set("meal_type", v ?? "")}>
            <SelectTrigger>
              <SelectValue placeholder="選擇餐別" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="breakfast">早餐</SelectItem>
              <SelectItem value="lunch">午餐</SelectItem>
              <SelectItem value="dinner">晚餐</SelectItem>
              <SelectItem value="snack">點心</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="calories">熱量 (kcal)</Label>
          <Input
            id="calories"
            type="number"
            min="0"
            placeholder="例如：350"
            value={form.calories}
            onChange={(e) => set("calories", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="protein">蛋白質 (g)</Label>
          <Input
            id="protein"
            type="number"
            min="0"
            step="0.1"
            placeholder="例如：30"
            value={form.protein_g}
            onChange={(e) => set("protein_g", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fat">脂肪 (g)</Label>
          <Input
            id="fat"
            type="number"
            min="0"
            step="0.1"
            placeholder="例如：10"
            value={form.fat_g}
            onChange={(e) => set("fat_g", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="carbs">碳水 (g)</Label>
          <Input
            id="carbs"
            type="number"
            min="0"
            step="0.1"
            placeholder="例如：40"
            value={form.carbs_g}
            onChange={(e) => set("carbs_g", e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" disabled={loading || !form.name.trim()}>
        {loading ? "新增中..." : "新增飲食"}
      </Button>
    </form>
  );
}

function WorkoutForm() {
  const empty = { exercise_name: "", sets: "", reps: "", weight_kg: "", notes: "" };
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function set(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/log/workout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error);
      return;
    }

    setForm(empty);
    setSuccess(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {success && <SuccessMessage message="訓練紀錄已新增！" onDismiss={() => setSuccess(false)} />}
      {error && <ErrorMessage message={error} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 space-y-2">
          <Label htmlFor="exercise">動作名稱 *</Label>
          <Input
            id="exercise"
            placeholder="例如：臥推、深蹲、硬舉"
            value={form.exercise_name}
            onChange={(e) => set("exercise_name", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sets">組數</Label>
          <Input
            id="sets"
            type="number"
            min="1"
            placeholder="例如：5"
            value={form.sets}
            onChange={(e) => set("sets", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reps">次數</Label>
          <Input
            id="reps"
            type="number"
            min="1"
            placeholder="例如：5"
            value={form.reps}
            onChange={(e) => set("reps", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="weight">重量 (kg)</Label>
          <Input
            id="weight"
            type="number"
            min="0"
            step="0.5"
            placeholder="例如：80"
            value={form.weight_kg}
            onChange={(e) => set("weight_kg", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">備注</Label>
          <Input
            id="notes"
            placeholder="RPE、感受等"
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" disabled={loading || !form.exercise_name.trim()}>
        {loading ? "新增中..." : "新增訓練"}
      </Button>
    </form>
  );
}

function SleepForm() {
  const empty = { sleep_start: "", sleep_end: "", duration_hours: "", quality: "" };
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function set(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/log/sleep", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error);
      return;
    }

    setForm(empty);
    setSuccess(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {success && <SuccessMessage message="睡眠紀錄已新增！" onDismiss={() => setSuccess(false)} />}
      {error && <ErrorMessage message={error} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="sleep-start">就寢時間</Label>
          <Input
            id="sleep-start"
            type="datetime-local"
            value={form.sleep_start}
            onChange={(e) => set("sleep_start", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sleep-end">起床時間</Label>
          <Input
            id="sleep-end"
            type="datetime-local"
            value={form.sleep_end}
            onChange={(e) => set("sleep_end", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration">睡眠時數 (hr)</Label>
          <Input
            id="duration"
            type="number"
            min="0"
            max="24"
            step="0.5"
            placeholder="例如：7.5"
            value={form.duration_hours}
            onChange={(e) => set("duration_hours", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>睡眠品質</Label>
          <Select value={form.quality} onValueChange={(v) => set("quality", v ?? "")}>
            <SelectTrigger>
              <SelectValue placeholder="選擇品質" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5 — 非常好</SelectItem>
              <SelectItem value="4">4 — 好</SelectItem>
              <SelectItem value="3">3 — 普通</SelectItem>
              <SelectItem value="2">2 — 差</SelectItem>
              <SelectItem value="1">1 — 非常差</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "新增中..." : "新增睡眠紀錄"}
      </Button>
    </form>
  );
}

function WeightForm() {
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/log/weight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight_kg: weight, body_fat_pct: bodyFat }),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error);
      return;
    }

    setWeight("");
    setBodyFat("");
    setSuccess(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {success && <SuccessMessage message="體重紀錄已新增！" onDismiss={() => setSuccess(false)} />}
      {error && <ErrorMessage message={error} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="body-weight">體重 (kg) *</Label>
          <Input
            id="body-weight"
            type="number"
            min="20"
            max="300"
            step="0.1"
            placeholder="例如：75.5"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="body-fat">體脂率 (%)</Label>
          <Input
            id="body-fat"
            type="number"
            min="1"
            max="60"
            step="0.1"
            placeholder="例如：18.5"
            value={bodyFat}
            onChange={(e) => setBodyFat(e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" disabled={loading || !weight}>
        {loading ? "新增中..." : "記錄體重"}
      </Button>
    </form>
  );
}

export default function LogPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">記錄日誌</h1>
        <p className="text-sm text-muted-foreground mt-1">用文字流水帳或手動表單輸入今日資料</p>
      </div>

      <Tabs defaultValue="text">
        <TabsList className="w-full">
          <TabsTrigger value="text" className="flex-1">文字日誌</TabsTrigger>
          <TabsTrigger value="structured" className="flex-1">結構化輸入</TabsTrigger>
        </TabsList>

        <TabsContent value="text" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">今日流水帳</CardTitle>
            </CardHeader>
            <CardContent>
              <TextLogForm />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="structured" className="mt-4">
          <Tabs defaultValue="food" className="space-y-4">
            <TabsList>
              <TabsTrigger value="food">飲食</TabsTrigger>
              <TabsTrigger value="workout">訓練</TabsTrigger>
              <TabsTrigger value="sleep">睡眠</TabsTrigger>
              <TabsTrigger value="weight">體重</TabsTrigger>
            </TabsList>

            <TabsContent value="food">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">新增飲食紀錄</CardTitle>
                </CardHeader>
                <CardContent>
                  <FoodForm />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="workout">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">新增訓練紀錄</CardTitle>
                </CardHeader>
                <CardContent>
                  <WorkoutForm />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sleep">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">新增睡眠紀錄</CardTitle>
                </CardHeader>
                <CardContent>
                  <SleepForm />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="weight">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">記錄體重</CardTitle>
                </CardHeader>
                <CardContent>
                  <WeightForm />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  );
}
