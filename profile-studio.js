(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const BUCKET = "portfolio-media";
  let client = null;
  let activeUser = null;
  let settings = { x: 50, y: 30, scale: 100 };
  let currentPhotoUrl = "";

  const style = document.createElement("style");
  style.textContent = `
    #profileStudio{margin-top:22px;padding-top:20px;border-top:1px solid #d0cbc2}
    #profileStudio .ps-layout{display:grid;grid-template-columns:minmax(190px,.8fr) 1.2fr;gap:26px;align-items:start}
    #profileStudio .ps-preview-wrap{display:flex;flex-direction:column;align-items:center;gap:9px}
    #profileStudio .ps-preview{width:min(100%,250px);height:320px;overflow:hidden;position:relative;background:#171b24;border:1px solid #aaa;display:flex;align-items:center;justify-content:center}
    #profileStudio .ps-preview img{width:100%;height:100%;object-fit:cover;object-position:50% 30%;clip-path:polygon(18% 0,100% 8%,91% 100%,0 100%);transform-origin:center center;transition:object-position .06s,transform .06s}
    #profileStudio .ps-preview-empty{color:#aaa;font-size:11px;text-align:center;padding:20px}
    #profileStudio .ps-eyebrow{font-size:9px;letter-spacing:2px;color:#a21c28}
    #profileStudio .ps-controls{display:grid;gap:17px}
    #profileStudio .ps-control{display:grid;grid-template-columns:1fr auto;gap:8px;font-size:9px;letter-spacing:1px;color:#666}
    #profileStudio .ps-control output{font-size:10px;color:#a21c28;font-weight:700}
    #profileStudio input[type=range]{grid-column:1/-1;width:100%;accent-color:#e62429}
    #profileStudio input[type=file]{width:100%;padding:10px;border:1px solid #ccc;background:#fff;color:#222;font:12px "DM Sans"}
    #profileStudio .ps-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:4px}
    #profileStudio .ps-actions button{font:700 9px "DM Sans";letter-spacing:1px;padding:12px 14px;cursor:pointer}
    #profileStudio .ps-primary{border:0;background:#e62429;color:white}
    #profileStudio .ps-secondary{border:1px solid #aaa;background:transparent;color:#222}
    #profileStudio .ps-status{font-size:11px;color:#777;line-height:1.6;min-height:18px}
    @media(max-width:650px){#profileStudio .ps-layout{grid-template-columns:1fr}#profileStudio .ps-preview{height:290px;width:220px}}
  `;
  document.head.appendChild(style);

  function status(message, isError=false) {
    const el = $("#psStatus");
    if (el) {
      el.textContent = message;
      el.style.color = isError ? "#b4232d" : "#777";
    }
  }

  function ensureUI() {
    const host = $("#cloudTab-profile");
    if (!host || $("#profileStudio")) return;
    const section = document.createElement("section");
    section.id = "profileStudio";
    section.innerHTML = `
      <h3>PROFILE PHOTO STUDIO</h3>
      <p>Atur framing foto dengan pratinjau langsung. Perubahan posisi dan skala disimpan terpisah dari file foto asli.</p>
      <div class="ps-layout">
        <div class="ps-preview-wrap">
          <div class="ps-preview">
            <img id="psPreviewImage" alt="Pratinjau foto profil" hidden>
            <div id="psPreviewEmpty" class="ps-preview-empty">Foto profil akan tampil di sini</div>
          </div>
          <small class="ps-eyebrow">LIVE PREVIEW</small>
        </div>
        <div class="ps-controls">
          <label class="cloud-form">CHOOSE / REPLACE PHOTO
            <input id="psFile" type="file" accept="image/jpeg,image/png,image/webp">
          </label>
          <label class="ps-control">HORIZONTAL POSITION <output id="psXOut">50%</output>
            <input id="psX" type="range" min="0" max="100" value="50">
          </label>
          <label class="ps-control">VERTICAL POSITION <output id="psYOut">30%</output>
            <input id="psY" type="range" min="0" max="100" value="30">
          </label>
          <label class="ps-control">PHOTO SCALE <output id="psScaleOut">100%</output>
            <input id="psScale" type="range" min="100" max="180" value="100">
          </label>
          <div class="ps-actions">
            <button id="psReset" class="ps-secondary" type="button">RESET</button>
            <button id="psSave" class="ps-primary" type="button">SAVE FRAMING</button>
          </div>
          <div id="psStatus" class="ps-status" role="status"></div>
        </div>
      </div>`;
    host.appendChild(section);
    ["#psX", "#psY", "#psScale"].forEach(sel => $(sel)?.addEventListener("input", readControls));
    $("#psReset")?.addEventListener("click", () => {
      settings = {x:50, y:30, scale:100};
      updateControls();
      applyPreview();
      status("Pengaturan kembali ke posisi awal. Klik SAVE FRAMING untuk menyimpan.");
    });
    $("#psFile")?.addEventListener("change", previewSelectedFile);
    $("#psSave")?.addEventListener("click", saveSettings);
    updateControls();
  }

  function updateControls() {
    const pairs = [["#psX", settings.x, "#psXOut"], ["#psY", settings.y, "#psYOut"], ["#psScale", settings.scale, "#psScaleOut"]];
    pairs.forEach(([input, value, output]) => {
      if ($(input)) $(input).value = value;
      if ($(output)) $(output).textContent = value + "%";
    });
  }

  function readControls() {
    settings = {
      x: Number($("#psX")?.value ?? 50),
      y: Number($("#psY")?.value ?? 30),
      scale: Number($("#psScale")?.value ?? 100)
    };
    updateControls();
    applyPreview();
  }

  function applyToImage(img) {
    if (!img) return;
    img.style.objectPosition = `${settings.x}% ${settings.y}%`;
    img.style.transform = `scale(${settings.scale / 100})`;
  }

  function applyPreview() {
    applyToImage($("#psPreviewImage"));
    applyToImage(document.querySelector(".profile-photo"));
  }

  function setPhoto(url) {
    if (!url) return;
    currentPhotoUrl = url;
    const preview = $("#psPreviewImage");
    const empty = $("#psPreviewEmpty");
    if (preview) {
      preview.src = url;
      preview.hidden = false;
    }
    if (empty) empty.hidden = true;
    const live = document.querySelector(".profile-photo");
    if (live) live.src = url;
    applyPreview();
  }

  function previewSelectedFile() {
    const file = $("#psFile")?.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      status("Gunakan JPG, PNG, atau WEBP.", true);
      return;
    }
    const localUrl = URL.createObjectURL(file);
    setPhoto(localUrl);
    status("Pratinjau foto baru. Klik SAVE FRAMING untuk menyimpan posisi; unggah foto dengan tombol UPLOAD PHOTO.");
    if (!$("#psUpload")) {
      const btn = document.createElement("button");
      btn.id = "psUpload";
      btn.type = "button";
      btn.className = "ps-primary";
      btn.textContent = "UPLOAD PHOTO";
      $("#psSave")?.parentElement?.insertBefore(btn, $("#psSave"));
      btn.addEventListener("click", uploadSelectedPhoto);
    }
  }

  async function uploadSelectedPhoto() {
    if (!activeUser || !client) return status("Login admin terlebih dahulu.", true);
    const file = $("#psFile")?.files?.[0];
    if (!file) return status("Pilih foto terlebih dahulu.", true);
    try {
      status("Mengunggah foto...");
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `profile/profile-${Date.now()}.${ext}`;
      const {error: uploadError} = await client.storage.from(BUCKET).upload(path, file, {
        contentType: file.type,
        upsert: false
      });
      if (uploadError) throw uploadError;
      const {data} = client.storage.from(BUCKET).getPublicUrl(path);
      const url = data.publicUrl;
      const {error: dbError} = await client.from("site_settings").upsert(
        {key:"profile_photo", value:url}, {onConflict:"key"}
      );
      if (dbError) throw dbError;
      setPhoto(url);
      status("Foto berhasil diunggah dan disimpan.");
      $("#psUpload")?.remove();
      $("#psFile").value = "";
    } catch (err) {
      status("Upload gagal: " + (err?.message || "Terjadi kesalahan"), true);
    }
  }

  async function saveSettings() {
    if (!activeUser || !client) return status("Login admin terlebih dahulu.", true);
    try {
      status("Menyimpan posisi dan skala...");
      const {error} = await client.from("site_settings").upsert(
        {key:"profile_transform", value:JSON.stringify(settings)},
        {onConflict:"key"}
      );
      if (error) throw error;
      status("Posisi dan skala foto berhasil disimpan!");
    } catch (err) {
      status("Gagal menyimpan: " + (err?.message || "Terjadi kesalahan"), true);
    }
  }

  async function loadSettings() {
    if (!client) return;
    const {data, error} = await client.from("site_settings")
      .select("key,value").in("key", ["profile_photo", "profile_transform"]);
    if (error) {
      status("Tidak dapat membaca pengaturan foto: " + error.message, true);
      return;
    }
    const map = Object.fromEntries((data || []).map(row => [row.key, row.value]));
    if (map.profile_photo) setPhoto(map.profile_photo);
    if (map.profile_transform) {
      try {
        const parsed = typeof map.profile_transform === "string"
          ? JSON.parse(map.profile_transform) : map.profile_transform;
        settings = {
          x: Math.max(0, Math.min(100, Number(parsed.x ?? 50))),
          y: Math.max(0, Math.min(100, Number(parsed.y ?? 30))),
          scale: Math.max(100, Math.min(180, Number(parsed.scale ?? 100)))
        };
      } catch (_) {}
    }
    updateControls();
    applyPreview();
  }

  function init() {
    if (!window.supabase || !window.HK_SUPABASE_URL || !window.HK_SUPABASE_ANON_KEY) return;
    client = window.supabase.createClient(window.HK_SUPABASE_URL, window.HK_SUPABASE_ANON_KEY);
    client.auth.getSession().then(({data}) => {
      if (data?.session) {
        activeUser = data.session.user;
        ensureUI();
      }
      // Read public profile settings too, so saved framing is applied
      // on the public portfolio even when visitors are not logged in.
      loadSettings();
    });
    client.auth.onAuthStateChange((_event, session) => {
      activeUser = session?.user || null;
      if (activeUser) {
        ensureUI();
        loadSettings();
      }
    });
    document.querySelectorAll('[data-cloud-tab="profile"]').forEach(btn => {
      btn.addEventListener("click", () => {
        setTimeout(() => {
          ensureUI();
          if (activeUser) loadSettings();
        }, 0);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {once:true});
  } else {
    init();
  }
})();