/* =====================================================================
   ASCEND 2026 — application  (v2)
   Vanilla JS single-page app. Talks to Supabase; falls back to a demo
   store (seeded sample data) when credentials aren't configured yet.

   Roles:  staff (executive / upskilling) · trainer (faculty) · admin
   Modules: courses · sessions & recordings · faculty notes · materials ·
            assignments · practice quizzes · capstone project.
   Submissions accept a Git link + Google Drive link + recording link.
   ===================================================================== */
(() => {
"use strict";

const CFG  = window.ASCEND_CONFIG;
const DEMO = window.ASCEND_DEMO;

/* ---------------------------------------------------------------- icons */
const I = {
  peak:`<svg viewBox="0 0 48 48" fill="none"><path d="M6 40 L20 12 L29 27 L35 18 L42 32" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 8 h6 v6" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 20 L42 8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`,
  // ASCEND brand logomark — gradient badge with an ascending peak + arrow
  logo:`<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ascLogoGrad" x1="4" y1="44" x2="44" y2="4" gradientUnits="userSpaceOnUse"><stop stop-color="#152a63"/><stop offset=".52" stop-color="#5a2f9e"/><stop offset="1" stop-color="#f2661f"/></linearGradient></defs><rect x="1" y="1" width="46" height="46" rx="13" fill="url(#ascLogoGrad)"/><path d="M9 33 L19.5 15.5 L27 26 L32.5 15.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M28.5 12 H37 V20.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 20 L37 12" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>`,
  dash:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`,
  book:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/></svg>`,
  clip:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 11l2 2 4-4"/></svg>`,
  inbox:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 13l3-8h12l3 8"/><path d="M3 13v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/><path d="M3 13h5l1.5 2.5h5L16 13h5"/></svg>`,
  users:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0"/><path d="M16 5.2a3.2 3.2 0 0 1 0 6"/><path d="M17.5 14.4A5.5 5.5 0 0 1 20.5 20"/></svg>`,
  user:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`,
  logout:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M15 5v-.5A1.5 1.5 0 0 0 13.5 3h-7A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h7a1.5 1.5 0 0 0 1.5-1.5V19"/><path d="M10 12h11m0 0-3-3m3 3-3 3"/></svg>`,
  plus:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>`,
  edit:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 20h4L18.5 9.5a2 2 0 0 0-3-3L5 17z"/><path d="M14 7l3 3"/></svg>`,
  trash:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m2 0-1 13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1L6 7"/></svg>`,
  x:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  bell:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 1 1 12 0c0 4.5 1.6 6.4 2.4 7.2.3.3.1.8-.3.8H3.9c-.4 0-.6-.5-.3-.8C4.4 15.4 6 13.5 6 9Z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>`,
  cal:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 9h17M8 3v4M16 3v4"/></svg>`,
  clock:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>`,
  play:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M10 9.5v5l4-2.5z" fill="currentColor"/></svg>`,
  link:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9 15l6-6"/><path d="M11 6l1-1a4 4 0 0 1 6 6l-1 1"/><path d="M13 18l-1 1a4 4 0 0 1-6-6l1-1"/></svg>`,
  file:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 3h8l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v4h4"/></svg>`,
  slides:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/></svg>`,
  git:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="17" cy="9" r="2.5"/><path d="M6 8.5v7M6 15a6 6 0 0 0 6-6h2.5"/></svg>`,
  drive:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 3h8l4 7h-8z" opacity=".9"/><path d="M2 17l4-7 4 7z"/><path d="M8 17h12l-2 4H6z"/></svg>`,
  ext:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/></svg>`,
  chev:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9 6l6 6-6 6"/></svg>`,
  menu:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  check:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12l4 4L19 7"/></svg>`,
  award:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 21l5-2.5L17 21l-1.5-7.5"/></svg>`,
  alert:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17h0"/></svg>`,
  back:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M15 6l-6 6 6 6"/></svg>`,
  note:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M5 3h11l3 3v15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>`,
  quiz:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.9.4-1.5 1-1.5 2.2"/><circle cx="11.5" cy="17.5" r=".6" fill="currentColor"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/></svg>`,
  trophy:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/><path d="M12 13v3M9 20h6M10 20l.5-4h3l.5 4"/></svg>`,
  rocket:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15l-3-3c3-6 8-9 13-9 0 5-3 10-9 13z"/><circle cx="14.5" cy="9.5" r="1.5"/></svg>`,
  teach:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 5h18v11H3z"/><path d="M3 20h18M8 16v4M16 16v4"/><path d="M7 9h7M7 12h4"/></svg>`,
  chat:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/></svg>`,
  pin:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 17v5M9 3h6l-1 6 3 3H7l3-3z"/></svg>`,
  list:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>`,
  send:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 12l16-8-6 16-3.5-6.5z"/><path d="M10.5 13.5L20 4"/></svg>`,
};

/* ---------------------------------------------------------------- utils */
const $  = (s, r=document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials = (n) => (n||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase() || "?";
const fmtDate = (v) => { if(!v) return "—"; const d=new Date(v); return d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}); };
const fmtDT   = (v) => { if(!v) return "—"; const d=new Date(v); return d.toLocaleString("en-IN",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit"}); };
const isPast  = (v) => v && new Date(v).getTime() < Date.now();
const toLocalInput = (iso) => { if(!iso) return ""; const d=new Date(iso); const p=n=>String(n).padStart(2,"0"); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const fromLocalInput = (v) => v ? new Date(v).toISOString() : null;
const isURL = (v) => /^https?:\/\/.+/i.test(v);
const roleLabel = (r) => ({staff:"Executive",trainer:"Trainer",admin:"Administrator"}[r]||"Executive");
// First given name, stripping an honorific like Mr / Ms / Mrs / Dr / Miss.
const firstName = (full) => {
  const parts=String(full||"").trim().replace(/[.,]/g,"").split(/\s+/).filter(Boolean);
  if(parts.length>1 && /^(mr|mrs|ms|miss|dr|shri|smt)$/i.test(parts[0])) parts.shift();
  return parts[0] || "there";
};

// Staff sign in with their employee number; it maps to an internal email.
// (No real mail is sent — this is just the account identifier in Supabase.)
const LOGIN_DOMAIN = "ascend.cdac.in";
const toLoginEmail = (id) => { id=String(id||"").trim(); return id.includes("@") ? id : id.replace(/\s+/g,"") + "@" + LOGIN_DOMAIN; };

function toast(msg, kind="ok"){
  const t = document.createElement("div");
  t.className = `toast ${kind}`;
  t.innerHTML = `${kind==="err"?I.alert:I.check}<span>${esc(msg)}</span>`;
  $("#toast-root").appendChild(t);
  setTimeout(()=>{ t.style.opacity="0"; t.style.transform="translateY(6px)"; setTimeout(()=>t.remove(),200); }, 2800);
}

/* generic modal + form builder */
function closeModal(){ $("#modal-root").innerHTML=""; }
function openModal({title, bodyHTML, wide, footerHTML}){
  $("#modal-root").innerHTML = `
    <div class="modal-scrim" data-scrim>
      <div class="modal ${wide?"modal--wide":""}" role="dialog" aria-modal="true">
        <div class="modal__h"><h3>${esc(title)}</h3><button data-close aria-label="Close">${I.x}</button></div>
        <div class="modal__b">${bodyHTML}</div>
        ${footerHTML ? `<div class="modal__f">${footerHTML}</div>` : ""}
      </div>
    </div>`;
  const scrim = $("[data-scrim]");
  scrim.addEventListener("mousedown", e=>{ if(e.target===scrim) closeModal(); });
  $("[data-close]").addEventListener("click", closeModal);
  return $(".modal");
}
function fieldHTML(f, val){
  const v = val ?? f.value ?? "";
  const lbl = `<label>${esc(f.label)} ${f.hint?`<span class="hint">${esc(f.hint)}</span>`:""}</label>`;
  if(f.type==="textarea") return `<div class="field">${lbl}<textarea name="${f.name}" rows="${f.rows||4}" placeholder="${esc(f.placeholder||"")}">${esc(v)}</textarea></div>`;
  if(f.type==="select"){
    const opts = f.options.map(o=>`<option value="${esc(o.value)}" ${String(v)===String(o.value)?"selected":""}>${esc(o.label)}</option>`).join("");
    return `<div class="field">${lbl}<select name="${f.name}">${opts}</select></div>`;
  }
  const type = f.type==="datetime" ? "datetime-local" : (f.type||"text");
  const vv = f.type==="datetime" ? toLocalInput(v) : v;
  return `<div class="field">${lbl}<input class="input" type="${type}" name="${f.name}" value="${esc(vv)}" placeholder="${esc(f.placeholder||"")}"/></div>`;
}
function formModal({title, fields, values={}, submitLabel="Save", wide, onSubmit}){
  const body = `<form data-form>${fields.map(f=>{
    return f.row ? `<div class="row2">${f.row.map(sub=>fieldHTML(sub, values[sub.name])).join("")}</div>` : fieldHTML(f, values[f.name]);
  }).join("")}</form>`;
  const footer = `<button class="btn btn--ghost" data-cancel>Cancel</button><button class="btn btn--primary" data-save>${esc(submitLabel)}</button>`;
  openModal({title, bodyHTML:body, wide, footerHTML:footer});
  $("[data-cancel]").addEventListener("click", closeModal);
  $("[data-save]").addEventListener("click", async ()=>{
    const form = $("[data-form]");
    const data = {};
    const flat = fields.flatMap(f=>f.row||[f]);
    for(const f of flat){
      const inp = form.elements[f.name];
      let val = inp.value.trim();
      if(f.required && !val){ inp.focus(); inp.style.borderColor="var(--ember)"; return; }
      if(f.type==="datetime") val = fromLocalInput(val);
      if(f.type==="number") val = val===""?null:Number(val);
      data[f.name]=val;
    }
    const btn=$("[data-save]"); btn.disabled=true; btn.textContent="Saving…";
    try{ await onSubmit(data); closeModal(); }
    catch(e){ btn.disabled=false; btn.textContent=submitLabel; toast(e.message||"Something went wrong","err"); }
  });
}
function confirmModal(msg, onYes){
  openModal({title:"Please confirm", bodyHTML:`<p class="muted" style="margin:0">${esc(msg)}</p>`,
    footerHTML:`<button class="btn btn--ghost" data-cancel>Cancel</button><button class="btn btn--danger" data-yes>Delete</button>`});
  $("[data-cancel]").addEventListener("click", closeModal);
  $("[data-yes]").addEventListener("click", async ()=>{ try{ await onYes(); closeModal(); }catch(e){ toast(e.message,"err"); } });
}

/* ================================================================ DATA */
let sb = null;
if(!DEMO){ sb = supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY); }

/* ---- demo store (in-memory; resets on refresh) ---- */
const DemoStore = (() => {
  const uid=(p)=>p+"-"+Math.random().toString(36).slice(2,9);
  const courses=[
    {id:"c1",title:"Git & Version Control Fundamentals",summary:"Branching, pull requests and collaborative workflows every ASCEND submission relies on.",instructor:"C-DAC Faculty",accent:"navy",sort_order:1,is_published:true},
    {id:"c2",title:"Python for Automation",summary:"Scripting, data handling and building small tools to remove repetitive work.",instructor:"C-DAC Faculty",accent:"violet",sort_order:2,is_published:true},
    {id:"c3",title:"Cloud & Containers",summary:"Docker, images and deploying services — from laptop to production.",instructor:"C-DAC Faculty",accent:"flame",sort_order:3,is_published:true},
  ];
  const sessions=[
    {id:"s1",course_id:"c1",title:"ASCEND Inauguration — Kickstarting Our Journey",description:"Programme overview and how to use this platform.",scheduled_at:"2026-09-01T16:30:00+05:30",platform:"Zoom",join_url:"",recording_url:"https://example.com/recording",duration_mins:60,sort_order:1},
    {id:"s2",course_id:"c1",title:"Branching & Merging in Practice",description:"Feature branches, resolving conflicts, and clean history.",scheduled_at:"2026-09-04T16:30:00+05:30",platform:"Zoom",join_url:"https://zoom.us/j/example",recording_url:"",duration_mins:90,sort_order:2},
    {id:"s3",course_id:"c2",title:"Python Basics Refresher",description:"Types, loops, functions and files.",scheduled_at:"2026-09-06T16:30:00+05:30",platform:"Zoom",join_url:"",recording_url:"https://example.com/rec2",duration_mins:75,sort_order:1},
  ];
  const materials=[
    {id:"m1",course_id:"c1",title:"Git cheat-sheet (PDF)",kind:"doc",url:"https://example.com/git.pdf"},
    {id:"m2",course_id:"c1",title:"Session 1 slides",kind:"slides",url:"https://example.com/slides"},
    {id:"m3",course_id:"c2",title:"Starter notebook",kind:"code",url:"https://example.com/nb"},
  ];
  const notes=[
    {id:"n1",course_id:"c1",title:"Welcome note — how ASCEND works",body:"Welcome to ASCEND 2026!\n\n• Watch each session (live or the recording).\n• Read the faculty notes for each topic.\n• Submit assignments as a Git repo link (Drive / recording optional).\n• Try the practice quiz to check your understanding.\n• Finish with the capstone project.\n\nAscend. Empower. Achieve.",attachment_url:"",author:"Programme Office",created_at:"2026-09-01T10:00:00+05:30"},
    {id:"n2",course_id:"c1",title:"Git internals — the object model",body:"A commit points to a tree; a tree points to blobs. Branches are just movable pointers to commits. Understanding this makes merges and rebases far less mysterious.",attachment_url:"https://example.com/git-internals.pdf",author:"C-DAC Faculty",created_at:"2026-09-05T10:00:00+05:30"},
  ];
  const assignments=[
    {id:"a1",course_id:"c1",title:"Set up your Git repository",brief:"Create a public repo named ascend-<your-name>, add a README describing yourself, and submit the repository link.",due_at:"2026-09-08T23:59:00+05:30",points:100,is_open:true},
    {id:"a2",course_id:"c2",title:"Automate a daily report",brief:"Write a Python script that reads a CSV and prints a summary. Submit the repo link and a short recording of it running.",due_at:"2026-09-15T23:59:00+05:30",points:100,is_open:true},
  ];
  const profiles=[
    {id:"u-admin",full_name:"Programme Admin",email:"admin@ascend.cdac.in",role:"admin",team:"L&D",designation:"Programme Office",emp_no:"admin",must_change_password:false},
    {id:"u-trainer",full_name:"Dr. Meera Rao",email:"trainer@ascend.cdac.in",role:"trainer",team:"Faculty",designation:"Module Leader",emp_no:"trainer",must_change_password:false},
    {id:"u-staff",full_name:"Asha Menon",email:"asha@ascend.cdac.in",role:"staff",team:"Kharghar",designation:"Project Engineer",emp_no:"344809",must_change_password:false},
    {id:"u-2",full_name:"Ravi Kulkarni",email:"ravi@ascend.cdac.in",role:"staff",team:"Kharghar",designation:"Project Engineer",must_change_password:false},
    {id:"u-3",full_name:"Priya Nair",email:"priya@ascend.cdac.in",role:"staff",team:"Juhu",designation:"Project Associate",must_change_password:false},
  ];
  const submissions=[
    {id:"sub1",assignment_id:"a1",user_id:"u-2",git_url:"https://github.com/ravi/ascend-ravi",drive_url:"",recording_url:"",notes:"Done!",status:"reviewed",grade:92,feedback:"Great README.",submitted_at:"2026-09-05T10:00:00+05:30"},
    {id:"sub2",assignment_id:"a1",user_id:"u-3",git_url:"https://github.com/priya/ascend-priya",drive_url:"https://drive.google.com/priya",recording_url:"",notes:"",status:"submitted",grade:null,feedback:"",submitted_at:"2026-09-06T12:00:00+05:30"},
  ];
  const quizzes=[
    {id:"qz1",course_id:"c1",title:"Git basics — quick check",description:"A short 3-question quiz on core Git concepts.",pass_pct:60,is_published:true,sort_order:1},
    {id:"qz2",course_id:"c2",title:"Python fundamentals",description:"Warm-up questions on Python syntax and types.",pass_pct:60,is_published:true,sort_order:2},
  ];
  const quiz_questions=[
    {id:"qq1",quiz_id:"qz1",prompt:"Which command creates a new branch and switches to it?",options:["git branch new","git checkout -b new","git switch main","git merge new"],correct_index:1,explanation:"git checkout -b <name> creates the branch and moves onto it in one step.",points:1,sort_order:1},
    {id:"qq2",quiz_id:"qz1",prompt:'What does "git clone" do?',options:["Deletes a repository","Copies a remote repository to your machine","Pushes local commits","Creates a pull request"],correct_index:1,explanation:"Clone downloads a full copy of a remote repository locally.",points:1,sort_order:2},
    {id:"qq3",quiz_id:"qz1",prompt:"A pull request is used to…",options:["Delete branches automatically","Propose and review changes before merging","Rename the repository","Undo the last commit"],correct_index:1,explanation:"PRs let others review your proposed changes before they merge.",points:1,sort_order:3},
    {id:"qq4",quiz_id:"qz2",prompt:"Which of these is a Python list?",options:["{1,2,3}","(1,2,3)","[1,2,3]","<1,2,3>"],correct_index:2,explanation:"Square brackets denote a list.",points:1,sort_order:1},
    {id:"qq5",quiz_id:"qz2",prompt:"What keyword defines a function?",options:["func","def","function","fn"],correct_index:1,explanation:"Python uses the def keyword.",points:1,sort_order:2},
  ];
  const quiz_attempts=[
    {id:"at1",quiz_id:"qz1",user_id:"u-2",score:3,total:3,pct:100,passed:true,answers:[1,1,1],submitted_at:"2026-09-06T09:00:00+05:30"},
  ];
  const capstones=[
    {id:"cap1",title:"ASCEND 2026 Capstone Project",brief:"Apply everything you learned across the programme to build one meaningful project — a tool, automation, or service that solves a real problem in your team.",guidelines:"Deliverables:\n1. A public Git repository with clean, documented code and a README.\n2. A short write-up / slides on Google Drive explaining the problem and your solution.\n3. A recording (5–8 min) demoing the project.\n\nEvaluation: problem clarity, technical execution, documentation, and demo quality.",due_at:"2026-10-31T23:59:00+05:30",points:200,is_open:true,sort_order:1},
  ];
  const capstone_submissions=[
    {id:"cs1",capstone_id:"cap1",user_id:"u-2",project_title:"Auto-roster generator",summary:"A tool that builds duty rosters from a spreadsheet.",git_url:"https://github.com/ravi/roster",drive_url:"https://drive.google.com/roster-slides",recording_url:"https://youtu.be/demo",status:"submitted",grade:null,feedback:"",submitted_at:"2026-10-20T10:00:00+05:30"},
  ];
  const threads=[
    {id:"th1",course_id:"c1",author_id:"u-2",title:"Getting a 'permission denied (publickey)' error on git push",body:"When I try to push to GitHub I get permission denied (publickey). I've created the repo. What am I missing?",is_resolved:true,is_pinned:false,reply_count:2,created_at:"2026-09-05T09:00:00+05:30",updated_at:"2026-09-05T11:00:00+05:30"},
    {id:"th2",course_id:null,author_id:"u-3",title:"Can we submit the assignment as a Google Drive link instead of GitHub?",body:"Some of us are more comfortable with Drive. Is that allowed?",is_resolved:false,is_pinned:true,reply_count:1,created_at:"2026-09-06T10:00:00+05:30",updated_at:"2026-09-06T10:30:00+05:30"},
  ];
  const thread_replies=[
    {id:"rep1",thread_id:"th1",author_id:"u-trainer",body:"You need to add an SSH key to your GitHub account, or use the HTTPS URL instead. For beginners, HTTPS + a personal access token is easiest.",is_answer:true,created_at:"2026-09-05T10:30:00+05:30"},
    {id:"rep2",thread_id:"th1",author_id:"u-2",body:"Switched to HTTPS and it worked. Thanks!",is_answer:false,created_at:"2026-09-05T11:00:00+05:30"},
    {id:"rep3",thread_id:"th2",author_id:"u-trainer",body:"Yes — Git, Google Drive or a recording link all work. At least one is required.",is_answer:true,created_at:"2026-09-06T10:30:00+05:30"},
  ];
  // demo live contest: opened a minute ago, closes in 29 minutes
  const _n=Date.now();
  quizzes.push({id:"qzc",course_id:"c2",title:"Live contest — Python warm-up",description:"10-minute demo contest.",pass_pct:60,is_published:true,sort_order:0,is_contest:true,opens_at:new Date(_n-60e3).toISOString(),closes_at:new Date(_n+29*60e3).toISOString(),duration_mins:10});
  quiz_questions.push(
    {id:"qc1",quiz_id:"qzc",prompt:"What does `len([1,2,3])` return?",options:["2","3","[1,2,3]","Error"],correct_index:1,explanation:"len counts the items.",points:1,sort_order:1},
    {id:"qc2",quiz_id:"qzc",prompt:"What is printed?\n\n    x = [1,2,3]\n    print(x[-1])",options:["1","3","-1","Error"],correct_index:1,explanation:"Index -1 is the last item.",points:1,sort_order:2});
  const entries={};
  const name=id=>(profiles.find(p=>p.id===id)||{}).full_name;
  const contestStart=(qid)=>{
    const z=quizzes.find(q=>q.id===qid); const me=Auth.user.id; const k=qid+"|"+me;
    if(new Date()>=new Date(z.closes_at)) throw new Error("Contest is closed");
    if(entries[k]?.submitted) throw new Error("You have already submitted this contest");
    entries[k]=entries[k]||{started_at:new Date().toISOString(),submitted:false,draft:{}};
    const dl=Math.min(new Date(z.closes_at).getTime(), z.duration_mins? new Date(entries[k].started_at).getTime()+z.duration_mins*60e3 : Infinity);
    return {started_at:entries[k].started_at,closes_at:z.closes_at,deadline:new Date(dl).toISOString(),duration_mins:z.duration_mins,draft:entries[k].draft,server_now:new Date().toISOString(),
      questions:quiz_questions.filter(x=>x.quiz_id===qid).sort((a,b)=>a.sort_order-b.sort_order).map(({id,prompt,options,points})=>({id,prompt,options,points}))};
  };
  const contestSave=(qid,ans)=>{ const e=entries[qid+"|"+Auth.user.id]; if(e&&!e.submitted) e.draft={...ans}; };
  const contestSubmit=(qid,ans)=>{
    const me=Auth.user.id; const k=qid+"|"+me; const e=entries[k];
    if(!e) throw new Error("Start the contest first"); if(e.submitted) throw new Error("You have already submitted this contest");
    let s=0,t=0; quiz_questions.filter(x=>x.quiz_id===qid).forEach(x=>{ t+=x.points||1; if(ans[x.id]===x.correct_index) s+=x.points||1; });
    e.submitted=true; const secs=Math.round((Date.now()-new Date(e.started_at))/1000);
    quiz_attempts.push({id:uid("at"),quiz_id:qid,user_id:me,score:s,total:t,pct:Math.round(s/t*100),passed:s/t>=.6,answers:ans,submitted_at:new Date().toISOString(),started_at:e.started_at,seconds_taken:secs});
    return {score:s,total:t,seconds:secs};
  };
  const rankRows=(rows,cmp)=>{ rows.sort(cmp); let r=0,prev=null; rows.forEach((x,i)=>{ if(!prev||cmp(prev,x)!==0) r=i+1; x.rank=r; prev=x; }); return rows; };
  const contestBoard=(qid)=>rankRows(quiz_attempts.filter(a=>a.quiz_id===qid).map(a=>({user_id:a.user_id,full_name:name(a.user_id),score:a.score,total:a.total,seconds_taken:a.seconds_taken,submitted_at:a.submitted_at})),
    (a,b)=>(b.score-a.score)||(a.seconds_taken-b.seconds_taken));
  const practiceBoard=(qid)=>{ const m={}; quiz_attempts.filter(a=>a.quiz_id===qid).forEach(a=>{ const x=m[a.user_id]||(m[a.user_id]={user_id:a.user_id,full_name:name(a.user_id),best_pct:0,attempts:0}); x.best_pct=Math.max(x.best_pct,a.pct); x.attempts++; });
    return rankRows(Object.values(m),(a,b)=>(b.best_pct-a.best_pct)||(a.attempts-b.attempts)).slice(0,20); };
  quiz_attempts.push({id:"atc",quiz_id:"qzc",user_id:"u-3",score:1,total:2,pct:50,passed:false,answers:{qc1:1,qc2:0},submitted_at:new Date().toISOString(),seconds_taken:95});
  return {uid,courses,sessions,materials,notes,assignments,profiles,submissions,quizzes,quiz_questions,quiz_attempts,capstones,capstone_submissions,threads,thread_replies,contestStart,contestSave,contestSubmit,contestBoard,practiceBoard,overallBoard:()=>{ const cids=new Set(quizzes.filter(q=>q.is_contest).map(q=>q.id)); const m={};
    quiz_attempts.filter(a=>cids.has(a.quiz_id)).forEach(a=>{ const x=m[a.user_id]||(m[a.user_id]={user_id:a.user_id,full_name:name(a.user_id),contests:0,score:0,total:0,seconds_taken:0}); x.contests++; x.score+=a.score; x.total+=a.total; x.seconds_taken+=a.seconds_taken||0; });
    return rankRows(Object.values(m),(a,b)=>(b.score-a.score)||(a.seconds_taken-b.seconds_taken)); }};
})();

/* ---- unified data API ---- */
const db = {
  async profile(id){
    if(DEMO) return DemoStore.profiles.find(p=>p.id===id) || null;
    const {data,error}=await sb.from("profiles").select("*").eq("id",id).single();
    if(error) throw error; return data;
  },
  async courses(){
    if(DEMO) return [...DemoStore.courses].sort((a,b)=>a.sort_order-b.sort_order);
    const {data,error}=await sb.from("courses").select("*").order("sort_order");
    if(error) throw error; return data;
  },
  async course(id){
    if(DEMO) return DemoStore.courses.find(c=>c.id===id);
    const {data,error}=await sb.from("courses").select("*").eq("id",id).single();
    if(error) throw error; return data;
  },
  async sessions(courseId){
    if(DEMO) return DemoStore.sessions.filter(s=>s.course_id===courseId).sort((a,b)=>a.sort_order-b.sort_order);
    const {data,error}=await sb.from("sessions").select("*").eq("course_id",courseId).order("sort_order");
    if(error) throw error; return data;
  },
  async allSessions(){
    if(DEMO) return [...DemoStore.sessions];
    const {data,error}=await sb.from("sessions").select("*").order("scheduled_at");
    if(error) throw error; return data;
  },
  async materials(courseId){
    if(DEMO) return DemoStore.materials.filter(m=>m.course_id===courseId);
    const {data,error}=await sb.from("materials").select("*").eq("course_id",courseId).order("created_at");
    if(error) throw error; return data;
  },
  async notes(courseId){
    if(DEMO) return DemoStore.notes.filter(n=>!courseId||n.course_id===courseId).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
    let q=sb.from("notes").select("*").order("created_at",{ascending:false});
    if(courseId) q=q.eq("course_id",courseId);
    const {data,error}=await q; if(error) throw error; return data;
  },
  async allNotes(){ return this.notes(null); },
  async note(id){
    if(DEMO) return DemoStore.notes.find(n=>n.id===id)||null;
    const {data,error}=await sb.from("notes").select("*").eq("id",id).single();
    if(error) throw error; return data;
  },
  async session(id){
    if(DEMO) return DemoStore.sessions.find(s=>s.id===id)||null;
    const {data,error}=await sb.from("sessions").select("*").eq("id",id).single();
    if(error) throw error; return data;
  },
  async assignments(){
    if(DEMO) return [...DemoStore.assignments];
    const {data,error}=await sb.from("assignments").select("*").order("due_at",{nullsFirst:false});
    if(error) throw error; return data;
  },
  async assignment(id){
    if(DEMO) return DemoStore.assignments.find(a=>a.id===id);
    const {data,error}=await sb.from("assignments").select("*").eq("id",id).single();
    if(error) throw error; return data;
  },
  async mySubmission(assignmentId, userId){
    if(DEMO) return DemoStore.submissions.find(s=>s.assignment_id===assignmentId && s.user_id===userId) || null;
    const {data,error}=await sb.from("submissions").select("*").eq("assignment_id",assignmentId).eq("user_id",userId).maybeSingle();
    if(error) throw error; return data;
  },
  async mySubmissions(userId){
    if(DEMO) return DemoStore.submissions.filter(s=>s.user_id===userId);
    const {data,error}=await sb.from("submissions").select("*").eq("user_id",userId);
    if(error) throw error; return data;
  },
  async submissionsFor(assignmentId){
    if(DEMO) return DemoStore.submissions.filter(s=>s.assignment_id===assignmentId);
    const {data,error}=await sb.from("submissions").select("*").eq("assignment_id",assignmentId).order("submitted_at");
    if(error) throw error; return data;
  },
  async allSubmissions(){
    if(DEMO) return [...DemoStore.submissions];
    const {data,error}=await sb.from("submissions").select("*").order("submitted_at",{ascending:false});
    if(error) throw error; return data;
  },
  async submit({assignment_id,user_id,git_url,drive_url,recording_url,notes}){
    const payload={git_url:git_url||"",drive_url:drive_url||"",recording_url:recording_url||"",notes:notes||"",status:"submitted",submitted_at:new Date().toISOString()};
    if(DEMO){
      let ex=DemoStore.submissions.find(s=>s.assignment_id===assignment_id && s.user_id===user_id);
      if(ex){ Object.assign(ex,payload); return ex; }
      const row={id:DemoStore.uid("sub"),assignment_id,user_id,grade:null,feedback:"",...payload};
      DemoStore.submissions.push(row); return row;
    }
    const {data,error}=await sb.from("submissions").upsert(
      {assignment_id,user_id,...payload},{onConflict:"assignment_id,user_id"}).select().single();
    if(error) throw error; return data;
  },
  async review(id,{status,grade,feedback}){
    if(DEMO){ const s=DemoStore.submissions.find(x=>x.id===id); Object.assign(s,{status,grade,feedback,reviewed_at:new Date().toISOString()}); return s; }
    const {data,error}=await sb.from("submissions").update({status,grade,feedback,reviewed_at:new Date().toISOString()}).eq("id",id).select().single();
    if(error) throw error; return data;
  },
  /* ---- quizzes ---- */
  async quizzes(){
    if(DEMO) return [...DemoStore.quizzes].sort((a,b)=>a.sort_order-b.sort_order);
    const {data,error}=await sb.from("quizzes").select("*").order("sort_order");
    if(error) throw error; return data;
  },
  async quiz(id){
    if(DEMO) return DemoStore.quizzes.find(q=>q.id===id);
    const {data,error}=await sb.from("quizzes").select("*").eq("id",id).single();
    if(error) throw error; return data;
  },
  async quizQuestions(quizId){
    if(DEMO) return DemoStore.quiz_questions.filter(q=>q.quiz_id===quizId).sort((a,b)=>a.sort_order-b.sort_order);
    const {data,error}=await sb.from("quiz_questions").select("*").eq("quiz_id",quizId).order("sort_order");
    if(error) throw error; return data;
  },
  async myAttempts(userId){
    if(DEMO) return DemoStore.quiz_attempts.filter(a=>a.user_id===userId);
    const {data,error}=await sb.from("quiz_attempts").select("*").eq("user_id",userId).order("submitted_at",{ascending:false});
    if(error) throw error; return data;
  },
  async attemptsFor(quizId){
    if(DEMO) return DemoStore.quiz_attempts.filter(a=>a.quiz_id===quizId);
    const {data,error}=await sb.from("quiz_attempts").select("*").eq("quiz_id",quizId);
    if(error) throw error; return data;
  },
  async saveAttempt(row){
    if(DEMO){ const r={id:DemoStore.uid("at"),...row}; DemoStore.quiz_attempts.push(r); return r; }
    const {data,error}=await sb.from("quiz_attempts").insert(row).select().single();
    if(error) throw error; return data;
  },
  /* ---- live contests & boards ---- */
  async contestStart(qid){
    if(DEMO) return DemoStore.contestStart(qid);
    const {data,error}=await sb.rpc("contest_start",{qid}); if(error) throw error; return data;
  },
  async contestSubmit(qid,ans){
    if(DEMO) return DemoStore.contestSubmit(qid,ans);
    const {data,error}=await sb.rpc("contest_submit",{qid,ans}); if(error) throw error; return data;
  },
  async contestSave(qid,ans){
    if(DEMO) return DemoStore.contestSave(qid,ans);
    const {error}=await sb.rpc("contest_save",{qid,ans}); if(error) throw error;
  },
  /* ---- monthly tests: RLS returns only the signed-in person's own row (managers see all) ---- */
  async tests(){
    if(DEMO) return [];
    const {data,error}=await sb.from("tests").select("*").order("held_on",{ascending:false}); if(error) throw error; return data||[];
  },
  async myTestResults(userId){
    if(DEMO) return [];
    const {data,error}=await sb.from("test_results").select("*").eq("user_id",userId); if(error) throw error; return data||[];
  },
  async allTestResults(testId){
    if(DEMO) return [];
    const {data,error}=await sb.from("test_results").select("*").eq("test_id",testId); if(error) throw error; return data||[];
  },
  /* ---- attendance: RLS returns only the signed-in person's own rows (managers see all) ---- */
  async myAttendance(userId){
    if(DEMO) return [];
    const {data,error}=await sb.from("attendance_records").select("session_date,status").eq("user_id",userId).order("session_date"); if(error) throw error; return data||[];
  },
  async allAttendance(){
    if(DEMO) return [];
    let out=[], from=0;
    for(;;){ const {data,error}=await sb.from("attendance_records").select("user_id,session_date,status").order("session_date").range(from,from+999);
      if(error) throw error; out=out.concat(data||[]); if(!data||data.length<1000) break; from+=1000; }
    return out;
  },
  async saveAttendance(rows){
    for(let i=0;i<rows.length;i+=500){ const {error}=await sb.from("attendance_records").upsert(rows.slice(i,i+500),{onConflict:"user_id,session_date"}); if(error) throw error; }
  },
  async contestBoard(qid){
    if(DEMO) return DemoStore.contestBoard(qid);
    const {data,error}=await sb.rpc("contest_leaderboard",{qid}); if(error) throw error; return data||[];
  },
  async overallBoard(){
    if(DEMO) return DemoStore.overallBoard();
    const {data,error}=await sb.rpc("contest_overall_leaderboard"); if(error) throw error; return data||[];
  },
  async practiceBoard(qid){
    if(DEMO) return DemoStore.practiceBoard(qid);
    const {data,error}=await sb.rpc("practice_leaderboard",{qid}); if(error) throw error; return data||[];
  },
  /* ---- capstone ---- */
  async capstones(){
    if(DEMO) return [...DemoStore.capstones].sort((a,b)=>a.sort_order-b.sort_order);
    const {data,error}=await sb.from("capstones").select("*").order("sort_order");
    if(error) throw error; return data;
  },
  async capstone(id){
    if(DEMO) return DemoStore.capstones.find(c=>c.id===id);
    const {data,error}=await sb.from("capstones").select("*").eq("id",id).single();
    if(error) throw error; return data;
  },
  async capTeams(){
    if(DEMO) return [];
    const {data,error}=await sb.from("capstone_teams").select("id,team_no,name,capstone_ids,capstone_team_members(user_id)").order("team_no");
    if(error) throw error;
    return (data||[]).map(t=>({id:t.id,team_no:t.team_no,name:t.name,capstone_ids:t.capstone_ids||[],members:(t.capstone_team_members||[]).map(m=>m.user_id)}));
  },
  async myCapstone(capId,userId){
    if(DEMO) return DemoStore.capstone_submissions.find(s=>s.capstone_id===capId && s.user_id===userId)||null;
    const tm=await sb.from("capstone_team_members").select("team_id").eq("user_id",userId).maybeSingle();
    let q=sb.from("capstone_submissions").select("*").eq("capstone_id",capId);
    q=tm.data?q.eq("team_id",tm.data.team_id):q.eq("user_id",userId);
    const {data,error}=await q.maybeSingle();
    if(error) throw error; return data;
  },
  async capSubmissionsFor(capId){
    if(DEMO) return DemoStore.capstone_submissions.filter(s=>s.capstone_id===capId);
    let q=sb.from("capstone_submissions").select("*").order("submitted_at");
    if(capId) q=q.eq("capstone_id",capId);
    const {data,error}=await q;
    if(error) throw error; return data;
  },
  async submitTeamCapstone({capstone_id,team_id,summary,git_url,drive_url,recording_url,contribution,project_title}){
    const payload={capstone_id,team_id,user_id:Auth.user.id,project_title:project_title||"",summary:summary||"",git_url:git_url||"",
      drive_url:drive_url||"",recording_url:recording_url||"",contribution:contribution||"",status:"submitted",submitted_at:new Date().toISOString()};
    const {data,error}=await sb.from("capstone_submissions").upsert(payload,{onConflict:"capstone_id,team_id"}).select().single();
    if(error) throw error; return data;
  },
  async submitCapstone({capstone_id,user_id,project_title,summary,git_url,drive_url,recording_url}){
    const payload={project_title:project_title||"",summary:summary||"",git_url:git_url||"",drive_url:drive_url||"",recording_url:recording_url||"",status:"submitted",submitted_at:new Date().toISOString()};
    if(DEMO){
      let ex=DemoStore.capstone_submissions.find(s=>s.capstone_id===capstone_id && s.user_id===user_id);
      if(ex){ Object.assign(ex,payload); return ex; }
      const row={id:DemoStore.uid("cs"),capstone_id,user_id,grade:null,feedback:"",...payload};
      DemoStore.capstone_submissions.push(row); return row;
    }
    const {data,error}=await sb.from("capstone_submissions").upsert(
      {capstone_id,user_id,...payload},{onConflict:"capstone_id,user_id"}).select().single();
    if(error) throw error; return data;
  },
  async capAiReviews(){
    if(DEMO) return [];
    const {data,error}=await sb.from("capstone_ai_reviews").select("*");
    if(error) throw error; return data||[];
  },
  async reviewCapstone(id,{status,grade,feedback,rubric_scores}){
    const row={status,grade,feedback,reviewed_at:new Date().toISOString()};
    if(rubric_scores!==undefined) row.rubric_scores=rubric_scores;
    if(DEMO){ const s=DemoStore.capstone_submissions.find(x=>x.id===id); Object.assign(s,row); return s; }
    const {data,error}=await sb.from("capstone_submissions").update(row).eq("id",id).select().single();
    if(error) throw error; return data;
  },
  /* ---- forum ---- */
  async threads(){
    if(DEMO) return [...DemoStore.threads].sort((a,b)=> (b.is_pinned-a.is_pinned) || (new Date(b.updated_at)-new Date(a.updated_at)));
    const {data,error}=await sb.from("threads").select("*").order("is_pinned",{ascending:false}).order("updated_at",{ascending:false});
    if(error) throw error; return data;
  },
  async thread(id){
    if(DEMO) return DemoStore.threads.find(t=>t.id===id);
    const {data,error}=await sb.from("threads").select("*").eq("id",id).single();
    if(error) throw error; return data;
  },
  async threadReplies(threadId){
    if(DEMO) return DemoStore.thread_replies.filter(r=>r.thread_id===threadId).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
    const {data,error}=await sb.from("thread_replies").select("*").eq("thread_id",threadId).order("created_at");
    if(error) throw error; return data;
  },
  async createThread({course_id,title,body}){
    const row={course_id:course_id||null,author_id:Auth.user.id,title,body:body||"",updated_at:new Date().toISOString()};
    if(DEMO){ const r={id:DemoStore.uid("th"),is_resolved:false,is_pinned:false,reply_count:0,created_at:new Date().toISOString(),...row}; DemoStore.threads.push(r); return r; }
    const {data,error}=await sb.from("threads").insert(row).select().single(); if(error) throw error; return data;
  },
  async createReply({thread_id,body}){
    const row={thread_id,author_id:Auth.user.id,body};
    if(DEMO){ const r={id:DemoStore.uid("rep"),is_answer:false,created_at:new Date().toISOString(),...row}; DemoStore.thread_replies.push(r);
      const t=DemoStore.threads.find(x=>x.id===thread_id); if(t){ t.reply_count++; t.updated_at=new Date().toISOString(); } return r; }
    const {data,error}=await sb.from("thread_replies").insert(row).select().single(); if(error) throw error; return data;
  },

  /* ---- people ---- */
  async people(){
    if(DEMO) return [...DemoStore.profiles];
    const {data,error}=await sb.from("profiles").select("*").order("full_name");
    if(error) throw error; return data;
  },
  async setRole(id,role){
    if(DEMO){ DemoStore.profiles.find(p=>p.id===id).role=role; return; }
    const {error}=await sb.from("profiles").update({role}).eq("id",id); if(error) throw error;
  },
  // notifications (bell)
  async notifications(){
    if(DEMO) return [];
    const {data,error}=await sb.from("notifications").select("*").order("created_at",{ascending:false}).limit(40);
    if(error) throw error; return data||[];
  },
  async notifSeen(uid){
    if(DEMO) return "";
    const {data,error}=await sb.from("notification_reads").select("last_seen_at").eq("user_id",uid).maybeSingle();
    if(error) throw error; return data?.last_seen_at||"";
  },
  async markNotifSeen(uid,at){
    if(DEMO) return;
    const {error}=await sb.from("notification_reads").upsert({user_id:uid,last_seen_at:at},{onConflict:"user_id"});
    if(error) throw error;
  },
  // generic manager create/update/delete
  async create(table,row){
    if(DEMO){ const r={id:DemoStore.uid(table),created_at:new Date().toISOString(),...row}; DemoStore[table].push(r); return r; }
    const {data,error}=await sb.from(table).insert(row).select().single(); if(error) throw error; return data;
  },
  async update(table,id,row){
    if(DEMO){ const r=DemoStore[table].find(x=>x.id===id); Object.assign(r,row); return r; }
    const {data,error}=await sb.from(table).update(row).eq("id",id).select().single(); if(error) throw error; return data;
  },
  async remove(table,id){
    if(DEMO){ const arr=DemoStore[table]; arr.splice(arr.findIndex(x=>x.id===id),1); return; }
    const {error}=await sb.from(table).delete().eq("id",id); if(error) throw error;
  },
};

/* ================================================================ AUTH */
const Auth = {
  user:null, profile:null,
  get role(){ return this.profile?.role || "staff"; },
  get isAdmin(){ return this.role==="admin"; },
  get isTrainer(){ return this.role==="trainer"; },
  get isStaff(){ return this.role==="staff"; },
  get canManage(){ return this.role==="trainer" || this.role==="admin"; }, // content managers
  async init(){
    if(DEMO) return; // demo starts logged-out
    const {data}=await sb.auth.getSession();
    if(data.session){ this.user=data.session.user; this.profile=await db.profile(this.user.id); }
    // Defer all work out of the callback — doing async/auth calls *inside* it
    // deadlocks supabase-js's auth lock (updateUser would hang forever).
    sb.auth.onAuthStateChange((_e,session)=>{
      setTimeout(async ()=>{
        if(session?.user){ this.user=session.user; try{ this.profile=await db.profile(this.user.id);}catch{} }
        else { this.user=null; this.profile=null; }
        render();
      },0);
    });
  },
  async signUp(name,email,password){
    const {error}=await sb.auth.signUp({email,password,options:{data:{full_name:name}}});
    if(error) throw error;
  },
  async signIn(email,password){
    const {error}=await sb.auth.signInWithPassword({email,password});
    if(error) throw error;
  },
  async changePassword(newPassword){
    if(DEMO){ return; } // nothing to persist in demo mode
    const {error}=await sb.auth.updateUser({password:newPassword});
    if(error) throw error;
  },
  async signOut(){
    if(DEMO){ this.user=null; this.profile=null; location.hash="#/"; render(); return; }
    await sb.auth.signOut();
  },
  demoEnter(role){
    const id = role==="admin"?"u-admin" : role==="trainer"?"u-trainer" : "u-staff";
    this.user={id};
    this.profile=DemoStore.profiles.find(p=>p.id===id);
    location.hash="#/dashboard"; render();
  },
};

/* ============================================================== ROUTER */
function route(){
  const h=(location.hash||"#/dashboard").replace(/^#/,"");
  const parts=h.split("/").filter(Boolean); // e.g. ["course","c1"]
  return {name:parts[0]||"dashboard", id:parts[1], sub:parts[1]};
}

/* ============================================================ RENDER */
async function render(){
  QTimers.clear();
  const root=$("#root");
  if(!Auth.user){ renderAuth(root); return; }
  if(!Auth.profile){ try{ Auth.profile=await db.profile(Auth.user.id);}catch{} }
  if(!DEMO && Auth.profile?.must_change_password){ renderPasswordGate(root); return; }
  renderShell(root);
  const mount=$("#view");
  const r=route();
  mount.innerHTML=`<div class="spinner"></div>`;
  try{
    const map={
      dashboard:viewDashboard, courses:viewCourses, course:viewCourse,
      notes:viewNotes, note:viewNote, prereq:viewPrereq,
      assignments:viewAssignments, assignment:viewAssignment,
      quizzes:viewQuizzes, quiz:viewQuiz, leaderboard:viewLeaderboard, results:viewResults, attendance:viewAttendance,
      playground:viewPlayground,
      capstone:viewCapstone,
      schedule:viewDashboard, quests:viewQuizzes, recordings:viewRecordings, session:viewSession,
      forum:viewForum, thread:viewThread,
      submissions:viewMySubmissions, review:viewReview,
      profile:viewProfile, admin:viewAdmin,
    };
    await (map[r.name]||viewDashboard)(mount, r);
  }catch(e){
    mount.innerHTML=`<div class="empty">${I.alert}<h3>Couldn't load this page</h3><p>${esc(e.message||e)}</p></div>`;
  }
  markActiveNav(r.name);
}

/* ---------------------------------------------------------- auth view */
function renderAuth(root){
  let mode="signin";
  const paint=()=>{
    root.innerHTML=`
    <div class="auth">
      <div class="auth__brand">
        <div class="auth__org">${esc(CFG.ORG)}</div>
        <div>
          <div class="auth__big">ASC<em>END</em></div>
          <div class="auth__tag">Staff training &amp; upskilling. Watch sessions, read faculty notes, take quizzes, and submit your work — all in one place.</div>
        </div>
        <div class="auth__foot">
          <div><b>Ascend</b>Learn continuously</div>
          <div><b>Empower</b>Grow your craft</div>
          <div><b>Achieve</b>Ship real work</div>
        </div>
        <div class="auth__peak" style="color:#3a2f8f">${I.peak}</div>
      </div>
      <div class="auth__form">
        <div class="auth__card">
          <div class="mark" style="margin-bottom:1.3rem;gap:.6rem"><span class="auth__logo">${I.logo}</span><span class="wordmark" style="font-size:1.5rem">ASCEND 2026</span></div>
          <h1 style="font-family:var(--font-d);font-size:1.5rem;letter-spacing:-.02em;margin:0 0 .2rem">${mode==="signin"?"Sign in":"Create your account"}</h1>
          <p class="muted" style="margin:0 0 1.2rem">${mode==="signin"?"Staff: sign in with your employee number.":"Use your official email to join the programme."}</p>
          ${DEMO?`<div class="demo-flag" style="margin-bottom:1rem">${I.alert} Demo mode — Supabase not configured yet</div>`:""}
          <form data-af>
            ${mode==="signup"?`<div class="field"><label>Full name</label><input class="input" name="name" placeholder="Asha Menon" autocomplete="name"/></div>`:""}
            ${mode==="signin"
              ?`<div class="field"><label>Employee number <span class="hint">or email</span></label><input class="input" name="email" type="text" placeholder="e.g. 344809" autocomplete="username"/></div>`
              :`<div class="field"><label>Email</label><input class="input" name="email" type="email" placeholder="you@cdac.in" autocomplete="email"/></div>`}
            <div class="field"><label>Password</label><input class="input" name="password" type="password" placeholder="••••••••" autocomplete="${mode==="signin"?"current-password":"new-password"}"/></div>
            <button class="btn btn--primary" data-go style="width:100%;margin-top:.3rem">${mode==="signin"?"Sign in":"Create account"}</button>
          </form>
          ${mode==="signin"&&!DEMO?`<p class="muted" style="font-size:.8rem;margin:.8rem 0 0">First time? Default password is <b>ascend123</b> — you'll set your own right after signing in.</p>`:""}
          ${DEMO?`<div class="muted" style="font-size:.8rem;margin:.9rem 0 .4rem">Preview a dashboard →</div>
          <div style="display:flex;gap:.5rem;flex-wrap:wrap">
            <button class="btn btn--ghost btn--sm" data-demo="staff" style="flex:1">Executive</button>
            <button class="btn btn--ghost btn--sm" data-demo="trainer" style="flex:1">Trainer</button>
            <button class="btn btn--ghost btn--sm" data-demo="admin" style="flex:1">Admin</button></div>`:""}
          <div class="auth__switch">${mode==="signin"?"New here?":"Already have an account?"}
            <button data-switch>${mode==="signin"?"Create an account":"Sign in"}</button></div>
        </div>
      </div>
    </div>`;
    $("[data-switch]").addEventListener("click",()=>{ mode=mode==="signin"?"signup":"signin"; paint(); });
    if(DEMO) root.querySelectorAll("[data-demo]").forEach(b=>b.addEventListener("click",()=>Auth.demoEnter(b.dataset.demo)));
    $("[data-go]").addEventListener("click", async (e)=>{
      e.preventDefault();
      const f=$("[data-af]"); const idInput=f.elements.email.value.trim(); const password=f.elements.password.value;
      const name=f.elements.name?f.elements.name.value.trim():"";
      if(!idInput||!password){ toast(mode==="signin"?"Enter your employee number and password":"Enter your email and password","err"); return; }
      const btn=$("[data-go]"); btn.disabled=true; btn.textContent="Please wait…";
      try{
        if(mode==="signup"){ await Auth.signUp(name,idInput,password); toast("Account created — check your email to confirm, then sign in."); mode="signin"; paint(); }
        else{ await Auth.signIn(toLoginEmail(idInput),password); }
      }catch(err){ toast(err.message||"Sign-in failed — check your employee number and password","err"); btn.disabled=false; btn.textContent=mode==="signin"?"Sign in":"Create account"; }
    });
  };
  paint();
}

/* --------------------------------------------- forced first-login change */
function renderPasswordGate(root){
  const first=firstName(Auth.profile?.full_name);
  root.innerHTML=`
    <div class="gate">
      <div class="gate__card">
        <div class="mark" style="margin-bottom:1.1rem;gap:.6rem"><span class="auth__logo">${I.logo}</span><span class="wordmark" style="font-size:1.35rem">ASCEND 2026</span></div>
        <h1 style="font-family:var(--font-d);font-size:1.4rem;letter-spacing:-.02em;margin:0 0 .2rem">Set your password</h1>
        <p class="muted" style="margin:0 0 1.2rem">Welcome, ${esc(Auth.profile?.full_name||"")}. For your security, please replace the default password before you continue.</p>
        <form data-gform>
          <div class="field"><label>New password <span class="hint">at least 6 characters</span></label>
            <input class="input" name="p1" type="password" placeholder="••••••••" autocomplete="new-password"/></div>
          <div class="field"><label>Confirm new password</label>
            <input class="input" name="p2" type="password" placeholder="••••••••" autocomplete="new-password"/></div>
          <button class="btn btn--primary" data-set style="width:100%;margin-top:.3rem">Save &amp; continue</button>
        </form>
        <button class="btn btn--ghost btn--sm" data-signout style="margin-top:.8rem;width:100%">Sign out</button>
      </div>
    </div>`;
  $("[data-signout]").addEventListener("click",()=>Auth.signOut());
  $("[data-set]").addEventListener("click", async (e)=>{
    e.preventDefault();
    const f=$("[data-gform]"); const p1=f.elements.p1.value, p2=f.elements.p2.value;
    if(p1.length<6){ toast("Password must be at least 6 characters","err"); return; }
    if(p1!==p2){ toast("The two passwords don't match","err"); return; }
    if(p1==="ascend123"){ toast("Please choose a password different from the default","err"); return; }
    const btn=$("[data-set]"); btn.disabled=true; btn.textContent="Saving…";
    try{
      await Auth.changePassword(p1);
      try{ await db.update("profiles",Auth.profile.id,{must_change_password:false}); }catch(_){}
      Auth.profile.must_change_password=false;
      toast("Password updated — welcome to ASCEND!");
      setTimeout(()=>location.reload(), 500);   // clean reload into the app
    }catch(err){ toast(err.message||"Couldn't update password","err"); btn.disabled=false; btn.textContent="Save & continue"; }
  });
}

/* ------------------------------------------------ notifications bell */
function ago(v){
  const s=Math.max(0,Math.round((Date.now()-new Date(v).getTime())/1000));
  if(s<60) return "just now";
  const m=Math.round(s/60); if(m<60) return `${m} min ago`;
  const h=Math.round(m/60); if(h<24) return `${h} h ago`;
  const d=Math.round(h/24); if(d<7) return `${d} day${d>1?"s":""} ago`;
  return fmtDate(v);
}
const Notif = {
  uid:null, items:[], seen:undefined, prevSeen:"", loaded:false, open:false, timer:null,
  icons:{contest:"⚔️",quiz:"🧩",assignment:"📝",note:"📘",material:"📎",recording:"🎬",result:"🏅",capstone:"🚀",update:"📣"},
  ts(v){ return v?new Date(v).getTime():0; },
  unread(){ const s=this.ts(this.seen); return this.items.filter(n=>this.ts(n.created_at)>s).length; },
  reset(){ this.uid=Auth.user?.id||null; this.items=[]; this.seen=undefined; this.prevSeen=""; this.loaded=false; this.open=false; },
  async load(){
    if(DEMO||!Auth.user) return;
    if(this.uid!==Auth.user.id) this.reset();
    try{
      if(this.seen===undefined) this.seen=await db.notifSeen(Auth.user.id);
      const items=await db.notifications();
      if(this.loaded){
        const known=new Set(this.items.map(n=>n.id));
        const fresh=items.filter(n=>!known.has(n.id));
        if(fresh.length) toast(`🔔 ${fresh[0].title}${fresh.length>1?` (+${fresh.length-1} more)`:""}`);
      }
      this.items=items; this.loaded=true; this.paint();
    }catch(e){ console.warn("[notifications]", e); }
  },
  start(){
    if(this.timer||DEMO) return;
    this.timer=setInterval(()=>{ if(!document.hidden) this.load(); }, 60000);
    document.addEventListener("visibilitychange",()=>{ if(!document.hidden) this.load(); });
    document.addEventListener("click",(e)=>{ if(this.open && !e.target.closest(".npanel,[data-nbell]")) this.close(); });
    document.addEventListener("keydown",(e)=>{ if(e.key==="Escape" && this.open) this.close(); });
  },
  mount(){
    if(DEMO) { document.querySelectorAll("[data-nbell]").forEach(h=>h.remove()); return; }
    this.open=false; this.paint(); this.start();
    if(!this.loaded || this.uid!==Auth.user?.id) this.load();
  },
  paint(){
    const n=this.unread();
    document.querySelectorAll("[data-nbell]").forEach(host=>{
      host.innerHTML=`<button class="nbell__btn ${this.open?"on":""}" data-nbtn aria-label="Notifications${n?` — ${n} new`:""}" aria-expanded="${this.open}" title="Updates">${I.bell}${n?`<span class="nbell__dot">${n>9?"9+":n}</span>`:""}</button>`;
      host.querySelector("[data-nbtn]").addEventListener("click",(e)=>{ e.stopPropagation(); this.open?this.close():this.show(); });
    });
    let panel=document.querySelector(".npanel");
    if(!this.open){ panel?.remove(); return; }
    if(!panel){ panel=document.createElement("div"); panel.className="npanel"; panel.setAttribute("role","dialog"); panel.setAttribute("aria-label","Notifications"); document.body.appendChild(panel); }
    panel.innerHTML=this.panelHTML();
    this.wire(panel);
  },
  panelHTML(){
    const ps=this.ts(this.prevSeen);
    const list=this.items.map(n=>{
      const isNew=this.ts(n.created_at)>ps;
      return `<div class="nitem ${isNew?"nitem--new":""} ${n.link?"nitem--link":""}" ${n.link?`data-nlink="${esc(n.link)}" tabindex="0" role="link"`:""}>
        <span class="nitem__ic" aria-hidden="true">${this.icons[n.kind]||"📣"}</span>
        <div class="nitem__b"><div class="nitem__t">${esc(n.title)}</div>${n.body?`<div class="nitem__d">${esc(n.body)}</div>`:""}
          <div class="nitem__w">${isNew?`<span class="nitem__new">NEW</span>`:""}${esc(ago(n.created_at))}</div></div>
        ${Auth.canManage?`<button class="nitem__x" data-ndel="${esc(n.id)}" title="Remove this update" aria-label="Remove">${I.x}</button>`:""}
      </div>`;
    }).join("");
    return `<div class="npanel__h"><b>${I.bell} Updates</b>
        ${Auth.canManage?`<button class="btn btn--ghost btn--sm" data-npost>${I.plus} Post update</button>`:""}
        <button class="npanel__close" data-nclose aria-label="Close">${I.x}</button></div>
      <div class="npanel__l">${list||`<div class="npanel__empty">No updates yet. New contests, assignments, notes, recordings and results will appear here.</div>`}</div>`;
  },
  go(link){
    this.close();
    if(/^#\//.test(link)) location.hash=link;
    else if(isURL(link)) window.open(link,"_blank","noopener");
  },
  wire(panel){
    panel.querySelector("[data-nclose]")?.addEventListener("click",()=>this.close());
    panel.querySelectorAll("[data-nlink]").forEach(el=>{
      el.addEventListener("click",(e)=>{ if(e.target.closest("[data-ndel]")) return; this.go(el.dataset.nlink); });
      el.addEventListener("keydown",(e)=>{ if(e.key==="Enter") this.go(el.dataset.nlink); });
    });
    panel.querySelectorAll("[data-ndel]").forEach(b=>b.addEventListener("click",(e)=>{
      e.stopPropagation(); const id=b.dataset.ndel;
      confirmModal("Remove this update from everyone's notifications?", async ()=>{
        await db.remove("notifications",id); this.items=this.items.filter(x=>x.id!==id); this.paint(); toast("Update removed");
      });
    }));
    panel.querySelector("[data-npost]")?.addEventListener("click",()=>{
      this.close();
      formModal({title:"Post an update", submitLabel:"Post to everyone", fields:[
        {name:"title",label:"Headline",required:true,placeholder:"e.g. Saturday class moved to 10:00 AM"},
        {name:"body",label:"Details",type:"textarea",rows:3,hint:"optional",placeholder:"Anything participants should know"},
        {name:"link",label:"Link",hint:"optional — a page like #/quizzes or a full https:// address",placeholder:"#/quizzes"},
      ], onSubmit:async(d)=>{
        if(d.link && !/^#\//.test(d.link) && !isURL(d.link)) throw new Error("Link must start with #/ or https://");
        await db.create("notifications",{title:d.title,body:d.body||"",link:d.link||"",kind:"update"});
        toast("Update posted — everyone will see it under the bell");
        await this.load();
      }});
    });
  },
  show(){
    this.prevSeen=this.seen||""; this.open=true;
    const latest=this.items[0]?.created_at; const now=new Date().toISOString();
    const mark=latest && this.ts(latest)>Date.now() ? latest : now;   // guard against clock skew
    this.seen=mark; this.paint();
    if(Auth.user) db.markNotifSeen(Auth.user.id, mark).catch(e=>console.warn("[notifications]",e));
  },
  close(){ this.open=false; this.paint(); },
};

/* -------------------------------------------------------- app shell */
function navForRole(){
  const base=[
    {name:"dashboard",label:"Dashboard",icon:I.dash},
    {name:"courses",label:"Courses",icon:I.book},
    {name:"recordings",label:"Recordings",icon:I.play},
    {name:"prereq",label:"Prerequisites",icon:I.book},
    {name:"notes",label:"Faculty notes",icon:I.note},
    {name:"assignments",label:"Assignments",icon:I.clip},
    {name:"quizzes",label:"Quizzes & contests",icon:I.quiz},
    {name:"leaderboard",label:"Leaderboard",icon:I.trophy},
    {name:"playground",label:"Python playground",icon:I.git},
    {name:"capstone",label:"Capstone projects",icon:I.rocket},
    {name:"forum",label:"Discussion forum",icon:I.chat},
  ];
  const staffExtra=[{name:"submissions",label:"My submissions",icon:I.inbox},{name:"results",label:"My test results",icon:I.award},{name:"attendance",label:"My attendance",icon:I.cal}];
  const mgrExtra=[{name:"review",label:"Review work",icon:I.inbox},{name:"results",label:"Test results",icon:I.award},{name:"attendance",label:"Attendance",icon:I.cal}];
  const learning = Auth.canManage ? [...base, ...mgrExtra] : [...base, ...staffExtra];
  const admin = Auth.isAdmin ? [{name:"admin",label:"Manage people",icon:I.award}] : [];
  return {learning, admin};
}
function renderShell(root){
  const p=Auth.profile||{};
  const {learning, admin}=navForRole();
  const nav=(items)=>items.map(n=>`<a href="#/${n.name}" data-nav="${n.name}">${n.icon}<span>${n.label}</span></a>`).join("");
  root.innerHTML=`
  <div class="app" id="app">
    <div class="scrim" data-scrim-close></div>
    <aside class="side">
      <div class="side__brand">
        <div class="side__logo">${I.logo}</div>
        <div><div class="wm">ASCEND</div><div class="sub">2026 · C-DAC MUMBAI</div></div>
        <div class="nbell nbell--side" data-nbell></div>
      </div>
      <div class="side__group">${Auth.canManage?"Programme":"Learning"}</div>
      <nav class="nav">${nav(learning)}
        ${admin.length?`<div class="side__group" style="margin-top:.6rem">Admin</div>${nav(admin)}`:""}
        <div class="side__group" style="margin-top:.6rem">Account</div>
        <a href="#/profile" data-nav="profile">${I.user}<span>Profile</span></a>
        <a href="#" data-signout-nav>${I.logout}<span>Sign out</span></a>
      </nav>
      <div class="side__user">
        <div class="av">${esc(initials(p.full_name))}</div>
        <div style="min-width:0"><div class="nm">${esc(p.full_name||"You")}</div>
          <div class="rl">${roleLabel(Auth.role)}</div></div>
        <button data-logout title="Sign out">${I.logout}</button>
      </div>
    </aside>
    <div class="main">
      <div class="topbar">
        <button class="burger" data-burger>${I.menu}</button>
        <span class="wm">ASCEND 2026</span>
        <div class="nbell nbell--top" data-nbell></div>
      </div>
      <div class="content" id="view"></div>
    </div>
  </div>`;
  $("[data-logout]").addEventListener("click",()=>Auth.signOut());
  $("[data-signout-nav]")?.addEventListener("click",(e)=>{ e.preventDefault(); Auth.signOut(); });
  const app=$("#app");
  $("[data-burger]")?.addEventListener("click",()=>app.dataset.open=app.dataset.open==="1"?"0":"1");
  $("[data-scrim-close]")?.addEventListener("click",()=>app.dataset.open="0");
  root.querySelectorAll("[data-nav]").forEach(a=>a.addEventListener("click",()=>{ app.dataset.open="0"; }));
  Notif.mount();
}
function markActiveNav(name){
  document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("active",a.dataset.nav===name));
}

/* helper components */
function courseCard(c){
  return `<button class="course" data-open-course="${c.id}" data-accent="${esc(c.accent||"navy")}">
    <div class="course__band" style="color:#fff">${I.peak}</div>
    <div class="course__body">
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.summary||"")}</p>
      <div class="course__meta"><span>${I.user}${esc(c.instructor||"C-DAC")}</span></div>
    </div></button>`;
}
const matIcon=(k)=>({slides:I.slides,doc:I.file,code:I.git,video:I.play,link:I.link}[k]||I.link);
function statusBadge(s){
  if(!s) return `<span class="badge closed">Not submitted</span>`;
  const map={submitted:"submitted",reviewed:"reviewed",returned:"returned"};
  const lbl={submitted:"Submitted",reviewed:"Reviewed",returned:"Returned"}[s.status]||s.status;
  return `<span class="badge ${map[s.status]||"submitted"}">${lbl}</span>`
       + (s.grade!=null?` <span class="badge grade">${s.grade} pts</span>`:"");
}
// Render the submission links (git / drive / recording) as chips.
function linkChips(s){
  const out=[];
  if(s.git_url)       out.push(`<a class="mchip" href="${esc(s.git_url)}" target="_blank" rel="noopener">${I.git} Git repo ${I.ext}</a>`);
  if(s.drive_url)     out.push(`<a class="mchip" href="${esc(s.drive_url)}" target="_blank" rel="noopener">${I.drive} Drive ${I.ext}</a>`);
  if(s.recording_url) out.push(`<a class="mchip" href="${esc(s.recording_url)}" target="_blank" rel="noopener">${I.play} Recording ${I.ext}</a>`);
  return out.length?`<div class="chips">${out.join("")}</div>`:`<span class="muted">No links</span>`;
}
function emptyBlock(title,sub,icon){ return `<div class="empty">${icon||I.book}<h3>${esc(title)}</h3><p>${esc(sub)}</p></div>`; }
function wireCourseOpen(mount){ mount.querySelectorAll("[data-open-course]").forEach(el=>el.addEventListener("click",()=>location.hash=`#/course/${el.dataset.openCourse}`)); }

/* =============================================================== DASHBOARDS */
async function viewDashboard(mount){
  if(Auth.isAdmin)   return dashAdmin(mount);
  if(Auth.isTrainer) return dashTrainer(mount);
  return dashStaff(mount);
}

/* ---- Executive / staff dashboard ---- */
async function dashStaff(mount){
  const [courses,assignments,quizzes,capstones]=await Promise.all([db.courses(),db.assignments(),db.quizzes(),db.capstones()]);
  const [mine,attempts]=await Promise.all([db.mySubmissions(Auth.user.id).catch(()=>[]),db.myAttempts(Auth.user.id).catch(()=>[])]);
  const submittedIds=new Set(mine.map(m=>m.assignment_id));
  const pending=assignments.filter(a=>a.is_open && !submittedIds.has(a.id));
  const cap=capstones[0];
  const _teams=await db.capTeams().catch(()=>[]); const _mt=_teams.find(t=>t.members.includes(Auth.user.id));
  if(_mt&&(_mt.capstone_ids||[]).length){ const keep=capstones.filter(c=>_mt.capstone_ids.includes(c.id)); capstones.length=0; capstones.push(...keep); }
  const myCaps=await Promise.all(capstones.map(c=>db.myCapstone(c.id,Auth.user.id).catch(()=>null)));
  let upcoming=null;
  const allS=await db.allSessions().catch(()=>[]);
  for(const s of allS){ if(s.scheduled_at && !isPast(s.scheduled_at)){ if(!upcoming||new Date(s.scheduled_at)<new Date(upcoming.scheduled_at)){ const c=courses.find(x=>x.id===s.course_id); upcoming={...s,course:c?.title||""}; } } }
  const first=firstName(Auth.profile?.full_name);

  mount.innerHTML=`
    <div class="hero">
      <div class="kicker">Welcome back · Executive</div>
      <h2>Hello, ${esc(first)} 👋</h2>
      <p>Ascend. Empower. Achieve. Keep climbing — here's where things stand today.</p>
      <div class="peak" style="color:rgba(255,255,255,.16)">${I.peak}</div>
    </div>
    <div class="stats">
      <div class="stat"><div class="n navy">${courses.length}</div><div class="l">Active courses</div></div>
      <div class="stat"><div class="n flame">${pending.length}</div><div class="l">Assignments pending</div></div>
      <div class="stat"><div class="n violet">${quizzes.length}</div><div class="l">Quizzes available</div></div>
      <div class="stat"><div class="n">${attempts.length}</div><div class="l">Quizzes attempted</div></div>
    </div>

    ${upcoming?`
    <div class="section-h"><h2>Next up</h2></div>
    <div class="rowc">
      <div class="rowc__ic">${I.cal}</div>
      <div class="rowc__main"><h4>${esc(upcoming.title)}</h4>
        <div class="sub"><span>${esc(upcoming.course)}</span><span>${fmtDT(upcoming.scheduled_at)}</span><span>${esc(upcoming.platform||"Zoom")}</span></div></div>
      ${upcoming.join_url?`<div class="rowc__act"><a class="btn btn--primary btn--sm" href="${esc(upcoming.join_url)}" target="_blank" rel="noopener">Join ${I.ext}</a></div>`:""}
    </div>`:""}

    <div class="section-h"><h2>Continue learning</h2><span class="count">${courses.length} courses</span></div>
    <div class="grid">${courses.slice(0,3).map(courseCard).join("")||emptyBlock("No courses yet","Your programme catalogue will appear here.")}</div>

    ${pending.length?`
    <div class="section-h"><h2>Assignments to finish</h2></div>
    <div class="stack">${pending.slice(0,3).map(a=>assignmentRow(a,courses)).join("")}</div>`:""}

    ${cap?`
    <div class="section-h"><h2>Capstone projects</h2></div>
    <div class="stack">${capstones.map((c,i)=>`<div class="rowc" data-cap style="cursor:pointer">
      <div class="rowc__ic">${I.rocket}</div>
      <div class="rowc__main"><h4>${esc(c.title)}</h4>
        <div class="sub"><span>Due ${fmtDate(c.due_at)}</span><span>${c.points} pts</span><span>team project</span></div></div>
      <div class="rowc__act">${myCaps[i]?capStatusBadge(myCaps[i],true):`<span class="badge due">Not started</span>`} <span style="color:var(--muted-2)">${I.chev}</span></div>
    </div>`).join("")}</div>`:""}
  `;
  wireCourseOpen(mount);
  mount.querySelectorAll("[data-open-assign]").forEach(el=>el.addEventListener("click",()=>location.hash=`#/assignment/${el.dataset.openAssign}`));
  mount.querySelectorAll("[data-cap]").forEach(el=>el.addEventListener("click",()=>location.hash="#/capstone"));
  const _cb=contestBannerHTML(quizzes);
  if(_cb){ mount.insertAdjacentHTML("afterbegin",_cb); $("[data-cbanner]").addEventListener("click",e=>location.hash=`#/quiz/${e.currentTarget.dataset.cbanner}`); }
}

/* ---- Trainer dashboard ---- */
async function dashTrainer(mount){
  const [courses,assignments,quizzes,notes,allSubs]=await Promise.all([db.courses(),db.assignments(),db.quizzes(),db.allNotes().catch(()=>[]),db.allSubmissions().catch(()=>[])]);
  const toReview=allSubs.filter(s=>s.status==="submitted");
  const first=firstName(Auth.profile?.full_name);
  mount.innerHTML=`
    <div class="hero">
      <div class="kicker">Trainer workspace</div>
      <h2>Welcome, ${esc(first)}</h2>
      <p>Post recordings and notes, publish assignments and quizzes, and review what your learners submit.</p>
      <div class="peak" style="color:rgba(255,255,255,.16)">${I.teach}</div>
    </div>
    <div class="stats">
      <div class="stat"><div class="n navy">${courses.length}</div><div class="l">Courses</div></div>
      <div class="stat"><div class="n violet">${assignments.length}</div><div class="l">Assignments</div></div>
      <div class="stat"><div class="n">${quizzes.length}</div><div class="l">Quizzes</div></div>
      <div class="stat"><div class="n flame">${toReview.length}</div><div class="l">Awaiting review</div></div>
    </div>

    <div class="section-h"><h2>Quick actions</h2></div>
    <div style="display:flex;gap:.6rem;flex-wrap:wrap">
      <button class="btn btn--primary" data-note>${I.plus} Post faculty note</button>
      <button class="btn btn--ghost" data-assign>${I.plus} New assignment</button>
      <button class="btn btn--ghost" data-quiz>${I.plus} New quiz</button>
      <a class="btn btn--ghost" href="#/review">${I.inbox} Review submissions</a>
    </div>

    <div class="section-h"><h2>Recently submitted</h2><span class="count">${toReview.length} awaiting review</span></div>
    <div class="stack">${toReview.slice(0,5).map(s=>{
      const a=assignments.find(x=>x.id===s.assignment_id);
      return `<div class="rowc"><div class="rowc__ic">${I.clip}</div>
        <div class="rowc__main"><h4>${esc(a?.title||"Assignment")}</h4>
          <div class="sub"><span>Submitted ${fmtDT(s.submitted_at)}</span></div></div>
        <div class="rowc__act"><a class="btn btn--ghost btn--sm" href="#/review">Review</a></div></div>`;
    }).join("")||`<p class="muted">Nothing waiting — you're all caught up.</p>`}</div>

    <div class="section-h"><h2>Your courses</h2></div>
    <div class="grid">${courses.map(courseCard).join("")||emptyBlock("No courses yet","Ask an admin to add courses, or open one to add sessions & notes.")}</div>
  `;
  wireCourseOpen(mount);
  $("[data-note]").addEventListener("click",()=>editNote(null));
  $("[data-assign]").addEventListener("click",()=>editAssignment(null));
  $("[data-quiz]").addEventListener("click",()=>editQuiz(null));
}

/* ---- Admin dashboard ---- */
async function dashAdmin(mount){
  const [courses,assignments,quizzes,people,allSubs]=await Promise.all([
    db.courses(),db.assignments(),db.quizzes(),db.people(),db.allSubmissions().catch(()=>[])]);
  const trainers=people.filter(p=>p.role==="trainer").length;
  const staff=people.filter(p=>p.role==="staff").length;
  const toReview=allSubs.filter(s=>s.status==="submitted").length;
  mount.innerHTML=`
    <div class="hero">
      <div class="kicker">Administrator</div>
      <h2>Programme control centre</h2>
      <p>Everything across ASCEND 2026 — content, people and submissions — at a glance.</p>
      <div class="peak" style="color:rgba(255,255,255,.16)">${I.peak}</div>
    </div>
    <div class="stats">
      <div class="stat"><div class="n navy">${courses.length}</div><div class="l">Courses</div></div>
      <div class="stat"><div class="n violet">${assignments.length}</div><div class="l">Assignments</div></div>
      <div class="stat"><div class="n">${quizzes.length}</div><div class="l">Quizzes</div></div>
      <div class="stat"><div class="n flame">${toReview}</div><div class="l">Awaiting review</div></div>
    </div>
    <div class="stats">
      <div class="stat"><div class="n">${people.length}</div><div class="l">Members</div></div>
      <div class="stat"><div class="n violet">${trainers}</div><div class="l">Trainers</div></div>
      <div class="stat"><div class="n navy">${staff}</div><div class="l">Executives</div></div>
      <div class="stat"><div class="n flame">${allSubs.length}</div><div class="l">Total submissions</div></div>
    </div>

    <div class="section-h"><h2>Quick actions</h2></div>
    <div style="display:flex;gap:.6rem;flex-wrap:wrap">
      <button class="btn btn--primary" data-qc>${I.plus} New course</button>
      <button class="btn btn--ghost" data-qa>${I.plus} New assignment</button>
      <button class="btn btn--ghost" data-qq>${I.plus} New quiz</button>
      <button class="btn btn--ghost" data-qcap>${I.plus} New capstone</button>
      <button class="btn btn--ghost" data-qrec>${I.play} Add recording</button>
      <a class="btn btn--ghost" href="#/review">${I.inbox} Review work</a>
      <a class="btn btn--ghost" href="#/admin">${I.users} Manage people</a>
    </div>

    <div class="section-h"><h2>Courses</h2></div>
    <div class="grid">${courses.map(courseCard).join("")||emptyBlock("No courses yet","Add your first course.")}</div>
  `;
  wireCourseOpen(mount);
  $("[data-qc]").addEventListener("click",()=>editCourse(null));
  $("[data-qa]").addEventListener("click",()=>editAssignment(null));
  $("[data-qq]").addEventListener("click",()=>editQuiz(null));
  $("[data-qcap]").addEventListener("click",()=>editCapstone(null));
  $("[data-qrec]").addEventListener("click",()=>addRecording());
}

function assignmentRow(a,courses){
  const c=courses.find(x=>x.id===a.course_id);
  return `<div class="rowc" data-open-assign="${a.id}" style="cursor:pointer">
    <div class="rowc__ic">${I.clip}</div>
    <div class="rowc__main"><h4>${esc(a.title)}</h4>
      <div class="sub">${c?`<span>${esc(c.title)}</span>`:""}<span>Due ${fmtDate(a.due_at)}</span></div></div>
    <div class="rowc__act"><span class="chev" style="color:var(--muted-2)">${I.chev}</span></div></div>`;
}

/* =============================================================== COURSES */
/* Render our plain-text notes/syllabus (─── dividers, indented code, • bullets)
   into clean formatted HTML. */
/* ---------------- educational SVG diagrams (referenced from notes via @svg name) ---- */
const SVGS = {
  normal:`<svg viewBox="0 0 640 300" class="edu" role="img" aria-label="Normal distribution">
    <line x1="40" y1="250" x2="610" y2="250" stroke="#c9d3e6" stroke-width="2"/>
    <path d="M40 250 C 190 250, 250 70, 325 70 C 400 70, 460 250, 610 250 Z" fill="rgba(90,47,158,.12)" stroke="#5a2f9e" stroke-width="3"/>
    <line x1="325" y1="70" x2="325" y2="250" stroke="#f2661f" stroke-width="2.5" stroke-dasharray="7 5"/>
    <text x="325" y="275" text-anchor="middle" font-size="15" fill="#0e1a35" font-weight="700">Mean = Median = Mode</text>
    <text x="50" y="42" font-size="14" fill="#5a6a89" font-weight="600">Symmetric (Normal) distribution — the classic bell curve</text></svg>`,
  skew:`<svg viewBox="0 0 640 320" class="edu" role="img" aria-label="Right-skewed distribution">
    <text x="50" y="34" font-size="14" fill="#5a6a89" font-weight="600">Right-skew (positive): a few large values pull the tail right</text>
    <line x1="40" y1="270" x2="610" y2="270" stroke="#c9d3e6" stroke-width="2"/>
    <path d="M40 270 C 130 270, 150 90, 210 90 C 300 90, 360 270, 610 270 Z" fill="rgba(15,125,140,.12)" stroke="#0f7d8c" stroke-width="3"/>
    <line x1="210" y1="90" x2="210" y2="270" stroke="#127a45" stroke-width="2" stroke-dasharray="6 5"/>
    <text x="210" y="288" text-anchor="middle" font-size="13" fill="#127a45" font-weight="700">Mode</text>
    <line x1="250" y1="150" x2="250" y2="270" stroke="#5a2f9e" stroke-width="2" stroke-dasharray="6 5"/>
    <text x="250" y="306" text-anchor="middle" font-size="13" fill="#5a2f9e" font-weight="700">Median</text>
    <line x1="300" y1="200" x2="300" y2="270" stroke="#f2661f" stroke-width="2.5" stroke-dasharray="6 5"/>
    <text x="325" y="240" font-size="13" fill="#f2661f" font-weight="700">Mean (dragged by outliers)</text>
    <text x="360" y="120" font-size="13" fill="#5a6a89">➜ long right tail</text></svg>`,
  confusion:`<svg viewBox="0 0 640 360" class="edu" role="img" aria-label="Confusion matrix">
    <text x="330" y="26" text-anchor="middle" font-size="15" fill="#0e1a35" font-weight="700">Confusion Matrix — disease screening (1000 patients)</text>
    <text x="330" y="58" text-anchor="middle" font-size="13" fill="#5a6a89" font-weight="600">PREDICTED</text>
    <text x="300" y="230" text-anchor="middle" font-size="13" fill="#5a6a89" font-weight="600" transform="rotate(-90 40 210)">ACTUAL</text>
    <text x="210" y="80" text-anchor="middle" font-size="12" fill="#5a6a89">Positive (sick)</text>
    <text x="430" y="80" text-anchor="middle" font-size="12" fill="#5a6a89">Negative (healthy)</text>
    <text x="70" y="150" text-anchor="middle" font-size="12" fill="#5a6a89" transform="rotate(-90 70 150)">Positive</text>
    <text x="70" y="270" text-anchor="middle" font-size="12" fill="#5a6a89" transform="rotate(-90 70 270)">Negative</text>
    <rect x="120" y="95" width="180" height="110" fill="#e7f5ee" stroke="#8fd3ad" stroke-width="2"/>
    <text x="210" y="140" text-anchor="middle" font-size="15" fill="#127a45" font-weight="700">TP = 90</text>
    <text x="210" y="164" text-anchor="middle" font-size="12" fill="#127a45">True Positive</text>
    <rect x="300" y="95" width="180" height="110" fill="#fdecea" stroke="#f2c4bf" stroke-width="2"/>
    <text x="390" y="140" text-anchor="middle" font-size="15" fill="#c0480f" font-weight="700">FN = 10</text>
    <text x="390" y="164" text-anchor="middle" font-size="12" fill="#c0480f">False Negative (missed!)</text>
    <rect x="120" y="205" width="180" height="110" fill="#fdecea" stroke="#f2c4bf" stroke-width="2"/>
    <text x="210" y="250" text-anchor="middle" font-size="15" fill="#c0480f" font-weight="700">FP = 80</text>
    <text x="210" y="274" text-anchor="middle" font-size="12" fill="#c0480f">False Positive (false alarm)</text>
    <rect x="300" y="205" width="180" height="110" fill="#e2f0fb" stroke="#a9cdeb" stroke-width="2"/>
    <text x="390" y="250" text-anchor="middle" font-size="15" fill="#155a94" font-weight="700">TN = 820</text>
    <text x="390" y="274" text-anchor="middle" font-size="12" fill="#155a94">True Negative</text>
    <text x="510" y="150" font-size="12.5" fill="#0e1a35">Recall/Sensitivity</text>
    <text x="510" y="168" font-size="12.5" fill="#5a6a89">= 90/(90+10) = 0.90</text>
    <text x="510" y="230" font-size="12.5" fill="#0e1a35">Specificity</text>
    <text x="510" y="248" font-size="12.5" fill="#5a6a89">= 820/(820+80)=0.91</text>
    <text x="210" y="336" text-anchor="middle" font-size="12.5" fill="#0e1a35">Precision = 90/(90+80) = 0.53</text></svg>`,
  type12:`<svg viewBox="0 0 640 340" class="edu" role="img" aria-label="Type I and Type II errors">
    <text x="330" y="26" text-anchor="middle" font-size="15" fill="#0e1a35" font-weight="700">Type I vs Type II error — the fire-alarm story</text>
    <text x="330" y="58" text-anchor="middle" font-size="13" fill="#5a6a89" font-weight="600">REALITY</text>
    <text x="210" y="82" text-anchor="middle" font-size="12" fill="#5a6a89">No fire (H₀ true)</text>
    <text x="430" y="82" text-anchor="middle" font-size="12" fill="#5a6a89">Fire! (H₀ false)</text>
    <text x="66" y="150" text-anchor="middle" font-size="12" fill="#5a6a89" transform="rotate(-90 66 150)">Alarm rings</text>
    <text x="66" y="265" text-anchor="middle" font-size="12" fill="#5a6a89" transform="rotate(-90 66 265)">Alarm silent</text>
    <rect x="120" y="95" width="200" height="105" fill="#fdecea" stroke="#f2c4bf" stroke-width="2"/>
    <text x="220" y="135" text-anchor="middle" font-size="14" fill="#c0480f" font-weight="700">TYPE I error (α)</text>
    <text x="220" y="158" text-anchor="middle" font-size="12" fill="#c0480f">False alarm — reject a true H₀</text>
    <rect x="320" y="95" width="200" height="105" fill="#e7f5ee" stroke="#8fd3ad" stroke-width="2"/>
    <text x="420" y="140" text-anchor="middle" font-size="13" fill="#127a45" font-weight="700">Correct ✓ (power)</text>
    <rect x="120" y="200" width="200" height="105" fill="#e7f5ee" stroke="#8fd3ad" stroke-width="2"/>
    <text x="220" y="245" text-anchor="middle" font-size="13" fill="#127a45" font-weight="700">Correct ✓</text>
    <rect x="320" y="200" width="200" height="105" fill="#fdeee7" stroke="#f6d3c4" stroke-width="2"/>
    <text x="420" y="240" text-anchor="middle" font-size="14" fill="#c0480f" font-weight="700">TYPE II error (β)</text>
    <text x="420" y="263" text-anchor="middle" font-size="12" fill="#c0480f">Missed fire — fail to reject false H₀</text></svg>`,
  roc:`<svg viewBox="0 0 640 340" class="edu" role="img" aria-label="ROC curve">
    <text x="320" y="24" text-anchor="middle" font-size="15" fill="#0e1a35" font-weight="700">ROC curve &amp; AUC</text>
    <line x1="90" y1="290" x2="560" y2="290" stroke="#0e1a35" stroke-width="2"/>
    <line x1="90" y1="290" x2="90" y2="50" stroke="#0e1a35" stroke-width="2"/>
    <line x1="90" y1="290" x2="560" y2="50" stroke="#8b98b3" stroke-width="2" stroke-dasharray="7 6"/>
    <text x="330" y="200" font-size="12" fill="#8b98b3" transform="rotate(-24 330 200)">random guess (AUC 0.5)</text>
    <path d="M90 290 C 130 130, 230 70, 560 50" fill="rgba(90,47,158,.12)" stroke="#5a2f9e" stroke-width="3"/>
    <text x="300" y="120" font-size="13" fill="#5a2f9e" font-weight="700">good model (AUC → 1.0)</text>
    <text x="325" y="320" text-anchor="middle" font-size="12.5" fill="#5a6a89">False Positive Rate (1 − specificity)</text>
    <text x="60" y="170" text-anchor="middle" font-size="12.5" fill="#5a6a89" transform="rotate(-90 60 170)">True Positive Rate (recall)</text></svg>`,
};

/* ---------------- in-browser Python (Pyodide) for runnable pandas/numpy cells ------- */
function loadScriptOnce(src){ return new Promise((res,rej)=>{ if([...document.scripts].some(s=>s.src===src)) return res(); const s=document.createElement("script"); s.src=src; s.onload=()=>res(); s.onerror=()=>rej(new Error("load failed")); document.head.appendChild(s); }); }
const Py = {
  _p:null, _loading:null,
  async get(onStatus){
    if(this._p) return this._p;
    if(this._loading) return this._loading;
    this._loading=(async()=>{
      onStatus&&onStatus("Loading Python (first run downloads ~10 MB, ~15–25 s)…");
      await loadScriptOnce("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
      const p=await window.loadPyodide({indexURL:"https://cdn.jsdelivr.net/pyodide/v0.26.4/full/"});
      onStatus&&onStatus("Loading numpy & pandas…");
      await p.loadPackage(["numpy","pandas"]);
      this._p=p; return p;
    })();
    return this._loading;
  }
};
async function runPython(code, outEl, statusEl){
  let p;
  try{ p = await Py.get(m=>{ if(statusEl) statusEl.textContent=m; }); }
  catch(e){ outEl.textContent="Couldn't load Python runtime (need internet). "+ (e.message||""); if(statusEl) statusEl.textContent="Error"; return; }
  try{
    if(/\b(from|import)\s+(scipy|sklearn|statsmodels|matplotlib)\b/.test(code)){
      if(statusEl) statusEl.textContent="Loading libraries used by this code…";
      await p.loadPackagesFromImports(code);
    }
  }catch(_){}
  if(statusEl) statusEl.textContent="Running…";
  try{
    p.globals.set("_src", code);
    const out = await p.runPythonAsync(`
import sys, io
_b = io.StringIO(); _o = sys.stdout; sys.stdout = _b
try:
    exec(_src, globals())
except Exception:
    import traceback; traceback.print_exc()
finally:
    sys.stdout = _o
_b.getvalue()`);
    outEl.textContent = (out && String(out).trim()) ? out : "(ran successfully — no printed output; add print(...) to see values)";
    if(statusEl) statusEl.textContent="Done ✓";
  }catch(e){ outEl.textContent=String(e.message||e); if(statusEl) statusEl.textContent="Error"; }
}
function autoGrow(ta){ ta.style.height="auto"; ta.style.height=Math.min(ta.scrollHeight+4,460)+"px"; }
function wireRunBlocks(root){
  root.querySelectorAll(".pyblock").forEach(el=>{
    if(el.dataset.wired) return; el.dataset.wired="1";
    let code=""; try{ code=decodeURIComponent(escape(atob(el.dataset.code||""))); }catch(_){ code=""; }
    const title=el.dataset.title||"Try it — runs in your browser";
    el.innerHTML=`
      <div class="py-h"><span>${I.git} ${esc(title)}</span><span class="py-status muted"></span></div>
      <textarea class="py-code" spellcheck="false"></textarea>
      <div class="py-actions"><button class="btn btn--primary btn--sm py-run">${I.play} Run</button>
        <button class="btn btn--ghost btn--sm py-reset">Reset</button></div>
      <pre class="py-out" hidden></pre>`;
    const ta=el.querySelector(".py-code"); ta.value=code; autoGrow(ta);
    const out=el.querySelector(".py-out"); const status=el.querySelector(".py-status");
    el.querySelector(".py-run").addEventListener("click",async()=>{ out.hidden=false; out.textContent="…"; await runPython(ta.value,out,status); });
    el.querySelector(".py-reset").addEventListener("click",()=>{ ta.value=code; autoGrow(ta); out.hidden=true; status.textContent=""; });
    ta.addEventListener("input",()=>autoGrow(ta));
  });
}

function linkify(s){ return esc(s).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>'); }
function renderRich(txt){
  const lines=String(txt||"").split("\n");
  let html=""; let code=[];
  const flush=()=>{ if(code.length){ html+=`<pre class="rt-code">${esc(code.join("\n"))}</pre>`; code=[]; } };
  const isDiv=(s)=>/^[─━\-_=]{4,}$/.test(s.trim());
  for(let i=0;i<lines.length;i++){
    const ln=lines[i]; const t=ln.trim();
    if(/^@video\s+/i.test(t)){
      flush();
      let rest=t.replace(/^@video\s+/i,""); let title="";
      const parts=rest.split("|"); if(parts.length>1){ title=parts.slice(1).join("|").trim(); rest=parts[0].trim(); }
      const idm=rest.match(/[A-Za-z0-9_-]{11}/); const id=idm?idm[0]:"";
      if(id) html+=`<div class="rt-vid"><div class="rt-vid__f"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(title||'Video')}" allow="accelerometer;clipboard-write;encrypted-media;gyroscope;picture-in-picture" allowfullscreen loading="lazy"></iframe></div>${title?`<div class="rt-vid__t">▶ ${esc(title)}</div>`:""}</div>`;
      continue;
    }
    if(/^@svg\s+/i.test(t)){
      flush();
      const key=t.replace(/^@svg\s+/i,"").trim().toLowerCase();
      html+=`<div class="rt-svg">${SVGS[key]||`<p class="rt-p muted">[diagram: ${esc(key)}]</p>`}</div>`;
      continue;
    }
    if(/^@run\b/i.test(t)){
      flush();
      const title=t.replace(/^@run\b/i,"").trim();
      const buf=[];
      let j=i+1;
      for(; j<lines.length; j++){
        const nx=lines[j];
        if(/^(\s{4,}|\t)/.test(nx)){ buf.push(nx.replace(/^(\s{4}|\t)/,"")); }
        else if(nx.trim()===""){ buf.push(""); }
        else break;
      }
      while(buf.length && buf[buf.length-1]==="") buf.pop();
      i=j-1;
      const src=buf.join("\n");
      let b64=""; try{ b64=btoa(unescape(encodeURIComponent(src))); }catch(_){ b64=""; }
      html+=`<div class="pyblock" data-code="${b64}" data-title="${esc(title||'Try it — runs in your browser')}"></div>`;
      continue;
    }
    if(isDiv(ln)){ flush();
      const h=lines[i+1];
      if(h!==undefined && h.trim() && !isDiv(h)){ html+=`<div class="rt-h">${esc(h.trim())}</div>`; i++; if(isDiv(lines[i+1]||"")) i++; }
      continue;
    }
    if(/^(\s{4,}|\t)\S/.test(ln)){ code.push(ln.replace(/^\s{4}/,"")); continue; }
    flush();
    if(!t){ continue; }
    if(/^[•\-]\s/.test(t)){ html+=`<div class="rt-li">${linkify(t.replace(/^[•\-]\s/,""))}</div>`; continue; }
    // module lines like "M1 · Statistics ... (Weeks 1–2) — ..."
    const m=t.match(/^((?:M\d+|MT|RV|Orientation Block|M[0-9])\b[^—-]*)(?:[—-]\s*(.*))?$/);
    if(m && /·|Weeks|Week/.test(t)){ html+=`<div class="rt-mod"><b>${esc(m[1].trim())}</b>${m[2]?` — ${esc(m[2])}`:""}</div>`; continue; }
    html+=`<p class="rt-p">${linkify(t)}</p>`;
  }
  flush();
  return html;
}

async function viewCourses(mount){
  const courses=await db.courses();
  mount.innerHTML=`
    <div class="page-h"><div><h1>Courses</h1><p>Everything in the ASCEND 2026 curriculum.</p></div>
      ${Auth.canManage?`<button class="btn btn--primary" data-add>${I.plus} New course</button>`:""}</div>
    <div class="grid">${courses.map(courseCard).join("")||emptyBlock("No courses yet","Trainers and admins can add the first course.")}</div>`;
  wireCourseOpen(mount);
  $("[data-add]")?.addEventListener("click",()=>editCourse(null));
}

async function viewCourse(mount,r){
  const c=await db.course(r.id);
  if(!c){ mount.innerHTML=emptyBlock("Course not found","It may have been removed."); return; }
  const [sessions,materials,notes,assignments,quizzes]=await Promise.all([db.sessions(c.id),db.materials(c.id),db.notes(c.id),db.assignments(),db.quizzes()]);
  const courseAssign=assignments.filter(a=>a.course_id===c.id);
  const courseQuiz=quizzes.filter(q=>q.course_id===c.id);
  const M=Auth.canManage;

  const recCount=sessions.filter(s=>s.recording_url).length;
  const notesCount=notes.filter(n=>n.kind!=='prereq').length;
  const ql=(href,icon,title,sub)=>`<a class="qtile" href="${href}"><span class="qic">${icon}</span><span class="qtx"><b>${title}</b><small>${sub}</small></span><span class="qch">${I.chev}</span></a>`;

  mount.innerHTML=`
    <button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All courses</button>
    <div class="hero" data-accent="${esc(c.accent)}">
      <div class="kicker">${esc(c.instructor||"C-DAC")}</div>
      <h2>${esc(c.title)}</h2><p>${esc(c.summary||"")}</p>
      <div class="peak" style="color:rgba(255,255,255,.16)">${I.peak}</div>
    </div>

    ${c.syllabus?`<div class="section-h"><h2>Syllabus</h2></div>
    <div class="card card--pad rt">${renderRich(c.syllabus)}</div>`:""}

    <div class="section-h"><h2>Course contents</h2></div>
    <div class="qgrid">
      ${ql('#/recordings',I.play,'Recordings',`${recCount} available`)}
      ${ql('#/prereq',I.book,'Prerequisites','NumPy · Pandas')}
      ${ql('#/notes',I.note,'Faculty notes',`${notesCount} note${notesCount!==1?'s':''}`)}
      ${ql('#/assignments',I.clip,'Assignments',`${courseAssign.length}`)}
      ${ql('#/quizzes',I.quiz,'Practice quizzes',`${courseQuiz.length}`)}
      ${ql('#/capstone',I.rocket,'Capstone project','Final project')}
      ${ql('#/forum',I.chat,'Discussion forum','Ask a doubt')}
    </div>

    <div class="section-h"><h2>Materials</h2><span class="count">${materials.length}</span>
      ${M?`<button class="btn btn--ghost btn--sm" style="margin-left:auto" data-add-material>${I.plus} Add material</button>`:""}</div>
    ${materials.length?`<div class="chips">${materials.map(m=>materialChip(m,M)).join("")}</div>`:`<p class="muted">No materials attached yet.</p>`}

    ${M?`<div class="between" style="margin-top:2rem;padding-top:1rem;border-top:1px solid var(--line)">
      <span class="muted" style="font-size:.85rem">${Auth.isAdmin?"Admin":"Trainer"} actions</span>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap">
        <button class="btn btn--ghost btn--sm" data-add-session>${I.plus} Add session</button>
        <button class="btn btn--ghost btn--sm" data-add-note>${I.plus} Add note</button>
        <button class="btn btn--ghost btn--sm" data-edit-course>${I.edit} Edit course</button>
        ${Auth.isAdmin?`<button class="btn btn--danger btn--sm" data-del-course>${I.trash} Delete</button>`:""}</div></div>`:""}
  `;
  $("[data-back]").addEventListener("click",()=>location.hash="#/courses");
  if(M){
    $("[data-add-session]").addEventListener("click",()=>editSession(c.id,null));
    $("[data-add-note]").addEventListener("click",()=>editNote(null,c.id));
    $("[data-add-material]")?.addEventListener("click",()=>editMaterial(c.id,null));
    $("[data-edit-course]").addEventListener("click",()=>editCourse(c));
    $("[data-del-course]")?.addEventListener("click",()=>confirmModal("Delete this course and all its sessions, materials, notes and assignments?",async()=>{ await db.remove("courses",c.id); toast("Course deleted"); location.hash="#/courses"; }));
    mount.querySelectorAll("[data-edit-material]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();editMaterial(c.id,materials.find(m=>m.id===b.dataset.editMaterial));}));
    mount.querySelectorAll("[data-del-material]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();confirmModal("Remove this material?",async()=>{await db.remove("materials",b.dataset.delMaterial);toast("Material removed");render();});}));
  }
}
function sessionRow(s,mgr){
  const past=isPast(s.scheduled_at);
  let action="";
  if(s.recording_url) action=`<a class="btn btn--primary btn--sm" href="${esc(s.recording_url)}" target="_blank" rel="noopener">${I.play} Recording</a>`;
  else if(s.join_url && !past) action=`<a class="btn btn--primary btn--sm" href="${esc(s.join_url)}" target="_blank" rel="noopener">Join ${I.ext}</a>`;
  else if(past) action=`<span class="badge closed">Recording soon</span>`;
  return `<div class="rowc">
    <div class="rowc__ic">${s.recording_url?I.play:I.cal}</div>
    <div class="rowc__main"><h4>${esc(s.title)}</h4>
      <div class="sub"><span>${fmtDT(s.scheduled_at)}</span><span>${esc(s.platform||"Zoom")}</span><span>${s.duration_mins||60} min</span></div></div>
    <div class="rowc__act">${action}
      ${mgr?`<button class="btn btn--ghost btn--sm" data-edit-session="${s.id}">${I.edit}</button>
      <button class="btn btn--danger btn--sm" data-del-session="${s.id}">${I.trash}</button>`:""}</div></div>`;
}
function materialChip(m,mgr){
  return `<span style="display:inline-flex;align-items:center;gap:.3rem">
    <a class="mchip" href="${esc(m.url)}" target="_blank" rel="noopener">${matIcon(m.kind)} ${esc(m.title)}</a>
    ${mgr?`<button class="btn btn--ghost btn--sm" data-edit-material="${m.id}" title="Edit">${I.edit}</button>
      <button class="btn btn--danger btn--sm" data-del-material="${m.id}" title="Remove">${I.trash}</button>`:""}</span>`;
}
function noteCard(n,mgr){
  return `<div class="notecard">
    <div class="between" style="align-items:flex-start">
      <div style="min-width:0">
        <h4 style="font-family:var(--font-d);margin:0 0 .2rem">${I.note} ${esc(n.title)}</h4>
        <div class="muted" style="font-size:.8rem">${esc(n.author||"Faculty")} · ${fmtDate(n.created_at)}</div>
      </div>
      ${mgr?`<div style="display:flex;gap:.3rem;flex:none">
        <button class="btn btn--ghost btn--sm" data-edit-note="${n.id}">${I.edit}</button>
        <button class="btn btn--danger btn--sm" data-del-note="${n.id}">${I.trash}</button></div>`:""}
    </div>
    <p style="white-space:pre-wrap;color:var(--muted);margin:.6rem 0 0">${esc(n.body||"")}</p>
    ${n.attachment_url?`<div style="margin-top:.7rem"><a class="mchip" href="${esc(n.attachment_url)}" target="_blank" rel="noopener">${I.file} Open attachment ${I.ext}</a></div>`:""}
  </div>`;
}

/* =============================================================== FACULTY NOTES */
const noteSnippet=(b)=>{ const t=String(b||"").replace(/[─━]{2,}/g," ").replace(/\s+/g," ").trim(); return t.slice(0,150)+(t.length>150?"…":""); };
function noteListCard(n,cmap){
  const c=cmap[n.course_id];
  return `<div class="notecard notecard--click" data-open-note="${n.id}">
    <div class="between" style="align-items:flex-start">
      <div style="min-width:0">
        <div class="course-tag muted" style="font-size:.8rem">${c?esc(c.title):"General"}</div>
        <h4 style="font-family:var(--font-d);margin:.15rem 0 .2rem">${I.note} ${esc(n.title)}</h4>
        <div class="muted" style="font-size:.8rem">${esc(n.author||"Faculty")} · ${fmtDate(n.created_at)}</div>
      </div>
      <div style="display:flex;gap:.3rem;flex:none;align-items:center">
        ${Auth.canManage?`<button class="btn btn--ghost btn--sm" data-edit="${n.id}">${I.edit}</button>
          <button class="btn btn--danger btn--sm" data-del="${n.id}">${I.trash}</button>`:""}
        <span style="color:var(--muted-2)">${I.chev}</span>
      </div>
    </div>
    <p class="muted" style="margin:.55rem 0 0">${esc(noteSnippet(n.body))}</p>
  </div>`;
}
function wireNoteList(mount,notes){
  mount.querySelectorAll("[data-open-note]").forEach(el=>el.addEventListener("click",e=>{
    if(e.target.closest("[data-edit],[data-del]")) return;
    location.hash=`#/note/${el.dataset.openNote}`;
  }));
  mount.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();editNote(notes.find(n=>n.id===b.dataset.edit));}));
  mount.querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();confirmModal("Delete this note?",async()=>{await db.remove("notes",b.dataset.del);toast("Note deleted");render();});}));
}

