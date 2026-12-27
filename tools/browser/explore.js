// Readouts and source references for the submitted files. No FSM next-state logic lives here.
const opAuthor = "Hussain AlSaileek",
  other = "Mahdi Al Brahim";
const modules = {
  top: [
    "CargoLift.v",
    "Top-level integration",
    opAuthor,
    "Connects the request, timer, emergency light, controller and display modules. The two red LEDs share the same blink output.",
    "clk, reset, EN, emergency, floor1–3",
    "led16_r, led17_r, seg, an",
    29,
    46,
  ],
  op: [
    "operation.v",
    "Controller",
    opAuthor,
    "Stores the floor, destination and operating state. The controller chooses a duration and tells the timer when to start or pause.",
    "clk, reset, emergency, EN, new_request, interval_done, requested_floor",
    "timer_start, timer_4seconds, timer_pause, current_floor, status, state",
    53,
    63,
  ],
  request: [
    "request.v",
    "Request handler",
    other,
    "Synchronizes the three buttons and compares consecutive samples. The first detected press has priority in floor order 1, 2, 3. The idle check gates the request pulse.",
    "clk, reset, floor1–3, state",
    "new_request, requested_floor",
    29,
    46,
  ],
  timer: [
    "timer.v",
    "Interval timer",
    other,
    "Remembers the duration on the start edge. It counts only while active and unpaused. A new start can immediately replace an interval that just ended.",
    "clk, reset, timer_start, timer_4seconds, timer_pause",
    "interval_done",
    42,
    54,
  ],
  blink: [
    "blink.v",
    "Emergency LEDs",
    other,
    "Toggles the blink output every half second during an emergency. Both red LEDs use this output, independently of the travel timer.",
    "clk, reset, emergency",
    "blink",
    25,
    34,
  ],
  display: [
    "DISP7SEG_CargoLift.v",
    "Seven-segment driver",
    "Course-supplied module",
    "Scans through eight digit positions. The two leftmost digits spell the status. The rightmost shows the floor. Four helper modules provide the scan clock, select a digit, decode the anodes and encode the floor.",
    "clk, floor_number, status",
    "seg, an",
    35,
    58,
  ],
  pins: [
    "NexysA7-100T_Master.ucf",
    "Pin constraints",
    "Board template adapted by Hussain",
    "Original course settings. Check the I/O standards before programming hardware. J15 and L16 use LVCMOS18 here, while Digilent specifies LVCMOS33 on those switches.",
    "",
    "",
    14,
    15,
  ],
  tb: [
    "operation_test.v",
    "Controller testbench",
    other,
    "The testbench supplies request and completion pulses directly. The original ISE traces record the resulting states.",
    "",
    "",
    21,
    53,
  ],
  bt: [
    "blink_test.v",
    "Blink testbench",
    other,
    "The bench drives reset, emergency and a clock. The short report capture shows the beginning of the sequence.",
    "",
    "",
    21,
    37,
  ],
};
const signals = {
  state: [
    "state",
    3,
    "op",
    53,
    63,
    "The three-bit state register holds its value on emergency or disable. Reset returns it to Idle.",
  ],
  floor: [
    "current_floor",
    2,
    "op",
    128,
    142,
    "The last floor reached. It updates at the end of a travel interval, so the digit stays put between floors.",
  ],
  dest: [
    "destination_floor",
    2,
    "op",
    120,
    125,
    "The target stored when the controller accepts a request for a different floor. It remains stored after arrival.",
  ],
  next: [
    "next_floor",
    2,
    "op",
    103,
    109,
    "The adjacent floor in the direction of the destination. It equals the current floor once the lift arrives.",
  ],
  status: [
    "status",
    3,
    "op",
    68,
    89,
    "The display message is separate from state. For instance, emergency changes the message while the state register holds.",
  ],
  x1: [
    "x1",
    1,
    "op",
    45,
    45,
    "Compares the requested floor with the current floor. This matters when a new request arrives in Idle.",
  ],
  x2: [
    "x2",
    1,
    "op",
    46,
    46,
    "Is the next floor the destination? At the end of a movement interval this selects opening or another travel interval.",
  ],
  req: [
    "new_request",
    1,
    "request",
    75,
    82,
    "A one-cycle pulse for an idle request. The excerpt shows the floor 3 branch. The operation module also checks enable and emergency.",
  ],
  requested: [
    "requested_floor",
    2,
    "request",
    57,
    80,
    "The request handler keeps the last selected floor. Only a new_request pulse asks the controller to act on it.",
  ],
  pause: [
    "timer_pause",
    1,
    "op",
    47,
    47,
    "Emergency or a low enable input pauses the counter. Clearing emergency alone is insufficient if enable is still low.",
  ],
  start: [
    "timer_start",
    1,
    "op",
    113,
    125,
    "A one-cycle command to start a timing interval. This excerpt shows the first command when leaving Idle.",
  ],
  four: [
    "timer_4seconds",
    1,
    "op",
    113,
    125,
    "The duration command is sampled with timer_start. A high level selects four seconds and a low level selects three.",
  ],
  done: [
    "interval_done",
    1,
    "timer",
    32,
    33,
    "High at the selected terminal count if the timer is active and unpaused. The controller uses it on the next rising edge. The source shows the 100 MHz board thresholds.",
  ],
  active: [
    "active",
    1,
    "timer",
    42,
    50,
    "The timer remembers that a command was accepted even after the start pulse falls.",
  ],
  saved: [
    "saved_4seconds",
    1,
    "timer",
    42,
    46,
    "The stored duration selection, valid during an active interval. Compare it with the brief timer_4seconds input.",
  ],
  c3: [
    "counterT3",
    0,
    "timer",
    48,
    54,
    "Elapsed clock count for the three-second interval. The browser uses 600,000 clock edges for three seconds.",
  ],
  c4: [
    "counterT4",
    0,
    "timer",
    48,
    54,
    "Elapsed clock count for the four-second interval. The browser uses 800,000 clock edges for four seconds.",
  ],
  led16: [
    "led16_r",
    1,
    "top",
    29,
    30,
    "The first red output follows the blink module. Both lamps share the same signal.",
  ],
  led17: [
    "led17_r",
    1,
    "top",
    29,
    30,
    "The second red output mirrors the first, driven by the same blink module.",
  ],
  an: [
    "an",
    8,
    "display",
    134,
    145,
    "The active-low anode selection for this instant. A zero marks the digit being scanned.",
  ],
  seg: [
    "seg",
    8,
    "display",
    35,
    58,
    "The active-low segment pattern of the selected digit. The display above remembers the last pattern seen for each position.",
  ],
};
const stateLines = [
  [113, 126],
  [128, 143],
  [145, 153],
  [155, 163],
  [165, 170],
];
const stateText = [
  "Wait for a new request. The current floor skips travel.",
  "Move one floor every four seconds. The next floor determines whether travel continues.",
  "The doors take three seconds to open.",
  "Hold the doors open for four seconds.",
  "After three seconds of closing, return to Idle.",
];
const svgNS = "http://www.w3.org/2000/svg";
const qsa = (selector) => [...document.querySelectorAll(selector)];
let currentView = "simulator",
  selectedKey = "x2",
  snapshot;

