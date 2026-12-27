`timescale 1ns / 1ps
//////////////////////////////////////////////////////////////////////////////////
// Company: 
// Engineer: 
// 
// Create Date:    10:02:07 12/05/2026 
// Design Name: 
// Module Name:    emergency 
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
module blink(input clk, reset, emergency, output reg blink);

    reg [25:0] counter;	// initilaizing the counter 

    always @(posedge clk, posedge reset) begin
        if (reset || !emergency) begin // reset the counter if reset active or emergency is low, and the blink,light, become low.
            counter <= 0;
            blink   <= 0;
        end else if (counter == 49999999) begin // if the counter reached the last value make blink either low or high.
            counter <= 0;								// by considering the previous state of blink.
            blink   <= ~blink;
        end else begin
            counter <= counter + 1;					// To increament the counter.
        end
    end


endmodule