/* ===== Notes portal (v3): library + reading experience ===== */
const NOTE_TOPICS={
  found:{label:"Foundations",icon:"🧭"}, stats:{label:"Statistics",icon:"📈"}, prob:{label:"Probability",icon:"🎲"},
  py:{label:"Python & pandas",icon:"🐍"}, viz:{label:"Visualisation",icon:"🎨"}, other:{label:"General",icon:"📘"}};
const noteTopic=(n)=>{ const t=String(n.title||"").toLowerCase();
  if(/foundation/.test(t)) return "found";
  if(/numpy|pandas|merge|groupby|python|reshap/.test(t)) return "py";
  if(/chart|visuali/.test(t)) return "viz";
  if(/probab|distribution|bayes/.test(t)) return "prob";
  if(/statist|outlier|regress|relationship|describ|hypothes|correlat|iqr/.test(t)) return "stats";
  return "other"; };
const noteClean=(t)=>String(t||"").replace(/^[^A-Za-z0-9]+/,"").trim();
const noteStats=(n)=>{ const b=String(n.body||""); const words=(b.match(/\S+/g)||[]).length; const runs=(b.match(/^@run\b/gim)||[]).length;
  return {words,runs,mins:Math.max(1,Math.round(words/190+runs*1.2))}; };
const readStore={
  get(){ try{ return JSON.parse(localStorage.getItem("ascend_notes_read")||"{}"); }catch{ return {}; } },
  mark(id){ try{ const o=this.get(); if(!o[id]){ o[id]=Date.now(); localStorage.setItem("ascend_notes_read",JSON.stringify(o)); } }catch{} } };
