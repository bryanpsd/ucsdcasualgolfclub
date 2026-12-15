import { style } from "@vanilla-extract/css";

export const mapWrapper = style({
	margin: 0,
	width: "100%",
	minWidth: 0,
});

export const mapFrame = style({
	display: "block",
	width: "100%",
	// Scale height with width instead of a fixed height, but never get too short on phones.
	height: "auto",
	aspectRatio: "16 / 9",
	minHeight: 250,
	border: 0,
	borderRadius: 10,
});

export const mapCaption = style({
	marginTop: 8,
	textAlign: "right",
});
