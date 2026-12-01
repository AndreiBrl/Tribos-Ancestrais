"use client";

import { useGhibli } from "@/context/GhibliContext";
import { useEffect } from "react";

export function WelcomeModal() {
	const { profile, profileHydrated, splashDone, dismissWelcome } = useGhibli();
	const isOpen = profileHydrated && splashDone && !profile.welcomeSeen;

	useEffect(() => {
		if (!isOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") dismissWelcome();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [isOpen, dismissWelcome]);

	if (!isOpen) return null;

	return (
		<div
			className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#0b141a]/60 backdrop-blur-sm"
			onClick={(e) => {
				if (e.target === e.currentTarget) dismissWelcome();
			}}
			onKeyDown={(e) => {
				if (e.key === "Escape") dismissWelcome();
			}}
		>
			<dialog
				open
				aria-labelledby="welcome-modal-title"
				className="reader-settings-dialog relative m-0 w-full max-w-[380px] rounded-[28px] border-2 border-[#76664c]/40 bg-[#f7f0dd] px-7 py-8 text-center text-[#2c2218] shadow-[0_24px_56px_rgba(6,12,18,0.48)]"
			>
				<h2
					id="welcome-modal-title"
					className="m-0 text-[1.5rem] font-normal leading-snug text-[#2c2218]"
					style={{ fontFamily: '"PottaOne", var(--f-display)' }}
				>
					Olá, Estrangeiro
				</h2>

				<p className="mx-auto mt-3 mb-6 max-w-[290px] text-[0.98rem] leading-relaxed text-[#463a2c]">
					Bem-vindo à Planície dos Povos. Contemple nossa história.
				</p>

				<button
					type="button"
					onClick={dismissWelcome}
					className="rounded-full bg-[#3f5c41] px-8 py-2.5 text-[0.88rem] font-extrabold text-[#faf3dc] shadow-sm transition hover:bg-[#314a33]"
				>
					Adentrar
				</button>
			</dialog>
		</div>
	);
}
