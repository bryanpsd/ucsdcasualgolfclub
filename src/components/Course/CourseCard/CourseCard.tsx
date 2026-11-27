import { format } from "date-fns";
import { FaFilePdf, FaRegClock } from "react-icons/fa";
import { Button } from "~components/Button/Button";
import { ResponsiveHeadline } from "~components/ResponsiveHeadline";
import { Typography } from "~components/Typography";
import type { TypeCourseProps } from "~types/contentful";
import { CourseDetails } from "../CourseDetails";

import * as styles from "./CourseCard.css";

interface CourseCardProps extends TypeCourseProps {
	hideCourseInfo?: boolean;
	date?: string;
	players?: string;
	prices?: string[];
	inclusions?: string[];
	results?: string | null;
	clubChampionship?: boolean;
	tees?: string[];
	type?: string;
	tournamentNotes?: string[];
	isFirstUpcoming?: boolean;
}

export const CourseCard = (props: CourseCardProps) => {
	const {
		course,
		slug,
		hideCourseInfo,
		players,
		prices,
		tees,
		inclusions,
		date,
		results,
		type,
		clubChampionship,
		tournamentNotes,
		isFirstUpcoming,
	} = props;

	const parsedDate = date ? new Date(date) : null;
	const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;
	const isWednesday = validDate?.getDay() === 3;
	const isSaturday = validDate?.getDay() === 6;
	const isSpecialEvent = validDate && !isWednesday && !isSaturday;
	const dateColor = isSpecialEvent ? "primary" : "inverse";

	const courseHeading = (
		<>
			<ResponsiveHeadline size={3} as="h2">
				{course}
			</ResponsiveHeadline>
			{tournamentNotes && tournamentNotes.length > 0 && (
				<div>
					{tournamentNotes.map((note) => (
						<ResponsiveHeadline className={styles.courseNote} key={note} size={4} as="h3">
							{note}
						</ResponsiveHeadline>
					))}
				</div>
			)}
			{clubChampionship && (
				<ResponsiveHeadline className={styles.courseNote} size={4} as="h2">
					Club Championship
				</ResponsiveHeadline>
			)}
		</>
	);

	return (
		<section className={styles.courseCardWrapper}>
			{validDate && (
				<div
					className={styles.dateWrapper({
						variant: isSpecialEvent ? "special" : isWednesday ? "secondary" : "default",
						isUpcoming: isFirstUpcoming || undefined,
					})}
				>
					<Typography variant="bodyLg" color={dateColor}>
						{format(validDate, "MMM")}
					</Typography>
					<Typography color={dateColor} variant="headlineLg">
						{format(validDate, "d")}
					</Typography>
					<Typography variant="bodyLg" color={dateColor}>
						{format(validDate, "E")}
					</Typography>
				</div>
			)}
			{hideCourseInfo ? (
				<div className={styles.courseCardNameWrapper}>{courseHeading}</div>
			) : (
				<div className={styles.courseCardInfo}>
					<div>{courseHeading}</div>
					<div className={styles.courseCardTimeType}>
						<FaRegClock className={styles.courseCardTimeIcon} aria-hidden="true" />
						{validDate && format(validDate, "h:mmaaa")}{" "}
						{type && (
							<Typography color="text" variant="bodyLg">
								{type}
							</Typography>
						)}
					</div>
					<CourseDetails
						inclusions={inclusions}
						isMiniCard={false}
						prices={prices}
						players={players || ""}
						tees={tees}
					/>
				</div>
			)}

			<div className={styles.courseCardButtons}>
				<div className={styles.courseCardButtonsWrapper}>
					{validDate && (
						<Button
							as="a"
							color="primary"
							size="small"
							variant="contained"
							href={`/tournaments/${format(validDate, "yyyy")}/${slug}`}
							track={true}
							trackLabel={`Details - ${course}`}
							trackCategory="course_interaction"
						>
							Details
						</Button>
					)}
					{results && (
						<Button
							as="a"
							color="primary"
							size="small"
							variant="contained"
							target="_blank"
							rel="noopener noreferrer"
							href={results}
							track={true}
							trackLabel={`Results PDF - ${course}`}
							trackCategory="course_interaction"
						>
							<span className={styles.resultsIconWrapper}>
								<FaFilePdf className={styles.resultsIcon} aria-hidden="true" />
								<span>Results</span>
							</span>
						</Button>
					)}
				</div>
			</div>
		</section>
	);
};
