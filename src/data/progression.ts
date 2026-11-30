export interface ChapterBadgeInfo {
	chapterNumber: string;
	chapterTitle: string;
	badgeName: string;
	cardImage: string;
	titles: [string, string, string, string, string];
}

export const INITIAL_TRAVELER_TITLE = "Estrangeiro";

export const CHAPTER_BADGES: ChapterBadgeInfo[] = [
	{
		chapterNumber: "I",
		chapterTitle: "O Eco do Irmão Perdido",
		badgeName: "Selo do Primeiro Eco",
		cardImage: "/ghibli/card-1.png",
		titles: ["Andarilho", "Forasteiro", "Viajante", "Rastreador", "Batedor"],
	},
	{
		chapterNumber: "II",
		chapterTitle: "A Dor que Desperta",
		badgeName: "Insígnia da Vigília",
		cardImage: "/ghibli/card-2.png",
		titles: ["Vigia", "Atalaia", "Escuta", "Olheiro", "Sentinela"],
	},
	{
		chapterNumber: "III",
		chapterTitle: "Um Banquete para Porcos",
		badgeName: "Presa da Caçada",
		cardImage: "/ghibli/card-3.png",
		titles: ["Caçador", "Bateiro", "Lanceiro", "Arqueiro", "Mateiro"],
	},
	{
		chapterNumber: "IV",
		chapterTitle: "O Caminho Revelado",
		badgeName: "Arco das Raízes",
		cardImage: "/ghibli/card-4.png",
		titles: ["Guia", "Trilheiro", "Caminhante", "Explorador", "Desbravador"],
	},
	{
		chapterNumber: "V",
		chapterTitle: "A Cabana na Clareira",
		badgeName: "Amuleto de Chinu",
		cardImage: "/ghibli/card-5.png",
		titles: ["Ervateiro", "Raizeiro", "Curador", "Aprendiz", "Guardião"],
	},
	{
		chapterNumber: "VI",
		chapterTitle: "Sangue e Sacrifício",
		badgeName: "Escudo do Juramento",
		cardImage: "/ghibli/card-6.png",
		titles: ["Guerreiro", "Escudeiro", "Combatente", "Valente", "Protetor"],
	},
	{
		chapterNumber: "VII",
		chapterTitle: "Xa'ru Xaruna",
		badgeName: "Runa de Xa’ru",
		cardImage: "/ghibli/card-7.png",
		titles: ["Orador", "Escriba", "Sábio", "Contador", "Mestre"],
	},
	{
		chapterNumber: "VIII",
		chapterTitle: "Um Sonho Impossível",
		badgeName: "Pergaminho dos Ventos",
		cardImage: "/ghibli/card-8.png",
		titles: ["Mensageiro", "Portador", "Sonhador", "Errante", "Peregrino"],
	},
	{
		chapterNumber: "IX",
		chapterTitle: "Obsidiana Vermelha",
		badgeName: "Fragmento Escarlate",
		cardImage: "/ghibli/card-9.png",
		titles: ["Ferreiro", "Talhador", "Forjador", "Lâmina", "Brasa"],
	},
	{
		chapterNumber: "X",
		chapterTitle: "Torokar",
		badgeName: "Tambor de Torokar",
		cardImage: "/ghibli/card-10.png",
		titles: ["Ancião", "Conselheiro", "Chefe", "Irmão", "Ancestral"],
	},
];

export function getBadgeForChapter(chapterNumber: string): ChapterBadgeInfo | undefined {
	return CHAPTER_BADGES.find((b) => b.chapterNumber === chapterNumber);
}

export function pickRandomTitleForChapter(chapterNumber: string): string {
	const info = getBadgeForChapter(chapterNumber);
	if (!info) return INITIAL_TRAVELER_TITLE;
	const idx = Math.floor(Math.random() * info.titles.length);
	return info.titles[idx];
}
