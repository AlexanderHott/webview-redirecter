export type DetectionConfidence = "strong" | "medium" | "weak" | "info";

export interface DetectionSignal {
	id: string;
	label: string;
	matched: boolean;
	confidence: DetectionConfidence;
	detail: string;
}

export interface DetectionRuntime {
	userAgent: string;
	vendor: string;
	platform: string;
	maxTouchPoints: number;
	referrer: string;
	standalone: boolean;
	hasWebkitMessageHandlers: boolean;
	webkitMessageHandlerNames: string[];
	bridgeGlobals: string[];
}

export interface DetectionReport extends DetectionRuntime {
	isIOS: boolean;
	isTikTokApp: boolean;
	isLikelyIOSWebView: boolean;
	isTikTokIOSWebView: boolean;
	isKnownStandaloneBrowser: boolean;
	shouldHoldForManualOpen: boolean;
	confidence: "high" | "medium" | "low";
	summary: string;
	signals: DetectionSignal[];
}

const TIKTOK_APP_RE =
	/(tiktok|musical_ly|musically|trill|aweme|bytedancewebview)/i;

const KNOWN_STANDALONE_IOS_BROWSER_RE =
	/(crios|fxios|edgios|opios|opt\/|duckduckgo|ddg|yabrowser|brave|mercury|coast)/i;

const TIKTOK_BRIDGE_GLOBALS = [
	"TikTokJSBridge",
	"ttJSBridge",
	"ttBridge",
	"ToutiaoJSBridge",
];

const DEBUG_BRIDGE_GLOBALS = [
	...TIKTOK_BRIDGE_GLOBALS,
	"JSBridge",
];

export function getDetectionRuntime(): DetectionRuntime {
	const nav = typeof navigator === "undefined" ? undefined : navigator;
	const win = typeof window === "undefined" ? undefined : (window as any);
	const doc = typeof document === "undefined" ? undefined : document;
	const messageHandlers = win?.webkit?.messageHandlers;

	return {
		userAgent: nav?.userAgent ?? "",
		vendor: nav?.vendor ?? "",
		platform: nav?.platform ?? "",
		maxTouchPoints: nav?.maxTouchPoints ?? 0,
		referrer: doc?.referrer ?? "",
		standalone: Boolean((nav as any)?.standalone),
		hasWebkitMessageHandlers: Boolean(messageHandlers),
		webkitMessageHandlerNames: messageHandlers
			? Object.keys(messageHandlers).slice(0, 30)
			: [],
		bridgeGlobals: win
			? DEBUG_BRIDGE_GLOBALS.filter((name) => typeof win[name] !== "undefined")
			: [],
	};
}

