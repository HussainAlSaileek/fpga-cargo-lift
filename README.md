# Three-Floor Cargo Lift Controller

**Verilog · FPGA · Finite State Machines · Digital System Design**

COE 203 — Digital Logic Design Lab · KFUPM · December 2026

A three-floor cargo lift controller designed, implemented and tested on the Nexys A7-100T FPGA using Verilog and Xilinx ISE 14.7.

The system handles floor requests, movement, timed door operations and emergency interruptions. One of our main design challenges was coordinating the controller and timer so that the lift could resume an interrupted operation without losing its destination or elapsed time.

**[Launch interactive demo](https://hussainalsaileek.github.io/fpga-cargo-lift/)** · **[Watch the FPGA video · 40 s](https://hussainalsaileek.github.io/fpga-cargo-lift/#hardware)** · [Verilog Source](ise/) · [State Diagram](assets/state-sketch.jpeg) · [Simulation Results](#simulation-results)

[![Interactive cargo lift simulation](assets/controller.png)](https://hussainalsaileek.github.io/fpga-cargo-lift/)

## Interactive Demo

ChatGPT built the browser interface and simulation tools after our course submission. The simulator runs a WebAssembly model compiled from our Verilog using Yosys CXXRTL. It works in a browser without an FPGA or a software installation.

**Try an emergency stop.** Request floor 3, then press **Emergency** about two seconds into the trip. The display changes to `Er`. The state machine stays in Moving and the timer holds its count. Clear Emergency and watch the lift reach floor 2 about two seconds later.

- [Simulator](https://hussainalsaileek.github.io/fpga-cargo-lift/) — Operate the lift or step through three guided experiments on button presses, timer commands and emergency stops.
- [Engineering](https://hussainalsaileek.github.io/fpga-cargo-lift/#engineering) — Inspect module connections, follow 21 live signals and open the corresponding Verilog lines.
- [Project Story](https://hussainalsaileek.github.io/fpga-cargo-lift/#story) — See our handwritten state diagram, FPGA recording and original ISE waveforms.

The browser build scales the timer and LED counters in temporary copies of the Verilog files. The [build and verification notes](tools/browser/README.md) explain the timing and simulation limits.

## Hardware Demonstration

**[Watch the Nexys A7-100T demonstration](https://hussainalsaileek.github.io/fpga-cargo-lift/#hardware)** · [MP4 file](docs/cargo-lift-fpga.mp4)

This 40-second silent recording shows our controller running on the physical FPGA. The left two digits show the operating status. The rightmost digit shows the current floor.

| Time | What to watch |
| --- | --- |
| 0:00 | The lift starts at floor 1, moves up and opens the doors at floor 2. |
| 0:13 | During closing, the emergency switch changes the display from `CL` to `Er`. Both red LEDs blink. |
| 0:20 | A new request sends the lift up to floor 3. The display changes from `UP` to `OP` on arrival. |
| 0:31 | The doors close and the controller returns to idle. Reset brings the display back to floor 1. |

## Contributors

| Contributor | Responsibilities |
| --- | --- |
| **[Hussain AlSaileek](https://github.com/HussainAlSaileek)** | Designed the finite state machine, implemented [operation.v](ise/operation.v), integrated the modules in [CargoLift.v](ise/CargoLift.v) and adapted the [FPGA pin constraints](ise/NexysA7-100T_Master.ucf). |
| **[Mahdi Al Brahim](https://github.com/mahdicoe2006)** | Implemented the [request handler](ise/request.v), [timer](ise/timer.v) and [emergency blink module](ise/blink.v). Wrote the [original testbenches](sim/original/) and conducted the simulations. |

We shared project planning, system testing and report writing.

Development was coordinated through OneDrive. We worked on our respective modules separately before integrating them into the final design. This repository was prepared after the course submission.

The [seven-segment display driver](ise/DISP7SEG_CargoLift.v) was provided by the course.

## System Architecture

The design consists of a top-level integration module and five interconnected functional modules.

| Module | Function |
| --- | --- |
| [CargoLift.v](ise/CargoLift.v) | Top-level module connecting the system components and FPGA inputs and outputs |
| [operation.v](ise/operation.v) | Finite state machine, floor tracking, destination management and timer control |
| [request.v](ise/request.v) | Button synchronization, rising-edge detection and request handling |
| [timer.v](ise/timer.v) | Three-second and four-second timing intervals with pause and resume support |
| [blink.v](ise/blink.v) | Emergency LED control |
| [DISP7SEG_CargoLift.v](ise/DISP7SEG_CargoLift.v) | Seven-segment display control and multiplexing |

## Controller Design

The controller uses five states encoded using three bits.

| State | Encoding | Function | Duration |
| --- | --- | --- | --- |
| Idle | `000` | Wait for a floor request | Until a request arrives |
| Moving | `001` | Travel between adjacent floors | 4 seconds per floor |
| Opening | `010` | Open the doors | 3 seconds |
| Open | `011` | Keep the doors open | 4 seconds |
| Closing | `100` | Close the doors | 3 seconds |

[View the original handwritten state diagram](assets/state-sketch.jpeg)

### Floor Tracking

The controller stores the current floor and destination floor in separate registers. Upward and downward travel share the same Moving state, with the direction determined by comparing these registers.

The following expression determines whether the next floor is the destination.

```verilog
assign x2 = next_floor == destination_floor;
```

When a travel interval finishes, the controller uses this condition to determine whether to continue moving or begin opening the doors.

### Emergency Handling

Emergency handling is implemented without an additional FSM state.

```verilog
assign timer_pause = emergency | !EN;
```

During an emergency, the controller preserves its current state, floor and destination. The timer retains its elapsed count while the display shows `Er` and both emergency LEDs blink.

Once the emergency is cleared and the system is enabled, the interrupted operation resumes from the same point.

[Explore the controller implementation](ise/operation.v)

## Engineering Challenges

### Preventing Unwanted Floor Requests

A button held during door closing could cause an unintended request when the lift returned to Idle.

The request module uses synchronized button samples and rising-edge detection to distinguish a new press from a held input.

```verilog
assign press1 = synced_buttons[0] && !previous_buttons[0];
```

### Preserving Timer Commands

The controller asserts `timer_start` and selects the required duration for a single clock cycle. The timer must retain this information throughout the operation.

The timer stores the command using two registers.

- `active` records whether a timing operation is in progress.
- `saved_4seconds` preserves the selected duration.

This allows the timer to continue counting independently after the controller's command signals return low.

### Coordinating the Controller and Timer

An emergency can occur at any point during movement or door operation.

Coordinating the FSM register updates with the timer's pause logic allows both modules to preserve their progress and resume together.

All three challenges can be explored through the [interactive demo](https://hussainalsaileek.github.io/fpga-cargo-lift/).

## Example Operation

A complete trip from floor 1 to floor 3 takes **18 seconds**, excluding interruptions.

| Elapsed Time | State | Floor Displayed | Status |
| --- | --- | --- | --- |
| 0–4 s | Moving | 1 | `UP` |
| 4–8 s | Moving | 2 | `UP` |
| 8–11 s | Opening | 3 | `OP` |
| 11–15 s | Open | 3 | `OP` |
| 15–18 s | Closing | 3 | `CL` |
| 18 s onward | Idle | 3 | `St` |

A request for the current floor starts the door sequence immediately without entering the Moving state.

## Simulation Results

The controller and emergency LED modules were simulated separately using Xilinx ISE. The following waveforms are from our original COE 203 project report.

### Controller — Floor Movement

The controller receives a request for floor 3 and progresses from floor 1 through floor 2 to its destination.

![Controller simulation showing upward travel](assets/travel.png)

### Controller — Door Operation

After reaching the destination, the FSM progresses through Opening, Open and Closing before returning to Idle.

![Controller simulation showing the door sequence](assets/doors.png)

The [controller testbench](sim/original/operation_test.v) supplies `interval_done` pulses directly to verify the sequence of state transitions at testbench speed.

<details>
<summary>Emergency LED simulation</summary>

The [blink testbench](sim/original/blink_test.v) exercises reset and emergency inputs.

![Emergency LED simulation](assets/blink.png)

</details>

<details>
<summary>Reproduce the original simulations</summary>

1. Open [Main.xise](ise/Main.xise) in Xilinx ISE 14.7.
2. Add the files in [sim/original](sim/original/) as simulation sources.
3. Select the desired testbench as the simulation top.
4. Run the simulation for a fixed duration.

Both testbenches generate continuous clocks. Running the controller testbench for 50 ns covers its complete stimulus sequence.

</details>

## FPGA Implementation

The integrated design was implemented and tested on the Nexys A7-100T FPGA.

| Parameter | Specification |
| --- | --- |
| FPGA board | Nexys A7-100T |
| Hardware description language | Verilog |
| Development environment | Xilinx ISE 14.7 |
| Clock frequency | 100 MHz |
| Top-level module | CargoLift |

### Board Controls

| Input or Output | Function |
| --- | --- |
| SW0 | System enable |
| SW1 | Emergency stop |
| BTNL | Request floor 1 |
| BTNC | Request floor 2 |
| BTNR | Request floor 3 |
| BTNU | Reset |
| LD16 / LD17 | Emergency indicators |
| Seven-segment display | Current floor and operating status |

The system uses the FPGA board's inputs, LEDs and seven-segment display to represent lift operations. Physical motors and doors are outside the project's scope.

[ISE Project](ise/Main.xise) · [Pin Constraints](ise/NexysA7-100T_Master.ucf)

> **Hardware compatibility.** The COE 203 provided Master UCF uses `LVCMOS18` for J15 and L16. [Digilent's reference constraints](https://github.com/Digilent/digilent-xdc/blob/master/Nexys-A7-100T-Master.xdc) specify `LVCMOS33` for J15 and L16. Verify your own FPGA device and electrical constraints before programming a board.

## Additional Verification by ChatGPT

After submission, ChatGPT generated the following checks so visitors can reproduce the simulations without an FPGA.

<details>
<summary>Run the integrated Verilog test</summary>

Requirements include Python 3, Verilator 5, Make and a C++20 compiler.

From the repository root, run:

```sh
python3 sim/supplementary/run.py
```

The [Python runner](sim/supplementary/run.py) creates temporary simulation copies with accelerated timing counters. The [SystemVerilog testbench](sim/supplementary/lift_tb.sv) checks the connected modules across the following scenarios.

- Upward travel, requests during operation and complete door cycles
- Downward travel, timer pauses, emergency LED timing and resumption
- Simultaneous requests, same-floor requests and held buttons
- Disabled requests, interrupted door cycles and asynchronous reset priority

These checks exclude physical FPGA timing, electrical behavior and display scanning.

</details>

<details>
<summary>Browser simulation verification</summary>

The WebAssembly simulation was compared against a separately compiled Verilator model using the same scaled timing parameters.

| Verification Metric | Result |
| --- | --- |
| Simulated clock cycles | 10,803,149 |
| Comparison checkpoints | 546 |
| Signals compared per checkpoint | 21 |
| Matching signal comparisons | 11,466 |

The results cover the tested input sequences and simulation conditions.

[Build and Verification Documentation](tools/browser/README.md) · [Validation Results](tools/browser/validation.txt)

</details>

## AI Use and Attribution

The original FPGA project was designed and implemented by Hussain AlSaileek and Mahdi Al Brahim, with a course-provided seven-segment display driver.

**During COE 203**, Hussain wrote the controller and top-level Verilog himself. He used ChatGPT for design discussions, implementation suggestions and review of his code.

**After submission**, ChatGPT generated the interactive website, browser simulation tools and supplementary tests. It also helped prepare this README.

The original Verilog source files, FPGA project, handwritten state diagram and course testbenches are preserved from the submitted project.