const ICO_SEARCH=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`;

function noteTile(n,cmap,rd){
  const k=noteTopic(n), tp=NOTE_TOPICS[k], st=noteStats(n), c=cmap[n.course_id];
  const isNew=(Date.now()-new Date(n.created_at).getTime())<7*864e5, done=!!rd[n.id];
  const hay=(n.title+" "+n.body).toLowerCase().replace(/"/g,"");
  return `<article class="ntile t-${k}" data-open-note="${n.id}" data-topic="${k}" data-read="${done?1:0}" data-hay="${esc(hay.slice(0,6000))}" tabindex="0">
    <div class="ntile__band"><span class="ntile__ico">${tp.icon}</span><span class="ntile__tag">${esc(tp.label)}</span>
      ${done?`<span class="ntile__st ok">✓ Read</span>`:isNew?`<span class="ntile__st new">New</span>`:""}</div>
    <div class="ntile__body">
      <h3>${esc(noteClean(n.title))}</h3>
      <p>${esc(noteSnippet(n.body))}</p>
    </div>
    <div class="ntile__meta">
      <span>⏱ ${st.mins} min</span>${st.runs?`<span>▶ ${st.runs} live example${st.runs>1?"s":""}</span>`:""}<span>${fmtDate(n.created_at)}</span>
      ${Auth.canManage?`<span class="ntile__adm"><button class="btn btn--ghost btn--sm" data-edit="${n.id}">${I.edit}</button><button class="btn btn--danger btn--sm" data-del="${n.id}">${I.trash}</button></span>`:""}
    </div></article>`;
}

async function viewNotes(mount){
  const [notes,courses]=await Promise.all([db.allNotes(),db.courses()]);
  const cmap=Object.fromEntries(courses.map(c=>[c.id,c]));
  const faculty=notes.filter(n=>n.kind!=='prereq');
  const rd=readStore.get();
  const sts=faculty.map(noteStats);
  const totMin=sts.reduce((a,s)=>a+s.mins,0), totRuns=sts.reduce((a,s)=>a+s.runs,0);
  const readN=faculty.filter(n=>rd[n.id]).length, pct=faculty.length?Math.round(readN/faculty.length*100):0;
  const counts={}; faculty.forEach(n=>{const k=noteTopic(n); counts[k]=(counts[k]||0)+1;});
  const topics=Object.keys(NOTE_TOPICS).filter(k=>counts[k]);
  mount.innerHTML=`
    <section class="nhero">
      <div class="nhero__txt">
        <div class="nhero__tag">Learning library</div>
        <h1>Faculty notes</h1>
        <p>Every session turned into a clear, example-led note. Read at your pace, run the code in your browser, and tick off topics as you go.</p>
        <div class="nhero__stats">
          <div><b>${faculty.length}</b><span>notes</span></div>
          <div><b>${totRuns}</b><span>live examples</span></div>
          <div><b>${Math.max(1,Math.round(totMin/60))} h</b><span>of reading</span></div>
        </div>
        <label class="nsearch">${ICO_SEARCH}<input id="nq" type="search" placeholder="Search notes — try “bayes”, “merge”, “skewness”…" autocomplete="off"></label>
      </div>
      <div class="nhero__side">
        <div class="nring" style="--p:${pct}"><div class="nring__in"><b>${pct}%</b><span>read</span></div></div>
        <div class="nhero__sub">${readN} of ${faculty.length} notes read</div>
        ${Auth.canManage?`<button class="btn btn--primary btn--sm" data-add>${I.plus} Post note</button>`:""}
      </div>
    </section>
    <a class="lab-feature" href="stats-lab.html" target="_blank" rel="noopener">
      <div class="lab-feature__tag">Interactive · live Python</div>
      <h2>Statistics Lab</h2>
      <p>Learn statistics by doing: drag the data, scroll through standard deviation step by step, watch the central limit theorem build, work Bayes with 1,000 people, then run your own Python in the browser.</p>
      <div class="lab-feature__chips"><span>Centre &amp; outliers</span><span>Standard deviation</span><span>Normal curve</span><span>CLT</span><span>Distributions</span><span>Bayes</span><span>Regression</span><span>p-values</span><span>Playground</span></div>
      <div class="lab-feature__go">Open the Statistics Lab ${I.ext}</div>
    </a>
    <div class="nbar">
      <button class="nchip on" data-f="all">All <i>${faculty.length}</i></button>
      ${topics.map(k=>`<button class="nchip" data-f="${k}">${NOTE_TOPICS[k].icon} ${esc(NOTE_TOPICS[k].label)} <i>${counts[k]}</i></button>`).join("")}
      <button class="nchip nchip--u" data-f="unread">○ Unread</button>
    </div>
    <div class="ngrid" id="ngrid">${faculty.map(n=>noteTile(n,cmap,rd)).join("")}</div>
    <div id="nempty" class="nempty" hidden>${faculty.length?"No notes match your search.":"No notes yet — trainers can post reference notes here."}</div>`;
  const q=$("#nq"), tiles=[...mount.querySelectorAll(".ntile")]; let flt="all";
  const apply=()=>{ const s=q.value.trim().toLowerCase(); let shown=0;
    tiles.forEach(t=>{ const okT=flt==="all"||(flt==="unread"?t.dataset.read==="0":t.dataset.topic===flt);
      const okQ=!s||t.dataset.hay.includes(s); const ok=okT&&okQ; t.hidden=!ok; if(ok) shown++; });
    $("#nempty").hidden=shown>0; };
  q.addEventListener("input",apply);
  mount.querySelectorAll(".nchip").forEach(b=>b.addEventListener("click",()=>{ flt=b.dataset.f;
    mount.querySelectorAll(".nchip").forEach(x=>x.classList.toggle("on",x===b)); apply(); }));
  $("[data-add]")?.addEventListener("click",()=>editNote(null));
  wireNoteList(mount,notes);
  mount.querySelectorAll(".ntile").forEach(t=>t.addEventListener("keydown",e=>{ if(e.key==="Enter") location.hash=`#/note/${t.dataset.openNote}`; }));
}

