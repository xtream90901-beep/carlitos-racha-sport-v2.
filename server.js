import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app=express();
const here=path.dirname(fileURLToPath(import.meta.url));
const PORT=Number(process.env.PORT||3000);
const KEY=(process.env.API_FOOTBALL_KEY||"").replace(/[^\x20-\x7E]/g,"").trim();
const HOSTS={
  football:"https://v3.football.api-sports.io",
  basketball:"https://v1.basketball.api-sports.io",
  nfl:"https://v1.american-football.api-sports.io"
};
const cache=new Map();
app.disable("x-powered-by");
app.use(helmet({contentSecurityPolicy:false,crossOriginEmbedderPolicy:false}));
app.use(express.json({limit:"24kb"}));
app.use("/api",rateLimit({windowMs:60000,limit:90,standardHeaders:true,legacyHeaders:false}));

app.get("/api/health",(_req,res)=>res.json({ok:true,service:"carlitos-racha-sport",apiKeyConfigured:Boolean(KEY)}));
app.get("/api/status",async(_req,res)=>{
  if(!KEY) return res.status(503).json({ok:false,message:"Falta configurar API_FOOTBALL_KEY en Render."});
  try{
    const r=await fetch(`${HOSTS.football}/status`,{headers:{"x-apisports-key":KEY},signal:AbortSignal.timeout(15000)});
    const data=await r.json();
    res.status(r.ok?200:502).json(data);
  }catch(e){res.status(502).json({message:"No se pudo contactar API-Sports.",detail:e.message});}
});
const allowed={
  football:new Set(["fixtures","odds"]),
  basketball:new Set(["games","odds"]),
  nfl:new Set(["games","odds"])
};
const allowedParams=new Set(["live","date","fixture","league","season","team","from","to","timezone","game","bookmaker","bet","page"]);
for(const [sport,base] of Object.entries(HOSTS)){
  app.get(`/api/${sport}/:endpoint`,async(req,res)=>{
    const endpoint=req.params.endpoint;
    if(!allowed[sport].has(endpoint)) return res.status(404).json({message:"Endpoint no permitido."});
    if(!KEY) return res.status(503).json({message:"Servidor sin API_FOOTBALL_KEY configurada."});
    const q=new URLSearchParams();
    for(const [k,v] of Object.entries(req.query)){
      if(allowedParams.has(k)&&typeof v==="string"&&v.length<=100&&!/[\r\n]/.test(v)) q.set(k,v);
    }
    const url=`${base}/${endpoint}${q.size?"?"+q.toString():""}`;
    const ttl=sport==="football"?0:4*60*60*1000;
    const ck=`${sport}:${url}`;
    const hit=cache.get(ck);
    if(ttl&&hit&&hit.until>Date.now()) return res.json(hit.body);
    try{
      const upstream=await fetch(url,{headers:{"x-apisports-key":KEY,accept:"application/json"},signal:AbortSignal.timeout(20000)});
      const body=await upstream.json().catch(()=>({}));
      if(!upstream.ok) return res.status(502).json({message:"Error de API-Sports",upstreamStatus:upstream.status,errors:body.errors||body.message||null});
      if(body.errors&&Object.keys(body.errors).length) return res.status(502).json({message:"API-Sports reportó errores.",errors:body.errors});
      if(ttl) cache.set(ck,{body,until:Date.now()+ttl});
      res.json(body);
    }catch(e){res.status(502).json({message:"Fallo de conexión con API-Sports.",detail:e.message});}
  });
}
app.use(express.static(here));
app.get("*",(_req,res)=>res.sendFile(path.join(here,"index.html")));
app.listen(PORT,"0.0.0.0",()=>console.log(`Carlitos Racha Sport en puerto ${PORT}`));
