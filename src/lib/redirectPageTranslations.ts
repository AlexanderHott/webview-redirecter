export const locales = ["en", "fr", "de", "nl"] as const;

export type Locale = (typeof locales)[number];

export interface RedirectPageCopy {
	htmlTitle: string;
	pageTitle: string;
	pageDescription: string;
	pageFallbackDescription: string;
	debugLinkLabel: string;
	copyButtonLabel: string;
	copiedButtonLabel: string;
}

const defaultLocale: Locale = "en";

export const redirectPageTranslations: Record<Locale, RedirectPageCopy> = {
	en: {
		htmlTitle: "Open in browser",
		pageTitle: "Open this page in your browser.",
		pageDescription:
			'This page is open inside an in-app browser. Tap the ⋮ icon or the share icon and choose Open in browser to continue.',
		pageFallbackDescription:
			"If you do not see that option, copy the link and paste it into Safari or Chrome.",
		debugLinkLabel: "Debug detection",
		copyButtonLabel: "Copy link",
		copiedButtonLabel: "Link copied",
	},
	fr: {
		htmlTitle: "Ouvrir dans le navigateur",
		pageTitle: "Ouvrez cette page dans votre navigateur.",
		pageDescription:
			"Cette page est ouverte dans un navigateur intégré. Appuyez sur l'icône ⋮ ou sur l'icône de partage, puis sélectionnez Ouvrir dans le navigateur pour continuer.",
		pageFallbackDescription:
			"Si cette option n'apparaît pas, copiez le lien et collez-le dans Safari ou Chrome.",
		debugLinkLabel: "Débogage de la détection",
		copyButtonLabel: "Copier le lien",
		copiedButtonLabel: "Lien copié",
	},
	de: {
		htmlTitle: "Im Browser öffnen",
		pageTitle: "Öffne diese Seite in deinem Browser.",
		pageDescription:
			"Diese Seite ist in einem In-App-Browser geöffnet. Tippe auf das ⋮-Symbol oder das Teilen-Symbol und wähle dann Im Browser öffnen, um fortzufahren.",
		pageFallbackDescription:
			"Falls du diese Option nicht siehst, kopiere den Link und füge ihn in Safari oder Chrome ein.",
		debugLinkLabel: "Erkennung debuggen",
		copyButtonLabel: "Link kopieren",
		copiedButtonLabel: "Link kopiert",
	},
	nl: {
		htmlTitle: "Openen in browser",
		pageTitle: "Open deze pagina in je browser.",
		pageDescription:
			"Deze pagina is geopend in een in-app browser. Tik op het ⋮-icoon of het deel-icoon en kies vervolgens Openen in browser om door te gaan.",
		pageFallbackDescription:
			"Zie je deze optie niet? Kopieer de link en plak hem in Safari of Chrome.",
		debugLinkLabel: "Detectie debuggen",
		copyButtonLabel: "Link kopiëren",
		copiedButtonLabel: "Link gekopieerd",
	},
};

export function getRedirectPageCopy(locale: string | undefined): RedirectPageCopy {
	if (locale && locale in redirectPageTranslations) {
		return redirectPageTranslations[locale as Locale];
	}

	return redirectPageTranslations[defaultLocale];
}
