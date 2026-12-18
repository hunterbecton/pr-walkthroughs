(() => {
  const $ = (id) => document.getElementById(id);
  const sides = ["Top", "Right", "Bottom", "Left"],
    corners = ["Top left", "Top right", "Bottom right", "Bottom left"];
  const names = [
    "padding",
    "border",
    "borderRadius",
    "width",
    "margin",
    "textStyle",
  ];
  const icons = [
    "M3 3h18v18H3z M8 8h8v8H8z",
    "M3 3h18v18H3z M3 5h18",
    "M4 20V11a7 7 0 0 1 7-7h9 M4 15h5v5",
    "M2 4v16M22 4v16M5 12h14M8 9l-3 3 3 3m8 0 3-3-3-3",
    "M3 3h18v18H3zM2 12h6m8 0h6M12 2v6m0 8v6",
    "M4 7V4h16v3m-8-3v16m-4 0h8",
  ];
  const label = [
    "Padding",
    "Border",
    "Radius",
    "Width",
    "Margin",
    "Text style",
  ];
  const prompts = [
    "Pin the top edge and resize across 420px. The three untouched edges still follow the container. Typing the displayed number also pins it.",
    "Edit one width and resize. That side keeps its style while CSS still supplies its color. The shared style and color buttons save every visible side.",
    "Set the top left corner to zero and resize. Other corners stay responsive. Grouping alone writes nothing.",
    "Width still starts at 100% with a 100% maximum. Reset keeps the class. Change to Style.All to see how layout defaults combine with untouched box styles.",
    "The existing margin defaults center a narrower card. Add a top margin to see the distance from the container edge. Reset restores 0 auto.",
    "Text style has no new measurement fallback. Set a font size to create a class, then reset. With Style.All, width and margin keep the class alive.",
  ];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const keys = [
    sides.map((s) => "padding" + s),
    sides.map((s) => "border" + s),
    corners.map((s) => "border" + s.split(" ").map(cap).join("") + "Radius"),
    ["width"],
    ["marginTop"],
    ["fontSize"],
  ];
  const px = (value, unit = "px") => ({ value, unit });
  const length = (v) => (typeof v === "object" ? v.value + v.unit : v);
  const defaults = [
    { paddingTop: px(32) },
    { borderBottom: { width: 5, style: "dashed" } },
    { borderTopLeftRadius: px(12, "%") },
  ];
  const example = [40, 6, 36, 75, 32, 22];
  const devices = ["desktop", "tablet"];
  const fresh = () => names.map(() => [{}, {}]);
  let saved = fresh(),
    configured = new Set(),
    grouped = new Set(),
    i = 0;
  let device = () => Number($("device").value === "tablet"),
    legacy = () => $("mode").value === "legacy";
  const enabled = () =>
    $("scope").value === "all"
      ? [0, 1, 2, 3, 4, 5]
      : $("scope").value === "box"
        ? [0, 1, 2]
        : [i];
  const layout = () => enabled().some((j) => j === 3 || j === 4);
  const version = () =>
    legacy() || enabled().every((j) => j === 3 || j === 4) ? 1 : 2;
  const has = (obj) => Object.keys(obj).length > 0;
  const configuredFor = (j) =>
    !legacy() && configured.has(j) ? defaults[j] : {};
  const current = (j) => (legacy() ? {} : saved[j][device()]);
  const inherited = (j) => (device() && !legacy() ? saved[j][0] : {});
  const resolved = (j) => ({
    ...configuredFor(j),
    ...inherited(j),
    ...current(j),
  });
  const card = $("sample"),
    box = $("box"),
    width = $("width");
  function packed(j, v) {
    if (j === 3) return v.width;
    if (j === 5)
      return { fontSize: v.fontSize, textTransform: [], fontStyle: [] };
    if (j === 4)
      return {
        ...v,
        marginRight: "auto",
        marginBottom: px(0),
        marginLeft: "auto",
      };
    return v;
  }
  function entries() {
    const data = {};
    for (const j of enabled()) {
      const list = saved[j].flatMap((e, k) =>
        has(e) ? [{ deviceId: devices[k], value: packed(j, e) }] : [],
      );
      if (list.length && !legacy()) data[names[j]] = list;
    }
    return data;
  }
  function styles() {
    const result = {};
    for (const j of enabled()) {
      const value = resolved(j);
      if (j === 3) {
        result.maxWidth = "100%";
        result.width = length(value.width ?? "100%");
        continue;
      }
      if (j === 4) {
        Object.assign(result, {
          marginTop: length(value.marginTop ?? "0px"),
          marginRight: "auto",
          marginBottom: "0px",
          marginLeft: "auto",
        });
        continue;
      }
      for (const key of keys[j]) {
        const v = value[key];
        if (j === 1) {
          if (legacy()) result[key] = "0 solid black";
          else if (v?.color)
            result[key] = v.width + "px " + v.style + " hsla(214,80%,45%,1)";
          else if (v) {
            result[key + "Width"] = v.width + "px";
            result[key + "Style"] = v.style;
          }
        } else if (v) result[key] = length(v);
        else if (legacy() && j < 3) result[key] = "0px";
      }
    }
    return result;
  }
  const printed = (s) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
  function fit() {
    if (!$("fit")) return;
    const f = $("fit"),
      scale = Math.min(1, f.parentElement.clientWidth / Number(width.value));
    box.style.transform = "scale(" + scale + ")";
    f.style.width = width.value * scale + "px";
    f.style.height = Math.ceil(box.offsetHeight * scale) + "px";
  }
  function read(key) {
    const css = getComputedStyle(card);
    if (i === 1)
      return (
        resolved(1)[key] ?? {
          width: parseFloat(css[key + "Width"]),
          style: css[key + "Style"],
          color: null,
        }
      );
    if (i === 3) return resolved(3).width ?? px(100, "%");
    if (i === 4) return resolved(4).marginTop ?? px(0);
    if (i === 5) return resolved(5).fontSize;
    return px(parseFloat(css[key]), css[key].endsWith("%") ? "%" : "px");
  }
  const numeric = (v) => v?.width ?? v?.value;
  function origin(key) {
    if (legacy() && i < 3) return "Legacy";
    if (current(i)[key]) return "Saved";
    if (inherited(i)[key]) return "Desktop";
    if (configuredFor(i)[key]) return "Default";
    return i < 3 ? "Measured" : i === 5 ? "Unset" : "Layout";
  }
  function update() {
    const size = Number(width.value),
      thin = size <= 420;
    box.style.width = size + "px";
    $("readout").textContent = size + "px";
    $("resize").textContent = thin ? "Widen" : "Narrow";
    $("native").textContent =
      "Component CSS · " +
      (thin
        ? "≤ 420px · 16px padding · 1px border · 8px radius"
        : "> 420px · 24px padding · 2px border · 20px radius");
    const css = styles(),
      data = entries();
    const active = layout() || has(data) || has(css) || legacy();
    card.removeAttribute("style");
    card.className = active ? "ms-example" : "";
    Object.assign(card.style, css);
    $("editStatus").textContent = has(data) ? "style::v1" : "None";
    $("classStatus").textContent = active ? ".ms-example" : "undefined";
    $("data").textContent = has(data)
      ? JSON.stringify({ "@@makeswift/type": "style::v1", ...data }, null, 2)
      : "No saved overrides";
    $("css").textContent =
      Object.entries(css)
        .map(([k, v]) => printed(k) + ": " + v + ";")
        .join("\n") || (active ? "No declarations here" : "No generated CSS");
    const props = enabled(),
      def = Object.fromEntries(
        props
          .filter((j) => has(configuredFor(j)))
          .map((j) => [names[j], configuredFor(j)]),
      );
    const propertyText =
      props.length === 6
        ? "Style.All"
        : "[" + props.map((j) => "Style." + cap(names[j])).join(", ") + "]";
    $("signature").textContent =
      "View registration · v" +
      version() +
      " · " +
      (version() === 1 || layout() ? "string" : "string | undefined");
    $("registration").textContent = legacy()
      ? "Previously serialized definition\nversion: 1\nproperties: " +
        propertyText
      : "Style({\n  properties: " +
        propertyText +
        (has(def)
          ? ",\n  defaultValue: " +
            JSON.stringify(def, null, 2).replaceAll("\n", "\n  ")
          : "") +
        "\n})";
    const computed = getComputedStyle(card);
    $("measure").textContent =
      "Computed on this card · " +
      keys[i].map((k) => printed(k) + " " + computed[k]).join(" · ");
    $("fieldTitle").textContent = label[i] + (i === 1 ? " width" : "");
    $("defLabel").hidden = i > 2 || legacy();
    $("defaults").checked = configured.has(i);
    $("reset").disabled = !has(current(i));
    $("reset").title =
      "Remove " + label[i].toLowerCase() + " edits on " + devices[device()];
    $("tip").textContent = legacy()
      ? "Comparison of untouched v1 definitions. Box properties receive zero resets. Switch to Current to resume your edits."
      : prompts[i];
    $("caption").textContent =
      "The card uses real container queries. This model shows the active breakpoint’s declarations and simulates editor writes. Each property keeps its own edits. Reset clears the selected property at this breakpoint.";
    const groupedNow = grouped.has(i);
    const inputs = Array.from($("fields").querySelectorAll("input"));
    inputs.forEach((el, k) => {
      const key = keys[i][k],
        v = read(key),
        mixed =
          groupedNow &&
          keys[i].some((t) => JSON.stringify(read(t)) !== JSON.stringify(v));
      if (el.dataset.dirty) return;
      el.value = mixed ? "" : (numeric(v) ?? "");
      el.placeholder = mixed ? "Mixed" : "—";
      el.dataset.unit = mixed ? "px" : (v?.unit ?? "px");
      el.parentElement.querySelector(".unit").textContent = el.dataset.unit;
      const src = groupedNow
        ? [...new Set(keys[i].map(origin))]
        : [origin(key)];
      el.parentElement.querySelector(".origin").textContent = src.join(" + ");
      el.parentElement.classList.toggle("edited", src.includes("Saved"));
    });
    const primary = $("actions").firstElementChild;
    if (primary && !legacy()) {
      const unit = grouped.has(i) ? "px" : (read(keys[i][0])?.unit ?? "px");
      primary.textContent = primary.textContent.replace(/(px|%)$/, unit);
      primary.onclick = () => write(0, example[i], unit);
    }
    fit();
  }
  function write(k, n, unit) {
    const val =
      i === 3
        ? Math.min(100, Math.max(45, n))
        : i === 5
          ? Math.max(10, Math.min(32, n))
          : Math.max(0, Math.min(i === 1 ? 14 : 64, n));
    for (const key of grouped.has(i) ? keys[i] : [keys[i][k]]) {
      current(i)[key] =
        i === 1
          ? { ...read(key), width: val }
          : px(val, unit ?? (i === 3 ? "%" : "px"));
    }
    update();
  }
  function action(title, fn) {
    const b = document.createElement("button");
    b.textContent = title;
    b.onclick = fn;
    $("actions").append(b);
  }
  function fields() {
    const labels = grouped.has(i)
      ? [i === 2 ? "All corners" : "All sides"]
      : i === 2
        ? corners
        : i === 3
          ? ["Width"]
          : i === 4
            ? ["Top"]
            : i === 5
              ? ["Font size"]
              : sides;
    $("fields").replaceChildren();
    labels.forEach((name, k) => {
      const l = document.createElement("label");
      l.className = "cell";
      l.innerHTML =
        "<span>" +
        name +
        '</span><span></span><input type="number" aria-label="' +
        name +
        '" step="any"><span class="unit"></span><span class="origin"></span>';
      const el = l.querySelector("input");
      el.min = i === 3 ? "45" : i === 5 ? "10" : "0";
      el.max = i === 3 ? "100" : i === 1 ? "14" : i === 5 ? "32" : "64";
      el.title = "Demo range " + el.min + "–" + el.max;
      el.disabled = legacy();
      el.oninput = () => (el.dataset.dirty = "true");
      el.onfocus = () => el.select();
      el.onkeydown = (e) => {
        if (e.key === "Escape") {
          delete el.dataset.dirty;
          update();
          el.blur();
        } else if (e.key === "Enter") el.blur();
      };
      el.onblur = () => {
        if (!el.dataset.dirty) return;
        delete el.dataset.dirty;
        if (el.value !== "" && Number.isFinite(el.valueAsNumber))
          write(k, el.valueAsNumber, el.dataset.unit);
        else update();
      };
      $("fields").append(l);
    });
    $("actions").replaceChildren();
    update();
    if (!legacy()) {
      const unit = grouped.has(i) ? "px" : (read(keys[i][0])?.unit ?? "px");
      const target = grouped.has(i) ? "all" : labels[0].toLowerCase();
      action("Set " + target + " to " + example[i] + unit, () =>
        write(0, example[i], unit),
      );
      if (i < 3) action("Set zero", () => write(0, 0, read(keys[i][0])?.unit));
      if (i === 1 || i === 2)
        action(grouped.has(i) ? "Separate" : "Group all", () => {
          if (grouped.has(i)) grouped.delete(i);
          else grouped.add(i);
          fields();
        });
      if (i === 1) {
        const change = (v) => {
          for (const key of keys[i]) {
            const side = read(key);
            if (side.width) current(1)[key] = { ...side, ...v };
          }
          update();
        };
        action("Dash visible", () => change({ style: "dashed" }));
        action("Blue on visible", () =>
          change({
            color: {
              type: "inline",
              hue: 214,
              saturation: 80,
              lightness: 45,
              alpha: 1,
            },
          }),
        );
      }
    }
    for (const [j, b] of Array.from($("properties").children).entries())
      b.setAttribute("aria-pressed", String(i === j));
    update();
  }
  const paths = ["padding", "border", "radius", "width", "margin", "text"];
  label.forEach((name, j) => {
    const b = document.createElement("button");
    b.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><path d="' +
      icons[j] +
      '"/></svg>' +
      name;
    b.onclick = () => choose(j);
    $("properties").append(b);
  });
  function choose(j) {
    i = j;
    if (i > 2 && $("scope").value === "box") $("scope").value = "solo";
    fields();
  }
  $("device").onchange = fields;
  $("mode").onchange = fields;
  $("scope").onchange = () =>
    choose($("scope").value === "box" && i > 2 ? 0 : i);
  $("defaults").onchange = () => {
    if ($("defaults").checked) configured.add(i);
    else configured.delete(i);
    fields();
  };
  $("reset").onclick = () => {
    saved[i][device()] = {};
    fields();
  };
  width.oninput = update;
  $("resize").onclick = () => {
    width.value = Number(width.value) <= 420 ? 480 : 340;
    update();
  };
  $("clear").onclick = () => {
    saved = fresh();
    configured.clear();
    grouped.clear();
    width.value = 480;
    for (const id of ["mode", "device", "scope"]) $(id).selectedIndex = 0;
    fields();
  };
  new ResizeObserver(fit).observe($("fit").parentElement);
  function jump() {
    const j = paths.indexOf(location.hash.slice(1));
    if (j >= 0) {
      choose(j);
      if (document.querySelector(".tour"))
        $("lab").scrollIntoView({ block: "start" });
    }
  }
  document.querySelectorAll('.proof a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      if (a.hash === location.hash) {
        e.preventDefault();
        jump();
      }
    });
  });
  window.addEventListener("hashchange", jump);
  fields();
  jump();
})();
