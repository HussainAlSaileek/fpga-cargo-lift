`timescale 1ns / 1ps
//////////////////////////////////////////////////////////////////////////////////
// Company: 
// Engineer: 
// 
// Create Date:    18:28:52 12/06/2026 
// Design Name: 
// Module Name:    four_seconds 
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
module timer(input clk, reset, timer_start, timer_4seconds, timer_pause, output interval_done);

    reg [28:0] counterT3; reg [28:0] counterT4; // initializing two counters for 4 seconds & 3 seconds timer
    reg active, saved_4seconds;						// active = save timer_start request before going low.
																// saved_4seconds = save the type of timer requested by 
																// timer_4seconds variavle either 3s or 4s before going down.

    wire T3, T4;									
    assign T3 = ~saved_4seconds; 					// variables to save the request
    assign T4 = saved_4seconds;						// variables to save the request
		
    assign interval_done = active && !reset && !timer_pause &&				 // To give a sign when a certain duration time is done
	 ((T3 && (counterT3 == 299999999))||(T4 && (counterT4 == 399999999)));// example 3s is requested to check the door closing state
																								 // is done or not before going to idle.
														
	 always @(posedge clk, posedge reset)
        if (reset) begin			// reset the counters and starting request by timer_start variable (active).
            counterT3 <= 0;
            counterT4 <= 0;
            active <= 0;
            saved_4seconds <= 0;
        end else if (timer_start) begin // If operation request the timer to start, it will store the request in active before 
            counterT3 <= 0;				 // timer_start become low. Also, reset the timer.
            counterT4 <= 0;
            active <= 1;
            saved_4seconds <= timer_4seconds;	// It will store the type of timer requested from operation, 3s or 4s, before timer_4seconds 
																// variable become low.
        end else if (active && !timer_pause) begin	// If timer is active and there's no request to pause it, it will start.
            if (interval_done)							// If the timer is done, it will send a sign to operation to go to the nect state.
                active <= 0;								// the active variable become low to waite for other request.
            else if (T3)									// If timer 3 is requested, it will start.
                counterT3 <= counterT3 + 1;
            else if (T4)
                counterT4 <= counterT4 + 1;			// If timer 4 is requested, it will start.
        end

endmodule




  