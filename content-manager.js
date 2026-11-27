(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const defaults = {
    skills: [
      {title:"Graphic Design",detail:"LAYOUT / POSTER / EDITORIAL"},
      {title:"Photography",detail:"PRODUCT / EVENT / PORTRAIT"},
      {title:"Videography",detail:"CINEMATIC / BTS / STORYTELLING"},
      {title:"Branding",detail:"VISUAL IDENTITY / CONCEPT"},
      {title:"3D & Motion",detail:"BASIC MODELING / EXPERIMENT"}
    ],
    services: [
      {title:"Graphic Design",detail:"Poster, editorial layout, social media visuals, and print design."},
      {title:"Photography",detail:"Product, portrait, event, and creative documentation."},
      {title:"Video & Editing",detail:"Short-form video, behind the scenes, and visual storytelling."},
      {title:"Brand Identity",detail:"Visual direction, logo exploration, and identity systems."}
    ],
    contact: {email:"",intro:"Punya proyek, ide, atau sekadar ingin menyapa? Kirim pesan dan mari mulai percakapan."}
  };
  let client=null, admin=null, data=JSON.parse(JSON.stringify(defaults));
  const keys={skills:"skills_content",services:"services_content",contact:"contact_content"};
  const css=document.createElement("style");
  css.textContent=`
    #siteContentEditor{margin-top:24px;padding-top:20px;border-top:1px solid #d0cbc2}
    #siteContentEditor .cm-group{display:grid;gap:10px;margin:12px 0 22px}
    #siteContentEditor .cm-row{display:grid;grid-template-columns:1fr 1.4fr auto;gap:8px;align-items:center}
    #siteContentEditor input,#siteContentEditor textarea{width:100%;min-width:0;padding:10px;border:1px solid #bbb;background:#fff;color:#222;font:12px "DM Sans"}
    #siteContentEditor textarea{min-height:72px}
    #siteContentEditor button{cursor:pointer}
    #siteContentEditor .cm-status{display:block;min-height:18px;font-size:11px;color:#777}
    #siteContentEditor .cm-actions{display:flex;gap:8px;flex-wrap:wrap}
    #siteContentEditor .cm-remove{border:1px solid #b51f2b;color:#b51f2b;background:transparent;padding:8px;font-size:10px}
    #themeToggle{background:transparent;border:1px solid #777;border-radius:30px;padding:9px 12px;font-size:10px;letter-spacing:1px}
    body[data-theme="light"]{--black:#f2efeb;--panel:#fff;--cream:#171717;--muted:#68635e;--line:#d4cec7;background:var(--black);color:var(--cream)}
    body[data-theme="light"] .topbar{background:#f2efebed;border-bottom-color:#0002}
    body[data-theme="light"] .topbar nav a{color:#514c47}
    body[data-theme="light"] .intro-strip,body[data-theme="light"] .statement{background:#e6e0d9;color:#171717}
    body[data-theme="light"] .project-art,body[data-theme="light"] .service-grid article{background:#e9e4de}
    @media(max-width:620px){#siteContentEditor .cm-row{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);
  function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function status(t,err=false){const e=$("#cmStatus");if(e){e.textContent=t;e.style.color=err?"#b4232d":"#777";}}
  function publicRender(){
    const skillList=$(".skill-list");
    if(skillList) skillList.innerHTML=data.skills.map((x,i)=>`<div class="skill"><span>${String(i+1).padStart(2,"0")}</span><b>${esc(x.title)}</b><small>${esc(x.detail)}</small><strong>↗</strong></div>`).join("");
    const serviceList=$(".service-grid");
    if(serviceList) serviceList.innerHTML=data.services.map((x,i)=>`<article><span>${String(i+1).padStart(2,"0")}</span><h3>${esc(x.title)}</h3><p>${esc(x.detail)}</p></article>`).join("");
    const intro=$("#contact .contact-grid > div > p");
    if(intro) intro.textContent=data.contact.intro||defaults.contact.intro;
    const mail=$("#contact .mail-link");
    const email=(data.contact.email||"").trim();
    window.HK_CONTACT_EMAIL=email;
    if(mail){mail.href=email?`mailto:${encodeURIComponent(email)}`:"#contact";mail.textContent=email?`${email.toUpperCase()} ↗`:"CONTACT EMAIL NOT SET";}
  }
  function editorMarkup(){
    const host=$("#cloudTab-profile");
    if(!host||$("#siteContentEditor"))return;
    const sec=document.createElement("section");sec.id="siteContentEditor";
    sec.innerHTML=`
      <h3>EDIT WEBSITE CONTENT</h3>
      <p class="cm-note">Kelola Skills, Services, dan Contact dari satu tempat. Perubahan akan tersimpan online.</p>
      <h4>SKILLS</h4><div class="cm-group" id="cmSkills"></div>
      <div class="cm-actions"><button class="button outline" type="button" id="cmAddSkill">+ ADD SKILL</button></div>
      <h4>SERVICES</h4><div class="cm-group" id="cmServices"></div>
      <div class="cm-actions"><button class="button outline" type="button" id="cmAddService">+ ADD SERVICE</button></div>
      <h4>CONTACT</h4><div class="cm-group">
        <label>CONTACT EMAIL<input id="cmEmail" type="email" maxlength="160" placeholder="your@email.com"></label>
        <label>CONTACT INTRODUCTION<textarea id="cmIntro" maxlength="500"></textarea></label>
      </div>
      <div class="cm-actions"><button class="button red-button" type="button" id="cmSave">SAVE WEBSITE CONTENT ↗</button></div>
      <small class="cm-status" id="cmStatus" role="status"></small>`;
    host.appendChild(sec);
    $("#cmAddSkill").onclick=()=>{data.skills.push({title:"",detail:""});renderRows("skills");};
    $("#cmAddService").onclick=()=>{data.services.push({title:"",detail:""});renderRows("services");};
    $("#cmSave").onclick=saveAll;
    renderRows("skills");renderRows("services");
    $("#cmEmail").value=data.contact.email||"";
    $("#cmIntro").value=data.contact.intro||defaults.contact.intro;
  }
  function renderRows(type){
    const host=$(type==="skills"?"#cmSkills":"#cmServices");if(!host)return;
    const arr=data[type];
    host.innerHTML=arr.map((x,i)=>`<div class="cm-row" data-i="${i}">
      <input class="cm-title" maxlength="80" placeholder="${type==="skills"?"Skill name":"Service name"}" value="${esc(x.title)}">
      <input class="cm-detail" maxlength="220" placeholder="Short description" value="${esc(x.detail)}">
      <button type="button" class="cm-remove">REMOVE</button></div>`).join("");
    [...host.querySelectorAll(".cm-row")].forEach(row=>{
      const i=+row.dataset.i;
      row.querySelector(".cm-title").oninput=e=>arr[i].title=e.target.value;
      row.querySelector(".cm-detail").oninput=e=>arr[i].detail=e.target.value;
      row.querySelector(".cm-remove").onclick=()=>{arr.splice(i,1);renderRows(type);};
    });
  }
  async function loadAll(){
    if(!client)return;
    for(const [type,key] of Object.entries(keys)){
      const {data:row,error}=await client.from("site_settings").select("value").eq("key",key).maybeSingle();
      if(error){console.warn("Content load:",key,error.message);continue;}
      if(row?.value){try{const val=typeof row.value==="string"?JSON.parse(row.value):row.value;if(type==="contact")data.contact={...defaults.contact,...val};else if(Array.isArray(val))data[type]=val;}catch(_){}}
    }
    publicRender();
    if(admin)editorMarkup();
  }
  async function saveAll(){
    if(!admin||!client)return status("Login admin terlebih dahulu.",true);
    const cleanSkills=data.skills.map(x=>({title:String(x.title||"").trim(),detail:String(x.detail||"").trim()}));
    const cleanServices=data.services.map(x=>({title:String(x.title||"").trim(),detail:String(x.detail||"").trim()}));
    const contact={email:$("#cmEmail").value.trim(),intro:$("#cmIntro").value.trim()};
    if(cleanSkills.some(x=>!x.title||!x.detail)||cleanServices.some(x=>!x.title||!x.detail))return status("Lengkapi atau hapus baris kosong pada Skills dan Services.",true);
    if(contact.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email))return status("Format email belum benar.",true);
    try{
      status("Menyimpan konten...");
      for(const [key,value] of [[keys.skills,cleanSkills],[keys.services,cleanServices],[keys.contact,contact]]){
        const {error}=await client.from("site_settings").upsert({key,value:JSON.stringify(value)},{onConflict:"key"});
        if(error)throw error;
      }
      data={skills:cleanSkills,services:cleanServices,contact};
      publicRender();renderRows("skills");renderRows("services");
      status("Skills, Services, dan Contact berhasil disimpan!");
    }catch(e){status("Gagal menyimpan: "+(e.message||"Kesalahan"),true);}
  }
  function theme(){
    const saved=localStorage.getItem("hkTheme")||"dark";
    document.body.dataset.theme=saved;
    const nav=$(".nav-actions");
    if(nav&&!$("#themeToggle")){
      const b=document.createElement("button");b.id="themeToggle";b.type="button";b.textContent=saved==="dark"?"LIGHT":"DARK";
      nav.insertBefore(b,nav.firstChild);
      b.onclick=()=>{const next=document.body.dataset.theme==="dark"?"light":"dark";document.body.dataset.theme=next;localStorage.setItem("hkTheme",next);b.textContent=next==="dark"?"LIGHT":"DARK";};
    }
  }
  function init(){
    theme();
    if(!window.supabase||!window.HK_SUPABASE_URL||!window.HK_SUPABASE_ANON_KEY)return;
    client=window.supabase.createClient(window.HK_SUPABASE_URL,window.HK_SUPABASE_ANON_KEY);
    client.auth.getSession().then(({data})=>{admin=data?.session?.user||null;loadAll();});
    client.auth.onAuthStateChange((_event,session)=>{admin=session?.user||null;if(admin)loadAll();else $("#siteContentEditor")?.remove();});
    document.querySelectorAll('[data-cloud-tab="profile"]').forEach(b=>b.addEventListener("click",()=>setTimeout(()=>{if(admin)loadAll();},0)));
    window.addEventListener("load",loadAll);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();