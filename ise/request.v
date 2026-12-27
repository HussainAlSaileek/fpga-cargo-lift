`timescale 1ns / 1ps
//////////////////////////////////////////////////////////////////////////////////
// Company: 
// Engineer: 
// 
// Create Date:    18:07:56 12/07/2026 
// Design Name: 
// Module Name:    request 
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
module request(input clk, reset, floor1, floor2, floor3,
					input [2:0] state,
					output reg new_request,
					output reg [1:0] requested_floor);
    
	 wire s, press1, press2, press3;
    reg [2:0] first_sample, synced_buttons, previous_buttons;

    assign s = (state == 3'b000); // High when the lift is idle.

		// Detect a new press when the button is high now and was low last cycle.
		assign press1 = synced_buttons[0] && !previous_buttons[0]; // Floor 1
		assign press2 = synced_buttons[1] && !previous_buttons[1]; // Floor 2
		assign press3 = synced_buttons[2] && !previous_buttons[2]; // Floor 3

		// Sample on each rising clock edge. Reset clears the registers immediately.
		always @(posedge clk, posedge reset)
			 if (reset) begin
			  first_sample     <= 3'b000; // Clear the raw button samples.
			  synced_buttons   <= 3'b000; // Clear the synchronized button values.
			  previous_buttons <= 3'b000; // Clear the saved button history.
			end
        else begin
            first_sample     <= {floor3, floor2, floor1}; // Floors 3, 2, 1 go into bits 2, 1, 0.
				synced_buttons   <= first_sample;           // Copy the old first sample into stage 2.
				previous_buttons <= synced_buttons;         // Save the old synchronized values.
        end
	 
		
		always @(posedge clk, posedge reset)
		
		if(reset) begin // To reset the request module new_request checker and requested_floor number
			new_request <= 0;
			requested_floor <= 2'b00;
			end
		// If floor1 was called
		else if(press1) begin 
			if(s) begin	// Check if idle state to accept the request
				requested_floor <= 2'b01; // assign it to floor1
				new_request <= 1;			  // activate the request checker
			 end
			else
           new_request <= 0;
		end
		// If floor2 was called
		else if(press2) begin
			if(s) begin	// Check if idle state to accept the request
				requested_floor <= 2'b10;	// assign it to floor2
				new_request <= 1;				// activate the request checker
			 end
			else
           new_request <=0;
		end
		// If floor3 was called
		else if(press3) begin
			if(s) begin // Check if idle state to accept the request
				requested_floor <= 2'b11;   // assign it to floor3
				new_request <=1;				// activate the request checker
			 end
			else
           new_request <=0;
		end
		
		 else begin
            new_request <= 1'b0;
        end


endmodule
