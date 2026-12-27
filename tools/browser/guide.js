// A guided step applies only inputs and clock edges. Values come from the compiled design.
const problems = [
  {
    name: "A held floor button",
    file: "request.v",
    desc: "Why does holding a button through closing produce no second trip?",
    steps: [
      [
        "Start closing on floor 1",
        "A same-floor press skipped travel. The three-second opening and four-second dwell just finished.",
        [
          [9, 4],
          [8, 1400000],
        ],
        ["state", "floor", "req"],
        ["op", 116, 119],
      ],
      [
        "Hold floor 3 while busy",
        "Keep the input high for a simulated second. The request handler detects the edge during Closing and discards it.",
        [[12, 200000]],
        ["state", "req", "requested"],
        ["request", 75, 82],
      ],
      [
        "Keep holding through Idle",
        "The doors finish closing. The button is still high, so there is no new rising edge to request floor 3.",
        [[12, 400010]],
        ["state", "req", "floor"],
        ["request", 29, 34],
      ],
      [
        "Release and press again",
        "The input passes through two sample registers. The third edge raises the request pulse for floor 3.",
        [
          [8, 5],
          [12, 3],
        ],
        ["req", "requested", "start"],
        ["request", 37, 47],
      ],
      [
        "Accept the fresh request",
        "On the next edge the controller stores the destination and starts moving. The new request pulse has already cleared.",
        [[8, 1]],
        ["state", "dest", "req"],
        ["op", 120, 125],
      ],
      [
        "Compare a last-edge press",
        "Fast-forward to floor 3, one edge before the doors finish closing. The timer is done. Now try a fresh press for floor 1 on that very last edge.",
        [[8, 3599999]],
        ["state", "floor", "done", "req"],
        ["op", 165, 170],
      ],
      [
        "Sample on the final edge",
        "The controller just returned to Idle. The raw floor 1 button is high, but the input registers still need time to deliver the press.",
        [[9, 1]],
        ["state", "floor", "req"],
        ["request", 43, 47],
      ],
      [
        "Watch the delayed request arrive",
        "Two edges later the handler sees the new press while Idle and accepts it. What matters is the state when the synchronized press is evaluated.",
        [[8, 2]],
        ["state", "req", "requested", "start"],
        ["request", 57, 64],
      ],
    ],
  },
  {
    name: "A one-cycle command",
    file: "timer.v",
    desc: "How does a timer remember four seconds after a one-cycle pulse disappears?",
    steps: [
      [
        "Sample floor 3",
        "Two rising edges synchronize the button. The request register has not yet captured the press.",
        [[12, 2]],
        ["req", "start", "state"],
        ["request", 37, 47],
      ],
      [
        "Catch the command",
        "On edge three the request is visible. The controller asks for a four-second interval, but the timer has not latched it yet.",
        [[8, 1]],
        ["req", "start", "four", "active"],
        ["op", 120, 125],
      ],
      [
        "Store the duration",
        "Edge four starts travel. Both command inputs drop, while active and saved_4seconds remain high.",
        [[8, 1]],
        ["start", "four", "active", "saved"],
        ["timer", 42, 46],
      ],
      [
        "Check the terminal count",
        "One edge remains in this interval. The timer signals completion, and the controller already requests the next interval.",
        [[8, 799999]],
        ["c4", "done", "start", "x2"],
        ["timer", 32, 33],
      ],
      [
        "Restart on floor 2",
        "The next edge advances one floor and restarts the counter. The new next_floor is 3, so x2 is now high.",
        [[8, 1]],
        ["floor", "next", "x2", "c4"],
        ["op", 137, 142],
      ],
    ],
  },
  {
    name: "An interrupted trip",
    file: "operation.v",
    desc: "What keeps the destination and elapsed time intact during an emergency?",
    steps: [
      [
        "Travel for 1.5 seconds",
        "The destination is floor 3. The lift has completed 300,000 of the first 800,000 simulated travel clocks.",
        [
          [12, 4],
          [8, 300000],
        ],
        ["floor", "dest", "state", "c4"],
        ["op", 53, 63],
      ],
      [
        "Apply the emergency stop",
        "Half a second passes. The timer count holds while the two red LEDs turn on. The state is still Moving.",
        [[24, 100000]],
        ["state", "status", "pause", "c4", "led16"],
        ["op", 68, 73],
      ],
      [
        "Watch the blink continue",
        "Another half second passes. The LEDs turn off independently of the frozen travel timer.",
        [[24, 100000]],
        ["led16", "led17", "c4", "pause"],
        ["blink", 25, 34],
      ],
      [
        "Resume for 2.5 seconds",
        "The remaining time is enough to reach floor 2. With one floor to go, the controller restarts the timer.",
        [[8, 500000]],
        ["floor", "next", "dest", "x2"],
        ["op", 128, 142],
      ],
      [
        "Reach the destination",
        "After one more four-second interval the controller enters Opening. The display may still show the last scanned digit until the scan continues.",
        [[8, 800000]],
        ["state", "floor", "status", "saved"],
        ["op", 132, 136],
      ],
    ],
  },
];
let lesson = null;
function setupGuide(run, reset, inputs, render, takeOver) {
  function stop() {
    lesson = null;
    el("guide").hidden = true;
  }
  function display() {
    const { idx, n } = lesson,
      problem = problems[idx],
      step = problem.steps[n],
      s = snapshot;
    el("guide").hidden = false;
    el("guideStep").textContent = problem.name + " · " + (n + 1) + " / " + problem.steps.length;
    el("guideTitle").textContent = step[0];
    el("guideText").textContent = step[1];
    el("observed").replaceChildren(
      ...step[3].map((k) => linkButton(signals[k][0] + " = " + formatSignal(k, s), () => trace(k), "")),
    );
    el("reason").onclick = () => showSource(...step[4], step[1]);
    el("back").disabled = n === 0;
    el("forward").textContent = n + 1 === problem.steps.length ? "Continue at 1×" : "Next step →";
  }
  function play(idx, n, fromStart) {
    if (currentView !== "simulator") {
      history.replaceState(null, "", "#simulator");
      pageView(false);
    }
    const firstStep = fromStart ? 0 : n;
    if (fromStart) {
      inputs(8);
      reset();
      render();
    }
    lesson = { idx, n };
    for (let i = firstStep; i <= n; i++) {
      for (const [mask, count] of problems[idx].steps[i][2]) {
        inputs(mask);
        run(count);
        render();
      }
    }
    display();
    if (n === 0 || el("guide").getBoundingClientRect().bottom > innerHeight)
      el("guide").scrollIntoView({ block: "end" });
  }
  const launch = (i) => play(i, 0, true);
  problems.forEach((p, i) => {
    const b = linkButton("", () => launch(i), "step");
    b.innerHTML =
      '<span class="label">0' +
      (i + 1) +
      " / " +
      p.file +
      "</span><strong>" +
      p.name +
      "</strong><small>" +
      p.desc +
      '</small><span class="launch">Start experiment →</span>';
    el("problems").append(b);
  });
  qsa("[data-demo]").forEach((b) => (b.onclick = () => launch(+b.dataset.demo)));
  el("forward").onclick = () => {
    if (!lesson) return;
    const { idx, n } = lesson;
    if (n + 1 === problems[idx].steps.length) {
      stop();
      takeOver();
    } else play(idx, n + 1, false);
  };
  el("back").onclick = () => {
    if (lesson && lesson.n) play(lesson.idx, lesson.n - 1, true);
  };
  el("leave").onclick = () => {
    stop();
    takeOver();
  };
  return stop;
}