const repoBase = (() => {
  if (!/^[A-Za-z0-9-]+\.github\.io$/i.test(location.hostname)) return "";
  const user = location.hostname.split(".")[0],
    repo = location.pathname.split("/")[1];
  return repo && repo !== "index.html"
    ? "https://github.com/" + user + "/" + encodeURIComponent(repo)
    : "";
})();
if (repoBase) {
  const repoLink = document.createElement("a");
  repoLink.href = repoBase;
  repoLink.target = "_blank";
  repoLink.rel = "noopener";
  repoLink.textContent = "GitHub repository ↗︎";
  el("story").querySelector(".paper:last-child").append(repoLink);
}
const rawFiles = new Map();
function getSource(key) {
  const name = modules[key][0];
  if (!rawFiles.has(name)) {
    const raw = Uint8Array.from(atob(files[name]), (c) => c.charCodeAt(0));
    rawFiles.set(name, new TextDecoder().decode(raw).split(/\r?\n/));
  }
  return rawFiles.get(name);
}
function excerpt(key, a, b) {
  return getSource(key)
    .slice(a - 1, b)
    .map((x) => x.replace(/\/\/.*$/, "").trimEnd())
    .filter((x) => x.trim())
    .map((x) => x.replace(/^\s+/, ""))
    .join("\n");
}

