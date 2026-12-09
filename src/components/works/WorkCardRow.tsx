"use client";

import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type MouseEvent,
	type PointerEvent,
	type WheelEvent,
} from "react";
import type { WorkItem } from "@/data/works";
import WorkCard from "./WorkCard";

const WORKS_ROW_SCROLL_DURATION_MILLISECONDS = 50_000;
const WORKS_ROW_MINIMUM_SCROLL_SPEED_PIXELS_PER_SECOND = 50;

interface WorkCardRowProps {
	items: WorkItem[];
	categoryLabel: string;
	isAutoplayPaused: boolean;
}

export default function WorkCardRow({
	items,
	categoryLabel,
	isAutoplayPaused,
}: WorkCardRowProps) {
	const rowRef = useRef<HTMLDivElement>(null);
	const firstSetRef = useRef<HTMLDivElement>(null);
	const firstSequenceRef = useRef<HTMLDivElement>(null);
	const pointerStartRef = useRef({ x: 0, scrollLeft: 0 });
	const activePointerIdRef = useRef<number | null>(null);
	const isDraggingRef = useRef(false);
	const didDragRef = useRef(false);
	const resumeTimerRef = useRef<number | undefined>(undefined);
	const [sequenceRepeatCount, setSequenceRepeatCount] = useState(1);
	const [isPointerOverRow, setIsPointerOverRow] = useState(false);
	const [isFocusedWithinRow, setIsFocusedWithinRow] = useState(false);
	const [isDragging, setIsDragging] = useState(false);
	const [isInteracting, setIsInteracting] = useState(false);
	const isPaused =
		isAutoplayPaused ||
		isPointerOverRow ||
		isFocusedWithinRow ||
		isDragging ||
		isInteracting;

	useLayoutEffect(() => {
		const row = rowRef.current;
		const firstSet = firstSetRef.current;
		const firstSequence = firstSequenceRef.current;
		if (!row || !firstSet || !firstSequence || typeof ResizeObserver === "undefined") return;

		const updateRepeatCount = () => {
			const sequenceWidth = firstSequence.getBoundingClientRect().width;
			if (sequenceWidth <= 0 || items.length === 0) return;

			const requiredRepeatCount = Math.floor(row.clientWidth / sequenceWidth) + 1;
			setSequenceRepeatCount((currentCount) =>
				currentCount === requiredRepeatCount
					? currentCount
					: requiredRepeatCount,
			);
		};
		const resizeObserver = new ResizeObserver(updateRepeatCount);
		resizeObserver.observe(row);
		resizeObserver.observe(firstSet);
		resizeObserver.observe(firstSequence);
		updateRepeatCount();

		return () => resizeObserver.disconnect();
	}, [items.length]);

	useEffect(() => {
		return () => window.clearTimeout(resumeTimerRef.current);
	}, []);

	useEffect(() => {
		if (items.length === 0) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		let animationFrameId = 0;
		let previousFrameTime = 0;
		let pendingScrollPixels = 0;

		function advanceRow(time: number) {
			const row = rowRef.current;
			const firstSet = firstSetRef.current;
			if (previousFrameTime && !isPaused) {
				if (row && firstSet) {
					const elapsedMilliseconds = Math.min(time - previousFrameTime, 50);
					const scrollSpeedPixelsPerSecond = Math.max(
						(firstSet.offsetWidth * 1000) /
							WORKS_ROW_SCROLL_DURATION_MILLISECONDS,
						WORKS_ROW_MINIMUM_SCROLL_SPEED_PIXELS_PER_SECOND,
					);
					pendingScrollPixels +=
						(elapsedMilliseconds * scrollSpeedPixelsPerSecond) / 1000;
					const wholePixelsToScroll = Math.floor(pendingScrollPixels);
					if (wholePixelsToScroll > 0) {
						row.scrollLeft += wholePixelsToScroll;
						pendingScrollPixels -= wholePixelsToScroll;
					}
					if (row.scrollLeft >= firstSet.offsetWidth) {
						row.scrollLeft -= firstSet.offsetWidth;
					}
				}
			}

			previousFrameTime = time;
			animationFrameId = window.requestAnimationFrame(advanceRow);
		}

		animationFrameId = window.requestAnimationFrame(advanceRow);
		return () => window.cancelAnimationFrame(animationFrameId);
	}, [isPaused, items.length]);

	function pauseForManualInput() {
		setIsInteracting(true);
		window.clearTimeout(resumeTimerRef.current);
		resumeTimerRef.current = window.setTimeout(
			() => setIsInteracting(false),
			1200,
		);
	}

	function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
		const row = rowRef.current;
		if (!row) return;

		if (event.pointerType === "touch") {
			setIsInteracting(true);
		}
		if (event.pointerType !== "mouse" || event.button !== 0) return;

		activePointerIdRef.current = event.pointerId;
		isDraggingRef.current = false;
		didDragRef.current = false;
		pointerStartRef.current = {
			x: event.clientX,
			scrollLeft: row.scrollLeft,
		};
	}

	function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
		const row = rowRef.current;
		if (!row || activePointerIdRef.current !== event.pointerId) return;

		const horizontalDistance = event.clientX - pointerStartRef.current.x;
		if (!isDraggingRef.current && Math.abs(horizontalDistance) < 6) return;
		if (!isDraggingRef.current) {
			isDraggingRef.current = true;
			didDragRef.current = true;
			setIsDragging(true);
			row.setPointerCapture(event.pointerId);
		}
		row.scrollLeft = pointerStartRef.current.scrollLeft - horizontalDistance;
	}

	function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
		const row = rowRef.current;
		if (activePointerIdRef.current === event.pointerId) {
			if (row?.hasPointerCapture(event.pointerId)) {
				row.releasePointerCapture(event.pointerId);
			}
			activePointerIdRef.current = null;
			isDraggingRef.current = false;
			setIsDragging(false);
			if (didDragRef.current) pauseForManualInput();
		}

		if (event.pointerType === "touch") pauseForManualInput();
	}

	function handleClickCapture(event: MouseEvent<HTMLDivElement>) {
		if (!didDragRef.current) return;
		event.preventDefault();
		event.stopPropagation();
		didDragRef.current = false;
	}

	function handleWheel(event: WheelEvent<HTMLDivElement>) {
		if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
		pauseForManualInput();
	}

	const sequenceKeys = Array.from(
		{ length: sequenceRepeatCount },
		(_, sequenceIndex) => `sequence-${sequenceIndex}`,
	);
	const duplicateSequenceKeys = sequenceKeys.map(
		(sequenceKey) => `duplicate-${sequenceKey}`,
	);

	return (
		<section
			ref={rowRef}
			className="featured-video-works-grid"
			aria-label={`${categoryLabel} videos`}
			onPointerEnter={() => setIsPointerOverRow(true)}
			onPointerLeave={() => setIsPointerOverRow(false)}
			onPointerDown={handlePointerDown}
			onPointerMove={handlePointerMove}
			onPointerUp={handlePointerEnd}
			onPointerCancel={handlePointerEnd}
			onClickCapture={handleClickCapture}
			onWheel={handleWheel}
			onFocusCapture={() => setIsFocusedWithinRow(true)}
			onBlurCapture={(event) => {
				const nextFocusedElement = event.relatedTarget;
				if (
					!(nextFocusedElement instanceof Node) ||
					!event.currentTarget.contains(nextFocusedElement)
				) {
					setIsFocusedWithinRow(false);
				}
			}}
		>
			<div className="featured-video-works-track">
				<div className="featured-video-works-set" ref={firstSetRef}>
					{sequenceKeys.map((sequenceKey, sequenceIndex) => (
						<div
							key={sequenceKey}
							className="featured-video-works-sequence"
							ref={sequenceIndex === 0 ? firstSequenceRef : undefined}
							aria-hidden={sequenceIndex > 0 ? true : undefined}
						>
							{items.map((item) => (
								<WorkCard
									key={`${sequenceKey}-${item.id}`}
									item={item}
									isHiddenFromAssistiveTech={sequenceIndex > 0}
								/>
							))}
						</div>
					))}
				</div>
				<div className="featured-video-works-set" aria-hidden="true">
					{duplicateSequenceKeys.map((sequenceKey) => (
						<div
							key={sequenceKey}
							className="featured-video-works-sequence"
						>
							{items.map((item) => (
								<WorkCard
									key={`${sequenceKey}-${item.id}`}
									item={item}
									isHiddenFromAssistiveTech
								/>
							))}
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
