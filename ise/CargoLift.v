`timescale 1ns / 1ps
//////////////////////////////////////////////////////////////////////////////////
// Company: 
// Engineer: 
// 
// Create Date:    12:54:17 12/07/2026 
// Design Name: 
// Module Name:    CargoLift 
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
module CargoLift(input clk, reset, EN, emergency, floor1, floor2, floor3,
	output led16_r, led17_r, output [7:0] seg, an);
	// Signal declaration
	wire timer_start, timer_4seconds, timer_pause, interval_done, new_request, blink;
	wire [1:0]requested_floor;
	wire [1:0]current_floor;
	wire [2:0] status, state;
	// Red LEDs to be used as output on the board; both should turn on or off together
	assign led16_r = blink;
	assign led17_r = blink;
	// Wiring the modules together for the final implementation
	// request produces new_request and requested floor
	request m1(clk, reset, floor1, floor2, floor3, state, new_request, requested_floor);	
	// timer produces interval done
	timer m2(clk, reset, timer_start, timer_4seconds, timer_pause, interval_done);
	// blink produces blink (output to FPGA)
	blink m3 (clk, reset, emergency, blink);
	// request and timer outputs are used in operation, operation produces status and
	// state which are used as input to other modules
	// other outputs are used to get input from modules
	operation m4 (clk, reset, emergency, EN, new_request, interval_done, requested_floor,
	timer_start, timer_4seconds, timer_pause, current_floor, status, state);
	// 7-segement display module which outputs the seg and an outputs 
	// used on the FPGA, {2'b00, current_floor} is needed because
	// DISP7SEG needs 4-bit input.
	DISP7SEG m5(clk, {2'b00, current_floor}, status, seg, an);
endmodule
