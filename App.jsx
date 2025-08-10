
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from "recharts";
import { Clock, Play, Pause, Square } from "lucide-react";

const TZ = "Asia/Dubai";
const uid = () => (typeof crypto!=="undefined" && crypto.randomUUID ? crypto.randomUUID() : (Date.now().toString(36)+Math.random().toString(36).slice(2,8)));
const STORAGE_KEY = "ksm_uae_state_pwa_v1";

const seed = {
  children: [
    { id: uid(), name: "Kid A", age: 6, dailyCapWeekday: 70, dailyCapWeekend: 100, block: 25, bedtime: "20:30" },
    { id: uid(), name: "Kid B", age: 9, dailyCapWeekday: 85, dailyCapWeekend: 115, block: 25, bedtime: "21:00" },
  ],
  sessions: [],
  weekend: { sat: true, sun: true },
  locale: "en",
  timezone: TZ,
};

function save(s){ localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }
function load(){ try{ const r = localStorage.getItem(STORAGE_KEY); return r? JSON.parse(r): null } catch { return null } }
function now(){ return new Date(); }
function isWeekend(date = now(), weekend={sat:true,sun:true}){ const d=date.getDay(); return (weekend.sat && d===6) || (weekend.sun && d===0); }
function minutesBetween(a,b){ return Math.max(0, Math.round((b-a)/60000)); }
function capFor(c, date, weekend){ return isWeekend(date, weekend) ? c.dailyCapWeekend : c.dailyCapWeekday; }

export default function App(){
  const [state, setState] = useState(()=> load() || seed);
  useEffect(()=> save(state), [state]);

  const [tab, setTab] = useState("home");
  const todayKey = new Date().toDateString();

  const usage = useMemo(()=>{
    const map = Object.fromEntries(state.children.map(c=> [c.id, 0]));
    state.sessions.forEach(s=>{
      if (!s.end) return;
      const d = new Date(s.start);
      if (d.toDateString() === todayKey){
        map[s.childId] += minutesBetween(new Date(s.start), new Date(s.end));
      }
    });
    return map;
  }, [state.sessions, state.children, todayKey]);

  function start(childId){
    const child = state.children.find(c=>c.id===childId); if(!child) return;
    const id = uid(); const start = new Date().toISOString();
    setState(s=>({...s, sessions:[...s.sessions, { id, childId, start, end:null, mode:"entertainment" }]}));
  }
  function stop(childId){
    const idx = [...state.sessions].reverse().findIndex(s=>s.childId===childId && !s.end);
    if (idx===-1) return;
    const realIdx = state.sessions.length - 1 - idx;
    const updated = [...state.sessions];
    const end = new Date();
    const mins = minutesBetween(new Date(updated[realIdx].start), end);
    if (mins < 5){ updated.splice(realIdx,1); } else { updated[realIdx] = { ...updated[realIdx], end: end.toISOString() }; }
    setState(s=>({ ...s, sessions: updated }));
  }

  // Reports
  const daily = state.children.map(c=>{
    const total = state.sessions.filter(s=> s.childId===c.id && s.end && (new Date(s.start)).toDateString()===todayKey)
      .reduce((sum,s)=> sum + minutesBetween(new Date(s.start), new Date(s.end)), 0);
    const cap = capFor(c, now(), state.weekend);
    return { name: c.name, total, cap };
  });
  const weekDates = [...Array(7)].map((_,i)=>{ const d = new Date(); d.setDate(d.getDate()-(6-i)); return d; });
  const weekly = weekDates.map(d=>{
    const dayStr = d.toLocaleDateString("en-GB",{weekday:"short"});
    const total = state.sessions.filter(s=> s.end && (new Date(s.start)).toDateString()===d.toDateString())
      .reduce((sum,s)=> sum + minutesBetween(new Date(s.start), new Date(s.end)), 0);
    return { day: dayStr, total };
  });

  return (
    <div className="min-h-dvh p-4 md:p-8">
      <header className="max-w-5xl mx-auto flex items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-2">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="p-2 rounded-2xl shadow bg-white">
            <Clock className="w-5 h-5" />
          </motion.div>
          <h1 className="text-xl md:text-2xl font-bold">Kids Screen-Time Manager (UAE)</h1>
          <span className="badge">{state.timezone}</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto space-y-4">
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="home">Home</TabsTrigger>
            <TabsTrigger value="timer">Timer</TabsTrigger>
            <TabsTrigger value="activities">Activities</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="home">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.children.map(child=>{
                const cap = capFor(child, now(), state.weekend);
                const used = usage[child.id] || 0;
                return (
                  <Card key={child.id}>
                    <CardHeader><CardTitle>{child.name} • {child.age}</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex items-center justify-between"><span>Daily Cap</span><span>{cap} min</span></div>
                      <div className="progress"><span style={{width:`${Math.min(100,(used/cap)*100)}%`}} /></div>
                      <div className="text-sm opacity-70">{Math.max(0,cap-used)} min remaining • Bedtime {child.bedtime}</div>
                      <div className="flex gap-2 pt-1">
                        <Button className="gap-2" onClick={()=>start(child.id)}><Play className="w-4 h-4" />Start</Button>
                        <Button variant="secondary" className="gap-2" onClick={()=>stop(child.id)}><Pause className="w-4 h-4" />Stop</Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="timer">
            <Card>
              <CardHeader><CardTitle>Child Timer</CardTitle></CardHeader>
              <CardContent>Use Home cards to Start/Stop; sessions under 5 min are ignored.</CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activities">
            <Card>
              <CardHeader><CardTitle>Screen‑Free Ideas</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  "Breathing game (5m)","10 jumping jacks (5m)","Quick riddle (10m)","Word of the day (10m)",
                  "LEGO mini-build (20m)","Drawing prompt (20m)","Simple science (25m)","Chess puzzle (25m)",
                  "Park treasure hunt (60m)","Beginner football drills (60m)","Library visit plan (60m)"
                ].map((label,i)=>(
                  <div key={i} className="border rounded-2xl p-3 flex items-center justify-between">
                    <div className="font-medium">{label}</div><Badge>Idea</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader><CardTitle>Today</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={daily}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" /><YAxis /><Tooltip /><Legend />
                      <Bar dataKey="total" name="Minutes" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Week</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={weekly}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" /><YAxis /><Tooltip /><Legend />
                      <Line type="monotone" dataKey="total" name="Total min" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

        </Tabs>
      </main>

      <footer className="max-w-5xl mx-auto pt-6 text-xs opacity-60">
        Offline‑first • PWA ready • No‑screen 1h before bedtime (to add in advanced rules)
      </footer>
    </div>
  );
}
