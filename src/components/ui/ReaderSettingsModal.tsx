"use client";

import {
	type ReaderFontFamily,
	type ReaderLineHeight,
	type ReaderPaperTheme,
	type ReaderTextAlign,
	useGhibli,
} from "@/context/GhibliContext";
import { useEffect } from "react";

const THEME_OPTIONS: { id: ReaderPaperTheme; label: string; swatch: string; ring: string }[] = [
	{ id: "parchment", label: "Pergaminho", swatch: "#f7f0dd", ring: "#b89f72" },
	{ id: "sepia", label: "Sépia", swatch: "#ebdcc0", ring: "#9a7a4f" },
	{ id: "night", label: "Noite", swatch: "#1e262c", ring: "#5d7382" },
	{
		id: "auto",
		label: "Auto",
		swatch: "linear-gradient(135deg, #f7f0dd 50%, #1e262c 50%)",
		ring: "#5b7759",
	},
];

const LINE_HEIGHT_OPTIONS: { id: ReaderLineHeight; label: string; value: number }[] = [
	{ id: "compact", label: "Compacto", value: 1.5 },
	{ id: "comfortable", label: "Normal", value: 1.78 },
	{ id: "airy", label: "Aberto", value: 2.08 },
];

const FONT_OPTIONS: { id: ReaderFontFamily; label: string }[] = [
	{ id: "serif", label: "Clássica" },
	{ id: "sans", label: "Limpa" },
];

const ALIGN_OPTIONS: { id: ReaderTextAlign; label: string }[] = [
	{ id: "justify", label: "Justificado" },
	{ id: "left", label: "À esquerda" },
];

