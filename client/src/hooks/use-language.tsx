import { createContext, ReactNode, useContext, useState, useEffect } from "react";

type LanguageContextType = {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string, fallbackOrParams?: string | Record<string, string>) => string;
};

type TranslationsType = {
  [key: string]: {
    [key: string]: string;
  };
};

// Traductions pour l'application
const translations: TranslationsType = {
  // Accueil
  "home.welcome": {
    fr: "Bienvenue, {username} !",
    en: "Welcome, {username}!",
    es: "¡Bienvenido, {username}!",
    de: "Willkommen, {username}!",
    ja: "ようこそ、{username}さん！",
  },
  "home.download": {
    fr: "Télécharger",
    en: "Download",
    es: "Descargar",
    de: "Herunterladen",
    ja: "ダウンロード",
  },
  "home.info": {
    fr: "Infos",
    en: "Info",
    es: "Info",
    de: "Info",
    ja: "情報",
  },
  "home.usersOnline": {
    fr: "utilisateurs en ligne",
    en: "users online",
    es: "usuarios en línea",
    de: "Benutzer online",
    ja: "オンラインユーザー",
  },
  "home.usersConnected": {
    fr: "utilisateurs connectés",
    en: "users connected",
    es: "usuarios conectados",
    de: "Benutzer verbunden",
    ja: "接続ユーザー",
  },
  "home.showsAvailable": {
    fr: "émissions disponibles",
    en: "shows available",
    es: "programas disponibles",
    de: "Sendungen verfügbar",
    ja: "利用可能な番組",
  },
  "home.riiverse.subtitle": {
    fr: "Communauté de jeux",
    en: "Gaming community",
    es: "Comunidad de juegos",
    de: "Spielgemeinschaft",
    ja: "ゲームコミュニティ",
  },
  "home.tvii.subtitle": {
    fr: "Centre de divertissement",
    en: "Entertainment hub",
    es: "Centro de entretenimiento",
    de: "Unterhaltungszentrum",
    ja: "エンターテイメントハブ",
  },
  "home.discord.subtitle": {
    fr: "Communiquez sur toutes plateformes",
    en: "Communicate across all platforms",
    es: "Comunícate en todas las plataformas",
    de: "Kommuniziere über alle Plattformen",
    ja: "すべてのプラットフォームで通信",
  },
  "home.whatToDoToday": {
    fr: "Que souhaitez-vous faire aujourd'hui ?",
    en: "What would you like to do today?",
    es: "¿Qué te gustaría hacer hoy?",
    de: "Was möchten Sie heute tun?",
    ja: "今日は何をしたいですか？",
  },
  "home.ourServices": {
    fr: "Nos services",
    en: "Our services",
    es: "Nuestros servicios",
    de: "Unsere Dienste",
    ja: "私たちのサービス",
  },
  "home.features": {
    fr: "Caractéristiques :",
    en: "Features:",
    es: "Características:",
    de: "Funktionen:",
    ja: "機能：",
  },
  "home.learnMore": {
    fr: "En savoir plus",
    en: "Learn more",
    es: "Más información",
    de: "Erfahren Sie mehr",
    ja: "詳細を見る",
  },
  "home.portal.description": {
    fr: "Bienvenue sur le portail d'accès aux services Wii U. Choisissez l'application que vous souhaitez utiliser.",
    en: "Welcome to the Wii U services portal. Choose the application you want to use.",
    es: "Bienvenido al portal de servicios de Wii U. Elija la aplicación que desea utilizar.",
    de: "Willkommen im Wii U-Serviceportal. Wählen Sie die Anwendung, die Sie verwenden möchten.",
    ja: "Wii U サービス ポータルへようこそ。使用するアプリケーションを選択してください。",
  },
  "home.portal.note": {
    fr: "Note: L'application Paramètres sur votre console Wii U permet d'activer ou désactiver Riiverse. Pour plus d'informations, rendez-vous dans les paramètres de votre console.",
    en: "Note: The Settings application on your Wii U console allows you to enable or disable Riiverse. For more information, go to your console settings.",
    es: "Nota: La aplicación Configuración de tu consola Wii U te permite activar o desactivar Riiverse. Para más información, accede a la configuración de tu consola.",
    de: "Hinweis: Mit der Einstellungen-Anwendung auf Ihrer Wii U-Konsole können Sie Riiverse aktivieren oder deaktivieren. Weitere Informationen finden Sie in den Konsoleneinstellungen.",
    ja: "注意: Wii U本体の設定アプリケーションを使用すると、Riiverseを有効または無効にすることができます。詳細については、コンソールの設定に移動してください。",
  },
  "home.riiverse.feature1": {
    fr: "Partage de captures d'écran et d'expériences de jeu",
    en: "Share screenshots and gaming experiences",
    es: "Comparte capturas de pantalla y experiencias de juego",
    de: "Teilen Sie Screenshots und Spielerlebnisse",
    ja: "スクリーンショットとゲーム体験の共有",
  },
  "home.riiverse.feature2": {
    fr: "Communautés spécifiques par jeu",
    en: "Game-specific communities",
    es: "Comunidades específicas por juego",
    de: "Spielspezifische Gemeinschaften",
    ja: "ゲーム固有のコミュニティ",
  },
  "home.riiverse.feature3": {
    fr: "Modération automatique pour un environnement sûr",
    en: "Automatic moderation for a safe environment",
    es: "Moderación automática para un entorno seguro",
    de: "Automatische Moderation für eine sichere Umgebung",
    ja: "安全な環境のための自動モデレーション",
  },
  "home.tvii.feature1": {
    fr: "Contenus en streaming légaux et gratuits",
    en: "Legal and free streaming content",
    es: "Contenido de streaming legal y gratuito",
    de: "Legale und kostenlose Streaming-Inhalte",
    ja: "合法で無料のストリーミングコンテンツ",
  },
  "home.tvii.feature2": {
    fr: "Recommandations personnalisées",
    en: "Personalized recommendations",
    es: "Recomendaciones personalizadas",
    de: "Personalisierte Empfehlungen",
    ja: "パーソナライズされたおすすめ",
  },
  "home.tvii.feature3": {
    fr: "Intégration complète avec la manette Wii U",
    en: "Full integration with the Wii U controller",
    es: "Integración completa con el controlador Wii U",
    de: "Vollständige Integration mit dem Wii U-Controller",
    ja: "Wii Uコントローラーとの完全な統合",
  },
  "home.riiverse.description": {
    fr: "Riiverse est notre réseau social dédié aux joueurs. Partagez vos expériences de jeu, publiez des captures d'écran, et connectez-vous avec d'autres joueurs du monde entier.",
    en: "Riiverse is our social network dedicated to gamers. Share your gaming experiences, post screenshots, and connect with other players around the world.",
    es: "Riiverse es nuestra red social dedicada a los jugadores. Comparte tus experiencias de juego, publica capturas de pantalla y conéctate con otros jugadores de todo el mundo.",
    de: "Riiverse ist unser soziales Netzwerk für Spieler. Teilen Sie Ihre Spielerlebnisse, posten Sie Screenshots und verbinden Sie sich mit anderen Spielern auf der ganzen Welt.",
    ja: "Riiverseは、ゲーマー向けのソーシャルネットワークです。ゲーム体験を共有し、スクリーンショットを投稿し、世界中の他のプレイヤーとつながりましょう。",
  },
  "home.riiverse.features": {
    fr: "Partage de captures d'écran, publications de messages, communautés de jeux",
    en: "Screenshot sharing, message posting, game communities",
    es: "Compartir capturas de pantalla, publicar mensajes, comunidades de juegos",
    de: "Teilen von Screenshots, Veröffentlichen von Nachrichten, Spielgemeinschaften",
    ja: "スクリーンショットの共有、メッセージの投稿、ゲームコミュニティ",
  },
  "home.tvii.description": {
    fr: "TVii+ est votre centre de divertissement personnalisé. Regardez des émissions de télévision, des films et du contenu en streaming en un seul endroit avec des recommandations personnalisées.",
    en: "TVii+ is your personalized entertainment center. Watch TV shows, movies, and streaming content all in one place with personalized recommendations.",
    es: "TVii+ es tu centro de entretenimiento personalizado. Mira programas de televisión, películas y contenido en streaming, todo en un solo lugar con recomendaciones personalizadas.",
    de: "TVii+ ist Ihr personalisiertes Unterhaltungszentrum. Schauen Sie Fernsehsendungen, Filme und Streaming-Inhalte an einem Ort mit personalisierten Empfehlungen.",
    ja: "TVii+は、あなたのパーソナライズされたエンターテイメントセンターです。テレビ番組、映画、ストリーミングコンテンツをパーソナライズされたおすすめと一緒に一か所でご覧いただけます。",
  },
  "home.tvii.features": {
    fr: "Contenu en streaming, programmation TV, recommandations personnalisées",
    en: "Streaming content, TV programming, personalized recommendations",
    es: "Contenido en streaming, programación de TV, recomendaciones personalizadas",
    de: "Streaming-Inhalte, TV-Programmierung, personalisierte Empfehlungen",
    ja: "ストリーミングコンテンツ、テレビ番組、パーソナライズされたおすすめ",
  },
  "home.discord.description": {
    fr: "Notre version de Discord compatible avec la Wii U vous permet de rester connecté avec vos amis sur toutes les plateformes. Utilisez le GamePad ou les manettes Wii U pour chatter avec vos amis sur PC, mobile ou autres consoles.",
    en: "Our Wii U compatible version of Discord allows you to stay connected with your friends on all platforms. Use the GamePad or Wii U controllers to chat with your friends on PC, mobile, or other consoles.",
    es: "Nuestra versión de Discord compatible con Wii U te permite mantenerte conectado con tus amigos en todas las plataformas. Usa el GamePad o los controles de Wii U para chatear con tus amigos en PC, móvil u otras consolas.",
    de: "Unsere Wii U-kompatible Version von Discord ermöglicht es Ihnen, mit Ihren Freunden auf allen Plattformen in Verbindung zu bleiben. Verwenden Sie das GamePad oder Wii U-Controller, um mit Ihren Freunden auf PC, Mobilgeräten oder anderen Konsolen zu chatten.",
    ja: "私たちのWii U互換バージョンのDiscordを使用すると、すべてのプラットフォームで友達とつながり続けることができます。GamePadやWii Uコントローラーを使用して、PC、モバイル、その他のコンソールで友達とチャットしましょう。",
  },
  "home.discord.features": {
    fr: "Chat textuel et vocal cross-platform, support complet du GamePad, compatibilité avec tous les appareils Discord",
    en: "Cross-platform text and voice chat, full GamePad support, compatibility with all Discord devices",
    es: "Chat de texto y voz multiplataforma, soporte completo de GamePad, compatibilidad con todos los dispositivos Discord",
    de: "Plattformübergreifender Text- und Sprach-Chat, vollständige GamePad-Unterstützung, Kompatibilität mit allen Discord-Geräten",
    ja: "クロスプラットフォームのテキストおよび音声チャット、GamePadの完全サポート、すべてのDiscordデバイスとの互換性",
  },
  "home.security.title": {
    fr: "Note importante sur la sécurité",
    en: "Important security note",
    es: "Nota importante sobre seguridad",
    de: "Wichtiger Sicherheitshinweis",
    ja: "セキュリティに関する重要な注意",
  },
  "home.security.description1": {
    fr: "Chaque service (Riiverse, TVii+ et Discord) utilise des systèmes d'authentification distincts. Pour votre sécurité, vous devrez créer des comptes séparés avec des mots de passe différents pour chaque service.",
    en: "Each service (Riiverse, TVii+, and Discord) uses separate authentication systems. For your security, you will need to create separate accounts with different passwords for each service.",
    es: "Cada servicio (Riiverse, TVii+ y Discord) utiliza sistemas de autenticación separados. Para tu seguridad, deberás crear cuentas separadas con contraseñas diferentes para cada servicio.",
    de: "Jeder Dienst (Riiverse, TVii+ und Discord) verwendet separate Authentifizierungssysteme. Für Ihre Sicherheit müssen Sie separate Konten mit unterschiedlichen Passwörtern für jeden Dienst erstellen.",
    ja: "各サービス（Riiverse、TVii+、Discord）は、個別の認証システムを使用しています。セキュリティのために、各サービスごとに別々のアカウントと異なるパスワードを作成する必要があります。",
  },
  "home.security.description2": {
    fr: "Nous vous recommandons d'utiliser des mots de passe uniques et sécurisés pour chaque application.",
    en: "We recommend using unique and secure passwords for each application.",
    es: "Recomendamos utilizar contraseñas únicas y seguras para cada aplicación.",
    de: "Wir empfehlen, für jede Anwendung eindeutige und sichere Passwörter zu verwenden.",
    ja: "各アプリケーションには、一意で安全なパスワードを使用することをお勧めします。",
  },
  
  // Riiverse
  "riiverse.title": {
    fr: "Riiverse",
    en: "Riiverse",
    es: "Riiverse",
    de: "Riiverse",
    ja: "Riiverse",
  },
  "riiverse.header": {
    fr: "Votre communauté de joueurs",
    en: "Your gaming community",
    es: "Tu comunidad de jugadores",
    de: "Deine Spielergemeinschaft",
    ja: "あなたのゲームコミュニティ",
  },
  
  // TVii
  "tvii.title": {
    fr: "TVii+",
    en: "TVii+",
    es: "TVii+",
    de: "TVii+",
    ja: "TVii+",
  },
  "tvii.header": {
    fr: "Votre centre de divertissement",
    en: "Your entertainment center",
    es: "Tu centro de entretenimiento",
    de: "Dein Unterhaltungszentrum",
    ja: "あなたのエンターテイメントセンター",
  },
  
  // Discord
  "discord.title": {
    fr: "Discord pour Wii U",
    en: "Discord for Wii U",
    es: "Discord para Wii U",
    de: "Discord für Wii U",
    ja: "Wii U用Discord",
  },
  "discord.header": {
    fr: "Restez connecté avec vos amis et communautés depuis votre Wii U",
    en: "Stay connected with your friends and communities from your Wii U",
    es: "Mantente conectado con tus amigos y comunidades desde tu Wii U",
    de: "Bleiben Sie mit Ihren Freunden und Communities von Ihrer Wii U aus in Verbindung",
    ja: "Wii Uから友達やコミュニティとつながり続ける",
  },
  "discord.download": {
    fr: "Télécharger Discord pour Wii U",
    en: "Download Discord for Wii U",
    es: "Descargar Discord para Wii U",
    de: "Discord für Wii U herunterladen",
    ja: "Wii U用Discordをダウンロード",
  },
  
  // Navigation
  "nav.home": {
    fr: "Accueil",
    en: "Home",
    es: "Inicio",
    de: "Startseite",
    ja: "ホーム",
  },
  "nav.riiverse": {
    fr: "Riiverse",
    en: "Riiverse",
    es: "Riiverse",
    de: "Riiverse",
    ja: "Riiverse",
  },
  "nav.tvii": {
    fr: "TVii+",
    en: "TVii+",
    es: "TVii+",
    de: "TVii+",
    ja: "TVii+",
  },
  "nav.discord": {
    fr: "Discord",
    en: "Discord",
    es: "Discord",
    de: "Discord",
    ja: "Discord",
  },
  "nav.language": {
    fr: "Langue",
    en: "Language",
    es: "Idioma",
    de: "Sprache",
    ja: "言語",
  },
  
  // Commun
  "button.open": {
    fr: "Ouvrir",
    en: "Open",
    es: "Abrir",
    de: "Öffnen",
    ja: "開く",
  },
  "button.join": {
    fr: "Rejoindre",
    en: "Join",
    es: "Unirse",
    de: "Beitreten",
    ja: "参加する",
  },
  "button.login": {
    fr: "Connexion",
    en: "Login",
    es: "Iniciar sesión",
    de: "Anmelden",
    ja: "ログイン",
  },
  "button.register": {
    fr: "S'inscrire",
    en: "Register",
    es: "Registrarse",
    de: "Registrieren",
    ja: "登録",
  },
  "button.logout": {
    fr: "Déconnexion",
    en: "Logout",
    es: "Cerrar sesión",
    de: "Abmelden",
    ja: "ログアウト",
  },

  // Footer
  "footer.description": {
    fr: "Écosystème home.general.com - Un compte unique pour tous vos services",
    en: "home.general.com ecosystem - One account for all your services",
    es: "Ecosistema home.general.com - Una cuenta para todos tus servicios",
    de: "home.general.com Ökosystem - Ein Konto für alle Ihre Dienste",
    ja: "home.general.comエコシステム - すべてのサービスに1つのアカウント",
  },
  "footer.language": {
    fr: "Langue",
    en: "Language",
    es: "Idioma", 
    de: "Sprache",
    ja: "言語",
  },
  "footer.selectLanguage": {
    fr: "Sélectionner la langue",
    en: "Select language",
    es: "Seleccionar idioma",
    de: "Sprache auswählen", 
    ja: "言語を選択",
  },
  "footer.quickLinks": {
    fr: "Liens rapides",
    en: "Quick links",
    es: "Enlaces rápidos",
    de: "Schnellzugriff",
    ja: "クイックリンク",
  },
  "footer.legal": {
    fr: "Mentions légales",
    en: "Legal",
    es: "Legal",
    de: "Rechtliches",
    ja: "法的事項",
  },
  "footer.termsOfService": {
    fr: "Conditions d'utilisation",
    en: "Terms of Service",
    es: "Términos de servicio",
    de: "Nutzungsbedingungen",
    ja: "利用規約",
  },
  "footer.privacyPolicy": {
    fr: "Politique de confidentialité",
    en: "Privacy Policy", 
    es: "Política de privacidad",
    de: "Datenschutzerklärung",
    ja: "プライバシーポリシー",
  },
  "footer.communityGuidelines": {
    fr: "Règles de la communauté",
    en: "Community Guidelines",
    es: "Normas de la comunidad",
    de: "Community-Richtlinien",
    ja: "コミュニティガイドライン",
  },
  "footer.copyright": {
    fr: "© 2025 home.general.com. Tous droits réservés.",
    en: "© 2025 home.general.com. All rights reserved.",
    es: "© 2025 home.general.com. Todos los derechos reservados.",
    de: "© 2025 home.general.com. Alle Rechte vorbehalten.",
    ja: "© 2025 home.general.com. すべての権利予約済み。",
  },
  "footer.lastUpdated": {
    fr: "Dernière mise à jour",
    en: "Last updated",
    es: "Última actualización",
    de: "Zuletzt aktualisiert",
    ja: "最終更新",
  },

  // Settings/Navigation
  "nav.settings": {
    fr: "Paramètres",
    en: "Settings",
    es: "Configuración",
    de: "Einstellungen",
    ja: "設定",
  },

  // Terms of Service
  "tos.introduction": {
    fr: "Introduction",
    en: "Introduction",
    es: "Introducción",
    de: "Einführung",
    ja: "はじめに",
  },
  "tos.introText": {
    fr: "En utilisant les services de home.general.com, vous acceptez les présentes conditions.",
    en: "By using home.general.com services, you agree to these terms.",
    es: "Al usar los servicios de home.general.com, aceptas estos términos.",
    de: "Durch die Nutzung der Dienste von home.general.com stimmen Sie diesen Bedingungen zu.",
    ja: "home.general.comのサービスを使用することで、これらの条件に同意したものとみなします。",
  },
  "tos.accounts": {
    fr: "Comptes utilisateur",
    en: "User accounts",
    es: "Cuentas de usuario",
    de: "Benutzerkonten",
    ja: "ユーザーアカウント",
  },
  "tos.accountsText": {
    fr: "Vous êtes responsable de la sécurité de votre compte et de vos activités.",
    en: "You are responsible for your account security and activities.",
    es: "Eres responsable de la seguridad de tu cuenta y actividades.",
    de: "Sie sind für die Sicherheit Ihres Kontos und Ihre Aktivitäten verantwortlich.",
    ja: "アカウントのセキュリティと活動に責任を負います。",
  },
  "tos.userContent": {
    fr: "Contenu utilisateur",
    en: "User content",
    es: "Contenido del usuario",
    de: "Benutzerinhalte",
    ja: "ユーザーコンテンツ",
  },
  "tos.userContentText": {
    fr: "Vous conservez la propriété de votre contenu mais nous accordez une licence d'utilisation.",
    en: "You retain ownership of your content but grant us a license to use it.",
    es: "Conservas la propiedad de tu contenido pero nos otorgas una licencia de uso.",
    de: "Sie behalten das Eigentum an Ihren Inhalten, gewähren uns aber eine Nutzungslizenz.",
    ja: "コンテンツの所有権を保持しますが、使用許可を付与します。",
  },
  "tos.tviiContent": {
    fr: "Contenu TVii+",
    en: "TVii+ content",
    es: "Contenido TVii+",
    de: "TVii+ Inhalte",
    ja: "TVii+コンテンツ",
  },
  "tos.tviiContentText": {
    fr: "Le contenu de streaming est fourni par des partenaires tiers sous licence.",
    en: "Streaming content is provided by licensed third-party partners.",
    es: "El contenido de streaming es proporcionado por socios externos con licencia.",
    de: "Streaming-Inhalte werden von lizenzierten Drittpartnern bereitgestellt.",
    ja: "ストリーミングコンテンツは、ライセンスを受けたサードパーティパートナーによって提供されます。",
  },
  "tos.compatibility": {
    fr: "Compatibilité",
    en: "Compatibility",
    es: "Compatibilidad", 
    de: "Kompatibilität",
    ja: "互換性",
  },
  "tos.compatibilityText": {
    fr: "Nos services sont optimisés pour les consoles Nintendo mais peuvent ne pas être compatibles avec toutes les versions.",
    en: "Our services are optimized for Nintendo consoles but may not be compatible with all versions.",
    es: "Nuestros servicios están optimizados para consolas Nintendo pero pueden no ser compatibles con todas las versiones.",
    de: "Unsere Dienste sind für Nintendo-Konsolen optimiert, sind aber möglicherweise nicht mit allen Versionen kompatibel.",
    ja: "私たちのサービスは任天堂のコンソール向けに最適化されていますが、すべてのバージョンと互換性があるとは限りません。",
  },
  "tos.disclaimer": {
    fr: "Clause de non-responsabilité",
    en: "Disclaimer",
    es: "Descargo de responsabilidad",
    de: "Haftungsausschluss",
    ja: "免責事項",
  },
  "tos.disclaimerText": {
    fr: "Les services sont fournis 'en l'état' sans garantie. Nous ne sommes pas affiliés à Nintendo.",
    en: "Services are provided 'as is' without warranty. We are not affiliated with Nintendo.",
    es: "Los servicios se proporcionan 'tal como están' sin garantía. No estamos afiliados con Nintendo.",
    de: "Die Dienste werden 'wie besehen' ohne Gewährleistung bereitgestellt. Wir sind nicht mit Nintendo verbunden.",
    ja: "サービスは保証なしで「現状のまま」提供されます。任天堂とは提携していません。",
  },

  // Privacy Policy
  "privacy.information": {
    fr: "Collecte d'informations",
    en: "Information collection",
    es: "Recopilación de información",
    de: "Informationssammlung",
    ja: "情報収集",
  },
  "privacy.informationText": {
    fr: "Nous collectons uniquement les informations nécessaires au fonctionnement des services.",
    en: "We only collect information necessary for service operation.",
    es: "Solo recopilamos información necesaria para el funcionamiento del servicio.",
    de: "Wir sammeln nur Informationen, die für den Betrieb der Dienste erforderlich sind.",
    ja: "サービス運営に必要な情報のみを収集します。",
  },
  "privacy.usage": {
    fr: "Utilisation des données",
    en: "Data usage",
    es: "Uso de datos",
    de: "Datennutzung",
    ja: "データ使用",
  },
  "privacy.usageText": {
    fr: "Vos données sont utilisées pour améliorer l'expérience utilisateur et ne sont pas vendues.",
    en: "Your data is used to improve user experience and is not sold.",
    es: "Tus datos se usan para mejorar la experiencia del usuario y no se venden.",
    de: "Ihre Daten werden zur Verbesserung der Benutzererfahrung verwendet und nicht verkauft.",
    ja: "データはユーザーエクスペリエンスの向上に使用され、販売されません。",
  },
  "privacy.content": {
    fr: "Contenu partagé",
    en: "Shared content",
    es: "Contenido compartido",
    de: "Geteilte Inhalte",
    ja: "共有コンテンツ",
  },
  "privacy.contentText": {
    fr: "Le contenu que vous partagez publiquement peut être visible par d'autres utilisateurs.",
    en: "Content you share publicly may be visible to other users.",
    es: "El contenido que compartes públicamente puede ser visible para otros usuarios.",
    de: "Inhalte, die Sie öffentlich teilen, können für andere Benutzer sichtbar sein.",
    ja: "公開で共有するコンテンツは、他のユーザーに表示される場合があります。",
  },
  "privacy.cookies": {
    fr: "Cookies et sessions",
    en: "Cookies and sessions",
    es: "Cookies y sesiones",
    de: "Cookies und Sitzungen",
    ja: "Cookieとセッション",
  },
  "privacy.cookiesText": {
    fr: "Nous utilisons des cookies pour maintenir vos sessions et préférences.",
    en: "We use cookies to maintain your sessions and preferences.",
    es: "Usamos cookies para mantener tus sesiones y preferencias.",
    de: "Wir verwenden Cookies, um Ihre Sitzungen und Einstellungen zu verwalten.",
    ja: "セッションと設定を維持するためにCookieを使用します。",
  },
  "privacy.children": {
    fr: "Protection des mineurs",
    en: "Children's protection",
    es: "Protección de menores",
    de: "Schutz von Kindern",
    ja: "未成年者の保護",
  },
  "privacy.childrenText": {
    fr: "Nos services incluent une modération automatique pour protéger les utilisateurs mineurs.",
    en: "Our services include automatic moderation to protect minor users.",
    es: "Nuestros servicios incluyen moderación automática para proteger a usuarios menores.",
    de: "Unsere Dienste beinhalten automatische Moderation zum Schutz minderjähriger Benutzer.",
    ja: "私たちのサービスには、未成年ユーザーを保護するための自動モデレーションが含まれています。",
  },
  "privacy.changes": {
    fr: "Modifications",
    en: "Changes",
    es: "Cambios",
    de: "Änderungen",
    ja: "変更",
  },
  "privacy.changesText": {
    fr: "Nous nous réservons le droit de modifier cette politique avec préavis.",
    en: "We reserve the right to modify this policy with notice.",
    es: "Nos reservamos el derecho de modificar esta política con aviso.",
    de: "Wir behalten uns das Recht vor, diese Richtlinie mit Ankündigung zu ändern.",
    ja: "この方針を予告とともに変更する権利を留保します。",
  },

  // Community Guidelines
  "guidelines.intro": {
    fr: "Créons ensemble une communauté bienveillante et respectueuse.",
    en: "Let's create a welcoming and respectful community together.",
    es: "Creemos juntos una comunidad acogedora y respetuosa.",
    de: "Lasst uns gemeinsam eine einladende und respektvolle Gemeinschaft schaffen.",
    ja: "一緒に歓迎的で敬意のあるコミュニティを作りましょう。",
  },
  "guidelines.respectTitle": {
    fr: "Respect mutuel",
    en: "Mutual respect",
    es: "Respeto mutuo",
    de: "Gegenseitiger Respekt",
    ja: "相互尊重",
  },
  "guidelines.respectText": {
    fr: "Traitez tous les membres de la communauté avec respect et courtoisie.",
    en: "Treat all community members with respect and courtesy.",
    es: "Trata a todos los miembros de la comunidad con respeto y cortesía.",
    de: "Behandeln Sie alle Gemeinschaftsmitglieder mit Respekt und Höflichkeit.",
    ja: "すべてのコミュニティメンバーを敬意と礼儀をもって扱ってください。",
  },
  "guidelines.languageTitle": {
    fr: "Langage approprié",
    en: "Appropriate language",
    es: "Lenguaje apropiado",
    de: "Angemessene Sprache",
    ja: "適切な言語",
  },
  "guidelines.languageText": {
    fr: "Utilisez un langage approprié et évitez les propos offensants ou discriminatoires.",
    en: "Use appropriate language and avoid offensive or discriminatory remarks.",
    es: "Usa un lenguaje apropiado y evita comentarios ofensivos o discriminatorios.",
    de: "Verwenden Sie angemessene Sprache und vermeiden Sie beleidigende oder diskriminierende Äußerungen.",
    ja: "適切な言語を使用し、攻撃的または差別的な発言を避けてください。",
  },
  "guidelines.contentTitle": {
    fr: "Contenu approprié",
    en: "Appropriate content",
    es: "Contenido apropiado",
    de: "Angemessener Inhalt",
    ja: "適切なコンテンツ",
  },
  "guidelines.contentText": {
    fr: "Partagez du contenu familial et évitez le spam ou la désinformation.",
    en: "Share family-friendly content and avoid spam or misinformation.",
    es: "Comparte contenido familiar y evita spam o desinformación.",
    de: "Teilen Sie familienfreundliche Inhalte und vermeiden Sie Spam oder Fehlinformationen.",
    ja: "家族向けのコンテンツを共有し、スパムや誤情報を避けてください。",
  },
  "guidelines.spoilersTitle": {
    fr: "Spoilers",
    en: "Spoilers",
    es: "Spoilers",
    de: "Spoiler",
    ja: "ネタバレ",
  },
  "guidelines.spoilersText": {
    fr: "Utilisez des avertissements de spoiler pour le contenu sensible des jeux ou films.",
    en: "Use spoiler warnings for sensitive game or movie content.",
    es: "Usa advertencias de spoiler para contenido sensible de juegos o películas.",
    de: "Verwenden Sie Spoiler-Warnungen für sensible Spiel- oder Filminhalte.",
    ja: "ゲームや映画の機密コンテンツにはネタバレ警告を使用してください。",
  },
  "guidelines.moderationTitle": {
    fr: "Modération",
    en: "Moderation",
    es: "Moderación",
    de: "Moderation",
    ja: "モデレーション",
  },
  "guidelines.moderationText": {
    fr: "Notre système ModBot surveille automatiquement le contenu pour maintenir un environnement sûr.",
    en: "Our ModBot system automatically monitors content to maintain a safe environment.",
    es: "Nuestro sistema ModBot monitorea automáticamente el contenido para mantener un ambiente seguro.",
    de: "Unser ModBot-System überwacht automatisch Inhalte, um eine sichere Umgebung zu gewährleisten.",
    ja: "私たちのModBotシステムは、安全な環境を維持するためにコンテンツを自動的に監視します。",
  },
};

export const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<string>(() => {
    // Récupérer la langue depuis le localStorage ou utiliser fr par défaut
    const savedLanguage = localStorage.getItem("language");
    return savedLanguage || "fr";
  });

  // Fonction pour traduire une clé
  const t = (key: string, fallbackOrParams?: string | Record<string, string>): string => {
    if (!translations[key]) {
      return typeof fallbackOrParams === "string" ? fallbackOrParams : key;
    }

    let translation = translations[key][language] || translations[key]["fr"] || key;
    const params = typeof fallbackOrParams === "object" ? fallbackOrParams : undefined;
    
    // Remplacer les paramètres dans la traduction si nécessaire
    if (params) {
      Object.keys(params).forEach(param => {
        translation = translation.replace(`{${param}}`, params[param]);
      });
    }
    
    return translation;
  };

  // Mettre à jour la langue et enregistrer dans le localStorage
  const setLanguage = (lang: string) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
