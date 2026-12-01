"use client";

import { FadeImage } from "@/components/ui/FadeImage";
import { useGhibli } from "@/context/GhibliContext";
import { gsap } from "@/lib/gsap";
import Link from "next/link";
import { useEffect, useRef } from "react";

export default function SobrePage() {
	const { splashDone } = useGhibli();
	const stageRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const el = stageRef.current;
		if (!el) return;
		if (!splashDone) {
			gsap.set(el, { opacity: 0, y: 14 });
			return;
		}
		const ctx = gsap.context(() => {
			gsap.to(el, {
				opacity: 1,
				y: 0,
				duration: 0.72,
				ease: "power2.out",
				clearProps: "transform",
			});
		}, el);
		return () => ctx.revert();
	}, [splashDone]);

	return (
		<section className="screen screen-inner active" data-screen="autor">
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
					<div className="chapters-heading">
						<h2>Sobre o Autor</h2>
						<p>Andrei Barbuto</p>
					</div>
				</header>

				<div className="organic-stage author-stage" ref={stageRef}>
					<div className="author-wreath-crest">
						<FadeImage className="author-crest-photo" src="/img/perfil.png" alt="Andrei Barbuto" />
						<FadeImage
							className="author-crest-wreath"
							src="/ghibli/author-wreath.png"
							alt=""
							aria-hidden="true"
						/>
					</div>

					<div className="ghibli-parchment organic-scroll-sheet prose-card author-sheet">
						<div className="organic-sheet-head">
							<h3>Andrei Barbuto</h3>
							<span className="author-role">Autor &amp; Idealizador</span>
						</div>

						<div className="organic-prose">
							<p>
								Olá! Tudo começou com desenhos animados, idas ao cinema e muita influência do Goku
								de DBZ. Hoje sou um devorador de histórias em livros, mangás, séries e filmes.
							</p>
							<p>
								Hoje sou desenvolvedor e, nas horas vagas, escrevo{" "}
								<strong>Tribos Ancestrais</strong> — que nasceu de caminhadas pela rua com o fone no
								máximo e música de ação, imaginando personagens malucos pulando por aí desde a
								pandemia.
							</p>
						</div>

						<div className="prose-actions organic-actions">
							<a
								className="ghibli-pill-btn"
								href="https://www.instagram.com/tribos_ancestrais?igsh=MWwybzNtZ3dyd2I5dQ=="
								target="_blank"
								rel="noopener noreferrer"
							>
								Instagram
							</a>
							<Link href="/apoie" className="ghibli-pill-btn is-secondary">
								Apoiar o Mangá →
							</Link>
						</div>

						<div className="mx-auto mt-6 w-[92px] sm:w-[108px]">
							<FadeImage
								className="oracle-spirit-img"
								src="/ghibli/author-spirit.png"
								alt="Espírito da floresta segurando um pergaminho"
							/>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
