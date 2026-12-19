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
	display: "flex",
	flexWrap: "wrap",
	justifyContent: "flex-end",
	gap: 8,
	marginTop: 8,
});

export const directionsLabel = style({
	display: "inline-flex",
	alignItems: "center",
	gap: 6,
});
