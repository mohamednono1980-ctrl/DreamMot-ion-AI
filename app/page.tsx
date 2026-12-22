 "use client";

import { useMemo, useState } from "react";
import { Clapperboard, Sparkles, Upload, WandSparkles, Download, Film, Image as ImageIcon, Languages, LoaderCircle, Play, CheckCircle2, AlertCircle } from "lucide-react";

type Job = { requestId: string; model: string };
const copy = {
  en: {
    nav: "AI VIDEO STUDIO", title: "Bring your imagination", accent: "to life.", sub: "Create cinematic videos from a single image or a simple idea.",
    prompt: "Describe your video", placeholder: "A tiny astronaut walks through a glowing forest, cinematic camera movement...",
    upload: "Upload a reference image", uploadSub: "PNG, JPG or WEBP · up to 10 MB", style: "Visual style", styles: ["3D Animation", "Anime", "Cinematic", "Cartoon"],
    mode: "Creation mode", image: "Image to video", text: "Text to video", duration: "Duration", generate: "Generate video", generating: "Sending to AI…",
    note: "Generation uses paid AI credits. Review the provider's pricing before creating videos.",
    result: "Your creation", waiting: "Your video will appear here when generation is complete.", status: "Job status",
    queued: "Queued — processing can take a few minutes.", done: "Video ready", error: "Something went wrong", toggle: "العربية",
    noImage: "Choose an image for image-to-video.", noPrompt: "Please describe the scene first.", signIn: "Sign in and save your creations", features: ["Image animation", "Text-to-video", "Cinematic styles"]
  },
  ar: {
    nav: "استوديو الفيديو بالذكاء الاصطناعي", title: "حوّل خيالك", accent: "إلى واقع.", sub: "أنشئ فيديوهات سينمائية من صورة واحدة أو فكرة بسيطة.",
    prompt: "صف الفيديو الذي تريده", placeholder: "رائد فضاء صغير يمشي في غابة مضيئة، مع حركة كاميرا سينمائية...",
    upload: "ارفع صورة مرجعية", uploadSub: "PNG أو JPG أو WEBP · حتى 10 ميغابايت", style: "النمط البصري", styles: ["رسوم ثلاثية الأبعاد", "أنمي", "سينمائي", "كرتوني"],
    mode: "طريقة الإنشاء", image: "صورة إلى فيديو", text: "نص إلى فيديو", duration: "المدة", generate: "إنشاء الفيديو", generating: "جارٍ الإرسال إلى الذكاء الاصطناعي…",
    note: "إنشاء الفيديو يستهلك رصيداً مدفوعاً لدى مزود الذكاء الاصطناعي. راجع الأسعار قبل الإنشاء.",
    result: "إبداعك", waiting: "سيظهر الفيديو هنا بعد اكتمال الإنشاء.", status: "حالة المهمة",
    queued: "في قائمة الانتظار — قد تستغرق المعالجة بضع دقائق.", done: "الفيديو جاهز", error: "حدث خطأ", toggle: "English",
    noImage: "اختر صورة لاستخدام وضع صورة إلى فيديو.", noPrompt: "اكتب وصف المشهد أولاً.", signIn: "سجّل الدخول واحفظ إبداعاتك", features: ["تحريك الصور", "إنشاء فيديو من النص", "أنماط سينمائية"]
  }
};