export function ReaderSettingsModal() {
	const {
		readerPrefs,
		updateReaderPrefs,
		resetReaderPrefs,
		readerSettingsOpen,
		closeReaderSettings,
	} = useGhibli();

	useEffect(() => {
		if (!readerSettingsOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") closeReaderSettings();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [readerSettingsOpen, closeReaderSettings]);

	if (!readerSettingsOpen) return null;

	const previewLineHeight =
		LINE_HEIGHT_OPTIONS.find((opt) => opt.id === readerPrefs.lineHeight)?.value ?? 1.78;
	const isPreviewDark = readerPrefs.theme === "night";
	const previewBg =
		readerPrefs.theme === "sepia"
			? "#ead8b8"
			: readerPrefs.theme === "night"
				? "#1c242b"
				: "#f8f1df";
	const previewColor = isPreviewDark ? "#e7dfd0" : "#2b2117";

	return (
		<div
			className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#0d161c]/55 backdrop-blur-sm"
			onClick={(e) => {
				if (e.target === e.currentTarget) closeReaderSettings();
			}}
			onKeyDown={(e) => {
				if (e.key === "Escape") closeReaderSettings();
			}}
		>
			<dialog
				open
				aria-labelledby="reader-settings-title"
				className="reader-settings-dialog relative m-0 w-full max-w-[460px] max-h-[90dvh] overflow-y-auto rounded-[28px] border-2 border-[#76664c]/40 bg-[#f6eedb] p-5 sm:p-6 text-[#2c2218] shadow-[0_24px_56px_rgba(8,14,18,0.45)]"
			>
				{/* Cabeçalho */}
				<div className="flex items-center justify-between gap-3">
					<div>
						<span className="block text-[0.68rem] font-extrabold uppercase tracking-[0.1em] text-[#537052]">
							Diário da Tribo
						</span>
						<h2
							id="reader-settings-title"
							className="m-0 text-[1.25rem] font-normal text-[#2c2218]"
							style={{ fontFamily: '"PottaOne", var(--f-display)' }}
						>
							Personalizar Leitura
						</h2>
					</div>
					<button
						type="button"
						onClick={closeReaderSettings}
						aria-label="Fechar configurações de leitura"
						className="grid h-9 w-9 place-items-center rounded-full border border-[#707e68]/35 bg-[#fbf6ea] text-[#3a4a3d] transition hover:bg-[#efe4cb]"
					>
						✕
					</button>
				</div>

				{/* Prévia ao vivo */}
				<div
					className="mt-4 rounded-2xl border border-[#76664c]/30 px-4 py-3 shadow-inner transition-colors duration-300"
					style={{ backgroundColor: previewBg, color: previewColor }}
				>
					<p
						className="m-0 transition-all duration-200"
						style={{
							fontSize: `${readerPrefs.fontSize}rem`,
							lineHeight: previewLineHeight,
							fontFamily:
								readerPrefs.fontFamily === "serif" ? '"Garamond", Georgia, serif' : "var(--f-ui)",
							textAlign: readerPrefs.textAlign,
							textIndent: readerPrefs.textAlign === "justify" ? "18px" : "0px",
						}}
					>
						Um silvo leve e contínuo rasgou o ar. Lá de trás, Fakuri assobiava, sinal de que era
						hora de montar acampamento sob o céu ancestral.
					</p>
				</div>

				<img
					src="/ghibli/organic-divider.png"
					alt=""
					aria-hidden="true"
					className="mx-auto my-3.5 block w-[210px] max-w-[75%] h-auto opacity-90 pointer-events-none"
				/>

				<div className="flex flex-col gap-4">
					{/* Tema do Papel */}
					<div>
						<span className="mb-2 block text-[0.74rem] font-extrabold uppercase tracking-[0.08em] text-[#5a4e3d]">
							Papel &amp; Clima
						</span>
						<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
							{THEME_OPTIONS.map((opt) => {
								const active = readerPrefs.theme === opt.id;
								return (
									<button
										key={opt.id}
										type="button"
										onClick={() => updateReaderPrefs({ theme: opt.id })}
										className={`flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-2.5 text-center text-[0.74rem] font-bold leading-tight transition ${
											active
												? "border-[#b83b2a] bg-[#b83b2a]/10 text-[#8f291b] shadow-sm"
												: "border-[#76664c]/25 bg-[#fbf6ea]/70 text-[#463a2c] hover:bg-[#fbf6ea]"
										}`}
									>
										<span
											className="h-6 w-6 shrink-0 rounded-full border-2 shadow-inner"
											style={{ background: opt.swatch, borderColor: opt.ring }}
										/>
										<span className="truncate max-w-full">{opt.label}</span>
									</button>
								);
							})}
						</div>
					</div>

					{/* Tamanho da Fonte */}
					<div className="flex items-center justify-between gap-3 rounded-2xl border border-[#76664c]/25 bg-[#fbf6ea]/75 px-3.5 py-2.5">
						<div className="min-w-0">
							<span className="block text-[0.74rem] font-extrabold uppercase tracking-[0.08em] text-[#5a4e3d]">
								Tamanho da Fonte
							</span>
							<span className="text-[0.76rem] font-bold text-[#6f5d47]">
								{Math.round((readerPrefs.fontSize / 1.12) * 100)}%
							</span>
						</div>
						<div className="flex shrink-0 items-center gap-2">
							<button
								type="button"
								aria-label="Diminuir fonte"
								onClick={() => updateReaderPrefs({ fontSize: readerPrefs.fontSize - 0.08 })}
								disabled={readerPrefs.fontSize <= 0.9}
								className="grid h-9 w-9 place-items-center rounded-full border border-[#707e68]/35 bg-[#f2e8d2] text-sm font-extrabold text-[#2f4034] transition hover:bg-[#e7d8b8] disabled:opacity-40"
							>
								A−
							</button>
							<button
								type="button"
								aria-label="Aumentar fonte"
								onClick={() => updateReaderPrefs({ fontSize: readerPrefs.fontSize + 0.08 })}
								disabled={readerPrefs.fontSize >= 1.48}
								className="grid h-9 w-9 place-items-center rounded-full border border-[#707e68]/35 bg-[#f2e8d2] text-sm font-extrabold text-[#2f4034] transition hover:bg-[#e7d8b8] disabled:opacity-40"
							>
								A+
							</button>
						</div>
					</div>

					{/* Espaçamento entre linhas */}
					<div>
						<span className="mb-2 block text-[0.74rem] font-extrabold uppercase tracking-[0.08em] text-[#5a4e3d]">
							Espaçamento
						</span>
						<div className="grid grid-cols-3 gap-2">
							{LINE_HEIGHT_OPTIONS.map((opt) => {
								const active = readerPrefs.lineHeight === opt.id;
								return (
									<button
										key={opt.id}
										type="button"
										onClick={() => updateReaderPrefs({ lineHeight: opt.id })}
										className={`min-w-0 rounded-full border px-1.5 py-2 text-center text-[0.7rem] sm:px-3 sm:text-[0.76rem] font-extrabold leading-tight transition ${
											active
												? "border-[#3f5c41] bg-[#3f5c41] text-[#faf3dc]"
												: "border-[#76664c]/25 bg-[#fbf6ea]/75 text-[#3a3025] hover:bg-[#fbf6ea]"
										}`}
									>
										{opt.label}
									</button>
								);
							})}
						</div>
					</div>

					{/* Fonte + Alinhamento */}
					<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-3">
						<div>
							<span className="mb-1.5 block text-[0.72rem] font-extrabold uppercase tracking-[0.08em] text-[#5a4e3d]">
								Tipografia
							</span>
							<div className="grid grid-cols-2 gap-2">
								{FONT_OPTIONS.map((opt) => {
									const active = readerPrefs.fontFamily === opt.id;
									return (
										<button
											key={opt.id}
											type="button"
											onClick={() => updateReaderPrefs({ fontFamily: opt.id })}
											className={`min-w-0 rounded-full border px-3 py-2 text-center text-[0.74rem] font-extrabold leading-tight transition ${
												active
													? "border-[#3f5c41] bg-[#3f5c41] text-[#faf3dc]"
													: "border-[#76664c]/25 bg-[#fbf6ea]/75 text-[#3a3025] hover:bg-[#fbf6ea]"
											}`}
										>
											{opt.label}
										</button>
									);
								})}
							</div>
						</div>

						<div>
							<span className="mb-1.5 block text-[0.72rem] font-extrabold uppercase tracking-[0.08em] text-[#5a4e3d]">
								Alinhamento
							</span>
							<div className="grid grid-cols-2 gap-2">
								{ALIGN_OPTIONS.map((opt) => {
									const active = readerPrefs.textAlign === opt.id;
									return (
										<button
											key={opt.id}
											type="button"
											onClick={() => updateReaderPrefs({ textAlign: opt.id })}
											className={`min-w-0 rounded-full border px-3 py-2 text-center text-[0.74rem] font-extrabold leading-tight transition ${
												active
													? "border-[#3f5c41] bg-[#3f5c41] text-[#faf3dc]"
													: "border-[#76664c]/25 bg-[#fbf6ea]/75 text-[#3a3025] hover:bg-[#fbf6ea]"
											}`}
										>
											{opt.label}
										</button>
									);
								})}
							</div>
						</div>
					</div>
				</div>

				{/* Rodapé */}
				<div className="mt-5 flex items-center justify-between gap-3 border-t border-[#76664c]/20 pt-3.5">
					<button
						type="button"
						onClick={resetReaderPrefs}
						className="text-[0.76rem] font-extrabold text-[#7d5841] underline decoration-[#7d5841]/40 underline-offset-2 hover:text-[#b83b2a]"
					>
						Restaurar padrão
					</button>
					<button
						type="button"
						onClick={closeReaderSettings}
						className="rounded-full bg-[#3f5c41] px-5 py-2 text-[0.82rem] font-extrabold text-[#faf3dc] shadow-sm transition hover:bg-[#324b34]"
					>
						Pronto
					</button>
				</div>
			</dialog>
		</div>
	);
}
