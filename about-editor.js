(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const KEY = "about_content";
  let client = null, activeUser = null;
  const defaults = {
    description: "Saya Hengky Kurniawan, siswa Desain Komunikasi Visual di SMKS Asoka Singkawang. Saya tertarik pada desain grafis, fotografi, videografi, dan eksplorasi visual. Saya senang mempelajari hal baru, mencoba pendekatan berbeda, dan mengubah ide menjadi karya yang komunikatif.",
    location: "Singkawang, ID",
    focus: "Visual Communication",
    education: "SMKS Asoka Singkawang"
  };
  const css = document.createElement("style");
  css.textContent = `
    #aboutEditor{margin-top:24px;padding-top:20px;border-top:1px solid #d0cbc2}
    #aboutEditor .ae-form{display:grid;gap:13px;max-width:720px}
    #aboutEditor label{display:grid;gap:6px;font-size:10px;letter-spacing:1px;font-weight:700}
    #aboutEditor input,#aboutEditor textarea{width:100%;padding:11px;border:1px solid #bbb;background:#fff;color:#222;font:13px "DM Sans";letter-spacing:0}
    #aboutEditor textarea{min-height:120px;resize:vertical}
    #aboutEditor .ae-status{font-size:11px;color:#777;min-height:18px}
    #aboutEditor .ae-note{font-size:11px;color:#777;line-height:1.6}
  `;
  document.head.appendChild(css);

  function applyContent(data) {
    const section = $("#about");
    const description = section?.querySelector(".about-text > p");
    if (description) {
      description.removeAttribute("data-i18n");
      description.textContent = data.description || defaults.description;
    }
    const facts = section ? [...section.querySelectorAll(".facts > div")] : [];
    const values = [data.location || defaults.location, data.focus || defaults.focus, data.education || defaults.education];
    facts.forEach((item, i) => {
      const value = item.querySelector("b");
      if (value && values[i]) value.textContent = values[i];
    });
  }

  function setStatus(message, error=false) {
    const el = $("#aeStatus");
    if (el) {
      el.textContent = message;
      el.style.color = error ? "#b4232d" : "#777";
    }
  }

  function createEditor(data) {
    const host = $("#cloudTab-profile");
    if (!host || $("#aboutEditor")) return;
    const section = document.createElement("section");
    section.id = "aboutEditor";
    section.innerHTML = `
      <h3>EDIT ABOUT ME</h3>
      <p class="ae-note">Ubah informasi perkenalan dan identitas singkat. Setelah disimpan, perubahan akan tampil di website publik.</p>
      <form class="ae-form" id="aboutEditForm">
        <label>ABOUT ME DESCRIPTION
          <textarea id="aeDescription" maxlength="1200" required></textarea>
        </label>
        <label>BASED IN
          <input id="aeLocation" maxlength="80" required>
        </label>
        <label>FOCUS
          <input id="aeFocus" maxlength="100" required>
        </label>
        <label>EDUCATION
          <input id="aeEducation" maxlength="120" required>
        </label>
        <button class="button red-button" type="submit">SAVE ABOUT ME ↗</button>
        <small class="ae-status" id="aeStatus" role="status"></small>
      </form>`;
    host.appendChild(section);
    $("#aeDescription").value = data.description || defaults.description;
    $("#aeLocation").value = data.location || defaults.location;
    $("#aeFocus").value = data.focus || defaults.focus;
    $("#aeEducation").value = data.education || defaults.education;
    $("#aboutEditForm").addEventListener("submit", saveAbout);
  }

  async function loadAbout() {
    if (!client) return;
    const { data, error } = await client.from("site_settings")
      .select("value").eq("key", KEY).maybeSingle();
    if (error) {
      console.warn("About Me load:", error.message);
      applyContent(defaults);
      if (activeUser) createEditor(defaults);
      return;
    }
    let content = defaults;
    if (data?.value) {
      try {
        const parsed = typeof data.value === "string" ? JSON.parse(data.value) : data.value;
        content = { ...defaults, ...parsed };
      } catch (_) {}
    }
    applyContent(content);
    if (activeUser) createEditor(content);
  }

  async function saveAbout(event) {
    event.preventDefault();
    if (!client || !activeUser) return setStatus("Login admin terlebih dahulu.", true);
    const content = {
      description: $("#aeDescription").value.trim(),
      location: $("#aeLocation").value.trim(),
      focus: $("#aeFocus").value.trim(),
      education: $("#aeEducation").value.trim()
    };
    if (Object.values(content).some(value => !value))
      return setStatus("Lengkapi semua bagian terlebih dahulu.", true);
    try {
      setStatus("Menyimpan perubahan...");
      const { error } = await client.from("site_settings").upsert(
        { key: KEY, value: JSON.stringify(content) }, { onConflict: "key" }
      );
      if (error) throw error;
      applyContent(content);
      setStatus("About Me berhasil diperbarui dan tersimpan!");
    } catch (err) {
      setStatus("Gagal menyimpan: " + (err?.message || "Terjadi kesalahan"), true);
    }
  }

  function init() {
    if (!window.supabase || !window.HK_SUPABASE_URL || !window.HK_SUPABASE_ANON_KEY) return;
    client = window.supabase.createClient(window.HK_SUPABASE_URL, window.HK_SUPABASE_ANON_KEY);
    client.auth.getSession().then(({ data }) => {
      activeUser = data?.session?.user || null;
      loadAbout();
    });
    client.auth.onAuthStateChange((_event, session) => {
      activeUser = session?.user || null;
      if (activeUser) loadAbout();
      else $("#aboutEditor")?.remove();
    });
    document.querySelectorAll('[data-cloud-tab="profile"]').forEach(button => {
      button.addEventListener("click", () => setTimeout(() => {
        if (activeUser) loadAbout();
      }, 0));
    });
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();