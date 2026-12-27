`timescale 1ns / 1ps
//////////////////////////////////////////////////////////////////////////////////
// Company: 
// Engineer: 
// 
// Create Date:    15:02:45 12/09/2026 
// Design Name: 
// Module Name:    blink_test 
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
module blink_test();
	reg clk, reset, emergency;
	wire blink;
	blink m1(clk, reset, emergency, blink);
	
	always #1 clk = ~clk;
	
	initial begin
	reset = 1; emergency = 1; clk =0;
	#1 emergency = 0;
	#1 reset = 0; 
	#1 emergency = 1;
	#1;
	end
	


endmodule
