`timescale 1ns / 1ps
//////////////////////////////////////////////////////////////////////////////////
// Company:
// Engineer:
//
// Create Date:    13:55:52 12/06/2026
// Design Name:
// Module Name:    operation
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

// This module is the FSM module, which takes input from request (new_request and
// requested_floor) and timer (interval_done) modules and gives output to timer 
// (timer_start, timer_4seconds and timer_pause)
module operation(input clk, reset, emergency, EN, new_request, interval_done,
	input [1:0] requested_floor, output reg timer_start, timer_4seconds,
	output timer_pause, output reg [1:0] current_floor, output reg [2:0] status,
	output reg [2:0] state);

	// State assignment, (STATEn = state/status) 
	// STATE0 = Idle/St, STATE1 = moving/(UP/dn), STATE2 = opening/OP
	// STATE3 = open/OP, STATE4 = closing/cl
   parameter STATE0 = 3'b000, STATE1 = 3'b001, STATE2 = 3'b010, STATE3 = 3'b011,
	STATE4 = 3'b100;

	// Signals declaration
	reg [2:0] next_state;
	reg [1:0] destination_floor;
	reg [1:0] next_destination;
	reg [1:0] next_current;
	reg [1:0] next_floor;
	wire x1, x2;

	// x1 & x2 assignment to be used in state transitions
   assign x1 = requested_floor == current_floor;
   assign x2 = next_floor == destination_floor;
   assign timer_pause = emergency | !EN;

   // Reset --> emergency --> enable priority, state, current_floor
	// destination_floor are updated on each positive clock edge with asyncronous reset 
	// and the values hold when emergency = 1	
	// reset makes the state idle and current_floor = 1 and destination_floor = 1
	always @(posedge clk, posedge reset) begin
       if (reset) begin
           state <= STATE0;
           current_floor <= 2'b01;
           destination_floor <= 2'b01;
       end else if (EN && !emergency) begin
           state <= next_state;
           current_floor <= next_current;
           destination_floor <= next_destination;
       end
   end
	
   // Status to be displayed on 7-segment display, notably, up and down are
	// distinguished here by comparing destination_floor and current_floor
	// status returns to St when resetted.
	always @* begin
       if (reset)
           status = 3'b000;
       else if (emergency)
           status = 3'b101;
       else begin
           case (state)
               default: status = 3'b000;
               STATE0: status = 3'b000;

               STATE1: begin
                   if (destination_floor > current_floor)
                       status = 3'b001;
                   else if (destination_floor < current_floor)
                       status = 3'b010;
                   else
                       status = 3'b000;
               end

               STATE2, STATE3: status = 3'b011;
               STATE4: status = 3'b100;
           endcase
       end
   end

   // State transitions, main controller 
	always @* begin
	// These values are the default by the current states then updated in each states
	// this is to make sure that the updated value on the clock edge is the one we're
	// updating and values are preserved when no transition occurs
       next_state = state;
       next_current = current_floor;
       next_destination = destination_floor;
       timer_start = 1'b0;
       timer_4seconds = 1'b0;
       next_floor = current_floor;
		 
		 // next_floor (adjacent floor to current floor) calculation
       if (destination_floor > current_floor)
           next_floor = current_floor + 2'b01;
       if (destination_floor < current_floor)
           next_floor = current_floor - 2'b01;

       if (!reset && EN && !emergency) begin
           case (state)
               STATE0: begin
                   if (!new_request)
                       next_state = STATE0;
                   else if ({new_request, x1} == 2'b11) begin
                       next_state = STATE2;
                       timer_4seconds = 1'b0;
                       timer_start = 1'b1;
                   end else if ({new_request, x1} == 2'b10) begin
                       next_state = STATE1;
                       next_destination = requested_floor;
                       timer_4seconds = 1'b1;
                       timer_start = 1'b1;
                   end
               end

               STATE1: begin
                   if (interval_done == 1'b0)
                       next_state = STATE1;

                   if ({interval_done, x2} == 2'b11) begin
                       next_state = STATE2;
                       next_current = next_floor;
                       timer_4seconds = 1'b0;
                       timer_start = 1'b1;
                   end else if ({interval_done, x2} == 2'b10) begin
                       next_state = STATE1;
                       next_current = next_floor;
                       timer_4seconds = 1'b1;
                       timer_start = 1'b1;
                   end
               end

               STATE2: begin
                   if (interval_done == 1'b0)
                       next_state = STATE2;
                   if (interval_done == 1'b1) begin
                       next_state = STATE3;
                       timer_4seconds = 1'b1;
                       timer_start = 1'b1;
                   end
               end

               STATE3: begin
                   if (interval_done == 1'b0)
                       next_state = STATE3;
                   if (interval_done == 1'b1) begin
                       next_state = STATE4;
                       timer_4seconds = 1'b0;
                       timer_start = 1'b1;
                   end
               end

               STATE4: begin
                   if (interval_done == 1'b0)
                       next_state = STATE4;
                   if (interval_done == 1'b1)
                       next_state = STATE0;
               end
           endcase
       end
   end

endmodule
