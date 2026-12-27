`timescale 1ns / 1ps
//////////////////////////////////////////////////////////////////////////////////
// Company: 
// Engineer: 
// 
// Create Date:    15:28:48 12/09/2026 
// Design Name: 
// Module Name:    operation_test 
// Project Name: 
// Target Devices: 
// Tool versions: 
// Description: 
//
// Dependencies: 
//
// Revision: 
// Revision 0.01 - File Created
// Additional Comments: 
//
//////////////////////////////////////////////////////////////////////////////////
module operation_test();

	reg clk, reset, emergency, EN, new_request, interval_done;
	reg [1:0] requested_floor;
	wire timer_start, timer_4seconds, timer_pause;
	wire [1:0] current_floor;
	wire [2:0] status, state;
	
  operation m1(clk, reset, emergency, EN, new_request, interval_done, requested_floor,
	timer_start, timer_4seconds, timer_pause, current_floor, status, state);
	
	always #1 clk = ~clk;
	
	initial begin
    clk = 0;
    reset = 1;
    emergency = 0;
    EN = 1;
    new_request = 0;
    interval_done = 0;
    requested_floor = 2'b00;

    // Release reset and request Floor 3 for one clock cycle.
    #4 reset = 0; requested_floor = 2'b11; new_request = 1;
    #2 new_request = 0;
    // First travel interval ends. Reach Floor 2 and keep moving up.
    #4 interval_done = 1;
    #2 interval_done = 0;
    // Second travel interval ends. Reach Floor 3 and start opening.
    #4 interval_done = 1;
    #2 interval_done = 0;
    // Opening finishes. Keep the door open.
    #4 interval_done = 1;
    #2 interval_done = 0;
    // Open dwell finishes. Start closing.
    #4 interval_done = 1;
    #2 interval_done = 0;
    // Closing finishes. Return to idle.
    #4 interval_done = 1;
    #2 interval_done = 0;
    #4;
end

endmodule
