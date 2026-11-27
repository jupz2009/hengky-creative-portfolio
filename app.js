const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const translations={
 id:{navHome:"Home",navAbout:"Tentang",navWork:"Karya",navServices:"Layanan",navContact:"Kontak",letsTalk:"HUBUNGI SAYA ↗",heroEyebrow:"SISWA DKV / KREATOR VISUAL",heroIntro:"Mengubah ide menjadi pengalaman visual yang punya karakter, cerita, dan tujuan.",exploreWork:"LIHAT KARYA ↗",moreAbout:"TENTANG SAYA ↓",aboutKicker:"DI BALIK SETIAP KARYA",aboutTitle:"PENUH RASA INGIN TAHU. KREATIF DENGAN TUJUAN.",aboutText:"Saya Hengky Kurniawan, siswa Desain Komunikasi Visual di SMKS Asoka Singkawang. Saya tertarik pada desain grafis, fotografi, videografi, dan eksplorasi visual. Saya senang mempelajari hal baru, mencoba pendekatan berbeda, dan mengubah ide menjadi karya yang komunikatif.",sayHello:"SAPA SAYA ↗",skillsDesc:"Tools itu penting. Ide membuat perbedaan.",workTitle:"KARYA PILIHAN",workDesc:"Kumpulan eksperimen, cerita visual, dan proyek kreatif.",statement:"DESAIN YANG BAIK BUKAN HANYA DILIHAT. TAPI JUGA DIRASAKAN.",servicesTitle:"CARA KITA BERKOLABORASI.",contactTitle:"PUNYA IDE? AYO BICARA.",contactText:"Punya proyek, ide, atau sekadar ingin menyapa? Kirim pesan dan mari mulai percakapan.",nameLabel:"NAMA KAMU",messageLabel:"PESAN",sendMessage:"KIRIM PESAN ↗"},
 en:{navHome:"Home",navAbout:"About",navWork:"Works",navServices:"Services",navContact:"Contact",letsTalk:"LET'S TALK ↗",heroEyebrow:"DKV STUDENT / VISUAL CREATOR",heroIntro:"Turning ideas into visual experiences with character, story, and purpose.",exploreWork:"EXPLORE WORKS ↗",moreAbout:"MORE ABOUT ME ↓",aboutKicker:"THE PERSON BEHIND THE WORK",aboutTitle:"CURIOUS BY NATURE. CREATIVE BY DESIGN.",aboutText:"I'm Hengky Kurniawan, a Visual Communication Design student at SMKS Asoka Singkawang. I'm interested in graphic design, photography, videography, and visual exploration. I enjoy learning new things, trying different approaches, and turning ideas into communicative work.",sayHello:"SAY HELLO ↗",skillsDesc:"Tools matter. Ideas make the difference.",workTitle:"SELECTED WORKS",workDesc:"A collection of experiments, visual stories, and creative projects.",statement:"GOOD DESIGN ISN'T JUST SEEN. IT'S FELT.",servicesTitle:"WAYS TO COLLABORATE.",contactTitle:"HAVE AN IDEA? LET'S TALK.",contactText:"Have a project, an idea, or just want to say hello? Send a message and let's start a conversation.",nameLabel:"YOUR NAME",messageLabel:"MESSAGE",sendMessage:"SEND MESSAGE ↗"}
};
const starter=[
{id:"p1",title:"Cap Go Meh Singkawang",category:"Graphic Design",description:"Eksplorasi editorial untuk memperkenalkan tradisi Cap Go Meh melalui pendekatan visual modern.",image:"",art:"CAP GO MEH"},
{id:"p2",title:"Sinematik Pekong 7 Dewi",category:"Videography",description:"Cerita visual tentang suasana, arsitektur, dan budaya melalui pendekatan sinematik.",image:"",art:"PEKONG 7 DEWI"},
{id:"p3",title:"Redesign Label You C1000",category:"Branding",description:"Eksplorasi desain kemasan dan penyegaran tampilan produk.",image:"",art:"LABEL / REDESIGN"},
{id:"p4",title:"Studio Photography",category:"Photography",description:"Dokumentasi suasana studio dan eksplorasi pencahayaan fotografi.",image:"",art:"PHOTO STUDY"}
];
let projects=JSON.parse(localStorage.getItem("hkProjects")||"null")||starter;
function save(){localStorage.setItem("hkProjects",JSON.stringify(projects));renderProjects();renderAdmin()}
function renderProjects(filter="All"){
 const list=filter==="All"?projects:projects.filter(p=>p.category===filter);
 $("#projectGrid").innerHTML=list.map(p=>`<article class="project-card" data-id="${p.id}"><div class="project-art">${p.image?`<img src="${p.image}" alt="${escapeHtml(p.title)}">`:`<div class="art-type">${escapeHtml(p.art||p.title)}</div>`}</div><div class="project-info"><div><small>${escapeHtml(p.category.toUpperCase())}</small><h3>${escapeHtml(p.title)}</h3></div><b>↗</b></div></article>`).join("")||"<p>No projects in this category yet.</p>";
 $$(".project-card").forEach(c=>c.addEventListener("click",()=>openProject(c.dataset.id)));
}
function renderAdmin(){ $("#adminProjectList").innerHTML=projects.map(p=>`<div class="admin-item"><span><b>${escapeHtml(p.title)}</b><br><small>${escapeHtml(p.category)}</small></span><span><button data-edit="${p.id}">EDIT</button> <button data-delete="${p.id}">DELETE</button></span></div>`).join("")||"<p>No projects yet.</p>";
 $$("[data-edit]").forEach(b=>b.onclick=()=>editProject(b.dataset.edit));$$("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("Delete this project?")){projects=projects.filter(p=>p.id!==b.dataset.delete);save()}})}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function openProject(id){let p=projects.find(x=>x.id===id);if(!p)return;$("#projectModalContent").innerHTML=`<small>${escapeHtml(p.category.toUpperCase())} / SELECTED PROJECT</small><h2>${escapeHtml(p.title)}</h2>${p.image?`<img src="${p.image}" style="width:100%;max-height:360px;object-fit:cover">`:`<div class="project-art" style="height:220px"><div class="art-type">${escapeHtml(p.art||p.title)}</div></div>`}<p>${escapeHtml(p.description)}</p><small>PROJECT DETAIL / HK</small>`;$("#projectModal").classList.add("open")}
function editProject(id){let p=projects.find(x=>x.id===id);$("#projectId").value=p.id;$("#pTitle").value=p.title;$("#pCategory").value=p.category;$("#pDescription").value=p.description;$("#pImage").value=p.image||"";$("#formHeading").textContent="EDIT PROJECT";window.scrollTo({top:$("#adminModal").offsetTop,behavior:"smooth"})}
$("#projectForm").addEventListener("submit",async e=>{e.preventDefault();let id=$("#projectId").value,existing=projects.find(p=>p.id===id),file=$("#pFile").files[0],image=$("#pImage").value.trim()||existing?.image||"";if(file){image=await new Promise((res,rej)=>{let r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}let p={id:id||"p"+Date.now(),title:$("#pTitle").value.trim(),category:$("#pCategory").value,description:$("#pDescription").value.trim(),image,art:$("#pTitle").value.toUpperCase()};if(existing)projects=projects.map(x=>x.id===id?p:x);else projects.unshift(p);save();e.target.reset();$("#projectId").value="";$("#formHeading").textContent="ADD NEW PROJECT";alert("Project saved in this browser.")});
$("#resetProject").onclick=()=>{$("#projectForm").reset();$("#projectId").value="";$("#formHeading").textContent="ADD NEW PROJECT"};
$$("[data-filter]").forEach(b=>b.onclick=()=>{$$("[data-filter]").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderProjects(b.dataset.filter)});
$("#langBtn").onclick=()=>{let lang=document.documentElement.lang==="id"?"en":"id";document.documentElement.lang=lang;$$("[data-i18n]").forEach(el=>{let k=el.dataset.i18n;if(translations[lang][k])el.textContent=translations[lang][k]});$("#langBtn").textContent=lang==="id"?"ID / EN":"EN / ID"};
$("#menuBtn").onclick=()=>$("#nav").classList.toggle("show");$("#nav").querySelectorAll("a").forEach(a=>a.onclick=()=>$("#nav").classList.remove("show"));
$("#adminOpen").onclick=()=>{$("#adminModal").classList.add("open");renderAdmin()};
$$("[data-close]").forEach(b=>b.onclick=()=>$("#"+b.dataset.close).classList.remove("open"));
$$(".modal").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")}));
$$("[data-tab]").forEach(b=>b.onclick=()=>{$$("[data-tab]").forEach(x=>x.classList.remove("active"));b.classList.add("active");$$(".admin-content").forEach(x=>x.classList.add("hidden"));$("#tab-"+b.dataset.tab).classList.remove("hidden")});
$("#exportData").onclick=()=>{let blob=new Blob([JSON.stringify(projects,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="hengky-portfolio-backup.json";a.click();URL.revokeObjectURL(a.href)};
$("#importData").onchange=async e=>{try{let data=JSON.parse(await e.target.files[0].text());if(!Array.isArray(data))throw Error();projects=data;save();alert("Backup imported.")}catch{alert("Invalid backup file.")}};
$("#contactForm").onsubmit=e=>{e.preventDefault();let d=new FormData(e.target),subject=encodeURIComponent("Portfolio inquiry from "+d.get("name")),body=encodeURIComponent(d.get("message")+"\n\nFrom: "+d.get("name")+" ("+d.get("email")+")");location.href=`mailto:${encodeURIComponent(window.HK_CONTACT_EMAIL||"hello@example.com")}?subject=${subject}&body=${body}`;$("#formStatus").textContent="Email kontak mengikuti pengaturan Contact di Admin Dashboard."};
renderProjects();renderAdmin();
function closeIntro(){const loader=$("#loader");if(loader&&!loader.classList.contains("done")){loader.classList.add("done");}}
$("#skipIntro")?.addEventListener("click",closeIntro);
window.addEventListener("load",()=>setTimeout(closeIntro,3100));



// Scroll reveal and subtle pointer parallax for cinematic sections.
const revealTargets = document.querySelectorAll(
  ".about-grid, .skills-head, .skill, .work-heading, .project-card, .service-grid article, .contact-grid"
);
revealTargets.forEach(el => el.classList.add("reveal"));
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(el => revealObserver.observe(el));
} else {
  revealTargets.forEach(el => el.classList.add("is-visible"));
}
