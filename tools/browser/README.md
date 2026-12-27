# Browser simulation

The page in [docs/index.html](../../docs/index.html) is self-contained. Open it in a modern browser to use the demo. Rebuild only when updating the source or interface. ChatGPT generated this folder after the team submitted the COE 203 project.

## What is compiled

The input files come from the original repository's `ise/` directory. See the generated `inputs.json` in the build directory for their SHA-256 hashes. The adapter loads the top module `CargoLift`, including all five connected modules and the helpers inside the display driver.

| File | Treatment in temporary simulation copy |
| --- | --- |
| CargoLift.v, operation.v, request.v, DISP7SEG_CargoLift.v | Unchanged |
| timer.v | Terminal counts 299999999 and 399999999 become 599999 and 799999 |
| blink.v | Terminal count 49999999 becomes 99999 |

A factor of 500 reduces the nominal 100 MHz clock workload to 200 kHz. The control intervals still represent 3 and 4 seconds, and each emergency LED toggle takes 0.5 seconds. The display divider and the length of the input pipeline in clock cycles stay unchanged. The simulation assumes deterministic two-state initialization, including for display registers without an explicit reset. It cannot establish behavior involving unknown values, metastability, physical timing, voltage levels or contact bounce. On slower devices the simulation may lag real time. It pauses in background tabs.

Yosys CXXRTL compiles the Verilog into C++ for simulation. Zig's C++ compiler and WebAssembly linker package the resulting model into a static module with no runtime imports. The build preserves the hierarchy of the display scan counter so its divided clock is handled correctly. The original blink block uses a combined reset condition and stays in CXXRTL's behavioral process path. The C++ adapter only drives input levels and clock edges, samples signals, counts pulses and accumulates scanned digits. JavaScript handles controls, timing and illustration. It does not implement the lift state transitions.

The browser runs a fixed build. It does not parse arbitrary HDL. After changing the RTL, rebuild the HTML. The adapter references internal names and will need updates if modules or signals are renamed.

## Rebuild from the original project

From the repository root on Linux, use Python 3.12 and a fresh virtual environment.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install yowasp-yosys==0.72.0.0.post1310 ziglang==0.14.1
bash tools/browser/build.sh ise
```

The first run of YoWASP can take several minutes. Each run creates its own `build-...` folder. Open the printed path to preview the new index.html. Once verified, copy it to docs/index.html. Keep the generated build directory out of Git. Check the source line references in explore.js and guide.js after any edits to the HDL.

## Independent checks

The optional check requires a native Verilator installation (tested with 5.054), Make, a C++ compiler and Playwright. Set CHROME to a Chromium executable if you already have one, or let Playwright install Chromium.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
bash tools/browser/build.sh ise --check
```

- `reference.cpp` drives the same accelerated sources through a separately compiled native Verilator model. No waveform viewer is needed.
- `compare.py` checks the bytes embedded in the HTML and drives them in Chromium. It compares 21 sampled signals at 546 checkpoints over 10,803,149 clocks, with 55 explicit expectations. This includes directed boundary cases and 512 seeded input changes. The 21 values include raw segment and anode pins, LED outputs, timer counts, control signals and internal state.
- `check_ui.py` exercises the actual page, including manual and continuous input, emergency pause, holding through closing, a new press, the reconstructed display, all guided stops, code links, original evidence and desktop and mobile layouts.
- `validation.txt` records the local test outcome. These checks cover selected stimuli. They do not prove equivalence for every possible input or replace hardware testing.

The reference build reports CASEINCOMPLETE for unused state codes and UNOPTFLAT for the next_floor / x2 evaluation path with internal signals exposed. The checked runs converged. Yosys also reports a buffered display signal requiring delta cycles. The CXXRTL step function handles settling.

## Build files

- `prepare.py` copies and scales thresholds in the temporary build folder.
- `build.sh` invokes the simulation compiler and linker.
- `bridge.cpp` supplies the external pins, clock and readout API.
- `engine.js` runs the simulation. `explore.js` links the live signals, diagrams and source files. `guide.js` drives preset inputs and clock counts.
- `render.py` embeds these scripts, `shaft.svg`, `style.css`, source files, image evidence and WebAssembly in `template.html`.
- `NOTICE.txt` covers the CXXRTL runtime. The same notice is embedded in the HTML.

[Simulation backend documentation](https://yosyshq.readthedocs.io/projects/yosys/en/0.40/cmd/write_cxxrtl.html) · [Native reference documentation](https://verilator.org/guide/latest/overview.html)