async function viewPrereq(mount){
  const [notes,courses]=await Promise.all([db.allNotes(),db.courses()]);
  const cmap=Object.fromEntries(courses.map(c=>[c.id,c]));
  const pre=notes.filter(n=>n.kind==='prereq');
  const tile=(n,accent,label)=>`
    <button class="course prereq-tile" data-open-note="${n.id}" data-accent="${accent}">
      <div class="course__band" style="color:#fff">${I.book}</div>
      <div class="course__body">
        <div class="course-tag muted" style="font-size:.78rem">${esc(label)}</div>
        <h3>${esc(n.title.replace(/^Prerequisite\s*[—-]\s*/i,''))}</h3>
        <p>${esc(noteSnippet(n.body))}</p>
        <div class="course__meta"><span>${I.chev} Open — very basic to advanced</span></div>
      </div></button>`;
  const np=pre.find(n=>/numpy/i.test(n.title));
  const pd=pre.find(n=>/pandas/i.test(n.title));
  const others=pre.filter(n=>n!==np&&n!==pd);
  mount.innerHTML=`
    <div class="page-h"><div><h1>Prerequisites</h1><p>Get comfortable with these before Module 2. Each opens a full guide — basics to advanced with runnable examples.</p></div>
      ${Auth.canManage?`<button class="btn btn--primary" data-add>${I.plus} Add prerequisite</button>`:""}</div>
    <div class="grid">
      ${np?tile(np,'navy','Python library'):""}
      ${pd?tile(pd,'violet','Python library'):""}
      ${others.map(n=>tile(n,'teal','Prerequisite')).join("")}
    </div>
    ${pre.length?"":emptyBlock("No prerequisites yet","Trainers can add prerequisite guides here.",I.book)}`;
  mount.querySelectorAll("[data-open-note]").forEach(el=>el.addEventListener("click",()=>location.hash=`#/note/${el.dataset.openNote}`));
  $("[data-add]")?.addEventListener("click",()=>editNote(null,null,'prereq'));
}

async function viewNote(mount,r){
  scrollTo(0,0);
  const n=await db.note(r.id);
  if(!n){ mount.innerHTML=emptyBlock("Note not found","It may have been removed.",I.note); return; }
  const [courses,allN]=await Promise.all([db.courses(),db.allNotes().catch(()=>[])]);
  const c=courses.find(x=>x.id===n.course_id);
  const backHash = n.kind==='prereq' ? '#/prereq' : '#/notes';
  const k=noteTopic(n), tp=NOTE_TOPICS[k], st=noteStats(n);
  const sib=allN.filter(x=>x.kind===n.kind).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
  const ix=sib.findIndex(x=>x.id===n.id), prev=ix>0?sib[ix-1]:null, next=ix>=0&&ix<sib.length-1?sib[ix+1]:null;
  const nav=(x,dir)=>x?`<a class="rnav rnav--${dir}" href="#/note/${x.id}"><span>${dir==="prev"?"← Previous":"Next →"}</span><b>${esc(noteClean(x.title))}</b></a>`:`<span></span>`;
  mount.innerHTML=`
    <div class="rprog"><i></i></div>
    <button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} ${n.kind==='prereq'?'All prerequisites':'All notes'}</button>
    <header class="rhero t-${k}">
      <div class="rhero__tag"><span>${tp.icon}</span> ${esc(n.kind==='prereq'?"Prerequisite":tp.label)}${c?` · ${esc(c.title)}`:""}</div>
      <h1>${esc(noteClean(n.title))}</h1>
      <div class="rhero__meta"><span>👤 ${esc(n.author||"Faculty")}</span><span>📅 ${fmtDate(n.created_at)}</span><span>⏱ ${st.mins} min read</span>${st.runs?`<span>▶ ${st.runs} live example${st.runs>1?"s":""}</span>`:""}</div>
      ${Auth.canManage?`<button class="btn btn--ghost btn--sm rhero__edit" data-edit>${I.edit} Edit</button>`:""}
    </header>
    <div class="rlayout">
      <details class="rtoc" open><summary>In this note</summary><nav class="rtoc__nav"></nav>
        <div class="rtoc__leg"><span class="g1">Start here</span><span class="g2">Core</span><span class="g3">Go deeper</span><span class="g4">Stretch</span></div></details>
      <article class="rcard">
        <div class="rt rt--read">${renderRich(n.body)}</div>
        ${n.attachment_url?`<div style="margin-top:1.4rem"><a class="mchip" href="${esc(n.attachment_url)}" target="_blank" rel="noopener">${I.file} Open attachment ${I.ext}</a></div>`:""}
        <div class="rdone"><span class="rdone__t">You reached the end of this note.</span></div>
        <div class="rnavs">${nav(prev,"prev")}${nav(next,"next")}</div>
      </article>
    </div>
    <button class="rtop" hidden aria-label="Back to top">↑</button>`;
  $("[data-back]").addEventListener("click",()=>location.hash=backHash);
  $("[data-edit]")?.addEventListener("click",()=>editNote(n,n.course_id));
  const rt=mount.querySelector(".rt--read");
  wireRunBlocks(mount);
  /* graded section headings + table of contents */
  const GR={"🟢":["g1","Start here"],"🔵":["g2","Core"],"🟠":["g3","Go deeper"],"🔴":["g4","Stretch"]};
  const heads=[...rt.querySelectorAll(".rt-h")], tocEl=mount.querySelector(".rtoc__nav");
  heads.forEach((h,i)=>{ let txt=h.textContent.trim(); const em=[...txt][0]; const g=GR[em];
    if(g){ h.dataset.grade=g[0]; h.dataset.gl=g[1]; txt=txt.replace(em,"").trim(); h.textContent=txt; }
    h.id="sec"+i;
    tocEl.insertAdjacentHTML("beforeend",`<a href="#sec${i}" data-i="${i}" class="${g?g[0]:""}">${esc(txt)}</a>`); });
  if(!heads.length) mount.querySelector(".rtoc").hidden=true;
  tocEl.querySelectorAll("a").forEach(a=>a.addEventListener("click",e=>{ e.preventDefault(); const h=document.getElementById(a.getAttribute("href").slice(1));
    h&&h.scrollIntoView({behavior:"smooth",block:"start"}); if(matchMedia("(max-width:980px)").matches) mount.querySelector(".rtoc").open=false; }));
  if(matchMedia("(max-width:980px)").matches) mount.querySelector(".rtoc").open=false;
  /* copy buttons on code blocks */
  rt.querySelectorAll("pre.rt-code").forEach(pre=>{ if(pre.closest(".pyblock,.run")) return;
    const w=document.createElement("div"); w.className="codewrap"; pre.replaceWith(w); w.appendChild(pre);
    const b=document.createElement("button"); b.type="button"; b.className="codecopy"; b.textContent="Copy"; w.appendChild(b);
    b.addEventListener("click",async()=>{ try{ await navigator.clipboard.writeText(pre.textContent); b.textContent="Copied ✓"; }catch{ b.textContent="Press Ctrl+C"; } setTimeout(()=>b.textContent="Copy",1500); }); });
  /* progress bar, scroll-spy, back-to-top, mark as read */
  const bar=mount.querySelector(".rprog i"), art=mount.querySelector(".rcard"), top=mount.querySelector(".rtop");
  const links=[...tocEl.querySelectorAll("a")]; let ticking=false, lastCur=-2;
  const upd=()=>{ ticking=false; if(!document.body.contains(art)){ removeEventListener("scroll",onS); return; }
    const r=art.getBoundingClientRect(), vh=innerHeight, total=Math.max(1,r.height-vh*0.6), p=Math.min(1,Math.max(0,(-r.top+vh*0.25)/total));
    bar.style.width=(p*100).toFixed(1)+"%"; top.hidden=scrollY<600;
    let cur=-1; heads.forEach((h,i)=>{ if(h.getBoundingClientRect().top<140) cur=i; });
    links.forEach((a,i)=>a.classList.toggle("on",i===cur));
    if(cur>=0&&cur!==lastCur){ lastCur=cur; const box=mount.querySelector(".rtoc"), l=links[cur];
      if(box.scrollHeight>box.clientHeight){ const t=l.offsetTop-box.offsetTop; if(t<box.scrollTop+40||t>box.scrollTop+box.clientHeight-80) box.scrollTop=Math.max(0,t-80); } }
    if(p>0.85) readStore.mark(n.id); };
  const onS=()=>{ if(!ticking){ ticking=true; requestAnimationFrame(upd); } };
  if(window.__noteScroll) removeEventListener("scroll",window.__noteScroll);
  window.__noteScroll=onS; addEventListener("scroll",onS,{passive:true}); upd();
  top.addEventListener("click",()=>scrollTo({top:0,behavior:"smooth"}));
}

/* =============================================================== PYTHON PLAYGROUND */
const PLAY_SNIPPETS = [
  {name:"Descriptive stats", code:
`import numpy as np, pandas as pd

# Monthly salaries (in thousands) of a small team
salary = pd.Series([32, 35, 38, 40, 41, 42, 45, 250])  # last one is the CEO (outlier)

print("Mean   :", round(salary.mean(), 2))
print("Median :", salary.median())
print("Mode   :", salary.mode().tolist())
print("Std dev:", round(salary.std(), 2))
print("Variance:", round(salary.var(), 2))
print("Skewness:", round(salary.skew(), 2))
print("Kurtosis:", round(salary.kurtosis(), 2))
print()
print("Notice: the CEO's 250 drags the MEAN up to", round(salary.mean(),1),
      "but the MEDIAN stays at", salary.median(), "- median resists outliers.")`},
  {name:"Two-sample t-test", code:
`import numpy as np
from scipy import stats

# Test scores of two teaching methods
method_A = np.array([72, 75, 78, 71, 69, 80, 74, 77])
method_B = np.array([80, 83, 79, 85, 82, 88, 81, 84])

t, p = stats.ttest_ind(method_A, method_B)
print("t-statistic:", round(t, 3))
print("p-value    :", round(p, 5))
print("Method A mean:", method_A.mean(), " Method B mean:", method_B.mean())
if p < 0.05:
    print("=> p < 0.05: reject H0. The difference is statistically significant.")
else:
    print("=> p >= 0.05: not enough evidence of a real difference.")`},
  {name:"Confusion matrix metrics", code:
`# Disease screening on 1000 patients
TP, FN = 90, 10     # sick patients: caught vs missed
FP, TN = 80, 820    # healthy patients: false alarm vs correct

accuracy    = (TP + TN) / (TP + TN + FP + FN)
precision   = TP / (TP + FP)
recall      = TP / (TP + FN)          # = sensitivity
specificity = TN / (TN + FP)
f1          = 2 * precision * recall / (precision + recall)

print(f"Accuracy    : {accuracy:.2f}")
print(f"Precision   : {precision:.2f}   (of those flagged sick, how many really are)")
print(f"Recall/Sens : {recall:.2f}   (of the truly sick, how many we caught)")
print(f"Specificity : {specificity:.2f}   (of the healthy, how many we cleared)")
print(f"F1 score    : {f1:.2f}")`},
  {name:"Chi-square test", code:
`import numpy as np
from scipy import stats

# Is buying related to gender? (contingency table)
#            Bought  Didn't
#   Male       30      70
#   Female     45      55
table = np.array([[30, 70],
                  [45, 55]])

chi2, p, dof, expected = stats.chi2_contingency(table)
print("Chi-square:", round(chi2, 3))
print("p-value   :", round(p, 4))
print("Expected counts under independence:")
print(np.round(expected, 1))
print("Significant association?", "YES" if p < 0.05 else "NO")`},
  {name:"Blank", code:"# Write any Python here (numpy, pandas, scipy available)\n"},
];
async function viewPlayground(mount){
  mount.innerHTML=`
    <div class="page-h"><div><h1>Python playground</h1>
      <p>Real Python running in your browser — numpy, pandas and scipy included. Pick an example or write your own, then Run. Nothing is sent to a server; the first run downloads the runtime (~10&nbsp;MB), so give it a few seconds.</p></div></div>
    <div class="card card--pad">
      <div class="between" style="flex-wrap:wrap;gap:.5rem;margin-bottom:.8rem">
        <div style="display:flex;gap:.4rem;flex-wrap:wrap" id="snips">
          ${PLAY_SNIPPETS.map((s,i)=>`<button class="btn btn--ghost btn--sm" data-snip="${i}">${esc(s.name)}</button>`).join("")}
        </div>
        <span class="py-status muted" id="pstatus"></span>
      </div>
      <textarea class="py-code" id="pcode" spellcheck="false"></textarea>
      <div class="py-actions">
        <button class="btn btn--primary btn--sm" id="prun">${I.play} Run</button>
        <button class="btn btn--ghost btn--sm" id="pclear">Clear output</button>
      </div>
      <pre class="py-out" id="pout" hidden></pre>
    </div>`;
  const ta=$("#pcode"), out=$("#pout"), status=$("#pstatus");
  const load=(i)=>{ ta.value=PLAY_SNIPPETS[i].code; autoGrow(ta); out.hidden=true; status.textContent=""; };
  load(0);
  mount.querySelectorAll("[data-snip]").forEach(b=>b.addEventListener("click",()=>load(+b.dataset.snip)));
  ta.addEventListener("input",()=>autoGrow(ta));
  $("#prun").addEventListener("click",async()=>{ out.hidden=false; out.textContent="…"; await runPython(ta.value,out,status); });
  $("#pclear").addEventListener("click",()=>{ out.hidden=true; out.textContent=""; status.textContent=""; });
}

/* =============================================================== ASSIGNMENTS */
async function viewAssignments(mount){
  const [assignments,courses]=await Promise.all([db.assignments(),db.courses()]);
  const mine=Auth.canManage?[]:await db.mySubmissions(Auth.user.id).catch(()=>[]);
  const all=Auth.canManage?await db.allSubmissions().catch(()=>[]):[];
  const byId=Object.fromEntries(mine.map(s=>[s.assignment_id,s]));
  const list=[...assignments].sort((x,y)=>new Date(y.due_at)-new Date(x.due_at));   // newest first

  // First paragraph of the brief, as plain text, for the card summary.
  const intro=(b)=>{ const out=[]; for(const ln of String(b||"").replace(/\r/g,"").split("\n")){ const t=ln.trim();
      if(/^[─━═\-_=]{4,}$/.test(t)) break; if(!t){ if(out.length) break; continue; } if(/^DUE:/i.test(t)) continue; out.push(t); }
    const s=out.join(" "); return s.length>230?s.slice(0,227).replace(/\s+\S*$/,"")+"…":s; };
  const qCount=(b)=>briefModel(b).reduce((n,s)=>n+s.q,0);
  const tag=(a,i)=>{ const m=String(a.title||"").match(/assignment\s*(\d+)/i); return m?`A${m[1]}`:`#${list.length-i}`; };

  let summary="";
  if(!Auth.canManage && list.length){
    const done=mine.filter(s=>byId[s.assignment_id]===s && list.some(a=>a.id===s.assignment_id));
    const graded=done.filter(s=>s.grade!=null);
    const pct=graded.length?Math.round(graded.reduce((n,s)=>{const a=list.find(x=>x.id===s.assignment_id);return n+s.grade/(Number(a?.points)||100)*100;},0)/graded.length):null;
    const todo=list.filter(a=>!byId[a.id] && a.is_open).length;
    summary=`<div class="al-sum">
      <div><b>${done.length}<span>/ ${list.length}</span></b><small>Submitted</small></div>
      <div><b>${todo}</b><small>Still to do</small></div>
      <div><b>${done.filter(s=>s.status==="submitted").length}</b><small>Awaiting review</small></div>
      <div><b>${pct!=null?pct+"%":"—"}</b><small>Average score</small></div></div>`;
  } else if(Auth.canManage && list.length){
    const pend=all.filter(s=>s.status==="submitted").length;
    summary=`<div class="al-sum">
      <div><b>${list.length}</b><small>Assignments</small></div>
      <div><b>${list.filter(a=>a.is_open).length}</b><small>Open</small></div>
      <div><b>${all.length}</b><small>Submissions</small></div>
      <div><b>${pend}</b><small>Awaiting review</small></div></div>`;
  }

  const card=(a,i)=>{
    const c=courses.find(x=>x.id===a.course_id); const sub=byId[a.id];
    const late=isPast(a.due_at); const q=qCount(a.brief);
    const subsA=all.filter(s=>s.assignment_id===a.id), pendA=subsA.filter(s=>s.status==="submitted").length;
    let right, cta;
    if(Auth.canManage){
      right=`<div class="al-count"><b>${subsA.length}</b><small>submitted</small>${pendA?`<span class="badge submitted">${pendA} to review</span>`:subsA.length?`<span class="badge reviewed">All reviewed</span>`:""}</div>`;
      cta=pendA?"Review submissions":"Open";
    } else if(sub && sub.grade!=null){
      const pct=Math.max(0,Math.min(100,Math.round(sub.grade/(Number(a.points)||100)*100))); const [band,cls]=gradeBand(pct);
      right=`<div class="al-ring ${cls}" style="--p:${pct}"><div><b>${sub.grade}</b><small>/ ${a.points}</small></div></div><div class="al-band ${cls}">${band}</div>`;
      cta=sub.status==="returned"?"See feedback & resubmit":"See review";
    } else {
      right=`<div class="al-state">${stuBadge(sub)}</div>`;
      cta=sub?"View submission":(a.is_open?"Start & submit":"View brief");
    }
    const dueCls=Auth.canManage?"":(sub?"":late?"is-late":(new Date(a.due_at)-Date.now()<3*864e5?"is-soon":""));
    return `<article class="al-card ${!Auth.canManage&&!sub&&a.is_open?"is-todo":""} ${sub?.status==="returned"?"is-returned":""}" data-open="${a.id}" tabindex="0" role="link">
      <div class="al-tag">${tag(a,i)}</div>
      <div class="al-main">
        <div class="al-course">${c?esc(c.title):"General"}${a.is_open?"":` · <span class="al-closed">Closed</span>`}</div>
        <h3>${esc(a.title.replace(/^assignment\s*\d+\s*[—–:-]\s*/i,""))}</h3>
        <p>${esc(intro(a.brief))}</p>
        <div class="al-meta">
          <span class="${dueCls}">${I.clock} Due ${fmtDT(a.due_at)}${!Auth.canManage&&!sub?` · ${relDue(a.due_at)}`:""}</span>
          <span>${a.points} points</span>
          ${q?`<span>${q} questions</span>`:""}
          ${sub?`<span>Submitted ${fmtDate(sub.submitted_at)}</span>`:""}
        </div>
      </div>
      <div class="al-side">${right}<span class="btn ${!Auth.canManage&&!sub&&a.is_open?"btn--primary":"btn--ghost"} btn--sm">${cta} ${I.chev}</span></div>
    </article>`;
  };

  mount.innerHTML=`
    <div class="page-h"><div><h1>Assignments</h1><p>${Auth.canManage?"Briefs, submissions and reviews for every assignment.":"Read the brief, submit your links, and see your grade and trainer feedback here."}</p></div>
      ${Auth.canManage?`<button class="btn btn--primary" data-add>${I.plus} New assignment</button>`:""}</div>
    ${summary}
    <div class="al-list">${list.map(card).join("")||emptyBlock("No assignments yet","They'll appear here once published.",I.clip)}</div>`;
  mount.querySelectorAll("[data-open]").forEach(el=>{
    const go=()=>location.hash=`#/assignment/${el.dataset.open}`;
    el.addEventListener("click",go);
    el.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); });
  });
  $("[data-add]")?.addEventListener("click",()=>editAssignment(null));
}

/* ---- Assignment page helpers: brief renderer, participant status & review ---- */
function niceTitle(t){
  t=String(t||"").trim();
  const sentence=(w)=>w.toLowerCase().replace(/[a-z]/,ch=>ch.toUpperCase()).replace(/\b(part|module|level) ([a-z])\b/gi,(m,x,c)=>x+" "+c.toUpperCase());
  if(!/[a-z]/.test(t)) return sentence(t);
  // "🏬 BUSINESS PROBLEM 1 — Meridian" / "MARKING (100 points)": soften the shouty prefix only
  return t.replace(/^([^A-Za-z0-9]*)([A-Z][A-Z0-9]*(?: [A-Z0-9]+)*)(?=\s*(?:[—–(-]|$))/,(m,pre,cap)=>/[A-Z]{3,}/.test(cap)?pre+sentence(cap):m);
}
function relDue(d){
  const ms=new Date(d)-Date.now(), n=Math.round(Math.abs(ms)/864e5);
  if(ms>0) return n<1?"due today":`${n} day${n>1?"s":""} left`;
  return n<1?"due date passed today":`due date passed ${n} day${n>1?"s":""} ago`;
}
function stuLabel(s){ if(!s) return "Not submitted"; return {submitted:"Awaiting review",reviewed:"Reviewed",returned:"Returned for changes"}[s.status]||s.status; }
function stuBadge(s){
  if(!s) return `<span class="badge closed">Not submitted</span>`;
  const cls={submitted:"submitted",reviewed:"reviewed",returned:"due"}[s.status]||"submitted";
  return `<span class="badge ${cls}">${stuLabel(s)}</span>`;
}
const gradeBand=(pct)=>pct>=85?["Excellent","g-ex"]:pct>=70?["Good","g-good"]:pct>=50?["Satisfactory","g-ok"]:["Needs work","g-low"];

// Splits an assignment brief into titled sections. Understands divider-framed headings,
// "── Part A — … (n questions) ──" part bars, "Group (Q1–8)" labels, numbered questions,
// "• key — description" bullets and indented code.
function briefModel(txt){
  const lines=String(txt||"").replace(/\r/g,"").split("\n");
  const isDiv=(s)=>/^[─━═\-_=]{4,}$/.test((s||"").trim());
  const secs=[{title:"",html:"",n:0}]; let cur=secs[0]; let code=[]; let list=false;
  const flush=()=>{ if(code.length){ cur.html+=`<pre class="rt-code">${esc(code.join("\n"))}</pre>`; code=[]; } };
  const closeList=()=>{ if(list){ cur.html+="</ul>"; list=false; } };
  for(let i=0;i<lines.length;i++){
    const ln=lines[i], t=ln.trim();
    if(/^DUE:/i.test(t)) continue;                       // shown in the page header instead
    if(isDiv(t)){
      flush(); closeList();
      const h=lines[i+1];
      if(h!==undefined && h.trim() && !isDiv(h)){ cur={title:h.trim(),html:"",n:0}; secs.push(cur); i++; if(isDiv(lines[i+1])) i++; }
      continue;
    }
    const part=t.match(/^[─━═=\-]{2,}\s+(.+?)\s+[─━═=\-]{2,}$/);
    if(part){
      flush(); closeList();
      const pm=part[1].match(/^(.*?)\s*\(([^)]*)\)\s*$/);
      cur.html+=`<div class="ab-part"><span>${esc(pm?pm[1]:part[1])}</span>${pm?`<em>${esc(pm[2])}</em>`:""}</div>`;
      continue;
    }
    if(/^(\s{4,}|\t)\S/.test(ln)){ closeList(); code.push(ln.replace(/^(\s{4}|\t)/,"")); continue; }
    flush();
    if(!t){ closeList(); continue; }
    const q=t.match(/^(\d{1,3})[.)]\s+(.+)$/);
    if(q){ closeList(); cur.n++; cur.html+=`<div class="ab-q"><span class="ab-qn">${q[1]}</span><div class="ab-qt">${linkify(q[2])}</div></div>`; continue; }
    const grp=t.match(/^([A-Z][^.:]{1,60}?)\s*\((Q\d+\s*[–-]\s*Q?\d+)\)\s*:?$/);
    if(grp){ closeList(); cur.html+=`<div class="ab-grp">${esc(grp[1])}<span>${esc(grp[2])}</span></div>`; continue; }
    if(/^[A-Z]{4,}\b/.test(t) && t.length<60 && !/[.?]$/.test(t)){ closeList(); cur.html+=`<div class="ab-grp">${esc(niceTitle(t))}</div>`; continue; }
    if(/^[•\-]\s/.test(t)){
      if(!list){ cur.html+=`<ul class="ab-ul">`; list=true; }
      const body=t.replace(/^[•\-]\s+/,"");
      const k=body.match(/^(.{1,42}?)(\s+)[—–]\s+(.+)$/);
      if(k&&k[2].length>1) k[1]+=k[2].slice(1);          // keep meaningful trailing spaces ("Client Name ")
      const mono=k&&(/[_.]/.test(k[1])||/^[a-z]/.test(k[1])||/\s$/.test(k[1]));
      cur.html+=`<li>${k?`<b class="${mono?"is-mono":""}">${esc(k[1])}</b> — ${linkify(k[3])}`:linkify(body)}</li>`;
      continue;
    }
    closeList();
    cur.html+=`<p>${linkify(t)}</p>`;
  }
  flush(); closeList();
  // A section is a question paper only if it holds a real run of numbered items (not a 3-step "how to work").
  for(const s of secs) s.q=s.n>=8?s.n:0;
  return secs.filter(s=>s.title||s.html.trim());
}

function subSteps(sub){
  const st=sub?.status;
  const steps=[
    {l:"Submitted", s:sub?"done":"cur", d:sub?fmtDT(sub.submitted_at):"Not yet"},
    {l:"Trainer review", s:!sub?"todo":st==="submitted"?"cur":"done", d:!sub?"":st==="submitted"?"In the review queue":"Done"},
    {l:st==="returned"?"Returned for changes":"Graded", s:st==="reviewed"?"done":st==="returned"?"warn":"todo",
     d:(st==="reviewed"||st==="returned")&&sub.reviewed_at?fmtDT(sub.reviewed_at):""}
  ];
  return `<ol class="ab-steps">${steps.map(x=>`<li class="is-${x.s}"><span class="ab-dot">${x.s==="done"?I.check:x.s==="warn"?"!":""}</span><div><b>${x.l}</b>${x.d?`<small>${esc(x.d)}</small>`:""}</div></li>`).join("")}</ol>`;
}

function reviewCard(sub,points){
  if(!sub) return "";
  const fb=(sub.feedback||"").trim();
  if(sub.grade==null && !fb) return "";
  const stale=sub.status==="submitted";               // resubmitted after an earlier review
  const pts=Number(points)||100;
  const pct=sub.grade!=null?Math.max(0,Math.min(100,Math.round(sub.grade/pts*100))):null;
  const [band,cls]=pct!=null?gradeBand(pct):["",""];
  return `<div class="card ab-review ${sub.status==="returned"?"is-returned":""}">
    <div class="ab-review__h"><span>${stale?"Previous review":"Trainer review"}</span>${sub.reviewed_at?`<small>${fmtDT(sub.reviewed_at)}</small>`:""}</div>
    ${sub.status==="returned"?`<div class="ab-alert">Returned for changes. Read the feedback, update your work and resubmit.</div>`:""}
    ${stale?`<div class="ab-note">You updated your submission after this review, so it is back in the review queue.</div>`:""}
    ${pct!=null?`<div class="ab-score ${cls}"><div class="ab-score__n"><b>${sub.grade}</b><span>/ ${pts}</span></div>
      <div class="ab-score__band">${band} · ${pct}%</div><div class="ab-bar"><i style="width:${pct}%"></i></div></div>`:""}
    ${fb?`<div class="ab-fb"><div class="ab-fb__l">Feedback</div><div class="ab-fb__t">${linkify(fb).replace(/\n/g,"<br>")}</div></div>`:""}
  </div>`;
}

async function viewAssignment(mount,r){
  const a=await db.assignment(r.id);
  if(!a){ mount.innerHTML=emptyBlock("Assignment not found",""); return; }
  const courses=await db.courses();
  const c=courses.find(x=>x.id===a.course_id);
  const sub=Auth.canManage?null:await db.mySubmission(a.id,Auth.user.id).catch(()=>null);
  const overdue=isPast(a.due_at);
  const closed=!a.is_open;
  const secs=briefModel(a.brief);
  const qTotal=secs.reduce((n,s)=>n+s.q,0);
  const titled=secs.map((s,i)=>({s,i})).filter(x=>x.s.title);

  const hero=`<div class="ab-hero">
    <div class="ab-hero__k">${c?esc(c.title):"General"} · Assignment</div>
    <h1>${esc(a.title)}</h1>
    <div class="ab-facts">
      <div><small>Due</small><b>${fmtDT(a.due_at)}</b><span class="${overdue?"is-late":""}">${relDue(a.due_at)}</span></div>
      <div><small>Points</small><b>${a.points}</b><span>${qTotal?`${qTotal} questions`:"in total"}</span></div>
      <div><small>${Auth.canManage?"Submissions":"Your status"}</small><b>${Auth.canManage?(closed?"Closed":"Open"):esc(stuLabel(sub))}</b>
        <span>${Auth.canManage?(closed?"not accepting work":"accepting work"):(sub?`submitted ${fmtDate(sub.submitted_at)}`:(closed?"submissions closed":"nothing submitted yet"))}</span></div>
    </div></div>`;

  const brief=`<div class="ab-brief">
    ${titled.length>1?`<nav class="ab-toc" aria-label="Sections">${titled.map(x=>`<button type="button" data-jump="${x.i}">${esc(niceTitle(x.s.title))}</button>`).join("")}</nav>`:""}
    ${secs.map((s,i)=>`<section class="card ab-sec" id="ab-sec-${i}">
      ${s.title?`<h2 class="ab-h"><span>${esc(niceTitle(s.title))}</span>${s.q?`<span class="ab-count">${s.q} questions</span>`:""}</h2>`:""}
      <div class="ab-body">${s.html}</div></section>`).join("")}
  </div>`;

  const showForm=!sub && !closed;
  const side=Auth.canManage?"":`<aside class="ab-side">
    ${reviewCard(sub,a.points)}
    <div class="card ab-panel">
      <div class="ab-panel__h">Your submission</div>
      ${subSteps(sub)}
      ${sub?`<div class="ab-mine"><div class="ab-mine__l">Submitted links</div>${linkChips(sub)}
        ${sub.notes?`<p class="ab-mine__n">Your note: ${esc(sub.notes)}</p>`:""}
        ${closed?"":`<button type="button" class="btn btn--ghost btn--sm" data-editsub>${I.edit} ${sub.status==="returned"?"Resubmit":"Update submission"}</button>`}</div>`:""}
      ${closed&&!sub?`<div class="ab-note">This assignment is closed for submissions.</div>`:""}
      <form data-sform class="ab-form" ${showForm?"":"hidden"}>
        <div class="field"><label>Git repository link <span class="hint">GitHub / GitLab URL</span></label>
          <input class="input" name="git" type="url" placeholder="https://github.com/you/ascend-you" value="${esc(sub?.git_url||"")}"/></div>
        <div class="field"><label>Google Drive link <span class="hint">notebook, docs, files</span></label>
          <input class="input" name="drive" type="url" placeholder="https://drive.google.com/…" value="${esc(sub?.drive_url||"")}"/></div>
        <div class="field"><label>Recording link <span class="hint">optional</span></label>
          <input class="input" name="rec" type="url" placeholder="https://…" value="${esc(sub?.recording_url||"")}"/></div>
        <div class="field"><label>Note for the reviewer <span class="hint">optional</span></label>
          <textarea name="notes" placeholder="Anything the reviewer should know…">${esc(sub?.notes||"")}</textarea></div>
        <button class="btn btn--primary" data-submit>${sub?"Save and resubmit":"Submit work"}</button>
        ${sub&&sub.status!=="submitted"?`<p class="ab-hint">Resubmitting sends your work back to the review queue.</p>`:""}
        ${overdue&&!sub?`<p class="ab-hint">The due date has passed. Late work is still accepted while the assignment is open.</p>`:""}
      </form>
    </div>
  </aside>`;

  const managerBlock=Auth.canManage?`
    <div class="section-h" style="margin-top:1.4rem"><h2>Submissions</h2></div>
    <div id="asubs"><div class="spinner"></div></div>
    <div class="between" style="margin-top:1.5rem;padding-top:1rem;border-top:1px solid var(--line)">
      <span class="muted" style="font-size:.85rem">Manage</span>
      <div style="display:flex;gap:.5rem">
        <button class="btn btn--ghost btn--sm" data-edit-a>${I.edit} Edit assignment</button>
        <button class="btn btn--danger btn--sm" data-del-a>${I.trash} Delete</button></div></div>`:"";

  mount.innerHTML=`
    <button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All assignments</button>
    ${hero}
    <div class="ab-layout ${Auth.canManage?"is-wide":""}">${brief}${side}</div>
    ${managerBlock}`;

  $("[data-back]").addEventListener("click",()=>location.hash="#/assignments");
  mount.querySelectorAll("[data-jump]").forEach(b=>b.addEventListener("click",()=>{
    document.getElementById(`ab-sec-${b.dataset.jump}`)?.scrollIntoView({behavior:"smooth",block:"start"});
  }));

  if(Auth.canManage){
    $("[data-edit-a]").addEventListener("click",()=>editAssignment(a));
    $("[data-del-a]").addEventListener("click",()=>confirmModal("Delete this assignment and its submissions?",async()=>{await db.remove("assignments",a.id);toast("Assignment deleted");location.hash="#/assignments";}));
    const [subs,people]=await Promise.all([db.submissionsFor(a.id),db.people().catch(()=>[])]);
    const pmap=Object.fromEntries(people.map(p=>[p.id,p]));
    const pending=subs.filter(s=>s.status==="submitted").length;
    const graded=subs.filter(s=>s.grade!=null);
    const avg=graded.length?Math.round(graded.reduce((n,s)=>n+Number(s.grade),0)/graded.length):null;
    const order={submitted:0,returned:1,reviewed:2};
    subs.sort((x,y)=>(order[x.status]??0)-(order[y.status]??0)||new Date(x.submitted_at)-new Date(y.submitted_at));
    $("#asubs").innerHTML=subs.length?`
      <div class="ab-stats">
        <div><b>${subs.length}</b><span>Submitted</span></div>
        <div><b>${pending}</b><span>Awaiting review</span></div>
        <div><b>${subs.length-pending}</b><span>Reviewed or returned</span></div>
        <div><b>${avg??"—"}</b><span>Average grade${avg!=null?` / ${a.points}`:""}</span></div>
      </div>
      <div class="tablewrap"><table>
      <thead><tr><th>Member</th><th>Links</th><th>Submitted</th><th>Status</th><th>Grade</th><th>Feedback</th><th></th></tr></thead>
      <tbody>${subs.map(s=>{const p=pmap[s.user_id]||{};return `<tr>
        <td class="who">${esc(p.full_name||s.user_id)}</td>
        <td>${linkChips(s)}</td>
        <td>${fmtDate(s.submitted_at)}</td><td>${statusBadge({status:s.status})}</td>
        <td>${s.grade!=null?`<b>${s.grade}</b><span class="muted"> / ${a.points}</span>`:"—"}</td>
        <td><div class="fb-snip">${s.feedback?esc(s.feedback):"<span class='muted'>—</span>"}</div></td>
        <td style="text-align:right"><button class="btn btn--ghost btn--sm" data-rev="${s.id}">${s.status==="submitted"?"Review":"Edit review"}</button></td></tr>`;}).join("")}</tbody>
    </table></div>`:emptyBlock("No submissions yet","No one has submitted this assignment.",I.inbox);
    $("#asubs").querySelectorAll("[data-rev]").forEach(b=>b.addEventListener("click",()=>reviewSubmission(subs.find(s=>s.id===b.dataset.rev),pmap,()=>render(),a.points)));
  } else {
    $("[data-editsub]")?.addEventListener("click",(e)=>{
      const f=$("[data-sform]"); f.hidden=false; e.currentTarget.hidden=true; f.elements.git.focus();
    });
    $("[data-submit]").addEventListener("click", async (e)=>{
      e.preventDefault();
      const f=$("[data-sform]");
      const git=f.elements.git.value.trim(), drive=f.elements.drive.value.trim(), rec=f.elements.rec.value.trim();
      if(!git && !drive && !rec){ toast("Add at least one link (Git, Drive or recording)","err"); f.elements.git.focus(); return; }
      for(const v of [git,drive,rec]){ if(v && !isURL(v)){ toast("One of the links isn't a valid URL","err"); return; } }
      const btn=$("[data-submit]"); btn.disabled=true; btn.textContent="Submitting…";
      try{ await db.submit({assignment_id:a.id,user_id:Auth.user.id,git_url:git,drive_url:drive,recording_url:rec,notes:f.elements.notes.value.trim()}); toast("Submission saved"); render(); }
      catch(err){ toast(err.message||"Couldn't submit","err"); btn.disabled=false; btn.textContent=sub?"Save and resubmit":"Submit work"; }
    });
  }
}

