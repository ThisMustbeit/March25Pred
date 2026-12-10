(() => {
  const data = globalThis.CALENDRX_INSURANCE;
  const $ = id => document.getElementById(id);
  const KIND_LABEL = {network: "Claims network", insurer: "Insurer", provincial: "Provincial", federal: "Federal", program: "Program", unverified: "Not checked yet"};
  const byId = new Map(data.plans.map(plan => [plan.id, plan]));
  const norm = text => String(text || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

  // Our own generic card layouts (not copies of any real card).
  const CARDS = {
    telus: {fields: [["Carrier", "11"], ["Group", "######"], ["Certificate / member ID", "##########"], ["Issue", "01"]], note: "Carrier, group, certificate and issue are printed separately. Together they make the 18–20 digit cardholder ID."},
    esc: {fields: [["Carrier", "16"], ["Group", "######"], ["Member ID", "##########"]], note: "Enter every number with all its digits, keeping leading and trailing zeros."},
    medavie: {fields: [["Policy", "#######"], ["ID number", "#########", "00"]], note: "11-digit ID. The last two digits (highlighted) are the participant number."},
    greenshield: {fields: [["ID number", "ABC123456", "-00"]], note: "Before the hyphen: family number. After it: the person (00 member, 01 spouse, 02+ dependants)."},
    abc: {fields: [["Group", "#####"], ["ID number", "1234567", "-33"]], note: "Pad the ID to 10 digits with leading zeros; the 2 digits after the hyphen are the patient code."},
    skbc: {fields: [["Policy", "55555"], ["ID number", "123456789", "-1"]], note: "Client ID without the hyphen; the digit(s) after it are the patient code."},
    healthcard: {fields: [["Health card number", "##########"]], note: "Use the patient's Nova Scotia Health Card number as the ID."}
  };

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key === "class") node.className = value; else if (key === "text") node.textContent = value; else node.setAttribute(key, value);
    }
    for (const child of children.flat()) if (child != null) node.append(child);
    return node;
  }
  const svgEl = (tag, attrs = {}, text) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text != null) node.textContent = text;
    return node;
  };

  function cardDiagram(layoutKey) {
    const layout = CARDS[layoutKey];
    if (!layout) return null;
    const width = 360, height = 190;
    const svg = svgEl("svg", {viewBox: `0 0 ${width} ${height}`, class: "ins-card-svg", role: "img", "aria-label": "Example card layout: " + layout.fields.map(f => f[0]).join(", ")});
    svg.append(svgEl("rect", {x: 1, y: 1, width: width - 2, height: height - 2, rx: 14, class: "ins-card-bg"}));
    svg.append(svgEl("rect", {x: 1, y: 1, width: width - 2, height: 34, rx: 14, class: "ins-card-band"}));
    svg.append(svgEl("rect", {x: 1, y: 20, width: width - 2, height: 15, class: "ins-card-band"}));
    svg.append(svgEl("text", {x: 18, y: 23, class: "ins-card-title"}, "Prescription drug card · example layout"));
    svg.append(svgEl("text", {x: 18, y: 58, class: "ins-card-name"}, "MEMBER NAME"));
    const gap = 8, left = 18, usable = width - left * 2;
    const weights = layout.fields.map(([, value, suffix]) => Math.max(3, (value + (suffix || "")).length));
    const total = weights.reduce((a, b) => a + b, 0);
    let x = left;
    layout.fields.forEach(([label, value, suffix], i) => {
      const w = (usable - gap * (layout.fields.length - 1)) * weights[i] / total;
      svg.append(svgEl("text", {x, y: 100, class: "ins-card-label"}, label.length * 5.6 > w ? label.split(" ")[0] : label));
      svg.append(svgEl("rect", {x, y: 108, width: w, height: 32, rx: 5, class: "ins-card-box"}));
      const t = svgEl("text", {x: x + 7, y: 130, class: "ins-card-value"});
      t.append(svgEl("tspan", {}, value));
      if (suffix) t.append(svgEl("tspan", {class: "ins-card-hl"}, suffix));
      svg.append(t);
      x += w + gap;
    });
    svg.append(svgEl("text", {x: 18, y: 172, class: "ins-card-foot"}, "Not a real card. Positions vary by insurer."));
    return el("figure", {class: "ins-card"}, svg, el("figcaption", {text: layout.note}));
  }

  function telLink(phone) {
    const digits = phone.number.replace(/[^\d]/g, "");
    const wrap = el("div", {class: "ins-phone"});
    wrap.append(el("a", {href: `tel:+${digits.length === 10 ? "1" + digits : digits}${phone.ext ? ",," + phone.ext : ""}`, class: "ins-phone-number", text: phone.number + (phone.ext ? ` ext. ${phone.ext}` : "")}));
    const meta = [phone.label, phone.local ? `Local ${phone.local}` : "", phone.hours].filter(Boolean).join(" · ");
    wrap.append(el("span", {class: "ins-phone-meta", text: meta}));
    return wrap;
  }

  function section(title, ...body) {
    return el("section", {class: "ins-section"}, el("h4", {text: title}), ...body);
  }

  function details(plan) {
    const box = el("div", {class: "ins-details"});
    if (plan.see && byId.has(plan.see)) {
      const target = byId.get(plan.see);
      box.append(el("p", {class: "ins-see"}, "See also ", el("a", {href: "#plan-" + target.id, "data-open": target.id, text: target.name}), "."));
    }
    if (plan.network && byId.has(plan.network)) {
      const net = byId.get(plan.network);
      box.append(el("p", {class: "ins-see"}, "Claims go through ", el("a", {href: "#plan-" + net.id, "data-open": net.id, text: net.name}), ". Its rules and help line apply."));
    }
    if (plan.phones?.length) box.append(section("Phone", ...plan.phones.map(telLink)));
    if (plan.carriers?.length) {
      const table = el("table", {class: "ins-table"}, el("thead", {}, el("tr", {}, el("th", {text: "Carrier / BIN"}), el("th", {text: "For"}))),
        el("tbody", {}, plan.carriers.map(([code, who]) => el("tr", {}, el("td", {class: "ins-code", text: code}), el("td", {text: who})))));
      box.append(section("Carrier IDs", el("div", {class: "ins-table-wrap"}, table)));
    }
    const ids = [];
    if (plan.ids?.length) ids.push(el("dl", {class: "ins-dl"}, plan.ids.flatMap(([term, text]) => [el("dt", {text: term}), el("dd", {text})])));
    const card = cardDiagram(plan.card);
    if (card) ids.push(card);
    if (ids.length) box.append(section("Card and IDs", ...ids));
    if (plan.notes?.length) box.append(section("Notes", ...plan.notes.map(note => el("p", {class: "ins-note ins-note-" + note.type}, el("strong", {text: note.type === "critical" ? "Important: " : "Tip: "}), note.text))));
    const rej = data.REJECTIONS[plan.rejections];
    if (rej) {
      const table = el("table", {class: "ins-table"}, el("thead", {}, el("tr", {}, el("th", {text: "Message"}), el("th", {text: "Meaning"}), el("th", {text: "What to do"}))),
        el("tbody", {}, rej.items.map(([code, meaning, fix]) => el("tr", {}, el("td", {class: "ins-code", text: code}), el("td", {text: meaning}), el("td", {text: fix})))));
      box.append(section("Common rejections", el("div", {class: "ins-table-wrap"}, table)));
    }
    if (plan.links?.length) box.append(section("Links", el("div", {class: "ins-links"}, plan.links.map(link => el("a", {href: link.url, target: "_blank", rel: "noopener noreferrer", class: "button button-secondary", text: link.label + " ↗"})))));
    const srcKeys = [...new Set([...(plan.sources || []), ...(rej ? [rej.source] : [])])];
    if (srcKeys.length) box.append(section("Sources", el("ol", {class: "ins-sources"}, srcKeys.map(key => el("li", {}, el("a", {href: data.SOURCES[key].url, target: "_blank", rel: "noopener noreferrer", text: data.SOURCES[key].title}))))));
    if (plan.verified) box.append(el("p", {class: "ins-checked", text: `Checked against the sources above on ${new Date(data.CHECKED + "T12:00:00").toLocaleDateString("en-CA", {year: "numeric", month: "long", day: "numeric"})}.`}));
    return box;
  }

  function planCard(plan) {
    const item = el("details", {class: "ins-plan" + (plan.verified ? "" : " is-unverified"), id: "plan-" + plan.id});
    const chips = (plan.carriers || []).slice(0, 4).map(([code]) => el("span", {class: "ins-chip", text: code.startsWith("BIN") || code === "NB" ? code : "Carrier " + code}));
    if ((plan.carriers || []).length > 4) chips.push(el("span", {class: "ins-chip", text: `+${plan.carriers.length - 4} more`}));
    const summary = el("summary", {},
      el("span", {class: "ins-plan-head"},
        el("span", {class: "ins-plan-name", text: plan.name}),
        el("span", {class: "ins-kind ins-kind-" + plan.kind, text: KIND_LABEL[plan.kind] || plan.kind})),
      el("span", {class: "ins-plan-sub", text: [plan.region, plan.summary].filter(Boolean).join(" · ")}),
      chips.length ? el("span", {class: "ins-chips"}, chips) : null,
      plan.phones?.[0] ? el("span", {class: "ins-plan-phone", text: "☎ " + plan.phones[0].number}) : null);
    item.append(summary);
    item.addEventListener("toggle", () => { if (item.open && !item.dataset.filled) { item.append(details(plan)); item.dataset.filled = "1"; } });
    return item;
  }

  function matches(plan, query, kind) {
    if (kind !== "all" && plan.kind !== kind) return false;
    if (!query) return true;
    const hay = hayOf(plan);
    const q = norm(query).trim();
    if (/^\d{1,3}$/.test(q)) return (plan.carriers || []).some(([code]) => code.split(/[^\d]+/).includes(q.padStart(2, "0")) || code.split(/[^\d]+/).includes(q));
    return hay.includes(q) || (!phraseHit(q) && q.split(/\s+/).every(word => hay.includes(word)));
  }
  const hayCache = new Map();
  function hayOf(plan) {
    if (!hayCache.has(plan.id)) hayCache.set(plan.id, norm([plan.name, ...(plan.aliases || []), plan.region, plan.summary, ...(plan.carriers || []).flat(), ...(plan.phones || []).map(p => p.number)].join(" ")));
    return hayCache.get(plan.id);
  }
  // When the whole phrase matches some plans ("canada life"), don't widen to every plan with "life".
  const phraseHit = q => data.plans.some(plan => hayOf(plan).includes(q));

  const ORDER = {network: 0, insurer: 1, provincial: 2, federal: 3, program: 4, unverified: 9};
  function render() {
    const query = $("ins-search").value, kind = $("ins-kind").value;
    const shown = data.plans.filter(plan => matches(plan, query, kind))
      .sort((a, b) => (a.verified === b.verified ? 0 : a.verified ? -1 : 1) || a.name.localeCompare(b.name));
    const list = $("ins-results"); list.replaceChildren(...shown.map(planCard));
    const carrierHint = /^\s*\d{1,3}\s*$/.test(query) && shown.length > 1;
    $("ins-count").textContent = shown.length ? `${shown.length} plan${shown.length === 1 ? "" : "s"}` + (carrierHint ? ` use carrier ${query.trim()}. Check which network the card names.` : "") : "";
    if (!shown.length) list.append(el("p", {class: "ins-empty", text: "No plans match. Try the insurer's name, the network on the card, or the carrier number."}));
    if (shown.length === 1) list.firstChild.open = true;
  }

  function openPlan(id) {
    if (!byId.has(id)) return;
    $("ins-search").value = ""; $("ins-kind").value = "all"; render();
    const item = document.getElementById("plan-" + id);
    if (item) { item.open = true; item.scrollIntoView?.({behavior: "smooth", block: "start"}); }
  }

  function init() {
    if (!$("insurance-tool") || !data) return;
    $("ins-search").addEventListener("input", render);
    $("ins-kind").addEventListener("change", render);
    $("ins-clear").addEventListener("click", () => { $("ins-search").value = ""; $("ins-kind").value = "all"; render(); $("ins-search").focus(); });
    $("ins-results").addEventListener("click", event => {
      const link = event.target.closest?.("[data-open]");
      if (link) { event.preventDefault(); openPlan(link.dataset.open); }
    });
    $("ins-total").textContent = `${data.plans.filter(p => p.verified).length} plans checked against carrier manuals and official pages`;
    render();
    if (location.hash.startsWith("#plan-")) openPlan(location.hash.slice(6));
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