export function detectWebviewEnvironment(
	runtime = getDetectionRuntime(),
): DetectionReport {
	const ua = runtime.userAgent;
	const platform = runtime.platform;
	const referrer = runtime.referrer;

	const iosByUA = /iPad|iPhone|iPod/i.test(ua);
	const ipadDesktopMode =
		/Macintosh/i.test(ua) &&
		/Mac/i.test(platform) &&
		runtime.maxTouchPoints > 1;
	const isIOS = iosByUA || ipadDesktopMode;

	const hasAppleWebKit = /AppleWebKit/i.test(ua);
	const hasSafariToken = /Safari/i.test(ua);
	const hasIOSWebKitWithoutSafari = isIOS && hasAppleWebKit && !hasSafariToken;
	const hasVersionSafariToken = /Version\/[\d.]+.*Safari/i.test(ua);
	const hasExplicitWKWebViewToken = /WKWebView/i.test(ua);
	const hasKnownStandaloneBrowserToken =
		KNOWN_STANDALONE_IOS_BROWSER_RE.test(ua);
	const hasTikTokAppToken = TIKTOK_APP_RE.test(ua);
	const hasByteDanceContextToken =
		/(bytefulllocale|bytelocale|jssdk\/|nettype\/|revealtype\/|isdarkmode\/|channel\/app store|channel\/googleplay)/i.test(
			ua,
		);
	const hasTikTokReferrer = /(^|\.)tiktok\.com/i.test(referrer);
	const hasTikTokBridge = runtime.bridgeGlobals.some((name) =>
		TIKTOK_BRIDGE_GLOBALS.includes(name),
	);
	const isSafariBrowser =
		isIOS &&
		hasVersionSafariToken &&
		!hasKnownStandaloneBrowserToken &&
		!hasTikTokAppToken;
	const isKnownStandaloneBrowser =
		isSafariBrowser || (isIOS && hasKnownStandaloneBrowserToken);

	const isLikelyIOSWebView =
		isIOS &&
		hasAppleWebKit &&
		!isKnownStandaloneBrowser &&
		(hasExplicitWKWebViewToken || hasIOSWebKitWithoutSafari);

	const isTikTokApp = hasTikTokAppToken || hasTikTokBridge;
	const isTikTokIOSWebView = isIOS && !isKnownStandaloneBrowser && isTikTokApp;
	const shouldHoldForManualOpen = isTikTokIOSWebView || isLikelyIOSWebView;

	const signals: DetectionSignal[] = [
		{
			id: "ios-user-agent",
			label: "iPhone/iPad/iPod user agent",
			matched: iosByUA,
			confidence: "strong",
			detail: iosByUA
				? "The user agent explicitly names an iOS device."
				: "No iPhone, iPad, or iPod token was found.",
		},
		{
			id: "ipad-desktop-mode",
			label: "iPad desktop-mode heuristic",
			matched: ipadDesktopMode,
			confidence: "medium",
			detail: ipadDesktopMode
				? "The browser looks like macOS but has touch points, which is common for iPadOS desktop mode."
				: "No iPadOS desktop-mode pattern was found.",
		},
		{
			id: "tiktok-user-agent",
			label: "TikTok app token in user agent",
			matched: hasTikTokAppToken,
			confidence: "strong",
			detail: hasTikTokAppToken
				? "The user agent contains TikTok, musical_ly, Trill, Aweme, or BytedanceWebview."
				: "No TikTok app token was found in the user agent.",
		},
		{
			id: "bytedance-context-token",
			label: "ByteDance context token in user agent",
			matched: hasByteDanceContextToken,
			confidence: "medium",
			detail: hasByteDanceContextToken
				? "The user agent includes ByteLocale, ByteFullLocale, JsSdk, NetType, RevealType, isDarkMode, or Channel tokens seen in TikTok/ByteDance webviews."
				: "No ByteDance context token was found in the user agent.",
		},
		{
			id: "wkwebview-token",
			label: "Explicit WKWebView token",
			matched: hasExplicitWKWebViewToken,
			confidence: "strong",
			detail: hasExplicitWKWebViewToken
				? "The user agent explicitly includes WKWebView."
				: "No literal WKWebView token was found.",
		},
		{
			id: "missing-safari-token",
			label: "iOS WebKit without Safari token",
			matched: hasIOSWebKitWithoutSafari,
			confidence: "medium",
			detail:
				hasIOSWebKitWithoutSafari
					? "Many iOS app webviews expose AppleWebKit but omit Safari."
					: "The Safari token is present, or this does not look like iOS WebKit.",
		},
		{
			id: "known-ios-browser-token",
			label: "Known standalone iOS browser token",
			matched: isKnownStandaloneBrowser,
			confidence: "strong",
			detail: isKnownStandaloneBrowser
				? "The user agent looks like Safari, Chrome, Firefox, Edge, Opera, DuckDuckGo, Brave, or another standalone iOS browser."
				: "No known standalone iOS browser signal was found.",
		},
		{
			id: "webkit-message-handlers",
			label: "WebKit message handlers exposed",
			matched: runtime.hasWebkitMessageHandlers,
			confidence: "weak",
			detail: runtime.hasWebkitMessageHandlers
				? `window.webkit.messageHandlers exists. Handler names: ${runtime.webkitMessageHandlerNames.join(", ") || "not enumerable"}.`
				: "No window.webkit.messageHandlers object was found.",
		},
		{
			id: "tiktok-bridge-globals",
			label: "TikTok-like JavaScript bridge globals",
			matched: hasTikTokBridge,
			confidence: "weak",
			detail: hasTikTokBridge
				? `Found global bridge object(s): ${runtime.bridgeGlobals.join(", ")}.`
				: runtime.bridgeGlobals.length > 0
					? `Found non-specific bridge object(s): ${runtime.bridgeGlobals.join(", ")}. These are debug-only and do not prove TikTok.`
					: "No known TikTok-like bridge globals were found.",
		},
		{
			id: "tiktok-referrer",
			label: "TikTok referrer",
			matched: hasTikTokReferrer,
			confidence: "weak",
			detail: hasTikTokReferrer
				? `document.referrer points at TikTok: ${referrer}. This is debug-only because Safari can preserve a TikTok referrer after the user leaves the app.`
				: "document.referrer does not point at tiktok.com.",
		},
		{
			id: "standalone-pwa",
			label: "iOS standalone PWA mode",
			matched: runtime.standalone,
			confidence: "info",
			detail: runtime.standalone
				? "navigator.standalone is true, which usually means an iOS home-screen web app."
				: "navigator.standalone is false or unavailable.",
		},
	];

	const confidence = isTikTokIOSWebView
		? "high"
		: isLikelyIOSWebView
			? "medium"
			: "low";
	const summary = shouldHoldForManualOpen
		? isTikTokIOSWebView
			? "Detected TikTok on iOS. Hold on the manual-open screen."
			: "Detected a likely iOS webview. Hold on the manual-open screen."
		: "No targeted webview detected. Redirect to the target URL.";

	return {
		...runtime,
		isIOS,
		isTikTokApp,
		isLikelyIOSWebView,
		isTikTokIOSWebView,
		isKnownStandaloneBrowser,
		shouldHoldForManualOpen,
		confidence,
		summary,
		signals,
	};
}

export function shouldHoldForManualOpen(report: DetectionReport): boolean {
	return report.shouldHoldForManualOpen;
}