async function viewMySubmissions(mount){
  const [subs,assignments]=await Promise.all([db.mySubmissions(Auth.user.id),db.assignments()]);
  const byId=Object.fromEntries(assignments.map(a=>[a.id,a]));
  mount.innerHTML=`
    <div class="page-h"><div><h1>My submissions</h1><p>Every assignment you've turned in, its status, grade and trainer feedback.</p></div></div>
    ${subs.length?`<div class="tablewrap"><table>
      <thead><tr><th>Assignment</th><th>Submitted</th><th>Status</th><th>Grade</th><th>Feedback</th><th></th></tr></thead>
      <tbody>${subs.map(s=>{const a=byId[s.assignment_id]||{};return `<tr data-open="${s.assignment_id}" style="cursor:pointer">
        <td class="who">${esc(a.title||"—")}</td>
        <td>${fmtDate(s.submitted_at)}</td>
        <td>${stuBadge(s)}</td>
        <td>${s.grade!=null?`<b>${s.grade}</b><span class="muted"> / ${a.points||100}</span>`:"—"}</td>
        <td><div class="fb-snip">${s.feedback?esc(s.feedback):"<span class='muted'>Not reviewed yet</span>"}</div></td>
        <td style="text-align:right"><span class="btn btn--ghost btn--sm">Open ${I.chev}</span></td></tr>`;}).join("")}</tbody>
    </table></div>`:emptyBlock("Nothing submitted yet","Head to Assignments to turn in your first piece of work.",I.inbox)}`;
  mount.querySelectorAll("[data-open]").forEach(el=>el.addEventListener("click",()=>location.hash=`#/assignment/${el.dataset.open}`));
}

/* =============================================================== QUIZZES
   Two kinds of quiz share the quizzes / quiz_questions tables:
   · Practice quiz — gamified: one question at a time, instant feedback,
     streaks, points, stars, XP/levels/badges and a best-score board.
   · Live contest (is_contest) — open only between opens_at and closes_at,
     questions served by contest_start() without answers, marked on the
     server by contest_submit(), one attempt each, ranked leaderboard
     (score, then time taken). Answers become readable after closes_at.
   ===================================================================== */

/* ---- timers that must die when the route changes ---- */
const QTimers = {
  ids:[],
  every(fn,ms){ const id=setInterval(fn,ms); this.ids.push(id); return id; },
  later(fn,ms){ const id=setTimeout(fn,ms); this.ids.push(id); return id; },
  clear(){ this.ids.forEach(id=>{ clearInterval(id); clearTimeout(id); }); this.ids=[]; },
};

/* ---- small helpers ---- */
function qfmt(text){
  // escape, then: lines indented 4 spaces → code block, `x` → inline code
  const lines=String(text||"").split("\n");
  let html="", code=[];
  const flush=()=>{ if(code.length){ html+=`<pre class="qpre">${code.map(esc).join("\n")}</pre>`; code=[]; } };
  lines.forEach((ln,i)=>{
    if(/^ {4}/.test(ln)){ code.push(ln.slice(4)); return; }
    flush();
    const t=esc(ln).replace(/`([^`]+)`/g,'<code class="qcode">$1</code>');
    html+=(html&&!html.endsWith("</pre>")?"<br>":"")+t;
  });
  flush();
  return html;
}
function contestState(q, now=Date.now()){
  if(!q.is_contest) return "practice";
  if(q.opens_at && now < new Date(q.opens_at).getTime()) return "upcoming";
  if(q.closes_at && now >= new Date(q.closes_at).getTime()) return "ended";
  return "live";
}
function fmtClock(ms){
  ms=Math.max(0,ms); const s=Math.floor(ms/1000);
  const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), ss=s%60;
  const p=n=>String(n).padStart(2,"0");
  return h?`${h}:${p(m)}:${p(ss)}`:`${p(m)}:${p(ss)}`;
}
function fmtSecs(s){ if(s==null) return "—"; s=Math.round(s); return `${Math.floor(s/60)}m ${String(s%60).padStart(2,"0")}s`; }
function fmtTime(v){ return new Date(v).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"}); }
function starsFor(pct){ return pct>=100?3:pct>=75?2:pct>=50?1:0; }
function starRow(n){ return [0,1,2].map(i=>`<span class="qstar ${i<n?"on":""}">★</span>`).join(""); }
function confetti(){
  const box=document.createElement("div"); box.className="confetti";
  const cols=["#f2661f","#5a2f9e","#0f7d8c","#152a63","#f5b301","#e2372a"];
  for(let i=0;i<90;i++){
    const s=document.createElement("i");
    s.style.left=Math.random()*100+"vw";
    s.style.background=cols[i%cols.length];
    s.style.animationDelay=(Math.random()*0.6)+"s";
    s.style.animationDuration=(2.2+Math.random()*1.6)+"s";
    s.style.transform=`rotate(${Math.random()*360}deg)`;
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(()=>box.remove(),4500);
}

/* ---- XP, levels & badges (computed from the learner's own attempts) ---- */
const LEVELS=[
  {xp:0,name:"Rookie"},{xp:150,name:"Explorer"},{xp:400,name:"Analyst"},
  {xp:800,name:"Data Wrangler"},{xp:1400,name:"Model Builder"},{xp:2200,name:"ML Ninja"},{xp:3200,name:"Grandmaster"},
];
function computeXP(attempts, quizzes){
  const qmap=Object.fromEntries(quizzes.map(q=>[q.id,q]));
  const best={};
  for(const a of attempts){ if(!best[a.quiz_id]||a.pct>best[a.quiz_id].pct) best[a.quiz_id]=a; }
  let xp=0;
  const bestList=Object.values(best);
  for(const b of bestList){
    xp+= (b.score||0)*10;              // 10 XP per correct answer (best run)
    if(b.passed) xp+=50;                // pass bonus
    if(b.pct===100) xp+=50;             // perfect bonus
    if(qmap[b.quiz_id]?.is_contest) xp+=50; // turned up for a contest
  }
  xp+= Math.max(0, attempts.filter(a=>!qmap[a.quiz_id]?.is_contest).length - bestList.length)*5; // practice-makes-perfect
  let li=0; LEVELS.forEach((l,i)=>{ if(xp>=l.xp) li=i; });
  const cur=LEVELS[li], next=LEVELS[li+1];
  const badges=[];
  if(attempts.length) badges.push({ic:"🎯",t:"First steps",d:"Finished your first quiz"});
  if(bestList.some(b=>b.pct===100)) badges.push({ic:"💯",t:"Perfectionist",d:"Scored 100% on a quiz"});
  if(bestList.filter(b=>b.passed).length>=3) badges.push({ic:"🏅",t:"Hat-trick",d:"Passed three quizzes"});
  if(bestList.some(b=>qmap[b.quiz_id]?.is_contest)) badges.push({ic:"⚔️",t:"Contender",d:"Took part in a live contest"});
  const qc=bestList.filter(b=>qmap[b.quiz_id]?.quest_day!=null && b.passed).length;
  const qTotal=quizzes.filter(q=>q.quest_day!=null).length;
  if(qc>=1) badges.push({ic:"🗺️",t:"Explorer",d:"Cleared your first daily quest"});
  if(qc>=5) badges.push({ic:"🔥",t:"On a roll",d:"Cleared five daily quests"});
  if(qTotal && qc>=qTotal) badges.push({ic:"👑",t:"Quest master",d:"Cleared every daily quest"});
  if(attempts.filter(a=>!qmap[a.quiz_id]?.is_contest).length>=10) badges.push({ic:"🔁",t:"Grinder",d:"Ten practice runs"});
  return {xp, level:li+1, name:cur.name, next, pctToNext: next? Math.round((xp-cur.xp)/(next.xp-cur.xp)*100):100, badges};
}

/* ---------------------------------------------------------------- list */
async function viewQuizzes(mount){
  const [quizzes,courses,attempts]=await Promise.all([db.quizzes(),db.courses(),db.myAttempts(Auth.user.id).catch(()=>[])]);
  const cmap=Object.fromEntries(courses.map(c=>[c.id,c]));
  const best={};
  for(const at of attempts){ if(!best[at.quiz_id]||at.pct>best[at.quiz_id].pct) best[at.quiz_id]=at; }
  const contests=quizzes.filter(q=>q.is_contest).sort((a,b)=>new Date(a.opens_at||0)-new Date(b.opens_at||0));
  const activeC=contests.filter(q=>contestState(q)!=="ended");
  const pastC=contests.filter(q=>contestState(q)==="ended").reverse();
  const practice=quizzes.filter(q=>!q.is_contest && q.quest_day==null);
  const me=computeXP(attempts,quizzes);

  const contestCard=(q)=>{
    const st=contestState(q); const mine=best[q.id];
    const pill= st==="live"?`<span class="cpill cpill--live"><i></i>LIVE</span>`: st==="upcoming"?`<span class="cpill cpill--soon">UPCOMING</span>`:`<span class="cpill cpill--done">ENDED</span>`;
    const timer= st==="live"?`Ends in <b data-cd="${q.closes_at}">${fmtClock(new Date(q.closes_at)-Date.now())}</b>`
               : st==="upcoming"?`Starts in <b data-cd="${q.opens_at}">${fmtClock(new Date(q.opens_at)-Date.now())}</b>`
               : `Ended ${fmtDT(q.closes_at)}`;
    const cta= Auth.canManage?"Manage":
      mine?"View result" : st==="live"?"Enter contest" : st==="upcoming"?"Details":"View leaderboard";
    return `<button class="contest ${st==="live"?"contest--live":""}" data-open-quiz="${q.id}">
      <div class="contest__top">${pill}<span class="contest__when">${fmtDate(q.opens_at)} · ${q.opens_at?fmtTime(q.opens_at):""}${q.closes_at?" – "+(q.opens_at&&fmtDate(q.opens_at)!==fmtDate(q.closes_at)?fmtDate(q.closes_at)+" · ":"")+fmtTime(q.closes_at):""}</span></div>
      <h3>⚔️ ${esc(q.title)}</h3>
      <p>${esc(q.description||"")}</p>
      <div class="contest__foot">${q.duration_mins?`<span class="contest__dur">⏱️ ${q.duration_mins}-min test</span>`:""}<span>${timer}</span>
        ${mine?`<span class="contest__mine">Your score: <b>${mine.score}/${mine.total}</b></span>`:""}
        <span class="btn btn--primary btn--sm">${cta} ${I.chev}</span></div>
    </button>`;
  };

  mount.innerHTML=`
    <div class="page-h"><div><h1>Quizzes &amp; contests</h1><p>Practice at your own pace, earn XP — and test yourself against everyone in live contests.</p></div>
      ${Auth.canManage?`<button class="btn btn--primary" data-add>${I.plus} New quiz / contest</button>`:""}</div>

    ${!Auth.canManage?`<div class="xpbar">
      <div class="xpbar__lvl"><div class="xpbar__badge">L${me.level}</div><div><b>${esc(me.name)}</b><span>${me.xp} XP${me.next?` · ${me.next.xp-me.xp} XP to ${esc(me.next.name)}`:" · max level"}</span></div></div>
      <div class="xpbar__track"><div style="width:${me.pctToNext}%"></div></div>
      <div class="xpbar__badges">${me.badges.length?me.badges.map(b=>`<span class="bdg" title="${esc(b.d)}">${b.ic} ${esc(b.t)}</span>`).join(""):`<span class="muted" style="font-size:.85rem">Finish a quiz to earn your first badge</span>`}</div>
    </div>`:""}

    ${activeC.length?`<div class="section-h"><h2>Live &amp; upcoming contests</h2><span class="count">${activeC.length}</span></div>
      <div class="stack" style="margin-bottom:1.6rem">${activeC.map(contestCard).join("")}</div>`:""}

    ${contests.length?`<a class="cbanner" href="#/leaderboard" style="text-decoration:none;margin-bottom:1.6rem">
      <span style="font-size:1.4rem">🏆</span><span class="cbanner__t">Leaderboard</span>
      <span class="cbanner__w">Overall standings across all ${contests.length} contest${contests.length>1?"s":""} · results of each contest</span>
      <span class="btn btn--primary btn--sm">Open ${I.chev}</span></a>`:""}

    ${questSectionHTML(quizzes,attempts)}

    <div class="section-h"><h2>Practice quizzes</h2><span class="count">${practice.length}</span></div>
    <div class="grid">${practice.map(q=>{
      const c=cmap[q.course_id]; const b=best[q.id]; const st=b?starsFor(b.pct):0;
      return `<button class="course qcard" data-open-quiz="${q.id}" data-accent="violet">
        <div class="course__band qcard__band"><span class="qcard__stars">${starRow(st)}</span></div>
        <div class="course__body">
          <h3>${esc(q.title)}</h3>
          <p>${esc(q.description||"")}</p>
          <div class="course__meta">
            <span>${I.book}${c?esc(c.title):"General"}</span>
            ${b?`<span>${b.passed?I.check:I.clock} Best ${b.pct}%</span>`:`<span>${I.play} ${Auth.canManage?"Manage":"Play"}</span>`}
          </div>
        </div></button>`;
    }).join("")||emptyBlock("No practice quizzes yet","Trainers can add practice quizzes here.",I.quiz)}</div>

    ${pastC.length?`<div class="section-h" style="margin-top:1.6rem"><h2>Past contests</h2><span class="count">${pastC.length}</span></div>
      <div class="stack">${pastC.map(contestCard).join("")}</div>`:""}`;

  mount.querySelectorAll("[data-open-quiz]").forEach(el=>el.addEventListener("click",()=>location.hash=`#/quiz/${el.dataset.openQuiz}`));
  $("[data-add]")?.addEventListener("click",()=>editQuiz(null));
  // live countdowns; re-render when a contest opens or closes
  const tick=()=>{
    let flip=false;
    mount.querySelectorAll("[data-cd]").forEach(el=>{ const ms=new Date(el.dataset.cd)-Date.now(); if(ms<=0) flip=true; el.textContent=fmtClock(ms); });
    if(flip){ QTimers.clear(); render(); }
  };
  if(mount.querySelector("[data-cd]")) QTimers.every(tick,1000);
}
/* ---------------------------------------------------------- daily quests */
function questSectionHTML(quizzes,attempts){
  const quests=quizzes.filter(q=>q.quest_day!=null).sort((a,b)=>a.quest_day-b.quest_day);
  if(!quests.length) return "";
  const best={}, tries={};
  for(const a of attempts){ tries[a.quiz_id]=(tries[a.quiz_id]||0)+1; if(!best[a.quiz_id]||a.pct>best[a.quiz_id].pct) best[a.quiz_id]=a; }
  const now=Date.now();
  const stateOf=q=> q.opens_at && new Date(q.opens_at)>now ? "locked" : best[q.id]?.passed ? "cleared" : best[q.id] ? "tried" : "open";
  const cleared=quests.filter(q=>stateOf(q)==="cleared").length;
  const opened=quests.filter(q=>stateOf(q)!=="locked").length;
  const nextLocked=quests.find(q=>stateOf(q)==="locked");
  const icon={locked:"🔒",open:"✨",tried:"🔁",cleared:"✅"};
  const label={locked:"Locked",open:"Open",tried:"Try again",cleared:"Cleared"};
  const card=q=>{
    const st=stateOf(q), b=best[q.id];
    const sub= st==="locked" ? `Unlocks ${fmtDT(q.opens_at)}`
      : b ? `Best ${b.pct}% · ${tries[q.id]} attempt${tries[q.id]>1?"s":""}` : `10 questions · pass mark ${q.pass_pct||60}%`;
    return `<div class="quest quest--${st}">
      <div class="quest__ic">${icon[st]}</div>
      <div class="quest__main">
        <div class="quest__tag quest__tag--${st}">${label[st]}</div>
        <h3>${esc(q.title)}</h3>
        <div class="quest__sub">${sub}${st==="locked"&&q===nextLocked?` · <b data-cd="${q.opens_at}">${fmtClock(new Date(q.opens_at)-now)}</b>`:""}</div>
      </div>
      <div class="quest__act">
        ${st==="locked"&&!Auth.canManage?"":`${q.note_id?`<a class="btn btn--ghost btn--sm" href="#/note/${q.note_id}">${I.note} Read the note</a>`:""}
        <a class="btn btn--primary btn--sm" href="#/quiz/${q.id}">${Auth.canManage?"Manage":st==="cleared"?"Play again":st==="tried"?"Retry":"Start quest"} ${I.chev}</a>`}
      </div></div>`;
  };
  return `<div class="section-h"><h2>Daily quests</h2><span class="count">${quests.length}</span></div>
    <p class="muted" style="margin:-.4rem 0 .8rem;font-size:.9rem">A new topic unlocks every morning. Read the faculty note, then clear its 10-question quest.</p>
    <div class="qprog card card--pad">
      <div class="qprog__top"><b>${cleared} of ${quests.length} cleared</b><span class="muted">${opened} unlocked${nextLocked?` · next unlocks ${fmtDT(nextLocked.opens_at)}`:""}</span></div>
      <div class="qprog__track"><div style="width:${Math.round(cleared/quests.length*100)}%"></div></div>
    </div>
    <div class="questlist" style="margin-bottom:1.6rem">${quests.map(card).join("")}</div>`;
}

function quizRow(q){
  return `<div class="rowc" data-open-quiz="${q.id}" style="cursor:pointer">
    <div class="rowc__ic">${I.quiz}</div>
    <div class="rowc__main"><h4>${esc(q.title)}</h4><div class="sub"><span>${esc(q.description||"")}</span></div></div>
    <div class="rowc__act"><span style="color:var(--muted-2)">${I.chev}</span></div></div>`;
}

/* ---------------------------------------------------------- one quiz */
async function viewQuiz(mount,r){
  const q=await db.quiz(r.id);
  if(!q){ mount.innerHTML=emptyBlock("Quiz not found",""); return; }
  if(Auth.canManage) return manageQuiz(mount,q);
  if(q.is_contest) return contestFlow(mount,q);
  if(q.quest_day!=null && q.opens_at && new Date(q.opens_at)>Date.now()){
    mount.innerHTML=`<button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All quizzes</button>
      <div class="empty">${I.lock||I.clock}<h3>🔒 ${esc(q.title)}</h3><p>This quest unlocks on ${fmtDT(q.opens_at)}.</p></div>`;
    $("[data-back]").addEventListener("click",()=>location.hash="#/quizzes"); return;
  }
  const questions=await db.quizQuestions(q.id);
  runPractice(mount,q,questions);
}

/* ---- manager view ---- */
async function manageQuiz(mount,q){
  const questions=await db.quizQuestions(q.id);
  const st=contestState(q);
  mount.innerHTML=`
    <button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All quizzes</button>
    <div class="page-h"><div><h1>${q.is_contest?"⚔️ ":""}${esc(q.title)}</h1>
      <p>${esc(q.description||"")}${q.is_contest
        ?` · <b>Live contest</b> ${fmtDT(q.opens_at)} – ${q.closes_at?fmtTime(q.closes_at):"?"}${q.duration_mins?` · ${q.duration_mins} min each`:""} · <span class="cpill cpill--${st==="live"?"live":st==="upcoming"?"soon":"done"}">${st==="live"?"<i></i>":""}${st.toUpperCase()}</span>`
        :` · Practice · pass mark ${q.pass_pct}%`}</p></div>
      <div style="display:flex;gap:.5rem">
        <button class="btn btn--ghost btn--sm" data-edit-quiz>${I.edit} Edit</button>
        <button class="btn btn--danger btn--sm" data-del-quiz>${I.trash}</button></div></div>
    ${q.is_contest?`<div class="section-h"><h2>Leaderboard</h2><span class="muted" style="font-size:.8rem;margin-left:.5rem" data-lb-note></span></div>
      <div data-lb class="card card--pad" style="margin-bottom:1.4rem"><div class="spinner"></div></div>`:""}
    <div class="section-h"><h2>Questions</h2><span class="count">${questions.length}</span>
      <button class="btn btn--primary btn--sm" style="margin-left:auto" data-add-q>${I.plus} Add question</button></div>
    <div class="stack">${questions.map((qq,i)=>`
      <div class="card card--pad">
        <div class="between" style="align-items:flex-start">
          <div style="min-width:0"><b>Q${i+1}.</b> ${qfmt(qq.prompt)}</div>
          <div style="display:flex;gap:.3rem;flex:none">
            <button class="btn btn--ghost btn--sm" data-edit-q="${qq.id}">${I.edit}</button>
            <button class="btn btn--danger btn--sm" data-del-q="${qq.id}">${I.trash}</button></div>
        </div>
        <ol style="margin:.7rem 0 0;padding-left:1.2rem" class="muted">${(qq.options||[]).map((o,oi)=>`<li style="${oi===qq.correct_index?"color:var(--teal);font-weight:600":""}">${qfmt(o)}${oi===qq.correct_index?" ✓":""}</li>`).join("")}</ol>
        ${qq.explanation?`<p class="muted" style="font-size:.85rem;margin:.6rem 0 0"><b>Why:</b> ${qfmt(qq.explanation)}</p>`:""}
      </div>`).join("")||`<p class="muted">No questions yet — add the first one.</p>`}</div>`;
  $("[data-back]").addEventListener("click",()=>location.hash="#/quizzes");
  $("[data-edit-quiz]").addEventListener("click",()=>editQuiz(q));
  $("[data-del-quiz]").addEventListener("click",()=>confirmModal("Delete this quiz, its questions and all attempts?",async()=>{await db.remove("quizzes",q.id);toast("Quiz deleted");location.hash="#/quizzes";}));
  $("[data-add-q]").addEventListener("click",()=>editQuestion(q.id,null,questions.length));
  mount.querySelectorAll("[data-edit-q]").forEach(b=>b.addEventListener("click",()=>editQuestion(q.id,questions.find(x=>x.id===b.dataset.editQ),questions.length)));
  mount.querySelectorAll("[data-del-q]").forEach(b=>b.addEventListener("click",()=>confirmModal("Delete this question?",async()=>{await db.remove("quiz_questions",b.dataset.delQ);toast("Question deleted");render();})));
  if(q.is_contest){
    const box=$("[data-lb]");
    const load=async()=>{ try{ const rows=await db.contestBoard(q.id); box.innerHTML=boardHTML(rows,{contest:true}); const n=$("[data-lb-note]"); if(n) n.textContent=`${rows.length} submitted · updated ${new Date().toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit",second:"2-digit"})}`; }catch(e){ box.innerHTML=`<p class="muted">${esc(e.message)}</p>`; } };
    await load();
    if(st!=="ended") QTimers.every(load,15000);
  }
}

/* ---- leaderboard table ---- */
function boardHTML(rows,{contest=false,overall=false,limit=50}={}){
  if(overall) contest=true;
  if(!rows.length) return `<p class="muted" style="margin:0">No entries yet — be the first on the board.</p>`;
  const medal=r=>r===1?"🥇":r===2?"🥈":r===3?"🥉":`<span class="lb__n">${r}</span>`;
  const top=rows.filter(r=>r.rank<=3).slice(0,3);
  const podium = top.length>=1 ? `<div class="podium">${[1,0,2].map(i=>top[i]?`
      <div class="podium__col podium__col--${top[i].rank}">
        <div class="podium__name">${esc(firstName(top[i].full_name)||"—")}</div>
        <div class="podium__score">${contest?`${top[i].score}/${top[i].total}`:`${top[i].best_pct}%`}</div>
        <div class="podium__block">${medal(top[i].rank)}</div>
      </div>`:"<div class='podium__col podium__col--empty'></div>").join("")}</div>`:"";
  return `${podium}<table class="lb"><thead><tr><th>#</th><th>Name</th>${overall?`<th style="text-align:right">Contests</th>`:""}<th style="text-align:right">${overall?"Total score":contest?"Score":"Best"}</th><th style="text-align:right">${overall?"Total time":contest?"Time":"Runs"}</th></tr></thead><tbody>
    ${rows.slice(0,limit).map(r=>`<tr class="${r.user_id===Auth.user.id?"lb__me":""}">
      <td>${medal(r.rank)}</td><td>${esc(r.full_name||"—")}${r.user_id===Auth.user.id?` <span class="lb__you">you</span>`:""}</td>
      ${overall?`<td style="text-align:right" class="muted">${r.contests}</td>`:""}<td style="text-align:right"><b>${contest?`${r.score}/${r.total}`:`${r.best_pct}%`}</b></td>
      <td style="text-align:right" class="muted">${contest?fmtSecs(r.seconds_taken):r.attempts}</td></tr>`).join("")}
    </tbody></table>
    ${rows.length>limit?`<p class="muted" style="font-size:.8rem;margin:.5rem 0 0">…and ${rows.length-limit} more</p>`:""}`;
}

/* =========================================================== PRACTICE */
function runPractice(mount,q,questions){
  const back=()=>location.hash="#/quizzes";
  if(!questions.length){ mount.innerHTML=`<button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All quizzes</button>${emptyBlock("No questions yet","This quiz has no questions to answer.",I.quiz)}`; $("[data-back]").addEventListener("click",back); return; }
  const SPEED=30; // seconds for a full speed bonus window
  let idx=0, points=0, streak=0, bestStreak=0, correct=0, qStart=0;
  const answers=new Array(questions.length).fill(null);

  const intro=()=>{
    QTimers.clear();
    mount.innerHTML=`
      <button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All quizzes</button>
      <div class="qplay qintro">
        <div class="qintro__ic">🎮</div>
        <h1>${esc(q.title)}</h1>
        <p class="muted">${esc(q.description||"")}</p>
        <div class="qintro__rules">
          <div><b>${questions.length}</b><span>questions</span></div>
          <div><b>100</b><span>points each</span></div>
          <div><b>+50</b><span>speed bonus</span></div>
          <div><b>🔥 ×1.5</b><span>streak boost</span></div>
        </div>
        <p class="muted" style="font-size:.85rem">Answer fast for a speed bonus. Keep a streak going to multiply your points. You'll see the right answer straight after each question.</p>
        <button class="btn btn--primary" data-go style="min-width:200px">Start ▶</button>
      </div>`;
    $("[data-back]").addEventListener("click",back);
    $("[data-go]").addEventListener("click",()=>{ idx=0;points=0;streak=0;bestStreak=0;correct=0;answers.fill(null); paintQ(); });
  };

  const paintQ=()=>{
    QTimers.clear();
    const qq=questions[idx]; qStart=Date.now();
    mount.innerHTML=`
      <div class="qhud">
        <button class="btn btn--ghost btn--sm" data-quit>${I.back} Quit</button>
        <div class="qhud__prog"><div style="width:${idx/questions.length*100}%"></div></div>
        <div class="qhud__stat">Q <b>${idx+1}</b>/${questions.length}</div>
        <div class="qhud__stat ${streak>=2?"hot":""}" data-streakbox>🔥 <b data-streak>${streak}</b></div>
        <div class="qhud__stat">⭐ <b data-pts>${points}</b></div>
      </div>
      <div class="qplay">
        <div class="qspeed"><div data-speed></div></div>
        <div class="qprompt">${qfmt(qq.prompt)}</div>
        <div class="qopts qopts--big">${(qq.options||[]).map((o,oi)=>`
          <button class="qopt qopt--btn" data-opt="${oi}"><span class="qkey">${"ABCDEFGH"[oi]}</span><span>${qfmt(o)}</span></button>`).join("")}</div>
        <div data-fb></div>
      </div>`;
    $("[data-quit]").addEventListener("click",()=>{ QTimers.clear(); intro(); });
    const bar=$("[data-speed]");
    QTimers.every(()=>{ const left=Math.max(0,1-(Date.now()-qStart)/1000/SPEED); if(bar) bar.style.width=(left*100)+"%"; },100);
    mount.querySelectorAll("[data-opt]").forEach(b=>b.addEventListener("click",()=>choose(Number(b.dataset.opt))));
    onKey=(e)=>{ const k=e.key.toUpperCase(); const i="ABCDEFGH".indexOf(k); if(i>=0 && i<(qq.options||[]).length && answers[idx]===null) choose(i); else if((e.key==="Enter"||e.key===" ") && answers[idx]!==null){ e.preventDefault(); $("[data-next]")?.click(); } };
  };

  const choose=(oi)=>{
    if(answers[idx]!==null) return;
    QTimers.clear();
    const qq=questions[idx]; answers[idx]=oi;
    const secs=(Date.now()-qStart)/1000;
    const ok=oi===qq.correct_index;
    let gained=0;
    if(ok){
      correct++; streak++; bestStreak=Math.max(bestStreak,streak);
      const speed=Math.round(Math.max(0,1-secs/SPEED)*50);
      const mult=Math.min(1.5,1+0.1*(streak-1));
      gained=Math.round((100+speed)*mult); points+=gained;
    } else streak=0;
    mount.querySelectorAll("[data-opt]").forEach(b=>{
      const i=Number(b.dataset.opt); b.disabled=true;
      if(i===qq.correct_index) b.classList.add("right"); else if(i===oi) b.classList.add("wrong","shake");
    });
    $("[data-pts]").textContent=points;
    $("[data-streak]").textContent=streak; $("[data-streakbox]").classList.toggle("hot",streak>=2);
    const last=idx===questions.length-1;
    $("[data-fb]").innerHTML=`
      <div class="qfb ${ok?"qfb--ok":"qfb--no"}">
        <div class="qfb__h">${ok?`✅ Correct! <span class="qfb__gain">+${gained}</span>${streak>=2?` <span class="qfb__streak">🔥 ${streak} in a row</span>`:""}`:"❌ Not quite"}</div>
        ${qq.explanation?`<div class="qfb__why">${qfmt(qq.explanation)}</div>`:""}
        <button class="btn btn--primary" data-next>${last?"See my results 🏁":"Next question →"}</button>
      </div>`;
    $("[data-next]").addEventListener("click",()=>{ if(last) finish(); else { idx++; paintQ(); } });
    $("[data-next]").focus();
  };

  const finish=async()=>{
    QTimers.clear(); onKey=null;
    let score=0; questions.forEach((qq,i)=>{ if(answers[i]===qq.correct_index) score+=(qq.points||1); });
    const total=questions.reduce((s,qq)=>s+(qq.points||1),0);
    const pct=Math.round(score/total*100); const passed=pct>=(q.pass_pct||60);
    const before=await db.myAttempts(Auth.user.id).catch(()=>[]);
    const prevBest=Math.max(-1,...before.filter(a=>a.quiz_id===q.id).map(a=>a.pct));
    try{ await db.saveAttempt({quiz_id:q.id,user_id:Auth.user.id,score,total,pct,passed,answers,submitted_at:new Date().toISOString()}); }catch(err){ toast("Couldn't save your score: "+(err.message||err),"err"); }
    const st=starsFor(pct);
    const msg= pct===100?"Flawless! 🏆": pct>=75?"Great run! 🎉": passed?"Passed — nice work 👍":"Keep going — you'll get there 💪";
    mount.innerHTML=`
      <button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All quizzes</button>
      <div class="hero qres">
        <div class="kicker">${esc(q.title)}</div>
        <div class="qres__stars">${starRow(st)}</div>
        <h2>${pct}% <span class="qres__pts">· ${points} pts</span></h2>
        <p>${msg} ${score} of ${total} correct · best streak 🔥 ${bestStreak}${prevBest>=0&&pct>prevBest?` · <b>New personal best!</b>`:""}</p>
        <div style="display:flex;gap:.6rem;margin-top:1rem;flex-wrap:wrap">
          <button class="btn btn--primary" data-retry>Play again ↻</button>
          <a class="btn btn--ghost qres__ghost" href="#/quizzes">More quizzes</a></div>
      </div>
      <div class="qres__grid">
        <div><div class="section-h"><h2>🏆 Top scores</h2></div><div class="card card--pad" data-lb><div class="spinner"></div></div></div>
        <div><div class="section-h"><h2>Review answers</h2></div>
          <div class="stack">${questions.map((qq,i)=>{
            const ok=answers[i]===qq.correct_index;
            return `<div class="card card--pad">
              <div style="font-weight:600;margin-bottom:.5rem">${ok?`<span class="teal">${I.check}</span>`:`<span class="flame">${I.alert}</span>`} Q${i+1}. ${qfmt(qq.prompt)}</div>
              <div class="qopts">${(qq.options||[]).map((o,oi)=>{
                let cls=""; if(oi===qq.correct_index) cls="right"; else if(oi===answers[i]) cls="wrong";
                return `<div class="qopt review ${cls}"><span>${qfmt(o)}</span>${oi===qq.correct_index?`<b class="teal">correct</b>`:(oi===answers[i]?`<b class="flame">your answer</b>`:"")}</div>`;
              }).join("")}</div>
              ${qq.explanation?`<p class="muted" style="font-size:.85rem;margin:.6rem 0 0"><b>Why:</b> ${qfmt(qq.explanation)}</p>`:""}
            </div>`;}).join("")}</div></div>
      </div>`;
    if(pct>=75) confetti();
    $("[data-back]").addEventListener("click",back);
    $("[data-retry]").addEventListener("click",intro);
    db.practiceBoard(q.id).then(rows=>{ const b=$("[data-lb]"); if(b) b.innerHTML=boardHTML(rows,{limit:10}); }).catch(e=>{ const b=$("[data-lb]"); if(b) b.innerHTML=`<p class="muted">${esc(e.message)}</p>`; });
  };

  intro();
}
// one keyboard handler for the active practice screen
let onKey=null;
document.addEventListener("keydown",e=>{ if(onKey && !e.target.closest("input,textarea,select")) onKey(e); });
window.addEventListener("hashchange",()=>{ onKey=null; });

/* ============================================================ CONTEST */
async function contestFlow(mount,q){
  QTimers.clear();
  const back=`<button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All quizzes</button>`;
  const wireBack=()=>$("[data-back]")?.addEventListener("click",()=>location.hash="#/quizzes");
  const mine=(await db.myAttempts(Auth.user.id).catch(()=>[])).find(a=>a.quiz_id===q.id);
  const st=contestState(q);
  if(mine) return contestResult(mount,q,mine);

  if(st==="upcoming"){
    mount.innerHTML=`${back}
      <div class="qplay qintro">
        <div class="qintro__ic">⚔️</div>
        <span class="cpill cpill--soon">UPCOMING</span>
        <h1>${esc(q.title)}</h1>
        <p class="muted">${esc(q.description||"")}</p>
        <div class="bigclock" data-cd="${q.opens_at}">${fmtClock(new Date(q.opens_at)-Date.now())}</div>
        <p class="muted">Opens at <b>${fmtTime(q.opens_at)}</b> · closes at <b>${fmtTime(q.closes_at)}</b> (${fmtDate(q.opens_at)})</p>
        ${contestRules(q)}
      </div>`;
    wireBack();
    QTimers.every(()=>{ const el=$("[data-cd]"); const ms=new Date(q.opens_at)-Date.now(); if(el) el.textContent=fmtClock(ms); if(ms<=0){ QTimers.clear(); contestFlow(mount,q); } },1000);
    return;
  }
  if(st==="ended"){
    // the leaderboard call marks anyone whose time ran out; then look again
    await db.contestBoard(q.id).catch(()=>{});
    const late=(await db.myAttempts(Auth.user.id).catch(()=>[])).find(a=>a.quiz_id===q.id);
    if(late) return contestResult(mount,q,late);
    return contestEnded(mount,q,null);
  }
  // live, not yet submitted
  mount.innerHTML=`${back}
    <div class="qplay qintro">
      <div class="qintro__ic">⚔️</div>
      <span class="cpill cpill--live"><i></i>LIVE NOW</span>
      <h1>${esc(q.title)}</h1>
      <p class="muted">${esc(q.description||"")}</p>
      ${q.duration_mins?`<div class="bigclock">${q.duration_mins}:00</div><p class="muted" style="margin-top:-.4rem">minutes on your clock once you press Start</p>`:""}
      <div class="bigclock bigclock--sm">Window closes in <b data-cd>${fmtClock(new Date(q.closes_at)-Date.now())}</b></div>
      <div data-short></div>
      ${contestRules(q)}
      <button class="btn btn--primary" data-start style="min-width:220px">Start my ${q.duration_mins?q.duration_mins+"-minute ":""}test ⚔️</button>
    </div>`;
  wireBack();
  const shortWarn=()=>{ const ms=new Date(q.closes_at)-Date.now(); const el=$("[data-short]");
    if(el && q.duration_mins && ms<q.duration_mins*60e3) el.innerHTML=`<p class="flame" style="font-weight:600;margin:.2rem 0">⚠️ Only ${Math.max(0,Math.floor(ms/60e3))} min left in the window — your test will end at ${fmtTime(q.closes_at)}.</p>`; };
  shortWarn();
  QTimers.every(()=>{ const el=$("[data-cd]"); const ms=new Date(q.closes_at)-Date.now(); if(el) el.textContent=fmtClock(ms); shortWarn(); if(ms<=0){ QTimers.clear(); contestFlow(mount,q); } },1000);
  $("[data-start]").addEventListener("click",async(e)=>{
    const label=e.target.textContent; e.target.disabled=true; e.target.textContent="Loading questions…";
    try{ const data=await db.contestStart(q.id); contestPlay(mount,q,data); }
    catch(err){ toast(err.message||String(err),"err"); if(/time is over|already submitted/i.test(err.message||"")) return contestFlow(mount,q); e.target.disabled=false; e.target.textContent=label; }
  });
}
function contestRules(q){
  return `<ul class="qrules">
    <li>🎯 <b>One attempt only</b> — once you submit, it's final.</li>
    ${q.duration_mins
      ?`<li>⏱️ Start any time between <b>${q.opens_at?fmtTime(q.opens_at):"opening"}</b> and <b>${q.closes_at?fmtTime(q.closes_at):"closing"}</b>. You get <b>${q.duration_mins} minutes</b> from the moment you press Start (less if you start close to ${q.closes_at?fmtTime(q.closes_at):"closing time"}).</li>`
      :`<li>⏱️ Your time runs from when you press <b>Start</b>.</li>`}
    <li>🏁 Ranked by <b>score</b>; ties are broken by <b>time taken</b>.</li>
    <li>🔀 Move freely between questions and change answers until you submit. Answers are <b>saved as you go</b> — if your connection drops, sign back in and carry on.</li>
    <li>⏰ When your time runs out, your saved answers are <b>submitted automatically</b>.</li>
    <li>🔒 Correct answers are revealed after the contest closes.</li></ul>`;
}

function contestPlay(mount,q,data){
  QTimers.clear();
  const qs=data.questions||[];
  const offset=new Date(data.server_now||Date.now()).getTime()-Date.now(); // server clock − local clock
  const closes=new Date(data.deadline||data.closes_at).getTime(); // this person's deadline
  const now=()=>Date.now()+offset;
  const key=`ascend-contest-${q.id}-${Auth.user.id}`;
  let ans={...(data.draft||{})}; try{ ans={...ans,...(JSON.parse(localStorage.getItem(key)||"{}")||{})}; }catch(_){}
  let idx=0, submitting=false, saveT=null;
  const save=()=>{ try{ localStorage.setItem(key,JSON.stringify(ans)); }catch(_){}
    clearTimeout(saveT); saveT=setTimeout(()=>db.contestSave(q.id,ans).catch(()=>{}),600); };

  const submit=async(auto)=>{
    if(submitting) return; submitting=true; QTimers.clear();
    mount.innerHTML=`<div class="qplay qintro"><div class="spinner"></div><p class="muted">${auto?"Time's up — submitting your answers…":"Submitting…"}</p></div>`;
    try{
      await db.contestSubmit(q.id,ans);
      try{ localStorage.removeItem(key); }catch(_){}
      const mine=(await db.myAttempts(Auth.user.id).catch(()=>[])).find(a=>a.quiz_id===q.id);
      confetti();
      contestResult(mount,q,mine||{score:"?",total:qs.length},true);
    }catch(err){
      submitting=false; toast(err.message||String(err),"err");
      if(/already submitted/i.test(err.message||"")) return contestFlow(mount,q);
      paint(); armTimer();
    }
  };

  const armTimer=()=>{
    QTimers.every(()=>{
      const left=closes-now();
      const el=$("[data-left]"); if(el){ el.textContent=fmtClock(left); el.parentElement.classList.toggle("urgent",left<120000); }
      if(left<=0) submit(true);
    },500);
  };

  const paint=()=>{
    const qq=qs[idx]; const answered=Object.keys(ans).filter(k=>ans[k]!==null&&ans[k]!==undefined).length;
    mount.innerHTML=`
      <div class="qhud qhud--contest">
        <div class="qhud__title">⚔️ ${esc(q.title)}</div>
        <div class="qhud__stat">Answered <b>${answered}</b>/${qs.length}</div>
        <div class="qhud__clock">⏱️ <b data-left>${fmtClock(closes-now())}</b></div>
      </div>
      <div class="qpalette">${qs.map((x,i)=>`<button class="qdot ${ans[x.id]!=null?"done":""} ${i===idx?"cur":""}" data-go="${i}">${i+1}</button>`).join("")}</div>
      <div class="qplay">
        <div class="muted" style="font-size:.8rem;margin-bottom:.4rem">Question ${idx+1} of ${qs.length}</div>
        <div class="qprompt">${qfmt(qq.prompt)}</div>
        <div class="qopts qopts--big">${(qq.options||[]).map((o,oi)=>`
          <button class="qopt qopt--btn ${ans[qq.id]===oi?"sel":""}" data-opt="${oi}"><span class="qkey">${"ABCDEFGH"[oi]}</span><span>${qfmt(o)}</span></button>`).join("")}</div>
        <div class="qnav">
          <button class="btn btn--ghost" data-prev ${idx===0?"disabled":""}>← Previous</button>
          ${idx<qs.length-1?`<button class="btn btn--primary" data-next>Next →</button>`:`<button class="btn btn--primary" data-submit>Submit contest ✔</button>`}
        </div>
      </div>
      <div style="text-align:center;margin-top:.8rem"><button class="btn btn--ghost btn--sm" data-submit>Submit now (${answered}/${qs.length} answered)</button></div>`;
    mount.querySelectorAll("[data-opt]").forEach(b=>b.addEventListener("click",()=>{ ans[qq.id]=Number(b.dataset.opt); save(); paint(); }));
    mount.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{ idx=Number(b.dataset.go); paint(); }));
    $("[data-prev]")?.addEventListener("click",()=>{ if(idx>0){ idx--; paint(); } });
    $("[data-next]")?.addEventListener("click",()=>{ if(idx<qs.length-1){ idx++; paint(); } });
    mount.querySelectorAll("[data-submit]").forEach(b=>b.addEventListener("click",()=>{
      const left=qs.length-Object.keys(ans).filter(k=>ans[k]!=null).length;
      openModal({title:"Submit your answers?",bodyHTML:`<p class="muted" style="margin:0">${left?`<b class="flame">${left} question${left>1?"s are":" is"} unanswered.</b> `:""}You get <b>one attempt</b> — after submitting you can't change anything.</p>`,
        footerHTML:`<button class="btn btn--ghost" data-cancel>Keep working</button><button class="btn btn--primary" data-yes>Submit</button>`});
      $("[data-cancel]").addEventListener("click",closeModal);
      $("[data-yes]").addEventListener("click",()=>{ closeModal(); submit(false); });
    }));
  };
  paint(); armTimer();
}