export default function Home() {
  const [lang, setLang] = useState<"en"|"ar">("en");
  const t = copy[lang];
  const [mode, setMode] = useState<"image"|"text">("image");
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState(0);
  const [duration, setDuration] = useState(5);
  const [file, setFile] = useState<File|null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [job, setJob] = useState<Job|null>(null);
  const [status, setStatus] = useState("");
  const [video, setVideo] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const styles = useMemo(() => t.styles, [t]);

  function chooseFile(f?: File) {
    if (!f) return;
    if (!["image/png","image/jpeg","image/webp"].includes(f.type) || f.size > 10*1024*1024) {
      setError(lang === "ar" ? "استخدم PNG أو JPG أو WEBP بحجم أقل من 10 ميغابايت." : "Use PNG, JPG or WEBP up to 10 MB.");
      return;
    }
    setFile(f); setPreview(URL.createObjectURL(f)); setError("");
  }

  async function generate() {
    setError(""); setVideo(""); setStatus("");
    if (!prompt.trim()) { setError(t.noPrompt); return; }
    if (mode === "image" && !file) { setError(t.noImage); return; }
    setBusy(true); setProgress(8);
    try {
      const form = new FormData();
      form.append("prompt", prompt);
      form.append("mode", mode);
      form.append("style", ["3D animation","anime","cinematic","cartoon"][style]);
      form.append("duration", String(duration));
      if (file) form.append("image", file);
      const response = await fetch("/api/generate", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not start generation");
      setJob({requestId:data.requestId, model:data.model});
      setStatus("queued"); setProgress(25);
      for (let i=0; i<90; i++) {
        await new Promise(r => setTimeout(r, 4000));
        const s = await fetch(`/api/status?requestId=${encodeURIComponent(data.requestId)}&mode=${mode}`);
        const result = await s.json();
        if (!s.ok) throw new Error(result.error || "Status check failed");
        if (result.status === "COMPLETED") {
          const url = result.videoUrl || result.video?.url;
          if (!url) throw new Error("The provider completed the job but returned no video URL.");
          setVideo(url); setStatus("done"); setProgress(100); break;
        }
        if (result.status === "FAILED") throw new Error(result.error || "Video generation failed");
        setStatus("queued"); setProgress(Math.min(92, 25 + i));
      }
      if (!video && progress < 100) setStatus("timeout");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
      setStatus("error");
    } finally { setBusy(false); }
  }

  return <main dir={lang==="ar"?"rtl":"ltr"}>
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-icon"><Clapperboard size={21}/></span><span>DreamMotion<span className="brand-ai"> AI</span></span></a>
      <div className="top-actions"><span className="nav-label">{t.nav}</span><button className="language" onClick={()=>setLang(lang==="en"?"ar":"en")}><Languages size={16}/>{t.toggle}</button></div>
    </header>
    <section className="hero">
      <div className="orb orb-one"/><div className="orb orb-two"/>
      <div className="hero-content">
        <div className="eyebrow"><Sparkles size={14}/><span>GENERATIVE VIDEO STUDIO</span></div>
        <h1>{t.title}<br/><span>{t.accent}</span></h1>
        <p>{t.sub}</p>
        <div className="feature-row">{t.features.map(x=><span key={x}><CheckCircle2 size={14}/>{x}</span>)}</div>
      </div>
      <div className="hero-art"><div className="art-glow"/><div className="art-card"><div className="art-scene"><div className="moon"/><div className="mountain m1"/><div className="mountain m2"/><div className="tiny-person"/></div><div className="art-caption"><span><Sparkles size={14}/> DREAM IN MOTION</span><b>01 / 04</b></div></div></div>
    </section>
    <section className="workspace">
      <div className="panel editor">
        <div className="panel-heading"><div><span className="step">01</span><h2>{lang==="ar"?"أنشئ مشهدك":"Create your scene"}</h2></div><span className="pro-tag"><WandSparkles size={13}/> AI STUDIO</span></div>
        <div className="mode-switch"><button className={mode==="image"?"active":""} onClick={()=>setMode("image")}><ImageIcon size={16}/>{t.image}</button><button className={mode==="text"?"active":""} onClick={()=>setMode("text")}><Film size={16}/>{t.text}</button></div>
        {mode==="image" && <div className="field"><label>{t.upload}</label><label className="upload-zone">{preview?<img src={preview} alt="Selected reference"/>:<><span className="upload-icon"><Upload size={21}/></span><b>{lang==="ar"?"اضغط لاختيار صورة":"Click to choose an image"}</b><small>{t.uploadSub}</small></>}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>chooseFile(e.target.files?.[0])}/></label></div>}
        <div className="field"><label>{t.prompt}</label><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder={t.placeholder} rows={4}/></div>
        <div className="field"><label>{t.style}</label><div className="style-grid">{styles.map((s,i)=><button key={s} className={style===i?"selected":""} onClick={()=>setStyle(i)}><span className={`style-thumb style-${i}`}>{["✦","あ","◈","☁"][i]}</span>{s}</button>)}</div></div>
        <div className="field"><div className="label-line"><label>{t.duration}</label><b>{duration}s</b></div><input className="range" type="range" min="5" max="10" step="1" value={duration} onChange={e=>setDuration(Number(e.target.value))}/><div className="range-labels"><span>5 sec</span><span>10 sec</span></div></div>
        <button className="generate" onClick={generate} disabled={busy}>{busy?<><LoaderCircle className="spin" size={18}/>{t.generating}</>:<><Sparkles size={18}/>{t.generate}</>}</button>
        <p className="fineprint">{t.note}</p>
        {error && <div className="error"><AlertCircle size={16}/>{error}</div>}
      </div>
      <div className="panel result-panel">
        <div className="panel-heading"><div><span className="step">02</span><h2>{t.result}</h2></div><span className="quality">AI OUTPUT</span></div>
        <div className="result-stage">
          {video ? <video src={video} controls playsInline className="result-video"/> : <div className="empty-state"><div className="empty-icon"><Play size={25}/></div><b>{lang==="ar"?"مساحة العرض":"Preview canvas"}</b><p>{t.waiting}</p><div className="wave"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div>}
        </div>
        {busy || status==="queued" ? <div className="progress-box"><div className="progress-top"><span>{t.status}</span><b>{progress}%</b></div><div className="progress-track"><i style={{width:`${progress}%`}}/></div><small>{t.queued}</small></div>:null}
        {status==="done" && <div className="success"><CheckCircle2 size={17}/>{t.done}<a href={video} download="dreammotion-video.mp4"><Download size={16}/> {lang==="ar"?"تنزيل الفيديو":"Download video"}</a></div>}
        <div className="result-footer"><span><span className="live-dot"/> {job ? `ID: ${job.requestId.slice(0,12)}…` : "READY TO CREATE"}</span><span>MP4 · HD depends on model</span></div>
      </div>
    </section>
    <footer><a className="brand small" href="#"><span className="brand-icon"><Clapperboard size={16}/></span>DreamMotion AI</a><span>Made for the stories only you can imagine.</span><span>© 2026 DreamMotion AI</span></footer>
  </main>;
}