function formatSignal(k, s) {
  const width = signals[k][1];
  let str = width ? s[k].toString(2).padStart(width, "0") : s[k].toLocaleString("en-US");
  if (k === "status") str += " · " + labels[s[k]];
  if (k === "state") str += " · " + phases[s[k]];
  return str;
}
function linkButton(text, fn, cls = "link") {
  const b = document.createElement("button");
  b.className = cls;
  b.textContent = text;
  b.onclick = fn;
  return b;
}
function modal(title) {
  const v = el("viewer");
  el("dialogTitle").textContent = title;
  el("dialogBody").replaceChildren();
  if (!v.open) v.showModal();
  v.scrollTop = 0;
  return el("dialogBody");
}
el("close").onclick = () => el("viewer").close();
el("viewer").onclick = (e) => {
  if (e.target === el("viewer") && !e.target.matches(":hover")) e.target.close();
};
function showSource(key, a, b, note) {
  const [name, title, owner, desc, _, __, first, end] = modules[key];
  a = a || first;
  b = b || end;
  const body = modal(title);
  body.innerHTML =
    '<div class="row"><select aria-label="Source file" id="which"></select><div class="filelist" id="links"></div></div><p id="srcNote"></p><div class="code" id="code" tabindex="0" aria-label="Numbered source code"></div>';
  const pick = el("which");
  for (const [k, v] of Object.entries(modules)) pick.add(new Option(v[0], k));
  pick.value = key;
  pick.onchange = () => showSource(pick.value);
  el("srcNote").textContent = owner + " · " + (note || desc);
  const link = document.createElement("a");
  link.className = "download";
  link.textContent = "Download file";
  link.download = name;
  link.href = "data:application/octet-stream;base64," + files[name];
  el("links").append(link);
  if (repoBase) {
    const path = ["tb", "bt"].includes(key) ? "sim/original/" : "ise/";
    const git = document.createElement("a");
    git.href = repoBase + "/blob/HEAD/" + path + name + "#L" + a + "-L" + b;
    git.target = "_blank";
    git.rel = "noopener";
    git.textContent = "GitHub ↗︎";
    el("links").append(git);
  }
  const code = el("code");
  let focus;
  getSource(key).forEach((line, i) => {
    const row = document.createElement("div"),
      num = document.createElement("i");
    num.textContent = i + 1;
    row.append(num, line || " ");
    if (i + 1 >= a && i + 1 <= b) row.className = "hl";
    if (a === i + 1) focus = row;
    code.append(row);
  });
  if (focus) code.scrollTop = focus.offsetTop - code.firstChild.offsetTop - 30;
}
function trace(k) {
  const [name, , file, a, b, desc] = signals[k];
  showSource(file, a, b, name + " · " + desc);
}
const evidence = {
  sketch: ["Original state diagram", "Hussain’s handwritten diagram and encoding table."],
  travel: [
    "Controller · travel",
    "The request for floor 3 starts a two-floor trip. The testbench drives the completion pulses.",
  ],
  doors: ["Controller · door cycle", "The state changes from Opening to Open, then Closing and Idle."],
  blink: [
    "Emergency blink · initial signals",
    "The report capture shows reset and emergency changes. The short time window does not include a full blink period.",
  ],
};
function gallery(k) {
  const [title, desc] = evidence[k];
  const body = modal(title);
  body.innerHTML =
    '<div class="row"><p></p><button>Actual size</button></div><div class="zoom"><img></div>';
  body.querySelector("p").textContent = desc;
  const img = body.querySelector("img"),
    btn = body.querySelector("button");
  img.src = images[k];
  img.alt = title;
  img.onclick = btn.onclick = () =>
    (btn.textContent = img.parentNode.classList.toggle("large") ? "Fit to width" : "Actual size");
}
for (const k of ["travel", "doors", "blink"]) {
  const block = document.createElement("div"),
    btn = linkButton("", () => gallery(k), "photo");
  const img = new Image();
  img.src = images[k];
  img.alt = evidence[k][0];
  btn.append(img, evidence[k][0] + " · Enlarge ↗︎");
  block.append(
    btn,
    linkButton("Open testbench ↗︎", () => showSource(k === "blink" ? "bt" : "tb")),
  );
  el("captures").append(block);
}
qsa("[data-open]").forEach((b) => (b.onclick = () => showSource(b.dataset.open)));
qsa("[data-fig]").forEach((b) => (b.onclick = () => gallery(b.dataset.fig)));
function node(parent, id, x, y, w, title, sub, action) {
  const box = document.createElementNS(svgNS, "g");
  box.id = id;
  box.setAttribute("class", "box");
  box.setAttribute("tabindex", "0");
  box.setAttribute("role", "button");
  box.setAttribute("aria-label", title + " " + sub);
  box.setAttribute("transform", "translate(" + x + " " + y + ")");
  box.innerHTML =
    '<rect width="' +
    w +
    '" height="48" rx="10"/><text x="' +
    w / 2 +
    '" y="20">' +
    title +
    '</text><text class="binary" x="' +
    w / 2 +
    '" y="37">' +
    sub +
    "</text>";
  box.onclick = action;
  box.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };
  el(parent).append(box);
}
function stateCode(i) {
  showSource("op", ...stateLines[i], phases[i] + " · " + stateText[i]);
}
[
  [23, 32, 92],
  [252, 32, 96],
  [252, 151, 96],
  [144, 247, 92],
  [23, 151, 92],
].forEach(([x, y, w], i) => {
  node("states", "s" + i, x, y, w, phases[i], bits(i), () => stateCode(i));
  const b = linkButton("", () => stateCode(i), "");
  b.innerHTML =
    "<small>" +
    bits(i) +
    "</small><b>" +
    phases[i] +
    "</b><small>" +
    ["St", "UP / dn", "OP", "OP", "CL"][i] +
    " ↗︎</small>";
  el("encodings").append(b);
});
el("fsmCode").onclick = () => stateCode(snapshot?.state || 0);
const nodes = [
  ["request", 42, 42, 132, "Request", "m1"],
  ["timer", 274, 152, 114, "Timer", "m2"],
  ["blink", 277, 52, 108, "Blink", "m3"],
  ["op", 21, 151, 156, "Controller", "m4"],
  ["display", 21, 269, 156, "DISP7SEG", "m5"],
];
nodes.forEach(([k, x, y, w, n, inst]) =>
  node("mods", "mod" + k, x, y, w, n, inst, () => moduleView(k, true)),
);
function moduleView(k, scroll = false) {
  const [name, title, author, desc, inputs, outputs] = modules[k];
  for (const [key] of nodes) el("mod" + key).classList.toggle("picked", k === key);
  const box = el("moduleInfo");
  box.innerHTML =
    '<div><span class="label">' +
    name +
    " · " +
    author +
    "</span><h3>" +
    title +
    "</h3><p>" +
    desc +
    '</p></div><div><div class="ports"><b>Inputs</b><code>' +
    inputs +
    "</code><b>Outputs</b><code>" +
    outputs +
    '</code></div><div class="filelist"></div></div>';
  box.querySelector(".filelist").append(linkButton("View " + name + " ↗︎", () => showSource(k), ""));
  if (k !== "top")
    box.querySelector(".filelist").append(linkButton("Top-level wiring ↗︎", () => moduleView("top"), ""));
  if (scroll) box.scrollIntoView({ block: "nearest" });
}
function signalPanel(k, scroll = false) {
  selectedKey = k;
  const [name, , src, a, b, desc] = signals[k],
    box = el("selectedSignal");
  box.innerHTML =
    "<h3>" + name + '</h3><b id="signalValue"></b><p>' + desc + '</p><pre class="excerpt"></pre>';
  box.querySelector("pre").textContent = excerpt(src, a, b);
  box.append(linkButton("Open " + modules[src][0] + " · line " + a + " ↗︎", () => trace(k)));
  if (snapshot) el("signalValue").textContent = formatSignal(k, snapshot);
  qsa("#signals button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.sig === k));
  if (scroll) box.scrollIntoView({ block: "nearest" });
}
const vals = {};
function sigButton(k, brief) {
  const b = linkButton("", () => (brief ? trace(k) : signalPanel(k, true)), "");
  b.dataset.sig = k;
  b.innerHTML = '<span class="signalName">' + signals[k][0] + "</span><b>–</b>";
  (vals[k] ??= []).push(b);
  return b;
}
for (const k of ["state", "floor", "dest", "status", "pause"]) el("overview").append(sigButton(k, true));
Object.keys(signals).forEach((k) => el("signals").append(sigButton(k, false)));
moduleView("top");
signalPanel("x2");
function pageView(scroll = true) {
  const page = location.hash.slice(1);
  currentView = ["engineering", "story"].includes(page) ? page : "simulator";
  const eng = currentView === "engineering";
  el("story").hidden = currentView !== "story";
  el("bench").hidden = currentView === "story";
  el("engineeringView").hidden = el("architecture").hidden = !eng;
  el("simview").hidden = el("fsm").hidden = eng;
  qsa("nav a").forEach((a) => {
    if (a.hash === "#" + currentView) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (scroll) window.scrollTo(0, 0);
}
window.addEventListener("hashchange", () => pageView());
pageView(false);
function updateData(s, stamp, manual) {
  const prev = snapshot;
  snapshot = s;
  if (!prev || prev.state !== s.state) {
    phases.forEach((_, i) => {
      const n = el("s" + i);
      n.classList.toggle("current", i === s.state);
      n.setAttribute("aria-pressed", i === s.state);
    });
  }
  const moved = prev && s.state === 1 && prev.state === 1 && s.floor !== prev.floor;
  if (!prev || stamp === 0 || prev.state !== s.state || moved) {
    const edge = stamp === 0 || !prev ? null : el("e" + prev.state + s.state);
    qsa("#stateGraph .flows path").forEach((p) => p.classList.toggle("fired", p === edge));
  }
  if (
    !prev ||
    prev.state !== s.state ||
    prev.pause !== s.pause ||
    prev.status !== s.status ||
    prev.floor !== s.floor ||
    prev.req !== s.req
  ) {
    el("fsmNote").textContent = s.pause
      ? "Holding " +
        phases[s.state] +
        ". " +
        (s.status === 5 ? "Emergency overrides the display." : "Enable is off.")
      : s.req
        ? "Button edge detected. The controller samples the request on the next edge."
        : stateText[s.state];
  }
  if (prev) {
    const wire = (id, event) => {
      const path = el(id);
      if (event) {
        path.classList.add("fired");
        clearTimeout(path.t);
        path.t = setTimeout(() => path.classList.remove("fired"), 550);
      }
    };
    wire("r_in", (s.req && !prev.req) || s.requests !== prev.requests);
    wire("r_back", s.state !== prev.state);
    wire("startwire", s.starts !== prev.starts || s.pause !== prev.pause || (s.start && !prev.start));
    wire("donewire", s.intervals !== prev.intervals || (s.done && !prev.done));
    wire("displaywire", s.floor !== prev.floor || s.status !== prev.status);
    wire("blinkwire", s.status === 5 && prev.status !== 5);
    wire("ledwire", s.led16 !== prev.led16);
  }
  for (const k of Object.keys(vals)) {
    if (prev && s[k] === prev[k]) continue;
    const value = formatSignal(k, s);
    for (const b of vals[k]) {
      b.lastChild.textContent = value;
      b.classList.toggle("high", s[k] === 1);
    }
    if (selectedKey === k) el("signalValue").textContent = value;
  }
  if (currentView === "engineering")
    el("counts").textContent = stamp.toLocaleString("en-US") + " rising edges since reset";
  el("freeze").textContent = manual ? "Resume at 1×" : "Switch to manual";
}
