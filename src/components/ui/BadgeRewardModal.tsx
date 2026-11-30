"use client";

import { useGhibli } from "@/context/GhibliContext";
import { CHAPTER_BADGES } from "@/data/progression";
import Link from "next/link";
import { useEffect } from "react";

const BADGE_STYLES: Record<string, { bg: string; shape: string }> = {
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

export function BadgeRewardModal() {
	const { pendingReward, dismissReward } = useGhibli();

	useEffect(() => {
		if (!pendingReward) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") dismissReward();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [pendingReward, dismissReward]);

	if (!pendingReward) return null;

	const { badge, earnedTitle } = pendingReward;
	const style = BADGE_STYLES[badge.chapterNumber] ?? BADGE_STYLES[CHAPTER_BADGES[0].chapterNumber];

	return (
		<div
			className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-[#0b141a]/65 backdrop-blur-sm"
			onClick={(e) => {
				if (e.target === e.currentTarget) dismissReward();
			}}
			onKeyDown={(e) => {
				if (e.key === "Escape") dismissReward();
			}}
		>
			<dialog
				open
				aria-labelledby="reward-modal-title"
				className="reader-settings-dialog relative m-0 w-full max-w-[390px] rounded-[28px] border-2 border-[#76664c]/40 bg-[#f7f0dd] px-6 py-7 text-center text-[#2c2218] shadow-[0_26px_60px_rgba(6,12,18,0.52)]"
			>
				<span className="block text-[0.72rem] font-extrabold uppercase tracking-[0.1em] text-[#537052]">
					Nova Insígnia Conquistada
				</span>

				<div className="my-5 flex justify-center">
					<span
						className={`relative grid h-20 w-20 place-items-center text-[1.65rem] text-[#faf3dc] shadow-[0_8px_18px_rgba(24,18,12,0.28)] before:absolute before:left-[26%] before:top-[17%] before:h-2.5 before:w-2.5 before:rounded-full before:bg-white/30 before:content-[''] ${style.shape}`}
						style={{ backgroundColor: style.bg, fontFamily: '"PottaOne", var(--f-display)' }}
					>
						<span className="relative z-10">{badge.chapterNumber}</span>
					</span>
				</div>

				<p className="m-0 text-[0.82rem] font-bold text-[#615241]">Agora você é conhecido como</p>

				<h2
					id="reward-modal-title"
					className="mt-1 mb-6 text-[1.45rem] font-normal text-[#b83b2a]"
					style={{ fontFamily: '"PottaOne", var(--f-display)' }}
				>
					{earnedTitle}
				</h2>

				<div className="flex flex-col gap-2.5 sm:flex-row">
					<Link
						href="/perfil"
						onClick={dismissReward}
						className="flex-1 rounded-full border border-[#707e68]/40 bg-[#fbf6ea] px-4 py-2.5 text-center text-[0.84rem] font-extrabold text-[#2f4034] no-underline transition hover:bg-[#efe4cb]"
					>
						Ver Perfil
					</Link>
					<button
						type="button"
						onClick={dismissReward}
						className="flex-1 rounded-full bg-[#3f5c41] px-4 py-2.5 text-[0.84rem] font-extrabold text-[#faf3dc] shadow-sm transition hover:bg-[#314a33]"
					>
						Continuar
					</button>
				</div>
			</dialog>
		</div>
	);
}