async function contestResult(mount,q,mine,fresh){
  QTimers.clear();
  const st=contestState(q);
  mount.innerHTML=`
    <button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All quizzes</button>
    <div class="hero qres">
      <div class="kicker">⚔️ ${esc(q.title)}</div>
      <h2>${mine.score}/${mine.total} <span class="qres__pts" data-myrank></span></h2>
      <p>${fresh?"Submitted! ":""}Time taken ${fmtSecs(mine.seconds_taken)}. ${st==="ended"?"The contest has closed — final standings below.":`The leaderboard updates live until ${fmtTime(q.closes_at)}. Answers are revealed after that.`}</p>
    </div>
    <div class="section-h"><h2>🏆 Leaderboard</h2><span class="muted" style="font-size:.8rem;margin-left:.5rem" data-lb-note></span></div>
    <div class="card card--pad" data-lb><div class="spinner"></div></div>
    <p class="muted" style="font-size:.85rem;margin:.6rem 0 0">Overall standings across all contests are on the <a href="#/leaderboard">Leaderboard</a> page.</p>
    <div data-review></div>`;
  $("[data-back]").addEventListener("click",()=>location.hash="#/quizzes");
  const load=async()=>{
    try{
      const rows=await db.contestBoard(q.id);
      const b=$("[data-lb]"); if(!b) return;
      b.innerHTML=boardHTML(rows,{contest:true});
      const me=rows.find(r=>r.user_id===Auth.user.id);
      const rk=$("[data-myrank]"); if(rk&&me) rk.textContent=`· Rank #${me.rank} of ${rows.length}`;
      const n=$("[data-lb-note]"); if(n) n.textContent=`${rows.length} submitted${contestState(q)!=="ended"?" · live":""}`;
    }catch(e){ const b=$("[data-lb]"); if(b) b.innerHTML=`<p class="muted">${esc(e.message)}</p>`; }
  };
  await load();
  if(st!=="ended"){
    QTimers.every(load,15000);
    QTimers.every(()=>{ if(contestState(q)==="ended"){ QTimers.clear(); contestResult(mount,q,mine); } },5000);
  } else {
    contestReview($("[data-review]"),q,mine.answers||{});
  }
}
async function contestEnded(mount,q){
  mount.innerHTML=`
    <button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All quizzes</button>
    <div class="hero qres"><div class="kicker">⚔️ ${esc(q.title)}</div><h2>Contest closed</h2>
      <p>This contest ran ${fmtDT(q.opens_at)} – ${fmtTime(q.closes_at)}. You didn't submit an entry — here are the final standings and the answers.</p></div>
    <div class="section-h"><h2>🏆 Final leaderboard</h2></div>
    <div class="card card--pad" data-lb><div class="spinner"></div></div>
    <div data-review></div>`;
  $("[data-back]").addEventListener("click",()=>location.hash="#/quizzes");
  try{ $("[data-lb]").innerHTML=boardHTML(await db.contestBoard(q.id),{contest:true}); }catch(e){ $("[data-lb]").innerHTML=`<p class="muted">${esc(e.message)}</p>`; }
  contestReview($("[data-review]"),q,{});
}
async function contestReview(box,q,ans){
  if(!box) return;
  let questions=[]; try{ questions=await db.quizQuestions(q.id); }catch(_){}
  if(!questions.length) return;
  box.innerHTML=`<div class="section-h" style="margin-top:1.4rem"><h2>Answers</h2></div>
    <div class="stack">${questions.map((qq,i)=>{
      const a=ans[qq.id]; const ok=a===qq.correct_index;
      return `<div class="card card--pad">
        <div style="font-weight:600;margin-bottom:.5rem">${a==null?`<span class="muted">—</span>`:ok?`<span class="teal">${I.check}</span>`:`<span class="flame">${I.alert}</span>`} Q${i+1}. ${qfmt(qq.prompt)}</div>
        <div class="qopts">${(qq.options||[]).map((o,oi)=>{
          let cls=""; if(oi===qq.correct_index) cls="right"; else if(oi===a) cls="wrong";
          return `<div class="qopt review ${cls}"><span>${qfmt(o)}</span>${oi===qq.correct_index?`<b class="teal">correct</b>`:(oi===a?`<b class="flame">your answer</b>`:"")}</div>`;
        }).join("")}</div>
        ${qq.explanation?`<p class="muted" style="font-size:.85rem;margin:.6rem 0 0"><b>Why:</b> ${qfmt(qq.explanation)}</p>`:""}
      </div>`;}).join("")}</div>`;
}

/* ========================================================= LEADERBOARD */
async function viewLeaderboard(mount,r){
  const quizzes=await db.quizzes();
  const contests=quizzes.filter(q=>q.is_contest && contestState(q)!=="upcoming").sort((a,b)=>new Date(b.opens_at||0)-new Date(a.opens_at||0));
  const sel=r.id||"overall";
  const cur=contests.find(c=>c.id===sel);
  mount.innerHTML=`
    <div class="page-h"><div><h1>🏆 Leaderboard</h1><p>Overall standings across every contest, plus the result of each one.</p></div>
      ${Auth.canManage?`<button class="btn btn--ghost btn--sm" data-csv>${I.inbox} Download CSV</button>`:""}</div>
    ${contests.length?`<div class="lbtabs">
      <a href="#/leaderboard" class="${sel==="overall"?"on":""}">⭐ Overall</a>
      ${contests.map((c,i)=>`<a href="#/leaderboard/${c.id}" class="${sel===c.id?"on":""}">${contestState(c)==="live"?`<span class="cpill cpill--live" style="padding:.1rem .4rem"><i></i></span> `:""}${fmtDate(c.opens_at)} · ${esc(c.title.replace(/^Live Contest — /,""))}</a>`).join("")}
    </div>`:""}
    <div class="card card--pad" data-board><div class="spinner"></div></div>
    <p class="muted" style="font-size:.82rem;margin:.6rem 0 0" data-note></p>`;
  if(!contests.length){ $("[data-board]").innerHTML=`<p class="muted" style="margin:0">No contests have run yet.</p>`; return; }
  let rows=[];
  const load=async()=>{
    try{
      rows = cur ? await db.contestBoard(cur.id) : await db.overallBoard();
      const b=$("[data-board]"); if(!b) return;
      b.innerHTML = cur
        ? `<div class="lbhead"><h2>${esc(cur.title)}</h2><span class="muted">${fmtDT(cur.opens_at)} – ${fmtTime(cur.closes_at)} · ${rows.length} took part</span></div>${boardHTML(rows,{contest:true,limit:500})}`
        : `<div class="lbhead"><h2>Overall standings</h2><span class="muted">${contests.length} contest${contests.length>1?"s":""} · ${rows.length} participants</span></div>${boardHTML(rows,{overall:true,limit:500})}`;
      const n=$("[data-note]"); if(n) n.textContent = (cur
        ? "Ranked by score, then by time taken."
        : "Ranked by total score across all contests, then by total time taken. Missing a contest counts as 0 for that contest.")
        + (cur&&contestState(cur)==="live" ? " · Live — refreshes every 15 s." : "");
    }catch(e){ const b=$("[data-board]"); if(b) b.innerHTML=`<p class="muted">${esc(e.message)}</p>`; }
  };
  await load();
  if(cur && contestState(cur)==="live") QTimers.every(load,15000);
  $("[data-csv]")?.addEventListener("click",()=>{
    const head = cur ? ["Rank","Name","Score","Out of","Time (s)"] : ["Rank","Name","Contests","Total score","Out of","Total time (s)"];
    const body = rows.map(x=> cur ? [x.rank,x.full_name,x.score,x.total,x.seconds_taken] : [x.rank,x.full_name,x.contests,x.score,x.total,x.seconds_taken]);
    const csv=[head,...body].map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");
    const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
    a.download=(cur?cur.title:"Overall leaderboard").replace(/[^a-z0-9]+/gi,"_")+".csv"; a.click();
  });
}

/* ========================================================= TEST RESULTS */
function resultBand(pct){
  if(pct>=90) return {t:"Outstanding",c:"#0f7d8c",e:"🏆"};
  if(pct>=75) return {t:"Very good",c:"#2e7d32",e:"🌟"};
  if(pct>=60) return {t:"Good",c:"#5a2f9e",e:"👍"};
  if(pct>=50) return {t:"Fair — room to improve",c:"#b8480f",e:"📈"};
  return {t:"Needs improvement",c:"#e2372a",e:"💪"};
}
async function viewResults(mount,r){
  const tests=await db.tests();
  if(!Auth.canManage){
    const mine=await db.myTestResults(Auth.user.id);
    const byTest=Object.fromEntries(mine.map(x=>[x.test_id,x]));
    const shown=tests.filter(t=>byTest[t.id]);
    mount.innerHTML=`
      <div class="page-h"><div><h1>My test results</h1><p>🔒 Only you can see your marks — no other participant can see them.</p></div></div>
      ${shown.length?`<div class="stack">${shown.map(t=>{
        const x=byTest[t.id]; const tot=Number(t.total_marks);
        if(x.marks==null) return `<div class="card card--pad rescard">
          <div class="rescard__h"><div><h3>${esc(t.title)}</h3><span class="muted">${t.held_on?fmtDate(t.held_on):""}${t.description?` · ${esc(t.description)}`:""}</span></div></div>
          <div class="rescard__abs">Absent — you did not appear for this test.</div></div>`;
        const m=Number(x.marks), pct=Math.round(m/tot*10000)/100, b=resultBand(pct);
        return `<div class="card card--pad rescard">
          <div class="rescard__h"><div><h3>${esc(t.title)}</h3><span class="muted">${t.held_on?fmtDate(t.held_on):""}${t.description?` · ${esc(t.description)}`:""}</span></div>
            <span class="rescard__band" style="color:${b.c};border-color:${b.c}">${b.e} ${b.t}</span></div>
          <div class="rescard__body">
            <div class="rescard__score"><b>${m%1?m.toFixed(2):m}</b><span>/ ${tot%1?tot.toFixed(2):tot}</span></div>
            <div class="rescard__pct"><div class="rescard__track"><div style="width:${Math.min(100,pct)}%;background:${b.c}"></div></div><span>${pct.toFixed(2)}%</span></div>
          </div>
          ${x.remarks?`<p class="muted" style="font-size:.85rem;margin:.6rem 0 0">${esc(x.remarks)}</p>`:""}
        </div>`;}).join("")}</div>`
      :emptyBlock("No results yet","Your monthly test results will appear here once they are published.",I.award)}`;
    return;
  }
  // trainers / admins: full list per test
  if(!tests.length){ mount.innerHTML=`<div class="page-h"><div><h1>Test results</h1></div></div>${emptyBlock("No tests yet","",I.award)}`; return; }
  const cur=tests.find(t=>t.id===r.id)||tests[0];
  const [rows,profs]=await Promise.all([db.allTestResults(cur.id), sb.from("profiles").select("id,full_name,emp_no,team").then(x=>x.data||[])]);
  const pm=Object.fromEntries(profs.map(p=>[p.id,p]));
  const tot=Number(cur.total_marks);
  const list=rows.map(x=>({...x,p:pm[x.user_id]||{}})).sort((a,b)=>(b.marks??-1)-(a.marks??-1)||String(a.p.full_name).localeCompare(b.p.full_name));
  const sat=list.filter(x=>x.marks!=null), avg=sat.length?sat.reduce((s,x)=>s+Number(x.marks),0)/sat.length:0;
  mount.innerHTML=`
    <div class="page-h"><div><h1>Test results</h1><p>Trainer / admin view. Each participant sees only their own marks on their "My test results" page.</p></div>
      <button class="btn btn--ghost btn--sm" data-csv>${I.inbox} Download CSV</button></div>
    ${tests.length>1?`<div class="lbtabs">${tests.map(t=>`<a href="#/results/${t.id}" class="${t.id===cur.id?"on":""}">${esc(t.title)}</a>`).join("")}</div>`:""}
    <div class="card card--pad">
      <div class="lbhead"><h2>${esc(cur.title)}</h2><span class="muted">${cur.held_on?fmtDate(cur.held_on)+" · ":""}${list.length} participants · ${sat.length} appeared · average ${avg.toFixed(2)} / ${tot}</span></div>
      <div style="overflow-x:auto"><table class="lb"><thead><tr><th>Emp no</th><th>Name</th><th style="text-align:right">Marks</th><th style="text-align:right">%</th></tr></thead><tbody>
      ${list.map(x=>`<tr><td class="muted">${esc(x.p.emp_no||"")}</td><td>${esc(x.p.full_name||"—")}</td>
        <td style="text-align:right"><b>${x.marks==null?`<span class="muted">Absent</span>`:Number(x.marks)}</b></td>
        <td style="text-align:right" class="muted">${x.marks==null?"—":(Number(x.marks)/tot*100).toFixed(2)}</td></tr>`).join("")}
      </tbody></table></div>
    </div>`;
  $("[data-csv]").addEventListener("click",()=>{
    const csv=[["Emp no","Name","Marks","Out of","Percentage"],...list.map(x=>[x.p.emp_no,x.p.full_name,x.marks==null?"Absent":x.marks,tot,x.marks==null?"":(Number(x.marks)/tot*100).toFixed(2)])]
      .map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");
    const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download=cur.title.replace(/[^a-z0-9]+/gi,"_")+".csv"; a.click();
  });
}

