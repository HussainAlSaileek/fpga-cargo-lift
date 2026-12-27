#!/usr/bin/env bash
# Usage: bash tools/browser/build.sh ise [--check]
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
src="$(cd "${1:?Supply the directory with the six original Verilog files}" && pwd)"
work="$(mktemp -d "$here/build-XXXXXXXX")"
echo "Build directory: $work"
python3 "$here/prepare.py" "$src" "$work"
cd "$work"
inc="$(python3 -c 'from pathlib import Path; import yowasp_yosys as y; print(Path(y.__file__).parent/"share/include/backends/cxxrtl/runtime")')"
zig="$(python3 -c 'from pathlib import Path; import ziglang; print(Path(ziglang.__file__).parent/"zig")')"
# Preserve the counter hierarchy to handle its generated clock. The original
# blink block stays as a behavioral process, with its combined reset condition.
yowasp-yosys -Q -T -p 'read_verilog *.v; hierarchy -top CargoLift; proc -norom CargoLift operation request timer DISP7SEG bcd7seg slowclock my_counter decoder3to8; setattr -mod -set keep_hierarchy 1 my_counter; write_cxxrtl -noproc -O4 -g0 lift.cc' > yosys.log
"$zig" c++ -target wasm32-wasi -O3 -std=c++17 -DNDEBUG -DCXXRTL_NDEBUG -fno-exceptions -fno-rtti -I"$inc" -I. -c "$here/bridge.cpp" -o bridge.o
"$zig" wasm-ld --no-entry --export=advance --export=read_signal --export=__wasm_call_ctors --strip-all bridge.o -o lift.wasm
python3 "$here/render.py" .
echo "Browser file: $work/index.html"
if [ "${2:-}" = "--check" ]; then
    verilator --cc --exe --build -j 3 --public-flat-rw --top-module CargoLift -Wno-fatal *.v "$here/reference.cpp" > native.log
    python3 "$here/compare.py" . index.html
    python3 "$here/check_ui.py" index.html
fi
