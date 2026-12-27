// Simulation adapter only. All state transitions come from the six compiled Verilog files.
#include "lift.cc"
using namespace cxxrtl_design;
static p_CargoLift d;
static unsigned digits[8] = {255,255,255,255,255,255,255,255};
static unsigned starts, done, requests;
#define R(sig) d.p_##sig.get<unsigned>()
extern "C" void advance(unsigned mask, unsigned n) {
    d.p_floor1.set(mask&1);
    d.p_floor2.set((mask>>1)&1);
    d.p_floor3.set((mask>>2)&1);
    d.p_EN.set((mask>>3)&1);
    d.p_emergency.set((mask>>4)&1);
    d.p_reset.set((mask>>5)&1);
    d.step();
    for(unsigned i=0;i<n;i++) {
        starts += R(timer__start);
        requests += R(new__request);
        done += R(interval__done);
        d.p_clk.set(1u); d.step();
        d.p_clk.set(0u); d.step();
        // Reconstruct the scanned board display from its two outputs.
        unsigned lit=(~R(an))&255u;
        if(lit && !(lit&(lit-1))) digits[__builtin_ctz(lit)]=R(seg);
    }
}
extern "C" unsigned read_signal(unsigned i) {
    const unsigned s[] = {R(state),R(status),R(current__floor),R(m4_2e_destination__floor),
        R(m4_2e_next__floor), R(new__request),R(requested__floor),R(timer__pause),
        R(timer__start),R(timer__4seconds),R(interval__done),R(m2_2e_active),
        R(m2_2e_saved__4seconds),R(m2_2e_counterT3),R(m2_2e_counterT4),R(m4_2e_x1),
        R(m4_2e_x2),R(led16__r),R(led17__r),R(an),R(seg),requests,starts,done};
    if(i<24) return s[i];
    if(i<32) return digits[i-24];
    return 0;
}
// This freestanding build owns exactly one static instance. The virtual deleting
// destructor requires this symbol, but no heap objects are allocated or freed.
void operator delete(void*, __SIZE_TYPE__) noexcept { __builtin_trap(); }
