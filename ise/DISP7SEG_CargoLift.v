`timescale 1ns / 1ps
// Cargo lift display: D0=floor, D7-D6=status, all others blank.
// status: 0=St, 1=UP, 2=dn, 3=OP, 4=CL, 5=Er
module DISP7SEG(
    input clk,
    input [3:0] floor_number,
    input [2:0] status,
    output reg [7:0] seg,
    output [7:0] an
);
    wire [2:0] sel;
    wire clk_out;
    wire [7:0] floor_segments;
    wire [4:0] floor_code = {1'b0, floor_number};

    slowclock u_clock (.clk_in(clk), .clk_out(clk_out));
    my_counter u_counter (.clk(clk_out), .Q(sel));
    decoder3to8 u_anodes (.en(sel), .an(an));
    bcd7seg u_floor (.Y(floor_code), .disp(floor_segments));

    // Active-low segments: {dp,g,f,e,d,c,b,a}
    localparam [7:0] BLANK = 8'b11111111;
    localparam [7:0] S = 8'b10010010;
    localparam [7:0] t = 8'b10000111;
    localparam [7:0] U = 8'b11000001;
    localparam [7:0] P = 8'b10001100;
    localparam [7:0] d = 8'b10100001;
    localparam [7:0] n = 8'b10101011;
    localparam [7:0] O = 8'b11000000;
    localparam [7:0] C = 8'b11000110;
    localparam [7:0] L = 8'b11000111;
    localparam [7:0] E = 8'b10000110;
    localparam [7:0] r = 8'b10101111;

    always @(*) begin
        seg = BLANK;
        case (sel)
            3'd0: seg = floor_segments;
            3'd6: case (status) // right letter of message
                3'd0: seg = t; // St
                3'd1: seg = P; // UP
                3'd2: seg = n; // dn
                3'd3: seg = P; // OP
                3'd4: seg = L; // CL
                3'd5: seg = r; // Er
                default: seg = BLANK;
            endcase
            3'd7: case (status) // left letter of message
                3'd0: seg = S;
                3'd1: seg = U;
                3'd2: seg = d;
                3'd3: seg = O;
                3'd4: seg = C;
                3'd5: seg = E;
                default: seg = BLANK;
            endcase
            default: seg = BLANK;
        endcase
    end
endmodule
////////////////////////////////////
module bcd7seg(input[4:0] Y, output reg[7:0] disp);
	always@(Y)	begin
		case(Y[3:0])
			00:       disp={!Y[4], 7'b1000000};
			01:       disp={!Y[4], 7'b1111001};
			02:       disp={!Y[4], 7'b0100100};
			03:       disp={!Y[4], 7'b0110000};
			04:       disp={!Y[4], 7'b0011001};
			05:       disp={!Y[4], 7'b0010010};
			06:       disp={!Y[4], 7'b0000010};
			07:       disp={!Y[4], 7'b1111000};
			08:       disp={!Y[4], 7'b0000000};
			09:       disp={!Y[4], 7'b0010000};
			10:       disp={!Y[4], 7'b0001000};
			11:       disp={!Y[4], 7'b0000011};
			12:       disp={!Y[4], 7'b1000110};
			13:       disp={!Y[4], 7'b0100001};
			14:       disp={!Y[4], 7'b0000110};
			default:  disp={!Y[4], 7'b0001110};
		endcase
	end
endmodule
////////////////////////////////////
module slowclock (clk_in, clk_out);
input clk_in; output clk_out;
reg clk_out;
reg [25 : 0] period_count;

always @ (posedge clk_in)
	if (period_count != 2500 - 1)
	begin
		period_count <= period_count + 1;
		clk_out <= 0;
	end
	else
	begin
		period_count <= 0;
		clk_out <= 1;
	end
endmodule
////////////////////////////////////
module my_counter( clk, Q );
input clk;
output [2:0] Q;
reg [2:0] temp;

always @(posedge clk)
begin
	temp <= temp + 1;
end

assign Q = temp;

endmodule
////////////////////////////////////
module mux8to1( input [4:0] A, B, C, D, E, F, G, H, input [2:0] sel, output reg [4:0] Y);
// assign Y = (sel==0)?A : (sel==1)?B : (sel==2)?C : (sel==3)?D : (sel==4)?E : (sel==5)?F : (sel==6)?G : H;
always @* begin
	case(sel)
		3'd0: Y = A;
		3'd1: Y = B;
		3'd2: Y = C;
		3'd3: Y = D;
		3'd4: Y = E;
		3'd5: Y = F;
		3'd6: Y = G;
		3'd7: Y = H;
		default: Y = 5'd0;
	endcase
end
endmodule
////////////////////////////////////
module decoder3to8 (input [2:0] en, output reg [7:0] an);
always@(en)
begin
	case (en)
		0: an=8'b11111110;
		1: an=8'b11111101;
		2: an=8'b11111011;
		3: an=8'b11110111;
		4: an=8'b11101111;
		5: an=8'b11011111;
		6: an=8'b10111111;
		7: an=8'b01111111;
	endcase
end
endmodule
////////////////////////////////////
