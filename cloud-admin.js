(() => {
  const $ = s => document.querySelector(s);
  const cfgReady = () => window.HK_SUPABASE_URL?.startsWith("https://") &&
    window.HK_SUPABASE_ANON_KEY && !window.HK_SUPABASE_ANON_KEY.includes("PASTE_");
  let client = null, currentUser = null, rows = [];
  const bucket = "portfolio-media";
  const modal = $("#cloudAdminModal");
  const status = (id, msg) => { const el=$(id); if(el) el.textContent=msg; };
  const safe = s => String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const open = () => { modal?.classList.add("open"); };
  const close = () => modal?.classList.remove("open");
  const setTab = name => {
    document.querySelectorAll("[data-cloud-tab]").forEach(b=>b.classList.toggle("active",b.dataset.cloudTab===name));
    ["profile","upload","manage"].forEach(n=>$("#cloudTab-"+n)?.classList.toggle("hidden",n!==name));
    if(name==="manage") loadWorks();
  };
  async function init(){
    if(!cfgReady() || !window.supabase){ status("#cloudLoginStatus","Supabase belum dikonfigurasi. Isi URL dan anon key di supabase-config.js."); return; }
    client=window.supabase.createClient(window.HK_SUPABASE_URL,window.HK_SUPABASE_ANON_KEY);
    const {data:{session}}=await client.auth.getSession();
    if(session) showDashboard(session.user);
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{
      if(session) showDashboard(session.user); else showLogin();
    });
  }
  function showLogin(){
    currentUser=null;$("#cloudLogin")?.classList.remove("hidden");$("#cloudDashboard")?.classList.add("hidden");
  }
  function showDashboard(user){
    currentUser=user;$("#cloudLogin")?.classList.add("hidden");$("#cloudDashboard")?.classList.remove("hidden");
    $("#cloudWho").textContent=user.email||"Admin";setTab("profile");
  }
  async function loadWorks(){
    if(!client)return;
    const {data,error}=await client.from("portfolio_projects").select("*").order("created_at",{ascending:false});
    if(error){$("#cloudWorksList").textContent=error.message;return;}
    rows=data||[];
    $("#cloudWorksList").innerHTML=rows.map(r=>`<div class="cloud-work-row">
      ${r.media_type==="video"?`<video src="${safe(r.media_url)}" muted></video>`:`<img src="${safe(r.media_url)}" alt="">`}
      <div class="work-meta"><b>${safe(r.title)}</b><small>${safe(r.category)} · ${safe(r.media_type)}</small></div>
      <button type="button" data-cloud-edit="${safe(r.id)}">EDIT</button><button type="button" data-cloud-delete="${safe(r.id)}">DELETE</button>
    </div>`).join("")||"<p>Belum ada karya yang diunggah.</p>";
    document.querySelectorAll("[data-cloud-delete]").forEach(b=>b.onclick=()=>deleteWork(b.dataset.cloudDelete));
    document.querySelectorAll("[data-cloud-edit]").forEach(b=>b.onclick=()=>editWork(b.dataset.cloudEdit));
    renderPublicWorks();
  }
  function renderPublicWorks(){
    const grid=$("#projectGrid"); if(!grid)return;
    grid.innerHTML=rows.map(r=>`<article class="project-card" data-cloud-project="${safe(r.id)}">
      <div class="project-art">${r.media_type==="video"?`<video src="${safe(r.media_url)}" muted playsinline controls style="width:100%;height:100%;object-fit:cover"></video>`:`<img src="${safe(r.media_url)}" alt="${safe(r.title)}">`}</div>
      <div class="project-info"><div><small>${safe(r.category.toUpperCase())}</small><h3>${safe(r.title)}</h3></div><b>↗</b></div></article>`).join("");
  }
  async function uploadFile(file,path){
    const {error}=await client.storage.from(bucket).upload(path,file,{upsert:true,contentType:file.type});
    if(error)throw error;
    const {data}=client.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }
  $("#adminOpen")?.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();open();init();},{capture:true});
  $("#cloudClose")?.addEventListener("click",close);
  modal?.addEventListener("click",e=>{if(e.target===modal)close()});
  $("#cloudLoginForm")?.addEventListener("submit",async e=>{
    e.preventDefault();if(!client){await init();if(!client)return;}
    status("#cloudLoginStatus","Signing in...");
    const {error}=await client.auth.signInWithPassword({email:$("#cloudEmail").value,password:$("#cloudPassword").value});
    status("#cloudLoginStatus",error?error.message:"Login successful.");
  });
  $("#cloudLogout")?.addEventListener("click",()=>client?.auth.signOut());
  document.querySelectorAll("[data-cloud-tab]").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.cloudTab)));
  $("#profileUploadForm")?.addEventListener("submit",async e=>{
    e.preventDefault();if(!client||!currentUser)return status("#profileStatus","Login admin terlebih dahulu.");
    const file=$("#profileFile").files[0];if(!file)return;
    if(!file.type.startsWith("image/"))return status("#profileStatus","Pilih file gambar.");
    try{
      status("#profileStatus","Uploading profile photo...");
      const ext=(file.name.split(".").pop()||"jpg").toLowerCase();
      const url=await uploadFile(file,`profile/profile.${ext}`);
      const {error}=await client.from("site_settings").upsert({key:"profile_photo",value:url});
      if(error)throw error;
      const img=document.querySelector(".profile-photo");if(img)img.src=url+"?v="+Date.now();
      status("#profileStatus","Foto profil berhasil diperbarui!");
    }catch(err){status("#profileStatus","Gagal: "+err.message);}
  });
  $("#workUploadForm")?.addEventListener("submit",async e=>{
    e.preventDefault();if(!client||!currentUser)return status("#workStatus","Login admin terlebih dahulu.");
    const file=$("#workFile").files[0];if(!file)return;
    const isVideo=file.type.startsWith("video/");
    if(!isVideo&&!file.type.startsWith("image/"))return status("#workStatus","Format file tidak didukung.");
    try{
      status("#workStatus","Uploading media...");
      const clean=file.name.replace(/[^a-zA-Z0-9._-]/g,"-");
      const path=`works/${Date.now()}-${clean}`;
      const url=await uploadFile(file,path);
      const {error}=await client.from("portfolio_projects").insert({
        title:$("#workTitle").value.trim(),category:$("#workCategory").value,
        description:$("#workDescription").value.trim(),media_url:url,media_type:isVideo?"video":"image",storage_path:path
      });
      if(error)throw error;
      e.target.reset();status("#workStatus","Berhasil dipublikasikan!");setTab("manage");
    }catch(err){status("#workStatus","Upload gagal: "+err.message);}
  });
  async function editWork(id){
    const item=rows.find(r=>r.id===id);if(!item)return;
    const title=prompt("Judul karya:",item.title||"");if(title===null)return;
    const category=prompt("Kategori (Graphic Design / Photography / Videography / Branding / 3D & Motion):",item.category||"");if(category===null)return;
    const description=prompt("Deskripsi karya:",item.description||"");if(description===null)return;
    if(!title.trim()||!category.trim()){alert("Judul dan kategori wajib diisi.");return;}
    const {error}=await client.from("portfolio_projects").update({
      title:title.trim(),category:category.trim(),description:description.trim()
    }).eq("id",id);
    if(error){alert("Gagal memperbarui: "+error.message);return;}
    await loadWorks();
    alert("Detail karya berhasil diperbarui.");
  }
  async function deleteWork(id){
    const item=rows.find(r=>r.id===id);if(!item||!confirm("Hapus karya ini?"))return;
    const {error}=await client.from("portfolio_projects").delete().eq("id",id);
    if(error){alert(error.message);return;}
    if(item.storage_path)await client.storage.from(bucket).remove([item.storage_path]);
    loadWorks();
  }
  async function loadProfile(){
    if(!client)return;
    const {data}=await client.from("site_settings").select("value").eq("key","profile_photo").maybeSingle();
    if(data?.value){const img=document.querySelector(".profile-photo");if(img)img.src=data.value;}
  }
  // On public pages, load published content; admin functions remain hidden behind auth.
  window.addEventListener("load",async()=>{await init();if(client){await loadProfile();await loadWorks();}});
  // Spider-red cursor: red core, trailing points, and connecting web strands.
  const canvas=$("#spiderCursorCanvas"),ctx=canvas?.getContext("2d");
  if(canvas&&ctx&&matchMedia("(hover:hover) and (pointer:fine)").matches){
    let w=0,h=0,points=Array.from({length:14},()=>({x:innerWidth/2,y:innerHeight/2}));
    const resize=()=>{const dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
    resize();addEventListener("resize",resize);
    addEventListener("mousemove",e=>{points[0].x=e.clientX;points[0].y=e.clientY});
    function draw(){
      for(let i=1;i<points.length;i++){points[i].x+=(points[i-1].x-points[i].x)*.34;points[i].y+=(points[i-1].y-points[i].y)*.34}
      ctx.clearRect(0,0,w,h);
      for(let i=1;i<points.length;i++){ctx.beginPath();ctx.moveTo(points[i-1].x,points[i-1].y);ctx.lineTo(points[i].x,points[i].y);ctx.strokeStyle=`rgba(230,36,41,${.48*(1-i/points.length)})`;ctx.lineWidth=1.5;ctx.stroke()}
      const p=points[0];ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);ctx.fillStyle="#ff343b";ctx.shadowColor="#e62429";ctx.shadowBlur=18;ctx.fill();ctx.shadowBlur=0;
      requestAnimationFrame(draw);
    }draw();
  }
})();
