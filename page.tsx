"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type Project = {
  id: string; name: string; category: string; description: string;
  stage: string; created_at: string; owner_id: string;
};

export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"viewer" | "entrepreneur">("viewer");
  const [tab, setTab] = useState("projects");
  const [projects, setProjects] = useState<Project[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Технологии");
  const [description, setDescription] = useState("");
  const [stage, setStage] = useState("Идея");

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  async function loadProjects() {
    if (!supabase) return;
    const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    else setProjects((data ?? []) as Project[]);
  }
  useEffect(() => { if (session) void loadProjects(); }, [session]);

  async function authenticate(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    setBusy(true); setMessage("");
    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) setMessage(result.error.message);
    else if (authMode === "signup" && !result.data.session) setMessage("Проверь почту и подтверди регистрацию.");
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut(); setProjects([]); setTab("projects");
  }

  async function createProject(e: FormEvent) {
    e.preventDefault(); if (!supabase || !session?.user) return;
    setBusy(true); setMessage("");
    const { error } = await supabase.from("projects").insert({
      owner_id: session.user.id, name, category, description, stage
    });
    setBusy(false);
    if (error) setMessage(error.message);
    else { setName(""); setDescription(""); setStage("Идея"); setMessage("Проект опубликован."); await loadProjects(); setTab("projects"); }
  }

  const visibleProjects = useMemo(() => projects.filter(p =>
    `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query.toLowerCase())
  ), [projects, query]);

  if (!isSupabaseConfigured) return <div className="wrap"><header className="header"><div className="logo">BUILD<span>ERS</span></div></header><div className="auth"><h2>Подключи базу данных</h2><p className="muted">Приложение подготовлено. Чтобы регистрация и проекты действительно работали, добавь ключи Supabase.</p><ol><li>Создай проект на Supabase.</li><li>Выполни SQL из файла <b>supabase/schema.sql</b>.</li><li>Добавь URL и anon key в переменные окружения.</li><li>Перезапусти или задеплой приложение.</li></ol><p className="notice">Не добавляй service_role key в браузер или в NEXT_PUBLIC переменные.</p></div></div>;

  if (loading) return <div className="wrap"><p>Загрузка BUILDERS…</p></div>;

  if (!session) return <div className="wrap"><header className="header"><div className="logo">BUILD<span>ERS</span></div><span className="muted">Бизнес создаётся публично</span></header><form className="auth" onSubmit={authenticate}><h2>{authMode === "signup" ? "Создать аккаунт" : "Войти в BUILDERS"}</h2><p className="muted">Один аккаунт для инвестора и предпринимателя.</p><label>Email</label><input className="field" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><label>Пароль</label><input className="field" type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Минимум 8 символов"/><button className="button" disabled={busy}>{busy?"Подождите…":authMode==="signup"?"Зарегистрироваться":"Войти"}</button><p>{authMode==="signup"?"Уже есть аккаунт?":"Впервые здесь?"} <button type="button" className="ghost" onClick={()=>{setAuthMode(authMode==="signup"?"login":"signup");setMessage("");}}>{authMode==="signup"?"Войти":"Создать аккаунт"}</button></p>{message&&<p className="error">{message}</p>}<p className="notice">Регистрация создаёт аккаунт. Инвестиционные операции и платные подписки пока не включены.</p></form></div>;

  return <div className="wrap">
    <header className="header"><div className="logo">BUILD<span>ERS</span></div><div className="row"><select className="field" style={{margin:0,width:"auto"}} value={mode} onChange={e=>setMode(e.target.value as "viewer"|"entrepreneur")}><option value="viewer">Инвестор</option><option value="entrepreneur">Предприниматель</option></select><button className="ghost" onClick={signOut}>Выйти</button></div></header>
    <div className="layout"><aside className="nav">
      <button className={tab==="projects"?"active":""} onClick={()=>setTab("projects")}>◈ Проекты</button>
      <button className={tab==="portfolio"?"active":""} onClick={()=>setTab("portfolio")}>▣ Портфель</button>
      {mode==="entrepreneur"&&<button className={tab==="create"?"active":""} onClick={()=>setTab("create")}>＋ Создать проект</button>}
      <button className={tab==="account"?"active":""} onClick={()=>setTab("account")}>● Аккаунт</button>
    </aside><main className="main">
      {tab==="projects"&&<><section className="hero"><h1>Бизнес строится публично.</h1><p className="muted">Следи за развитием компаний и знакомься с предпринимателями.</p></section><div className="row"><div><h2>Каталог проектов</h2><p className="muted">Реальные публикации пользователей BUILDERS</p></div>{mode==="entrepreneur"&&<button className="button" onClick={()=>setTab("create")}>＋ Новый проект</button>}</div><input className="field" placeholder="Поиск проектов…" value={query} onChange={e=>setQuery(e.target.value)}/>{visibleProjects.length===0?<div className="empty">Проектов пока нет. {mode==="entrepreneur"?"Создай первый проект.":"Загляни позже — каталог пополняется."}</div>:<div className="grid">{visibleProjects.map(p=><article className="project" key={p.id}><div className="cover">{p.name.slice(0,2).toUpperCase()}</div><div className="body"><span className="tag">{p.category} · {p.stage}</span><h3>{p.name}</h3><p className="muted">{p.description}</p><small className="muted">Опубликовано {new Date(p.created_at).toLocaleDateString("ru-RU")}</small></div></article>)}</div>}</>}
      {tab==="create"&&<><h2>Создать проект</h2><form className="panel" onSubmit={createProject}><label>Название проекта</label><input className="field" required maxLength={80} value={name} onChange={e=>setName(e.target.value)}/><label>Сфера</label><select className="field" value={category} onChange={e=>setCategory(e.target.value)}>{["Технологии","Производство","Электроника","Торговля","Услуги","Инновации","Другое"].map(x=><option key={x}>{x}</option>)}</select><label>Описание</label><textarea className="field" required maxLength={1000} rows={4} value={description} onChange={e=>setDescription(e.target.value)}/><label>Стадия</label><select className="field" value={stage} onChange={e=>setStage(e.target.value)}>{["Идея","Разработка","Запуск","Работает","Растёт","Приостановлен"].map(x=><option key={x}>{x}</option>)}</select><button className="button" disabled={busy}>{busy?"Публикация…":"Опубликовать проект"}</button></form></>}
      {tab==="portfolio"&&<><h2>Инвестиционный портфель</h2><div className="panel"><h3>Пока пусто</h3><p className="muted">Когда будет подключена законная инфраструктура сделок, здесь появятся подтверждённые активы, документы и история дивидендов.</p></div></>}
      {tab==="account"&&<><h2>Аккаунт</h2><div className="panel"><p><b>{session.user.email}</b></p><p className="muted">Режим: {mode==="viewer"?"Инвестор":"Предприниматель"}</p><p className="notice">Тарифы и платежи будут подключены отдельным этапом. Переключение режима пока влияет только на доступные инструменты интерфейса.</p></div></>}
      {message&&<p className={message.includes("опубликован")?"success":"error"}>{message}</p>}
    </main></div><footer className="footer">BUILDERS · Первая рабочая основа. Реальные инвестиции, ценные бумаги и дивиденды не обрабатываются этим MVP.</footer>
  </div>;
}
