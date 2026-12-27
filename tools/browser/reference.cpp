// Independent native Verilator reference. One input mask and cycle count per line.
#include "VCargoLift.h"
#include "VCargoLift___024root.h"
#include <cstdio>
#define T(x) d.rootp->CargoLift__DOT__##x
#define O(x) T(m4__DOT__##x)
#define M(x) T(m2__DOT__##x)
int main() {
    VCargoLift d;
    unsigned mask,n;
    d.clk=0; d.eval();
    while(std::scanf("%u %u",&mask,&n)==2) {
        d.floor1=mask&1; d.floor2=(mask>>1)&1; d.floor3=(mask>>2)&1;
        d.EN=(mask>>3)&1; d.emergency=(mask>>4)&1; d.reset=(mask>>5)&1;
        d.eval();
        for (unsigned i=0;i<n;i++) {
            d.clk=1; d.eval(); d.clk=0; d.eval();
        }
        unsigned signals[] = {T(state),T(status),T(current_floor),O(destination_floor),O(next_floor),
            T(new_request),T(requested_floor),T(timer_pause),T(timer_start),T(timer_4seconds),
            T(interval_done),M(active),M(saved_4seconds),M(counterT3),M(counterT4),O(x1),O(x2),
            d.led16_r,d.led17_r,d.an,d.seg};
        for (auto x:signals) std::printf("%u ",x);
        std::puts("");
    }
}
