"use client";

import { useGhibli } from "@/context/GhibliContext";
import { CHAPTER_BADGES } from "@/data/progression";
import Link from "next/link";

const BADGE_EMBLEM_STYLES: Record<string, { bg: string; shape: string }> = {
	I: { bg: "#b84a32", shape: "rounded-[55%_45%_52%_48%/44%_56%_44%_56%]" },
	II: { bg: "#5d7455", shape: "rounded-[42%_58%_46%_54%/58%_43%_57%_42%]" },
	III: { bg: "#b98038", shape: "rounded-[48%_52%_55%_45%/39%_41%_59%_61%]" },
	IV: { bg: "#3f6a73", shape: "rounded-full" },
	V: { bg: "#6c7f4a", shape: "rounded-[55%_45%_52%_48%/44%_56%_44%_56%]" },
	VI: { bg: "#8f322c", shape: "rounded-[48%_52%_55%_45%/39%_41%_59%_61%]" },
	VII: { bg: "#497568", shape: "rounded-[42%_58%_46%_54%/58%_43%_57%_42%]" },
	VIII: { bg: "#546e8f", shape: "rounded-full" },
	IX: { bg: "#7a2626", shape: "rounded-[55%_45%_52%_48%/44%_56%_44%_56%]" },
	X: { bg: "#9e6528", shape: "rounded-[48%_52%_55%_45%/39%_41%_59%_61%]" },
};

export default function PerfilPage() {
	const { profile, savedPage } = useGhibli();

	return (
		<section className="screen screen-inner active" data-screen="perfil">
			<div className="inner-shell narrow-shell">
				<header className="chapters-topbar">
					<Link href="/" className="ghibli-back-btn" aria-label="Voltar para a ilha">
						<svg
							viewBox="0 0 24 24"
							width="16"
							height="16"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M15 18l-6-6 6-6" />
						</svg>
						<span>Ilha</span>
					</Link>
				</header>

				<div className="ghibli-parchment organic-scroll-sheet prose-card px-6 py-8 sm:px-9 sm:py-10 text-center">
					<h2
						className="mb-8 mt-0 text-[clamp(1.65rem,4vw,2.25rem)] font-normal text-[#b83b2a]"
						style={{ fontFamily: '"PottaOne", var(--f-display)' }}
					>
						{profile.currentTitle}
					</h2>

					<h3
						className="mb-6 mt-0 text-[1.15rem] font-normal tracking-[0.04em] text-[#2c2218]"
						style={{ fontFamily: '"PottaOne", var(--f-display)' }}
					>
						Insígnias
					</h3>

					<div className="mx-auto grid max-w-[440px] grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-5">
						{CHAPTER_BADGES.map((badge) => {
							const unlocked = profile.completedChapters.includes(badge.chapterNumber);
							const emblem = BADGE_EMBLEM_STYLES[badge.chapterNumber] ?? BADGE_EMBLEM_STYLES.I;

							return (
								<div
									key={badge.chapterNumber}
									className="flex flex-col items-center justify-center"
									title={`Capítulo ${badge.chapterNumber}`}
								>
									<span
										className={`relative grid h-16 w-16 place-items-center overflow-hidden text-[1.25rem] leading-none text-[#faf3dc] shadow-[0_6px_12px_rgba(32,24,16,0.22)] transition-all duration-300 before:absolute before:left-[26%] before:top-[17%] before:h-2 before:w-2 before:rounded-full before:bg-white/30 before:content-[''] ${emblem.shape} ${
											unlocked
												? "hover:scale-105 hover:shadow-[0_10px_18px_rgba(32,24,16,0.28)]"
												: "grayscale-[0.88] opacity-40"
										}`}
										style={{
											backgroundColor: emblem.bg,
											fontFamily: '"PottaOne", var(--f-display)',
										}}
									>
										<span className="relative z-10">{badge.chapterNumber}</span>
									</span>
								</div>
							);
						})}
					</div>
					<div className="mt-8 flex justify-center">
						<Link href={`/leitura?page=${savedPage}`} className="ghibli-pill-btn">
							Continuar
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
}