/* ========================================================= ATTENDANCE */
const ATT_TARGET=75; // % that needs attention (same as the sheet's Config)
const ATT_SHORT_COUNTS=true; // for now a Short (S) day counts as attended; set false to count only P
const ATT_LBL={P:"Present",S:"Short (under 60 min)",A:"Absent"};
function attSummary(recs){
  const n=recs.length, p=recs.filter(r=>r.status==="P").length, sh=recs.filter(r=>r.status==="S").length, a=recs.filter(r=>r.status==="A").length;
  const att=ATT_SHORT_COUNTS?p+sh:p;
  return {n,p,s:sh,a,att,pct:n?Math.round(att/n*100):0,apct:n?Math.round(a/n*100):0};
}
function attDay(d){ return new Date(d+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",weekday:"short"}); }
function attMonths(recs){
  const m={}; recs.forEach(r=>{ const k=r.session_date.slice(0,7); (m[k]=m[k]||[]).push(r); });
  return Object.entries(m).map(([k,v])=>({k,label:new Date(k+"-01T00:00:00").toLocaleDateString("en-IN",{month:"long",year:"numeric"}),recs:v,sum:attSummary(v)}));
}
function attDetailHTML(recs){
  return attMonths(recs).map(mo=>`
    <div class="attmon"><div class="attmon__h"><b>${esc(mo.label)}</b><span class="muted">${mo.sum.att} of ${mo.sum.n} attended · ${mo.sum.pct}%</span></div>
      <div class="attdays">${mo.recs.map(r=>`<span class="attday attday--${r.status}" title="${esc(ATT_LBL[r.status])}"><i>${r.status}</i>${esc(attDay(r.session_date))}</span>`).join("")}</div></div>`).join("");
}
function attLegend(){ return `<div class="attlegend"><span class="attday attday--P"><i>P</i>Present</span><span class="attday attday--S"><i>S</i>Short — joined for under 60 min${ATT_SHORT_COUNTS?" (counted as attended)":""}</span><span class="attday attday--A"><i>A</i>Absent</span></div>`; }

async function viewAttendance(mount){
  if(!Auth.canManage){
    const recs=await db.myAttendance(Auth.user.id);
    if(!recs.length){ mount.innerHTML=`<div class="page-h"><div><h1>My attendance</h1></div></div>${emptyBlock("No attendance yet","Your attendance will appear here once it has been recorded.",I.cal)}`; return; }
    const s=attSummary(recs), low=s.pct<ATT_TARGET;
    mount.innerHTML=`
      <div class="page-h"><div><h1>My attendance</h1><p>🔒 Only you can see your attendance. Sessions ${fmtDate(recs[0].session_date)} – ${fmtDate(recs[recs.length-1].session_date)}.</p></div></div>
      <div class="attstats">
        <div class="attstat attstat--big ${low?"attstat--low":""}"><b>${s.pct}%</b><span>Attendance</span></div>
        <div class="attstat"><b>${s.apct}%</b><span>Absent</span></div>
        <div class="attstat"><b>${s.p}</b><span>Present days</span></div>
        <div class="attstat"><b>${s.s}</b><span>Short days</span></div>
        <div class="attstat"><b>${s.a}</b><span>Absent days</span></div>
        <div class="attstat"><b>${s.n}</b><span>Sessions</span></div>
      </div>
      <div class="attnote ${low?"attnote--low":""}">${low
        ?`⚠️ Your attendance is below ${ATT_TARGET}%. Please attend the remaining sessions regularly.`
        :`✅ You are above the ${ATT_TARGET}% attendance requirement. Keep it up!`}</div>
      <div class="card card--pad"><div class="section-h" style="margin-top:0"><h2>Session by session</h2></div>${attLegend()}${attDetailHTML(recs)}</div>`;
    return;
  }
  // trainers / admins
  const [recs,profs]=await Promise.all([db.allAttendance(), sb.from("profiles").select("id,full_name,emp_no,team,role").then(x=>x.data||[])]);
  const pm=Object.fromEntries(profs.map(p=>[p.id,p]));
  const by={}; recs.forEach(r=>{ (by[r.user_id]=by[r.user_id]||[]).push(r); });
  const dates=[...new Set(recs.map(r=>r.session_date))].sort();
  let people=Object.entries(by).map(([uid,v])=>({uid,p:pm[uid]||{},recs:v,sum:attSummary(v)})).filter(x=>x.p.emp_no!=="100000");
  const avg=people.length?Math.round(people.reduce((t,x)=>t+x.sum.pct,0)/people.length):0;
  const lowN=people.filter(x=>x.sum.pct<ATT_TARGET).length;
  let sort="pct-asc", q="", onlyLow=false;
  const SORTS={"pct-asc":(a,b)=>a.sum.pct-b.sum.pct,"pct-desc":(a,b)=>b.sum.pct-a.sum.pct,"apct-desc":(a,b)=>b.sum.apct-a.sum.apct,"apct-asc":(a,b)=>a.sum.apct-b.sum.apct,"name":()=>0};
  const paint=()=>{
    let list=people.filter(x=>!q||(`${x.p.full_name} ${x.p.emp_no}`).toLowerCase().includes(q)).filter(x=>!onlyLow||x.sum.pct<ATT_TARGET);
    list.sort((a,b)=>SORTS[sort](a,b)||String(a.p.full_name).localeCompare(b.p.full_name));
    mount.querySelectorAll("[data-sortcol]").forEach(th=>{ const k=th.dataset.sortcol; th.classList.toggle("on",sort.startsWith(k+"-")); th.querySelector("i").textContent=sort===k+"-asc"?"▲":sort===k+"-desc"?"▼":"↕"; });
    const sel=$("[data-sort]"); if(sel) sel.value=sort;
    $("[data-attbody]").innerHTML=list.map(x=>`
      <tr class="attrow" data-uid="${x.uid}"><td class="muted">${esc(x.p.emp_no||"")}</td><td>${esc(x.p.full_name||"—")}</td><td class="muted">${esc(x.p.team||"")}</td>
        <td style="text-align:right">${x.sum.p}</td><td style="text-align:right">${x.sum.s}</td><td style="text-align:right">${x.sum.a}</td>
        <td style="text-align:right"><b class="${x.sum.pct<ATT_TARGET?"flame":"teal"}">${x.sum.pct}%</b></td>
        <td style="text-align:right" class="${x.sum.apct>100-ATT_TARGET?"flame":"muted"}">${x.sum.apct}%</td></tr>
      <tr class="attexp hidden" data-exp="${x.uid}"><td colspan="8">${attDetailHTML(x.recs)}</td></tr>`).join("")||`<tr><td colspan="8" class="muted">No one matches.</td></tr>`;
    mount.querySelectorAll(".attrow").forEach(tr=>tr.addEventListener("click",()=>mount.querySelector(`[data-exp="${tr.dataset.uid}"]`).classList.toggle("hidden")));
  };
  mount.innerHTML=`
    <div class="page-h"><div><h1>Attendance</h1><p>Trainer / admin view. Each participant sees only their own attendance on their "My attendance" page.</p></div>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn btn--ghost btn--sm" data-csv>${I.inbox} Download CSV</button>
      <button class="btn btn--primary btn--sm" data-import>${I.plus} Update from sheet (CSV)</button></div></div>
    <div class="attstats">
      <div class="attstat"><b>${people.length}</b><span>Participants</span></div>
      <div class="attstat"><b>${dates.length}</b><span>Sessions</span></div>
      <div class="attstat"><b>${avg}%</b><span>Average attendance</span></div>
      <div class="attstat"><b>${people.length?Math.round(people.reduce((t,x)=>t+x.sum.apct,0)/people.length):0}%</b><span>Average absent</span></div>
      <div class="attstat attstat--low"><b>${lowN}</b><span>Below ${ATT_TARGET}%</span></div>
    </div>
    <div class="card card--pad">
      <div style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin-bottom:.8rem">
        <input class="input" data-q placeholder="Search name or employee no." style="max-width:280px"/>
        <select data-sort class="input" style="max-width:230px"><option value="pct-asc">Present % — lowest first</option><option value="pct-desc">Present % — highest first</option><option value="apct-desc">Absent % — highest first</option><option value="apct-asc">Absent % — lowest first</option><option value="name">Name A–Z</option></select>
        <label style="display:flex;gap:.35rem;align-items:center;font-size:.9rem"><input type="checkbox" data-low/> Only below ${ATT_TARGET}%</label>
        <span class="muted" style="font-size:.8rem;margin-left:auto">${dates.length?`${fmtDate(dates[0])} – ${fmtDate(dates[dates.length-1])} · Present % = (P${ATT_SHORT_COUNTS?" + S":""}) ÷ sessions · click a row for day-wise detail`:""}</span>
      </div>
      <div style="overflow-x:auto"><table class="lb"><thead><tr><th>Emp no</th><th>Name</th><th>Location</th><th style="text-align:right">P</th><th style="text-align:right">S</th><th style="text-align:right">A</th><th style="text-align:right" class="sortth" data-sortcol="pct">Present % <i>↕</i></th><th style="text-align:right" class="sortth" data-sortcol="apct">Absent % <i>↕</i></th></tr></thead>
      <tbody data-attbody></tbody></table></div>
      ${attLegend()}
    </div>`;
  paint();
  $("[data-q]").addEventListener("input",e=>{ q=e.target.value.trim().toLowerCase(); paint(); });
  $("[data-sort]").addEventListener("change",e=>{ sort=e.target.value; paint(); });
  mount.querySelectorAll("[data-sortcol]").forEach(th=>th.addEventListener("click",()=>{ const k=th.dataset.sortcol; sort=sort===k+"-asc"?k+"-desc":k+"-asc"; paint(); }));
  $("[data-low]").addEventListener("change",e=>{ onlyLow=e.target.checked; paint(); });
  $("[data-csv]").addEventListener("click",()=>{
    const head=["Emp no","Name","Location","Present","Short","Absent","Sessions","Present %","Absent %",...dates];
    const body=people.sort((a,b)=>String(a.p.full_name).localeCompare(b.p.full_name)).map(x=>{ const m=Object.fromEntries(x.recs.map(r=>[r.session_date,r.status]));
      return [x.p.emp_no,x.p.full_name,x.p.team,x.sum.p,x.sum.s,x.sum.a,x.sum.n,x.sum.pct,x.sum.apct,...dates.map(d=>m[d]||"")]; });
    const csv=[head,...body].map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");
    const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download="ASCEND_attendance.csv"; a.click();
  });
  $("[data-import]").addEventListener("click",()=>attImport(profs));
}

/* admin: re-load attendance from the Google Sheet's "Attendance" tab (File → Download → CSV) */
function parseCSV(text){
  const rows=[]; let row=[], cur="", q=false;
  for(let i=0;i<text.length;i++){ const c=text[i];
    if(q){ if(c==='"'){ if(text[i+1]==='"'){cur+='"';i++;} else q=false; } else cur+=c; }
    else if(c==='"') q=true; else if(c===','){ row.push(cur); cur=""; }
    else if(c==='\n'||c==='\r'){ if(c==='\r'&&text[i+1]==='\n') i++; row.push(cur); rows.push(row); row=[]; cur=""; }
    else cur+=c; }
  if(cur!==""||row.length){ row.push(cur); rows.push(row); }
  return rows;
}
const nameKey=(n)=>String(n||"").toLowerCase().replace(/[.,]/g," ").split(/\s+/).filter(w=>w&&!["mr","ms","mrs","dr","shri","smt"].includes(w)).sort().join(" ");
function toISO(h){
  h=String(h||"").trim(); if(/^\d{4}-\d{2}-\d{2}$/.test(h)) return h;
  const m=h.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/); if(m) return `${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`; // DD/MM/YYYY
  return null;
}
function attImport(profs){
  openModal({title:"Update attendance from the sheet", wide:true,
    bodyHTML:`<p class="muted" style="margin-top:0">In the Google Sheet open the <b>Attendance</b> tab → <b>File → Download → Comma-separated values (.csv)</b>, then choose that file here. Existing days are updated and new days are added; nothing is deleted.</p>
      <input type="file" accept=".csv,text/csv" data-file class="input"/>
      <div data-preview style="margin-top:1rem"></div>`,
    footerHTML:`<button class="btn btn--ghost" data-cancel>Cancel</button><button class="btn btn--primary" data-save disabled>Save attendance</button>`});
  $("[data-cancel]").addEventListener("click",closeModal);
  const keyMap={}; profs.filter(p=>p.role==="staff").forEach(p=>{ const k=nameKey(p.full_name); keyMap[k]=keyMap[k]?"DUP":p; });
  let rows=[];
  $("[data-file]").addEventListener("change",async e=>{
    const f=e.target.files[0]; if(!f) return;
    const grid=parseCSV(await f.text());
    const hi=grid.findIndex(r=>r.some(c=>toISO(c)));
    const pv=$("[data-preview]"), btn=$("[data-save]");
    if(hi<0){ pv.innerHTML=`<p class="flame">Couldn't find the date columns. Make sure you downloaded the <b>Attendance</b> tab.</p>`; return; }
    const hdr=grid[hi], dcols=hdr.map((c,i)=>[i,toISO(c)]).filter(x=>x[1]);
    const nameCol=hdr.findIndex(c=>/name/i.test(c)); const nc=nameCol>=0?nameCol:1;
    rows=[]; const unmatched=[];
    grid.slice(hi+1).forEach(r=>{
      const nm=(r[nc]||"").trim(); if(!nm||/present count/i.test(nm)) return;
      const p=keyMap[nameKey(nm)]; if(!p||p==="DUP"){ unmatched.push(nm); return; }
      dcols.forEach(([i,d])=>{ const v=(r[i]||"").trim().toUpperCase(); if(["P","S","A"].includes(v)) rows.push({user_id:p.id,session_date:d,status:v}); });
    });
    const people=new Set(rows.map(r=>r.user_id)).size;
    pv.innerHTML=`<div class="attnote">Found <b>${dcols.length}</b> session dates (${esc(dcols[0][1])} → ${esc(dcols[dcols.length-1][1])}) and <b>${people}</b> participants — <b>${rows.length}</b> records ready to save.</div>
      ${unmatched.length?`<p class="flame" style="font-size:.9rem">⚠️ ${unmatched.length} name(s) not matched to a portal account and will be skipped: ${unmatched.map(esc).join(", ")}</p>`:""}`;
    btn.disabled=!rows.length;
  });
  $("[data-save]").addEventListener("click",async()=>{
    const btn=$("[data-save]"); btn.disabled=true; btn.textContent="Saving…";
    try{ await db.saveAttendance(rows); toast(`Attendance updated — ${rows.length} records`); closeModal(); render(); }
    catch(err){ toast(err.message||String(err),"err"); btn.disabled=false; btn.textContent="Save attendance"; }
  });
}

/* ---- dashboard banner for a live / upcoming contest today ---- */
function contestBannerHTML(quizzes){
  const soon=quizzes.filter(q=>q.is_contest && contestState(q)!=="ended" && q.opens_at && new Date(q.opens_at)-Date.now()<24*3600e3)
    .sort((a,b)=>new Date(a.opens_at)-new Date(b.opens_at))[0];
  if(!soon) return "";
  const live=contestState(soon)==="live";
  return `<button class="cbanner ${live?"cbanner--live":""}" data-cbanner="${soon.id}">
    <span class="cpill ${live?"cpill--live":"cpill--soon"}">${live?"<i></i>LIVE NOW":"TODAY"}</span>
    <span class="cbanner__t">⚔️ ${esc(soon.title)}</span>
    <span class="cbanner__w">${live?`closes ${fmtTime(soon.closes_at)}`:`${fmtTime(soon.opens_at)} – ${fmtTime(soon.closes_at)}`}</span>
    <span class="btn btn--primary btn--sm">${live?"Enter":"Details"} ${I.chev}</span></button>`;
}

/* =============================================================== CAPSTONE */
const CAP_DATA_BASE="capstone-data/";
function capStatusBadge(s,forStaff){
  if(!s) return `<span class="badge closed">Not submitted</span>`;
  if(s.status==="reviewed") return `<span class="badge reviewed">Scored</span>`+(s.grade!=null?` <span class="badge grade">${s.grade} / 100</span>`:"");
  if(s.status==="returned") return `<span class="badge returned">Returned — please update</span>`;
  if(s.status==="ai_scored") return forStaff?`<span class="badge submitted">Being scored</span>`:`<span class="badge ai">AI draft ready</span>`;
  return `<span class="badge submitted">Submitted</span>`;
}
function capRubricTable(cap,scores){
  const rb=cap.rubric||[]; if(!rb.length) return "";
  const sc=Object.fromEntries((scores||[]).map(x=>[x.key,x]));
  return `<div class="tablewrap capr"><table>
    <thead><tr><th>Criterion</th><th style="width:5.5rem">${scores?"Score":"Points"}</th><th>${scores?"Comment":"What an excellent submission shows"}</th></tr></thead>
    <tbody>${rb.map(r=>`<tr><td><b>${esc(r.criterion)}</b></td>
      <td>${scores?`<b>${sc[r.key]?.points??"—"}</b> / ${r.max}`:r.max}</td>
      <td class="muted">${esc(scores?(sc[r.key]?.comment||""):r.excellent)}</td></tr>`).join("")}
      <tr class="capr__tot"><td><b>Total</b></td><td><b>${scores?(scores.reduce((a,x)=>a+(+x.points||0),0)):rb.reduce((a,r)=>a+r.max,0)}</b> / ${rb.reduce((a,r)=>a+r.max,0)}</td><td></td></tr>
    </tbody></table></div>`;
}
function capDatasetChips(cap){
  const ds=cap.dataset||[]; if(!ds.length) return "";
  return `<div class="stack" style="gap:.4rem">${ds.map(([f,d,u])=>`<div class="capds">
    <a class="mchip" href="${u?esc(u):CAP_DATA_BASE+encodeURIComponent(f)}" target="_blank" rel="noopener">${I.file} ${esc(f)} ${I.ext}</a>
    <span class="muted">${esc(d)}</span></div>`).join("")}</div>`;
}
function capMemberChips(ids,pmap,me){
  return `<div class="capmem">${ids.map(id=>{const p=pmap[id]||{};return `<div class="capmem__p${id===me?" is-me":""}">
    <div class="avatar">${esc((p.full_name||"?").split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase())}</div>
    <div><b>${esc(p.full_name||"Member")}${id===me?" (you)":""}</b><div class="muted">${esc([p.designation,p.team].filter(Boolean).join(" · "))}</div></div></div>`;}).join("")}</div>`;
}


/* rich capstone guide: turns the plain guidelines text into cards */
const CAP_THEME={A:["#5a2f9e","#f2661f","🛡️"],B:["#0f766e","#f59e0b","⚡"],C:["#1d4ed8","#ec4899","👥"],D:["#b45309","#10b981","🚚"]};
function capGuideHTML(cap){
  const txt=(cap.guidelines||"").replace(/\r/g,"");
  const secs=[]; let cur={h:"",lines:[]};
  txt.split("\n").forEach(l=>{ const t=l.trim();
    if(/^[A-Z][A-Z0-9 &'’\-—,]{3,}(\s*\(.*\))?$/.test(t) && !/^RUBRIC/.test(t)){ secs.push(cur); cur={h:t,lines:[]}; }
    else if(/^RUBRIC/.test(t)){ secs.push(cur); cur={h:"__RUBRIC__",lines:[]}; }
    else cur.lines.push(l); });
  secs.push(cur);
  const link=(t)=>esc(t).replace(/(https?:\/\/[^\s]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
  const bullets=(ls)=>ls.filter(x=>x.trim()).map(x=>x.trim().replace(/^[•\-]\s*/,""));
  const out=[];
  for(const sc of secs){
    const body=sc.lines.join("\n").trim(); if(!sc.h && !body) continue;
    const H=sc.h;
    if(!H){ const m=body.match(/https?:\/\/\S+/); if(m) out.push(`<a class="capdl" href="${esc(m[0])}" target="_blank" rel="noopener">${I.drive} <span><b>Download the datasets</b><small>Google Drive folder · all files for this project</small></span> ${I.ext}</a>`); continue; }
    if(H==="__RUBRIC__") continue;
    if(/MONEY/.test(H)){ out.push(`<div class="capsec"><h4>💰 The money</h4><div class="capmoney">${bullets(sc.lines).map(b=>`<div class="capmoney__c">${link(b)}</div>`).join("")}</div></div>`); continue; }
    if(/QUESTION/.test(H)){ const qs=bullets(sc.lines).map(b=>b.replace(/^\d+\.\s*/,""));
      out.push(`<div class="capsec"><h4>🎯 ${esc(H.charAt(0)+H.slice(1).toLowerCase())}</h4><ol class="capq">${qs.map((q,i)=>`<li><span>${i+1}</span><p>${link(q)}</p></li>`).join("")}</ol></div>`); continue; }
    if(/^THE DATA/.test(H)){ const items=bullets(sc.lines); const files=items.filter(x=>/^\d+\./.test(x)), notes=items.filter(x=>!/^\d+\./.test(x));
      out.push(`<div class="capsec"><h4>🗂️ The data <small class="muted">${esc((H.match(/\((.*)\)/)||[,''])[1])}</small></h4><div class="capfiles">${files.map(f=>{const m=f.replace(/^\d+\.\s*/,"").match(/^(.+?)\s+—\s+(.*)$/);
        return m?`<div class="capfile"><code>${esc(m[1])}</code><p>${esc(m[2])}</p></div>`:`<div class="capfile"><p>${esc(f)}</p></div>`;}).join("")}</div>
        ${notes.length?`<div class="capwarn">⚠️ ${notes.map(esc).join(" ")}</div>`:""}</div>`); continue; }
    if(/HANDS IN|DELIVERABLE/.test(H)){ const items=bullets(sc.lines).map(b=>b.replace(/^\d+\.\s*/,""));
      out.push(`<div class="capsec"><h4>📦 What your team hands in</h4><ul class="capcheck">${items.map(x=>`<li>${link(x)}</li>`).join("")}</ul></div>`); continue; }
    if(/RULES/.test(H)){ out.push(`<div class="capsec"><h4>📏 Ground rules</h4><ul class="capbul">${bullets(sc.lines).map(x=>`<li>${link(x)}</li>`).join("")}</ul></div>`); continue; }
    out.push(`<div class="capsec"><h4>📖 ${esc(H.charAt(0)+H.slice(1).toLowerCase())}</h4>${body.split(/\n+/).map(p=>`<p>${link(p)}</p>`).join("")}</div>`);
  }
  return out.join("");
}

async function viewCapstone(mount){
  const capstones=await db.capstones();
  if(!capstones.length){
    mount.innerHTML=`<div class="page-h"><div><h1>Capstone projects</h1><p>The programme's final projects.</p></div>
      ${Auth.canManage?`<button class="btn btn--primary" data-add>${I.plus} Create capstone</button>`:""}</div>
      ${emptyBlock("No capstone yet","Trainers can define the capstone projects here.",I.rocket)}`;
    $("[data-add]")?.addEventListener("click",()=>editCapstone(null));
    return;
  }
  const [teams,people,subs]=await Promise.all([db.capTeams().catch(()=>[]),db.people().catch(()=>[]),db.capSubmissionsFor(null).catch(()=>[])]);
  const pmap=Object.fromEntries(people.map(p=>[p.id,p]));
  const subOf=(capId,teamId)=>subs.find(s=>s.capstone_id===capId && s.team_id===teamId)||null;
  const projectsHTML=(staffTeam)=>capstones.filter(cap=>!staffTeam||!(staffTeam.capstone_ids||[]).length||staffTeam.capstone_ids.includes(cap.id)).map(cap=>{
    const sub=staffTeam?subOf(cap.id,staffTeam.id):null;
    const locked=sub && (sub.status==="ai_scored"||sub.status==="reviewed");
    const th=CAP_THEME[cap.code]||["#1f2a44","#f2661f","🚀"];
    return `<div class="card capp" data-capcard="${cap.id}" style="--c1:${th[0]};--c2:${th[1]}">
      <div class="capp__band"><span>${th[2]}</span><b>Project ${esc(cap.code||"")}</b></div>
      <div class="capp__head">
        <div class="capp__code">${esc(cap.code||"")}</div>
        <div class="capp__t"><h3>${esc(cap.title.replace(/^Capstone Project [A-Z] — /,""))}</h3>
          <div class="sub"><span>Due ${fmtDate(cap.due_at)}</span><span>${cap.points} pts</span>${staffTeam?`<span>${capStatusBadge(sub,true)}</span>`:""}</div></div>
        ${Auth.canManage?`<button class="btn btn--ghost btn--sm" data-editcap="${cap.id}">${I.edit} Edit</button>`:""}
      </div>
      <p class="capp__brief">${esc(cap.brief||"")}</p>
      <details class="capp__det" ${staffTeam?"open":""}><summary>Full brief — background, data, questions &amp; deliverables</summary>
        <div class="capguide">${capGuideHTML(cap)}</div></details>
      <details class="capp__det"><summary>Scoring rubric (100 points)</summary>${capRubricTable(cap,null)}</details>
      ${staffTeam?`
      <div class="capp__sub">
        ${sub&&sub.status==="reviewed"?`
          <div class="capp__score"><div class="capp__big">${sub.grade??"—"}<span>/100</span></div>
            <div><b>Your team's score</b><div class="muted">Scored ${fmtDT(sub.reviewed_at)}</div></div></div>
          ${capRubricTable(cap,sub.rubric_scores||[])}
          ${sub.feedback?`<div class="capp__fb"><b>Feedback</b><p>${esc(sub.feedback)}</p></div>`:""}`:""}
        ${sub&&sub.status==="returned"&&sub.feedback?`<div class="capp__fb"><b>Returned with feedback</b><p>${esc(sub.feedback)}</p></div>`:""}
        ${locked?`
          <div class="muted" style="margin-top:.6rem">Submitted ${fmtDT(sub.submitted_at)}${pmap[sub.user_id]?` by ${esc(pmap[sub.user_id].full_name)}`:""}. ${sub.status==="ai_scored"?"It is being scored and can no longer be changed.":""}</div>
          ${linkChips(sub)}`:`
        <form data-capform="${cap.id}">
          <div class="muted" style="font-size:.85rem;margin-bottom:.6rem">One submission per team — any member can submit or update it until it is scored.${sub?` Last saved ${fmtDT(sub.submitted_at)}${pmap[sub.user_id]?` by ${esc(pmap[sub.user_id].full_name)}`:""}.`:""}</div>
          <div class="field"><label>Git repository link <span class="hint">required · public</span></label>
            <input class="input" name="git" type="url" placeholder="https://github.com/your-team/project" value="${esc(sub?.git_url||"")}"/></div>
          <div class="field"><label>Google Drive link <span class="hint">required · report + deck, "anyone with the link can view"</span></label>
            <input class="input" name="drive" type="url" placeholder="https://drive.google.com/…" value="${esc(sub?.drive_url||"")}"/></div>
          <div class="field"><label>Demo recording link <span class="hint">optional · 6–8 min</span></label>
            <input class="input" name="rec" type="url" placeholder="https://…" value="${esc(sub?.recording_url||"")}"/></div>
          <div class="field"><label>Summary <span class="hint">headline results in 4–6 lines</span></label>
            <textarea name="summary" rows="4" placeholder="Champion model, key metric on the test set, the business recommendation…">${esc(sub?.summary||"")}</textarea></div>
          <div class="field"><label>Team contribution statement <span class="hint">required · who did what</span></label>
            <textarea name="contrib" rows="3" placeholder="Name — EDA, feature engineering…&#10;Name — modelling, MLflow…&#10;Name — API, Docker, report…">${esc(sub?.contribution||"")}</textarea></div>
          <button class="btn btn--primary" data-capsubmit="${cap.id}">${sub?"Update team submission":"Submit for the team"}</button>
        </form>`}
      </div>`:""}
    </div>`;}).join("");

  /* ---------------- trainer / admin view ---------------- */
  if(Auth.canManage){
    const ai=await db.capAiReviews().catch(()=>[]);
    const aiOf=Object.fromEntries(ai.map(a=>[a.submission_id,a]));
    const cell=(cap,t)=>{const s=subOf(cap.id,t.id);
      if((t.capstone_ids||[]).length && !t.capstone_ids.includes(cap.id)) return `<td class="muted">—</td>`;
      return `<td>${capStatusBadge(s,false)}${s?` <button class="btn btn--ghost btn--sm" data-rev="${s.id}">Review</button>`:""}</td>`;};
    const done=subs.filter(s=>s.status==="reviewed").length, waiting=subs.filter(s=>s.status==="submitted").length, drafts=subs.filter(s=>s.status==="ai_scored").length;
    mount.innerHTML=`
      <div class="page-h"><div><h1>Capstone projects</h1><p>${teams.length} teams · ${capstones.length} projects · each team does two · scored against the rubric (AI draft, trainer approval).</p></div></div>
      <div class="capstat">
        <div><b>${subs.length}</b><span>submissions of ${teams.reduce((a,t)=>a+((t.capstone_ids||[]).length||capstones.length),0)}</span></div>
        <div><b>${waiting}</b><span>waiting for AI scoring</span></div>
        <div><b>${drafts}</b><span>AI drafts to approve</span></div>
        <div><b>${done}</b><span>scores published</span></div></div>
      <div class="muted" style="margin:.2rem 0 1rem;font-size:.88rem">AI scoring: ask Claude in the ASCEND project to "score the new capstone submissions". It reads each repository and report, scores every rubric criterion with comments and saves a draft here. Open <b>Review</b> to adjust the marks and publish them to the team.</div>
      <div class="section-h"><h2>Teams</h2><span class="count">${teams.length}</span></div>
      ${teams.length?`<div class="tablewrap"><table>
        <thead><tr><th>Team</th><th>Members</th>${capstones.map(c=>`<th>Project ${esc(c.code||"")}</th>`).join("")}</tr></thead>
        <tbody>${teams.map(t=>`<tr><td class="who"><b>${esc(t.name)}</b></td>
          <td>${t.members.map(id=>esc(pmap[id]?.full_name||"?")).join(", ")}</td>
          ${capstones.map(c=>cell(c,t)).join("")}</tr>`).join("")}</tbody></table></div>`
        :emptyBlock("No teams yet","Teams are drawn by the programme office.",I.rocket)}
      <div class="section-h"><h2>Projects</h2></div>
      <div class="stack">${projectsHTML(null)}</div>`;
    mount.querySelectorAll("[data-editcap]").forEach(b=>b.addEventListener("click",()=>editCapstone(capstones.find(c=>c.id===b.dataset.editcap))));
    mount.querySelectorAll("[data-rev]").forEach(b=>b.addEventListener("click",()=>{
      const s=subs.find(x=>x.id===b.dataset.rev);
      reviewCapstoneSub(s,capstones.find(c=>c.id===s.capstone_id),teams.find(t=>t.id===s.team_id),pmap,aiOf[s.id],()=>render());}));
    return;
  }

  /* ---------------- staff view ---------------- */
  const myTeam=teams.find(t=>t.members.includes(Auth.user.id));
  mount.innerHTML=`
    <div class="page-h"><div><h1>Capstone projects</h1><p>Two industry projects for your team, due ${fmtDate(capstones[0].due_at)}.</p></div></div>
    ${myTeam?`<div class="hero" data-accent="flame">
        <div class="kicker">Your capstone team</div>
        <h2>${esc(myTeam.name)}</h2>
        <p>You will build your two projects together. Every member must be able to explain all of the work in the viva.</p>
        <div class="peak" style="color:rgba(255,255,255,.16)">${I.rocket}</div></div>
      ${capMemberChips(myTeam.members,pmap,Auth.user.id)}`
      :`<div class="card card--pad">You are not in a capstone team yet. Please contact the programme office.</div>`}
    <div class="section-h"><h2>Your team's two projects</h2></div>
    <div class="stack">${projectsHTML(myTeam||null)}</div>
    <details class="card card--pad capall"><summary><b>All teams</b> <span class="count">${teams.length}</span></summary>
      <div class="capall__grid">${teams.map(t=>`<div class="capall__t${myTeam&&t.id===myTeam.id?" is-me":""}"><b>${esc(t.name)}</b> <span class="muted">· ${(t.capstone_ids||[]).map(id=>"Project "+esc(capstones.find(c=>c.id===id)?.code||"")).join(" + ")}</span>
        <div class="muted">${t.members.map(id=>esc(pmap[id]?.full_name||"?")).join(" · ")}</div></div>`).join("")}</div></details>`;
  mount.querySelectorAll("[data-capsubmit]").forEach(btn=>btn.addEventListener("click",async e=>{
    e.preventDefault();
    const capId=btn.dataset.capsubmit, f=mount.querySelector(`[data-capform="${capId}"]`);
    const git=f.elements.git.value.trim(), drive=f.elements.drive.value.trim(), rec=f.elements.rec.value.trim(), contrib=f.elements.contrib.value.trim();
    if(!git||!isURL(git)){ toast("Add the team's public Git repository link","err"); f.elements.git.focus(); return; }
    if(!drive||!isURL(drive)){ toast("Add the Google Drive link to your report and deck","err"); f.elements.drive.focus(); return; }
    if(rec && !isURL(rec)){ toast("The recording link isn't a valid URL","err"); return; }
    if(contrib.length<20){ toast("Add the team contribution statement — who did what","err"); f.elements.contrib.focus(); return; }
    const cap=capstones.find(c=>c.id===capId);
    btn.disabled=true; btn.textContent="Submitting…";
    try{ await db.submitTeamCapstone({capstone_id:capId,team_id:myTeam.id,project_title:cap.title,summary:f.elements.summary.value.trim(),git_url:git,drive_url:drive,recording_url:rec,contribution:contrib});
      toast("Submitted for "+myTeam.name); render(); }
    catch(err){ toast(err.message||"Couldn't submit","err"); btn.disabled=false; btn.textContent="Submit for the team"; }
  }));
}

function reviewCapstoneSub(s,cap,team,pmap,ai,after){
  const rb=cap.rubric||[];
  const base=s.rubric_scores&&s.rubric_scores.length?s.rubric_scores:(ai?.scores||[]);
  const sc=Object.fromEntries(base.map(x=>[x.key,x]));
  openModal({title:`${team?esc(team.name):"Submission"} — Project ${esc(cap.code||"")}`,wide:true,bodyHTML:`
    <div class="muted" style="margin-bottom:.4rem">Submitted ${fmtDT(s.submitted_at)}${pmap[s.user_id]?` by ${esc(pmap[s.user_id].full_name)}`:""}
      · members: ${(team?.members||[]).map(id=>esc(pmap[id]?.full_name||"?")).join(", ")}</div>
    ${linkChips(s)}
    ${s.summary?`<div class="capp__fb"><b>Summary</b><p>${esc(s.summary)}</p></div>`:""}
    ${s.contribution?`<div class="capp__fb"><b>Contribution statement</b><p>${esc(s.contribution)}</p></div>`:""}
    ${ai?`<div class="capai">AI draft (${esc(ai.model||"Claude")}, ${fmtDT(ai.updated_at)}): <b>${ai.total??"—"} / 100</b>. Adjust anything below, then publish.</div>`
        :`<div class="capai capai--none">No AI draft yet — ask Claude to score this submission, or score it by hand below.</div>`}
    <form data-rf>
      <div class="tablewrap capr"><table><thead><tr><th>Criterion</th><th style="width:6.5rem">Score</th><th>Comment</th></tr></thead><tbody>
        ${rb.map(r=>`<tr><td><b>${esc(r.criterion)}</b><div class="muted" style="font-size:.78rem">max ${r.max}</div></td>
          <td><input class="input" type="number" min="0" max="${r.max}" step="0.5" name="p_${r.key}" value="${sc[r.key]?.points??""}"/></td>
          <td><textarea name="c_${r.key}" rows="2">${esc(sc[r.key]?.comment||"")}</textarea></td></tr>`).join("")}
        <tr class="capr__tot"><td><b>Total</b></td><td><b data-total>—</b> / 100</td><td></td></tr>
      </tbody></table></div>
      <div class="field"><label>Overall feedback to the team</label>
        <textarea name="feedback" rows="5">${esc(s.feedback||ai?.feedback||"")}</textarea></div>
    </form>`,
    footerHTML:`<button class="btn btn--ghost" data-cancel>Cancel</button>
      <button class="btn btn--ghost" data-return>Return for changes</button>
      <button class="btn btn--primary" data-publish>Publish score</button>`});
  const f=$("[data-rf]");
  const collect=()=>rb.map(r=>({key:r.key,criterion:r.criterion,max:r.max,points:f.elements["p_"+r.key].value===""?null:Math.min(r.max,Math.max(0,Number(f.elements["p_"+r.key].value))),comment:f.elements["c_"+r.key].value.trim()}));
  const tot=()=>{const c=collect(); const t=c.reduce((a,x)=>a+(x.points||0),0); $("[data-total]").textContent=c.some(x=>x.points==null)?`${t} (incomplete)`:t; return {c,t};};
  f.addEventListener("input",tot); tot();
  $("[data-cancel]").addEventListener("click",closeModal);
  $("[data-return]").addEventListener("click",async()=>{
    const fb=f.elements.feedback.value.trim(); if(!fb){ toast("Write what the team should change","err"); return; }
    try{ await db.reviewCapstone(s.id,{status:"returned",grade:null,feedback:fb}); toast("Returned to the team"); closeModal(); after(); }catch(e){ toast(e.message,"err"); }
  });
  $("[data-publish]").addEventListener("click",async()=>{
    const {c,t}=tot();
    if(c.some(x=>x.points==null)){ toast("Give a score for every criterion","err"); return; }
    try{ await db.reviewCapstone(s.id,{status:"reviewed",grade:Math.round(t),feedback:f.elements.feedback.value.trim(),rubric_scores:c}); toast("Score published to the team"); closeModal(); after(); }
    catch(e){ toast(e.message,"err"); }
  });
}

/* =============================================================== REVIEW (trainer/admin) */
async function viewReview(mount){
  if(!Auth.canManage){ mount.innerHTML=emptyBlock("Not available","This page is for trainers and admins."); return; }
  const [assignments,people]=await Promise.all([db.assignments(),db.people()]);
  const pmap=Object.fromEntries(people.map(p=>[p.id,p]));
  mount.innerHTML=`
    <div class="page-h"><div><h1>Review work</h1><p>Grade and give feedback on assignment submissions.</p></div></div>
    <div class="field" style="max-width:460px"><label>Choose an assignment</label>
      <select class="input" data-pick>${assignments.map(a=>`<option value="${a.id}">${esc(a.title)}</option>`).join("")||`<option>No assignments</option>`}</select></div>
    <div id="revbody"></div>`;
  const pick=$("[data-pick]");
  const load=async ()=>{
    if(!pick||!pick.value){ $("#revbody").innerHTML=emptyBlock("No assignments","Create an assignment first.",I.clip); return; }
    const aid=pick.value; const subs=await db.submissionsFor(aid);
    $("#revbody").innerHTML = subs.length?`<div class="tablewrap"><table>
      <thead><tr><th>Member</th><th>Links</th><th>Submitted</th><th>Status</th><th>Grade</th><th></th></tr></thead>
      <tbody>${subs.map(s=>{const p=pmap[s.user_id]||{};return `<tr>
        <td class="who">${esc(p.full_name||s.user_id)}<div class="muted" style="font-weight:400;font-size:.8rem">${esc(p.email||"")}</div></td>
        <td>${linkChips(s)}</td>
        <td>${fmtDate(s.submitted_at)}</td><td>${statusBadge({status:s.status})}</td>
        <td>${s.grade!=null?`<b>${s.grade}</b>`:"—"}</td>
        <td style="text-align:right"><button class="btn btn--ghost btn--sm" data-rev="${s.id}">${s.status==="submitted"?"Review":"Edit review"}</button></td></tr>`;}).join("")}</tbody>
    </table></div>`:emptyBlock("No submissions yet","No one has submitted this assignment.",I.inbox);
    $("#revbody").querySelectorAll("[data-rev]").forEach(b=>b.addEventListener("click",()=>reviewSubmission(subs.find(s=>s.id===b.dataset.rev),pmap,load,(assignments.find(x=>x.id===aid)||{}).points)));
  };
  pick?.addEventListener("change",load); await load();
}
function reviewSubmission(s,pmap,after,points){
  const p=pmap[s.user_id]||{};
  const pts=Number(points)||100;
  openModal({title:`Review — ${p.full_name||"Member"}`,wide:true,bodyHTML:`
    <div class="muted" style="font-size:.85rem;margin-bottom:.6rem">Submitted ${fmtDT(s.submitted_at)}${s.reviewed_at?` · last reviewed ${fmtDT(s.reviewed_at)}`:""}</div>
    ${linkChips(s)}
    ${s.notes?`<div class="ab-fb" style="margin-top:.8rem"><div class="ab-fb__l">Participant's note</div><div class="ab-fb__t">${linkify(s.notes).replace(/\n/g,"<br>")}</div></div>`:""}
    <form data-rf style="margin-top:1rem">
      <div class="row2">
        <div class="field"><label>Status</label><select class="input" name="status">
          ${[["submitted","Awaiting review"],["reviewed","Reviewed (final)"],["returned","Returned for changes"]].map(([v,l])=>`<option value="${v}" ${s.status===v?"selected":""}>${l}</option>`).join("")}</select></div>
        <div class="field"><label>Grade <span class="hint">out of ${pts}</span></label><input class="input" type="number" name="grade" value="${s.grade??""}" min="0" max="${pts}" step="1"/></div>
      </div>
      <div class="field"><label>Feedback <span class="hint">the participant sees this exactly as written</span></label><textarea name="feedback" rows="7" placeholder="What was strong, what to improve…">${esc(s.feedback||"")}</textarea></div>
    </form>`,
    footerHTML:`<button class="btn btn--ghost" data-cancel>Cancel</button><button class="btn btn--primary" data-save>Save review</button>`});
  $("[data-cancel]").addEventListener("click",closeModal);
  $("[data-save]").addEventListener("click",async()=>{
    const f=$("[data-rf]");
    const graw=f.elements.grade.value.trim();
    const grade=graw===""?null:Math.round(Number(graw));
    if(grade!=null && (isNaN(grade)||grade<0||grade>pts)){ toast(`Grade must be between 0 and ${pts}`,"err"); f.elements.grade.focus(); return; }
    const feedback=f.elements.feedback.value.trim();
    let status=f.elements.status.value;
    // Giving a grade or feedback on a pending submission marks it reviewed.
    if(status==="submitted" && (grade!=null || feedback)) status="reviewed";
    try{ await db.review(s.id,{status,grade,feedback}); toast(status==="returned"?"Returned to participant":"Review saved"); closeModal(); after(); }
    catch(e){ toast(e.message,"err"); }
  });
}

/* =============================================================== SCHEDULE */
const sessType=(s)=> /Classroom/i.test(s.platform)?{c:'ev-class',l:'Classroom',b:'due'}
  : /Self-study/i.test(s.platform)?{c:'ev-lab',l:'Lab',b:'submitted'}
  : {c:'ev-lec',l:'Lecture',b:'reviewed'};

async function viewSchedule(mount){
  const [courses,sessions]=await Promise.all([db.courses(),db.allSessions()]);
  const cmap=Object.fromEntries(courses.map(c=>[c.id,c]));
  const S=sessions.filter(s=>s.scheduled_at).sort((a,b)=>new Date(a.scheduled_at)-new Date(b.scheduled_at));
  const byDay={};
  for(const s of S){ const d=new Date(s.scheduled_at); const key=`${d.getFullYear()}-${d.getMonth()}`; byDay[key]=byDay[key]||{}; const dk=d.getDate(); (byDay[key][dk]=byDay[key][dk]||[]).push(s); }
  const months=[...new Set(S.map(s=>{const d=new Date(s.scheduled_at);return d.getFullYear()*12+d.getMonth();}))].sort((a,b)=>a-b);
  const now=new Date(); const nowIdx=now.getFullYear()*12+now.getMonth();
  let mi=months.findIndex(m=>m>=nowIdx); if(mi<0) mi=Math.max(0,months.length-1);
  let sel=null;

  const daySessions=(list,d,year,mon)=>{
    const dd=new Date(year,mon,d).toLocaleDateString("en-IN",{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    return `<div class="section-h"><h2>${dd}</h2><span class="count">${list.length} session${list.length!==1?'s':''}</span></div>
      <div class="rows">${list.map(s=>{const t=sessType(s);
        let action="";
        if(s.recording_url) action=`<a class="btn btn--primary btn--sm" href="${esc(s.recording_url)}" target="_blank" rel="noopener">${I.play} Recording</a>`;
        else if(s.join_url && !isPast(s.scheduled_at)) action=`<a class="btn btn--primary btn--sm" href="${esc(s.join_url)}" target="_blank" rel="noopener">Join ${I.ext}</a>`;
        return `<div class="rowc" data-open-session="${s.id}" style="cursor:pointer">
          <div class="rowc__ic">${t.c==='ev-lab'?I.book:(s.recording_url?I.play:I.cal)}</div>
          <div class="rowc__main"><h4>${esc(s.title)}</h4>
            <div class="sub"><span class="badge ${t.b}">${t.l}</span><span>${fmtDT(s.scheduled_at)}</span><span>${esc(s.platform||'')}</span></div></div>
          <div class="rowc__act">${action}<span style="color:var(--muted-2)">${I.chev}</span></div></div>`;
      }).join("")}</div>`;
  };

  const paint=()=>{
    if(!months.length){ mount.innerHTML=`<div class="page-h"><div><h1>Schedule</h1></div></div>${emptyBlock("No sessions scheduled","They'll appear here once added.",I.cal)}`; return; }
    const mnum=months[mi]; const year=Math.floor(mnum/12); const mon=mnum%12;
    const monthName=new Date(year,mon,1).toLocaleDateString("en-IN",{month:"long",year:"numeric"});
    const first=new Date(year,mon,1); const lead=(first.getDay()+6)%7; const days=new Date(year,mon+1,0).getDate();
    const dayMap=byDay[`${year}-${mon}`]||{};
    let cells="";
    for(let i=0;i<lead;i++) cells+=`<div class="cal-cell cal-empty"></div>`;
    for(let d=1;d<=days;d++){
      const list=dayMap[d]||[];
      const isSel=sel===d, isToday=now.getFullYear()===year&&now.getMonth()===mon&&now.getDate()===d;
      const chips=list.slice(0,3).map(s=>{const t=sessType(s);return `<span class="cal-ev ${t.c}${s.recording_url?' has-rec':''}" title="${esc(s.title)}">${esc(s.title)}</span>`;}).join("");
      cells+=`<div class="cal-cell${list.length?' cal-has':''}${isSel?' cal-sel':''}${isToday?' cal-today':''}" ${list.length?`data-day="${d}"`:''}>
        <div class="cal-date">${d}</div>${chips}${list.length>3?`<span class="cal-more">+${list.length-3} more</span>`:""}</div>`;
    }
    mount.innerHTML=`
      <div class="page-h"><div><h1>Schedule</h1><p>Calendar of every lecture, lab and classroom session — click a day to see details.</p></div></div>
      <div class="cal-legend">
        <span><i class="dot ev-lec"></i> Online lecture</span>
        <span><i class="dot ev-class"></i> Classroom</span>
        <span><i class="dot ev-lab"></i> Self-learning lab</span>
        <span><i class="dot rec"></i> Recording available</span>
      </div>
      <div class="cal">
        <div class="cal-head">
          <button class="btn btn--ghost btn--sm" data-prev ${mi<=0?'disabled':''}>${I.back}</button>
          <div class="cal-title">${monthName}</div>
          <button class="btn btn--ghost btn--sm" data-next ${mi>=months.length-1?'disabled':''}>${I.chev}</button>
        </div>
        <div class="cal-grid cal-dow">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`<div class="cal-dowc">${d}</div>`).join("")}</div>
        <div class="cal-grid">${cells}</div>
      </div>
      <div id="cal-detail">${sel&&dayMap[sel]?daySessions(dayMap[sel],sel,year,mon):`<p class="muted" style="margin-top:1.1rem">Select a day to see its sessions.</p>`}</div>`;
    $("[data-prev]")?.addEventListener("click",()=>{ if(mi>0){mi--;sel=null;paint();} });
    $("[data-next]")?.addEventListener("click",()=>{ if(mi<months.length-1){mi++;sel=null;paint();} });
    mount.querySelectorAll("[data-day]").forEach(el=>el.addEventListener("click",()=>{ sel=Number(el.dataset.day); paint(); }));
    mount.querySelectorAll("[data-open-session]").forEach(el=>el.addEventListener("click",e=>{ if(e.target.closest('a')) return; location.hash=`#/session/${el.dataset.openSession}`; }));
  };
  paint();
}

async function viewSession(mount,r){
  const s=await db.session(r.id);
  if(!s){ mount.innerHTML=emptyBlock("Session not found","It may have been removed.",I.cal); return; }
  const courses=await db.courses(); const c=courses.find(x=>x.id===s.course_id);
  const t=sessType(s); const past=isPast(s.scheduled_at);
  const accent = t.c==='ev-lab'?'teal':t.c==='ev-class'?'flame':'violet';
  mount.innerHTML=`
    <button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} Back to schedule</button>
    <div class="hero" data-accent="${accent}">
      <div class="kicker">${esc(c?c.title:'Session')} · ${t.l}</div>
      <h2>${esc(s.title)}</h2>
      <p>${fmtDT(s.scheduled_at)} · ${esc(s.platform||'')} · ${s.duration_mins||60} min</p>
      <div class="peak" style="color:rgba(255,255,255,.16)">${I.peak}</div>
    </div>
    ${s.description?`<div class="card card--pad" style="margin-top:1rem"><p style="white-space:pre-wrap;color:var(--muted);margin:0">${esc(s.description)}</p></div>`:""}
    <div class="section-h"><h2>Session content</h2></div>
    <div class="card card--pad">
      <div class="chips">
        ${s.recording_url?`<a class="mchip" href="${esc(s.recording_url)}" target="_blank" rel="noopener">${I.play} Watch recording ${I.ext}</a>`:""}
        ${s.join_url&&!past?`<a class="mchip" href="${esc(s.join_url)}" target="_blank" rel="noopener">${I.link} Join live ${I.ext}</a>`:""}
        ${c?`<a class="mchip" href="#/course/${c.id}">${I.book} Open course &amp; materials</a>`:""}
      </div>
      ${!s.recording_url&&past?`<p class="muted" style="margin:.8rem 0 0">Recording will appear here once the trainer uploads it.</p>`:""}
      ${t.c==='ev-lab'?`<p class="muted" style="margin:.8rem 0 0">Self-paced lab — revise the module and complete the assigned exercises (see Assignments).</p>`:""}
    </div>
    ${Auth.canManage?`<div style="margin-top:1rem"><button class="btn btn--ghost btn--sm" data-edit>${I.edit} Edit session</button></div>`:""}`;
  $("[data-back]").addEventListener("click",()=>location.hash='#/recordings');
  $("[data-edit]")?.addEventListener("click",()=>editSession(s.course_id,s));
}

/* =============================================================== RECORDINGS (daily feed) */
async function viewRecordings(mount){
  const courses=await db.courses();
  const cmap=Object.fromEntries(courses.map(c=>[c.id,c]));
  const all=await db.allSessions();
  const M=Auth.canManage;
  const recs=all.filter(s=>s.recording_url);
  recs.sort((a,b)=>new Date(b.scheduled_at||0)-new Date(a.scheduled_at||0));
  // sessions with no recording yet (managers can attach one)
  const pending=all.filter(s=>!s.recording_url).sort((a,b)=>new Date(a.scheduled_at||0)-new Date(b.scheduled_at||0));
  // group by day
  const groups={};
  for(const s of recs){ const key=s.scheduled_at?fmtDate(s.scheduled_at):"Undated"; (groups[key]=groups[key]||[]).push(s); }
  const keys=Object.keys(groups);

  const managerRow=(s)=>`<div class="rowc__act" style="gap:.35rem">
      <a class="btn btn--primary btn--sm" href="${esc(s.recording_url)}" target="_blank" rel="noopener">${I.play} Watch ${I.ext}</a>
      <button class="btn btn--ghost btn--sm" data-edit-rec="${s.id}" title="Edit link">${I.edit}</button>
      <button class="btn btn--danger btn--sm" data-rm-rec="${s.id}" title="Remove recording">${I.trash}</button>
    </div>`;
  const staffRow=(s)=>`<div class="rowc__act"><a class="btn btn--primary btn--sm" href="${esc(s.recording_url)}" target="_blank" rel="noopener">${I.play} Watch ${I.ext}</a><span style="color:var(--muted-2)">${I.chev}</span></div>`;

  mount.innerHTML=`
    <div class="page-h"><div><h1>Recordings</h1><p>Daily session recordings — catch up on anything you missed.</p></div>
      ${M?`<button class="btn btn--primary" data-add-rec>${I.plus} Add recording</button>`:""}</div>

    ${M&&pending.length?`
      <div class="card card--pad" style="margin-bottom:1.4rem;border-color:var(--flame);background:linear-gradient(180deg,rgba(242,102,31,.06),transparent)">
        <div class="between" style="align-items:center;margin-bottom:.6rem">
          <h3 style="font-family:var(--font-d);margin:0">${I.clock||I.cal} Sessions waiting for a recording</h3>
          <span class="count">${pending.length}</span></div>
        <div class="rows">${pending.slice(0,8).map(s=>{const c=cmap[s.course_id];return `
          <div class="rowc">
            <div class="rowc__ic">${I.cal}</div>
            <div class="rowc__main"><h4>${esc(s.title)}</h4>
              <div class="sub"><span>${c?esc(c.title):"General"}</span><span>${fmtDT(s.scheduled_at)}</span><span>${esc(s.platform||"Zoom")}</span></div></div>
            <div class="rowc__act"><button class="btn btn--dark btn--sm" data-attach-rec="${s.id}">${I.plus} Add recording</button></div></div>`;}).join("")}</div>
        ${pending.length>8?`<p class="muted" style="margin:.7rem 0 0;font-size:.85rem">+ ${pending.length-8} more in the Schedule.</p>`:""}
      </div>`:""}

    ${recs.length?keys.map(k=>`
      <div class="section-h"><h2>${esc(k)}</h2><span class="count">${groups[k].length}</span></div>
      <div class="rows">${groups[k].map(s=>{const c=cmap[s.course_id];return `
        <div class="rowc" data-open-session="${s.id}" style="cursor:pointer">
          <div class="rowc__ic">${I.play}</div>
          <div class="rowc__main"><h4>${esc(s.title)}</h4>
            <div class="sub"><span>${c?esc(c.title):"General"}</span><span>${fmtDT(s.scheduled_at)}</span><span>${esc(s.platform||"Zoom")}</span></div></div>
          ${M?managerRow(s):staffRow(s)}</div>`;}).join("")}</div>`).join("")
      :emptyBlock("No recordings yet",M?"Use “Add recording” above to post the first one.":"Recording links appear here as soon as trainers post them after each class.",I.play)}`;

  mount.querySelectorAll("[data-open-session]").forEach(el=>el.addEventListener("click",e=>{ if(e.target.closest('a,button')) return; location.hash=`#/session/${el.dataset.openSession}`; }));
  if(M){
    $("[data-add-rec]")?.addEventListener("click",()=>addRecording());
    mount.querySelectorAll("[data-attach-rec]").forEach(b=>b.addEventListener("click",()=>addRecording(b.dataset.attachRec)));
    mount.querySelectorAll("[data-edit-rec]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();addRecording(b.dataset.editRec);}));
    mount.querySelectorAll("[data-rm-rec]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();
      confirmModal("Remove the recording link from this session? The session stays in the schedule; only the recording link is cleared.",
        async()=>{ await db.update("sessions",b.dataset.rmRec,{recording_url:""}); toast("Recording removed"); render(); });
    }));
  }
}

// Add / attach / edit a recording. preId (optional) = a session id to attach the recording to (or edit).
async function addRecording(preId){
  const [all,courses]=await Promise.all([db.allSessions(),db.courses()]);
  const pre=preId?all.find(s=>s.id===preId):null;
  const pending=all.filter(s=>!s.recording_url).sort((a,b)=>new Date(a.scheduled_at||0)-new Date(b.scheduled_at||0));
  // when editing an existing recording, make sure its own session is selectable
  const sessOpts=[{value:"",label:"➕ New recording entry (not in the schedule)"}]
    .concat((pre&&pre.recording_url?[pre]:[]).concat(pending).map(s=>({value:s.id,label:`${s.scheduled_at?fmtDate(s.scheduled_at)+" · ":""}${s.title}`})));
  const editing = !!(pre && pre.recording_url);
  formModal({
    title: editing?"Edit recording link":(pre?"Add recording":"Add a recording"),
    submitLabel: editing?"Save link":"Save recording", wide:true,
    fields:[
      {name:"session_id",label:"For which session?",type:"select",options:sessOpts,
        hint:"Pick a scheduled session, or choose “New recording entry” to add a standalone one."},
      {name:"recording_url",label:"Recording link",required:true,placeholder:"https://…  (Zoom cloud, YouTube, Google Drive)"},
      {name:"title",label:"Title",hint:"only for a new standalone entry",placeholder:"e.g. Day 4 — Chi-square & ANOVA"},
      {row:[
        {name:"scheduled_at",label:"Date & time",type:"datetime"},
        {name:"platform",label:"Platform",placeholder:"Zoom (Online)"},
      ]},
      {name:"course_id",label:"Course",type:"select",options:[{value:"",label:"— General —"},...courses.map(c=>({value:c.id,label:c.title}))]},
    ],
    values:{ session_id: pre?pre.id:"", recording_url: pre?.recording_url||"", platform:"Zoom (Online)", course_id: courses[0]?.id||"" },
    onSubmit:async(d)=>{
      if(!/^https?:\/\//i.test(d.recording_url)) throw new Error("Enter a full link starting with https://");
      if(d.session_id){
        await db.update("sessions",d.session_id,{recording_url:d.recording_url});
      }else{
        if(!d.title) throw new Error("Give the recording a title, or pick a scheduled session above.");
        await db.create("sessions",{
          title:d.title, recording_url:d.recording_url,
          scheduled_at:d.scheduled_at||null, platform:d.platform||"Zoom",
          duration_mins:120, course_id:d.course_id||null, sort_order:Date.now()
        });
      }
      toast("Recording saved"); render();
    }});
}

/* =============================================================== FORUM */
async function viewForum(mount){
  const [threads,courses,people]=await Promise.all([db.threads(),db.courses(),db.people().catch(()=>[])]);
  const cmap=Object.fromEntries(courses.map(c=>[c.id,c]));
  const pmap=Object.fromEntries(people.map(p=>[p.id,p]));
  mount.innerHTML=`
    <div class="page-h"><div><h1>Discussion forum</h1><p>Ask a doubt, help a colleague — trainers chime in here too.</p></div>
      <button class="btn btn--primary" data-new>${I.plus} New question</button></div>
    <div class="stack">${threads.length?threads.map(t=>{
      const c=cmap[t.course_id]; const a=pmap[t.author_id];
      return `<div class="thread" data-open="${t.id}" style="cursor:pointer">
        <div class="between" style="align-items:flex-start">
          <div style="min-width:0">
            <h3 style="font-family:var(--font-d);font-size:1.05rem;margin:0 0 .25rem">
              ${t.is_pinned?`<span class="badge admin" style="margin-right:.3rem">${I.pin} Pinned</span>`:""}${esc(t.title)}</h3>
            <div class="muted" style="font-size:.83rem">${esc(a?.full_name||"Member")} · ${c?esc(c.title)+" · ":""}${fmtDate(t.created_at)}</div>
          </div>
          <div style="flex:none;text-align:right">
            ${t.is_resolved?`<span class="badge returned">${I.check} Resolved</span>`:`<span class="badge due">Open</span>`}
            <div class="muted" style="font-size:.82rem;margin-top:.35rem">${t.reply_count} ${t.reply_count===1?"reply":"replies"}</div>
          </div>
        </div>
        ${t.body?`<p class="muted" style="margin:.5rem 0 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(t.body)}</p>`:""}
      </div>`;
    }).join(""):emptyBlock("No questions yet","Be the first to start a discussion.",I.chat)}</div>`;
  mount.querySelectorAll("[data-open]").forEach(el=>el.addEventListener("click",()=>location.hash=`#/thread/${el.dataset.open}`));
  $("[data-new]").addEventListener("click",()=>newThread());
}
async function newThread(){
  const courses=await db.courses();
  formModal({title:"Ask a question", submitLabel:"Post question", wide:true,
    fields:[
      {name:"title",label:"Question",required:true,placeholder:"e.g. How do I resolve a merge conflict?"},
      {name:"course_id",label:"Related course",type:"select",options:[{value:"",label:"— General —"},...courses.map(c=>({value:c.id,label:c.title}))]},
      {name:"body",label:"Details",type:"textarea",rows:5,placeholder:"Describe what you tried and where you're stuck."},
    ], values:{course_id:""},
    onSubmit:async(d)=>{ const t=await db.createThread(d); toast("Question posted"); location.hash=`#/thread/${t.id}`; }});
}

async function viewThread(mount,r){
  const t=await db.thread(r.id);
  if(!t){ mount.innerHTML=emptyBlock("Question not found","It may have been removed.",I.chat); return; }
  const [replies,courses,people]=await Promise.all([db.threadReplies(t.id),db.courses(),db.people().catch(()=>[])]);
  const cmap=Object.fromEntries(courses.map(c=>[c.id,c]));
  const pmap=Object.fromEntries(people.map(p=>[p.id,p]));
  const c=cmap[t.course_id]; const author=pmap[t.author_id];
  const mine=t.author_id===Auth.user.id;
  const bubble=(who,when,body,tag)=>`
    <div class="rowc" style="align-items:flex-start">
      <div class="rowc__ic" style="background:var(--grad)">${esc(initials(who))}</div>
      <div class="rowc__main">
        <div class="between" style="margin-bottom:.2rem"><b style="font-size:.92rem">${esc(who)} ${tag||""}</b><span class="muted" style="font-size:.78rem">${fmtDT(when)}</span></div>
        <p style="white-space:pre-wrap;margin:0;color:var(--text)">${esc(body)}</p>
      </div></div>`;
  mount.innerHTML=`
    <button class="btn btn--ghost btn--sm" data-back style="margin-bottom:1rem">${I.back} All questions</button>
    <div class="card card--pad">
      <div class="between" style="align-items:flex-start">
        <div style="min-width:0"><h1 style="font-family:var(--font-d);font-size:1.4rem;letter-spacing:-.02em;margin:0 0 .3rem">${t.is_pinned?`<span class="badge admin" style="margin-right:.4rem">${I.pin} Pinned</span>`:""}${esc(t.title)}</h1>
          <div class="muted" style="font-size:.83rem">${esc(author?.full_name||"Member")} · ${c?esc(c.title)+" · ":""}${fmtDT(t.created_at)}</div></div>
        <div style="flex:none">${t.is_resolved?`<span class="badge returned">${I.check} Resolved</span>`:`<span class="badge due">Open</span>`}</div>
      </div>
      ${t.body?`<p style="white-space:pre-wrap;color:var(--muted);margin:1rem 0 0">${esc(t.body)}</p>`:""}
      ${(Auth.canManage||mine)?`<div class="between" style="margin-top:1rem;padding-top:.9rem;border-top:1px solid var(--line)">
        <span class="muted" style="font-size:.82rem">Manage</span>
        <div style="display:flex;gap:.4rem;flex-wrap:wrap">
          <button class="btn btn--ghost btn--sm" data-resolve>${t.is_resolved?"Reopen":"Mark resolved"}</button>
          ${Auth.canManage?`<button class="btn btn--ghost btn--sm" data-pin>${t.is_pinned?"Unpin":"Pin"}</button>`:""}
          <button class="btn btn--danger btn--sm" data-del>${I.trash} Delete</button>
        </div></div>`:""}
    </div>

    <div class="section-h"><h2>Replies</h2><span class="count">${replies.length}</span></div>
    <div class="rows">${replies.map(rp=>bubble(pmap[rp.author_id]?.full_name||"Member",rp.created_at,rp.body,
      rp.is_answer?`<span class="badge returned" style="margin-left:.3rem">${I.check} Answer</span>`:(pmap[rp.author_id]?.role==="trainer"||pmap[rp.author_id]?.role==="admin"?`<span class="badge submitted" style="margin-left:.3rem">${roleLabel(pmap[rp.author_id].role)}</span>`:"")
    )).join("")||`<p class="muted">No replies yet — be the first to help.</p>`}</div>

    <div class="card card--pad" style="margin-top:1rem">
      <form data-rform>
        <div class="field"><label>Your reply</label><textarea name="body" placeholder="Share what you know…"></textarea></div>
        <button class="btn btn--primary" data-send>${I.send} Post reply</button>
      </form>
    </div>`;
  $("[data-back]").addEventListener("click",()=>location.hash="#/forum");
  $("[data-send]").addEventListener("click",async e=>{
    e.preventDefault();
    const f=$("[data-rform]"); const body=f.elements.body.value.trim();
    if(!body){ toast("Write a reply first","err"); return; }
    const btn=$("[data-send]"); btn.disabled=true; btn.textContent="Posting…";
    try{ await db.createReply({thread_id:t.id,body}); toast("Reply posted"); render(); }
    catch(err){ toast(err.message||"Couldn't post","err"); btn.disabled=false; btn.textContent="Post reply"; }
  });
  $("[data-resolve]")?.addEventListener("click",async()=>{ try{ await db.update("threads",t.id,{is_resolved:!t.is_resolved}); toast(t.is_resolved?"Reopened":"Marked resolved"); render(); }catch(e){ toast(e.message,"err"); } });
  $("[data-pin]")?.addEventListener("click",async()=>{ try{ await db.update("threads",t.id,{is_pinned:!t.is_pinned}); toast(t.is_pinned?"Unpinned":"Pinned"); render(); }catch(e){ toast(e.message,"err"); } });
  $("[data-del]")?.addEventListener("click",()=>confirmModal("Delete this question and all its replies?",async()=>{ await db.remove("threads",t.id); toast("Deleted"); location.hash="#/forum"; }));
}

/* =============================================================== PROFILE */
async function viewProfile(mount){
  const p=Auth.profile||{};
  const badge=p.role==="admin"?`<span class="badge admin">Administrator</span>`
    :p.role==="trainer"?`<span class="badge submitted">Trainer</span>`
    :`<span class="badge closed">Executive</span>`;
  mount.innerHTML=`
    <div class="page-h"><div><h1>Profile</h1><p>Your account details.</p></div></div>
    <div class="card card--pad" style="max-width:520px">
      <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.3rem">
        <div class="av" style="width:56px;height:56px;border-radius:14px;font-size:1.3rem">${esc(initials(p.full_name))}</div>
        <div><div style="font-family:var(--font-d);font-weight:600;font-size:1.2rem">${esc(p.full_name||"You")}</div>
          <div>${badge}</div></div>
      </div>
      <form data-pform>
        <div class="field"><label>Full name</label><input class="input" name="full_name" value="${esc(p.full_name||"")}"/></div>
        <div class="row2">
          <div class="field"><label>Designation <span class="hint">optional</span></label><input class="input" name="designation" value="${esc(p.designation||"")}"/></div>
          <div class="field"><label>Location / team <span class="hint">optional</span></label><input class="input" name="team" value="${esc(p.team||"")}"/></div>
        </div>
        ${p.emp_no?`<div class="field"><label>Employee number</label><input class="input" value="${esc(p.emp_no)}" disabled/></div>`:""}
        <div class="field"><label>Login email</label><input class="input" value="${esc(p.email||"")}" disabled/></div>
        <button class="btn btn--primary" data-save>Save changes</button>
      </form>
    </div>

    <div class="section-h"><h2>Password &amp; security</h2></div>
    <div class="card card--pad" style="max-width:520px">
      ${DEMO?`<p class="muted" style="margin:0">Password changes are available once the app is connected to Supabase. In demo mode nothing is saved.</p>`:`
      <form data-pwform>
        <div class="field"><label>New password <span class="hint">at least 6 characters</span></label>
          <input class="input" name="p1" type="password" placeholder="••••••••" autocomplete="new-password"/></div>
        <div class="field"><label>Confirm new password</label>
          <input class="input" name="p2" type="password" placeholder="••••••••" autocomplete="new-password"/></div>
        <button class="btn btn--dark" data-pw>Update password</button>
      </form>`}
    </div>`;
  $("[data-save]").addEventListener("click",async e=>{
    e.preventDefault();
    const f=$("[data-pform]");
    const patch={full_name:f.elements.full_name.value.trim(),team:f.elements.team.value.trim(),designation:f.elements.designation.value.trim()};
    try{ await db.update("profiles",p.id,patch); Auth.profile={...p,...patch}; toast("Profile updated"); render(); }
    catch(err){ toast(err.message,"err"); }
  });
  $("[data-pw]")?.addEventListener("click",async e=>{
    e.preventDefault();
    const f=$("[data-pwform]"); const p1=f.elements.p1.value, p2=f.elements.p2.value;
    if(p1.length<6){ toast("Password must be at least 6 characters","err"); return; }
    if(p1!==p2){ toast("The two passwords don't match","err"); return; }
    const btn=$("[data-pw]"); btn.disabled=true; btn.textContent="Updating…";
    try{ await Auth.changePassword(p1); if(p.must_change_password){ await db.update("profiles",p.id,{must_change_password:false}); Auth.profile.must_change_password=false; }
      toast("Password updated"); f.reset(); btn.disabled=false; btn.textContent="Update password"; }
    catch(err){ toast(err.message||"Couldn't update password","err"); btn.disabled=false; btn.textContent="Update password"; }
  });
}

/* ------------------------------------------------------------- ADMIN (people) */
async function viewAdmin(mount){
  if(!Auth.isAdmin){ mount.innerHTML=emptyBlock("Admins only","You don't have access to this page."); return; }
  const people=await db.people();
  const roleBadge=(r)=>r==="admin"?`<span class="badge admin">Admin</span>`:r==="trainer"?`<span class="badge submitted">Trainer</span>`:`<span class="badge closed">Executive</span>`;
  mount.innerHTML=`
    <div class="page-h"><div><h1>Manage people</h1><p>Set who is an executive (learner), a trainer, or an administrator.</p></div></div>
    <div class="tablewrap"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Team</th><th>Role</th><th>Change role</th></tr></thead>
      <tbody>${people.map(p=>`<tr>
        <td class="who">${esc(p.full_name||"—")}</td><td>${esc(p.email||"")}</td><td>${esc(p.team||"—")}</td>
        <td>${roleBadge(p.role)}</td>
        <td style="text-align:right">${p.id===Auth.user.id?`<span class="muted" style="font-size:.8rem">You</span>`:
          `<select class="input" style="max-width:170px;padding:.35rem .6rem" data-role="${p.id}">
            ${["staff","trainer","admin"].map(r=>`<option value="${r}" ${p.role===r?"selected":""}>${roleLabel(r)}</option>`).join("")}
          </select>`}</td></tr>`).join("")}</tbody>
    </table></div>
    <p class="muted" style="font-size:.85rem;margin-top:1rem">Executives are the staff members upskilling. Trainers manage content and review work. Admins can do everything, including this page.</p>`;
  mount.querySelectorAll("[data-role]").forEach(sel=>sel.addEventListener("change",async()=>{
    try{ await db.setRole(sel.dataset.role,sel.value); toast(`Role updated to ${roleLabel(sel.value)}`); render(); }catch(e){ toast(e.message,"err"); }
  }));
}

/* ---- manager editors (create/update via generic form modal) ---- */
function editCourse(c){
  formModal({title:c?"Edit course":"New course", submitLabel:c?"Save":"Create course",
    fields:[
      {name:"title",label:"Course title",required:true,placeholder:"Git & Version Control Fundamentals"},
      {name:"summary",label:"Summary",type:"textarea",placeholder:"One or two lines about this course."},
      {name:"syllabus",label:"Syllabus",type:"textarea",rows:6,hint:"topics / outline — line breaks preserved",placeholder:"Week 1 — …\nWeek 2 — …"},
      {row:[{name:"instructor",label:"Instructor",placeholder:"C-DAC Faculty"},
            {name:"accent",label:"Colour",type:"select",options:[{value:"navy",label:"Navy"},{value:"violet",label:"Violet"},{value:"flame",label:"Flame"},{value:"teal",label:"Teal"}]}]},
    ], values:c||{accent:"navy",instructor:"C-DAC Faculty"},
    onSubmit:async(d)=>{ if(c) await db.update("courses",c.id,d); else await db.create("courses",{...d,is_published:true,sort_order:Date.now()}); toast(c?"Course saved":"Course created"); render(); }});
}
function editSession(courseId,s){
  formModal({title:s?"Edit session":"Add session", submitLabel:s?"Save":"Add session", wide:true,
    fields:[
      {name:"title",label:"Session title",required:true,placeholder:"Branching & Merging in Practice"},
      {name:"description",label:"Description",type:"textarea"},
      {row:[{name:"scheduled_at",label:"Date & time",type:"datetime"},{name:"duration_mins",label:"Duration (min)",type:"number",placeholder:"60"}]},
      {row:[{name:"platform",label:"Platform",placeholder:"Zoom"},{name:"join_url",label:"Live join link",placeholder:"https://zoom.us/j/…"}]},
      {name:"recording_url",label:"Recording link",hint:"add after the class",placeholder:"https://… (Zoom cloud, YouTube, Drive)"},
    ], values:s||{platform:"Zoom",duration_mins:60},
    onSubmit:async(d)=>{ d.course_id=courseId; if(s) await db.update("sessions",s.id,d); else await db.create("sessions",{...d,sort_order:Date.now()}); toast(s?"Session saved":"Session added"); render(); }});
}
function editMaterial(courseId,m){
  formModal({title:m?"Edit material":"Add material", submitLabel:m?"Save":"Add material",
    fields:[
      {name:"title",label:"Title",required:true,placeholder:"Session 1 slides"},
      {name:"url",label:"Link",required:true,placeholder:"https://…  (Drive, PDF, repo…)"},
      {name:"kind",label:"Type",type:"select",options:[{value:"link",label:"Link"},{value:"slides",label:"Slides"},{value:"doc",label:"Document"},{value:"code",label:"Code / repo"},{value:"video",label:"Video"}]},
    ], values:m||{kind:"link"},
    onSubmit:async(d)=>{ d.course_id=courseId; if(m) await db.update("materials",m.id,d); else await db.create("materials",d); toast(m?"Material saved":"Material added"); render(); }});
}
async function editNote(n,presetCourse,presetKind){
  const courses=await db.courses();
  formModal({title:n?"Edit note":"Post note", submitLabel:n?"Save":"Post note", wide:true,
    fields:[
      {name:"title",label:"Note title",required:true,placeholder:"Git internals — the object model"},
      {row:[
        {name:"kind",label:"Section",type:"select",options:[{value:"note",label:"Faculty note"},{value:"prereq",label:"Prerequisite"}]},
        {name:"course_id",label:"Course",type:"select",options:[{value:"",label:"— General —"},...courses.map(c=>({value:c.id,label:c.title}))]},
      ]},
      {name:"body",label:"Note",type:"textarea",rows:8,placeholder:"Write the note here. Line breaks and indented code are preserved."},
      {name:"attachment_url",label:"Attachment link",hint:"optional — PDF / Drive doc",placeholder:"https://…"},
      {name:"author",label:"Author",placeholder:Auth.profile?.full_name||"Faculty"},
    ], values:n||{course_id:presetCourse||"",kind:presetKind||"note",author:Auth.profile?.full_name||"Faculty"},
    onSubmit:async(d)=>{ if(!d.course_id) d.course_id=null; if(!d.kind) d.kind="note"; if(n) await db.update("notes",n.id,d); else await db.create("notes",d); toast(n?"Note saved":"Note posted"); render(); }});
}
async function editAssignment(a){
  const courses=await db.courses();
  formModal({title:a?"Edit assignment":"New assignment", submitLabel:a?"Save":"Create assignment", wide:true,
    fields:[
      {name:"title",label:"Title",required:true,placeholder:"Set up your Git repository"},
      {name:"brief",label:"Brief",type:"textarea",rows:5,placeholder:"What to do, and what to submit (Git / Drive / recording)."},
      {row:[{name:"course_id",label:"Course",type:"select",options:[{value:"",label:"— General —"},...courses.map(c=>({value:c.id,label:c.title}))]},
            {name:"due_at",label:"Due date",type:"datetime"}]},
      {row:[{name:"points",label:"Points",type:"number",placeholder:"100"},
            {name:"is_open",label:"Accepting submissions",type:"select",options:[{value:"true",label:"Open"},{value:"false",label:"Closed"}]}]},
    ], values:a?{...a,is_open:String(a.is_open)}:{points:100,is_open:"true"},
    onSubmit:async(d)=>{ d.is_open=d.is_open==="true"; if(!d.course_id) d.course_id=null;
      if(a) await db.update("assignments",a.id,d); else await db.create("assignments",d); toast(a?"Assignment saved":"Assignment created"); render(); }});
}
async function editQuiz(q){
  const courses=await db.courses();
  formModal({title:q?"Edit quiz":"New quiz / contest", submitLabel:q?"Save":"Create", wide:true,
    fields:[
      {name:"title",label:"Title",required:true,placeholder:"NumPy filtering — quick check"},
      {name:"description",label:"Description",type:"textarea",rows:2,placeholder:"A short line about what it covers."},
      {row:[{name:"mode",label:"Type",type:"select",options:[{value:"practice",label:"Practice quiz"},{value:"contest",label:"Live contest"}]},
            {name:"course_id",label:"Course",type:"select",options:[{value:"",label:"— General —"},...courses.map(c=>({value:c.id,label:c.title}))]}]},
      {row:[{name:"opens_at",label:"Window opens",type:"datetime",hint:"contests only"},
            {name:"closes_at",label:"Window closes",type:"datetime",hint:"contests only"}]},
      {row:[{name:"duration_mins",label:"Time per person (minutes)",type:"number",placeholder:"10",hint:"blank = until window closes"},
            {name:"pass_pct",label:"Pass mark (%)",type:"number",placeholder:"60"}]},
    ], values:q?{...q,mode:q.is_contest?"contest":"practice"}:{pass_pct:60,course_id:"",mode:"practice"},
    onSubmit:async(d)=>{
      if(!d.course_id) d.course_id=null; d.pass_pct=d.pass_pct||60;
      d.is_contest=d.mode==="contest"; delete d.mode;
      if(d.is_contest){
        if(!d.opens_at||!d.closes_at) throw new Error("A contest needs both an opening and a closing time");
        if(new Date(d.closes_at)<=new Date(d.opens_at)) throw new Error("Closing time must be after opening time");
        if(d.duration_mins!=null && d.duration_mins<=0) d.duration_mins=null;
      } else { d.opens_at=null; d.closes_at=null; d.duration_mins=null; }
      if(q){ await db.update("quizzes",q.id,d); toast("Saved"); render(); }
      else{ const created=await db.create("quizzes",{...d,is_published:true,sort_order:Date.now()}); toast("Created — now add questions"); location.hash=`#/quiz/${created.id}`; } }});
}
function editQuestion(quizId,qq,count){
  const opts=(qq?.options||["","","",""]);
  const body=`<form data-form>
    <div class="field"><label>Question <span class="hint">wrap code in \`backticks\`; indent lines 4 spaces for a code block</span></label><textarea name="prompt" rows="5" placeholder="Which command creates a new branch?">${esc(qq?.prompt||"")}</textarea></div>
    <div class="field"><label>Answer options <span class="hint">tick the correct one</span></label>
      ${[0,1,2,3].map(i=>`<div style="display:flex;align-items:center;gap:.5rem;margin-bottom:.4rem">
        <input type="radio" name="correct" value="${i}" ${((qq?.correct_index)??0)===i?"checked":""}/>
        <input class="input" name="opt${i}" placeholder="Option ${i+1}" value="${esc(opts[i]||"")}"/></div>`).join("")}</div>
    <div class="field"><label>Explanation <span class="hint">shown after answering</span></label>
      <textarea name="explanation" placeholder="Why the correct answer is correct.">${esc(qq?.explanation||"")}</textarea></div>
  </form>`;
  openModal({title:qq?"Edit question":"Add question", wide:true, bodyHTML:body,
    footerHTML:`<button class="btn btn--ghost" data-cancel>Cancel</button><button class="btn btn--primary" data-save>${qq?"Save":"Add question"}</button>`});
  $("[data-cancel]").addEventListener("click",closeModal);
  $("[data-save]").addEventListener("click",async()=>{
    const f=$("[data-form]");
    const prompt=f.elements.prompt.value.trim();
    const options=[0,1,2,3].map(i=>f.elements["opt"+i].value.trim()).filter(Boolean);
    const correct=Number(f.elements.correct.value);
    if(!prompt){ toast("Enter the question","err"); return; }
    if(options.length<2){ toast("Add at least two options","err"); return; }
    if(correct>options.length-1){ toast("The correct option is empty","err"); return; }
    const row={quiz_id:quizId,prompt,options,correct_index:correct,explanation:f.elements.explanation.value.trim(),points:1};
    try{
      if(qq) await db.update("quiz_questions",qq.id,row);
      else await db.create("quiz_questions",{...row,sort_order:(count||0)+1});
      toast(qq?"Question saved":"Question added"); closeModal(); render();
    }catch(e){ toast(e.message,"err"); }
  });
}
async function editCapstone(cap){
  formModal({title:cap?"Edit capstone":"Create capstone", submitLabel:cap?"Save":"Create", wide:true,
    fields:[
      {name:"title",label:"Capstone title",required:true,placeholder:"ASCEND 2026 Capstone Project"},
      {name:"brief",label:"Brief",type:"textarea",rows:3,placeholder:"The one-paragraph pitch of the capstone."},
      {name:"guidelines",label:"Guidelines & deliverables",type:"textarea",rows:6,placeholder:"Deliverables, evaluation criteria… line breaks preserved."},
      {row:[{name:"due_at",label:"Due date",type:"datetime"},{name:"points",label:"Points",type:"number",placeholder:"200"}]},
    ], values:cap?{...cap}:{points:200},
    onSubmit:async(d)=>{ if(cap){ await db.update("capstones",cap.id,d); } else { await db.create("capstones",{...d,is_open:true,sort_order:Date.now()}); } toast(cap?"Capstone saved":"Capstone created"); render(); }});
}

/* =============================================================== BOOT */
window.addEventListener("hashchange", render);
(async()=>{ await Auth.init(); render(); })();

})();
