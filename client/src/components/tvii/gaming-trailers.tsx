import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, X, Clock } from "lucide-react";
import { getTrailerPlatformGroup } from "@shared/trailers";

interface Trailer {
  id: string;
  youtubeId: string;
  title: string;
  publisher: string;
  platform: string;
  year: string;
  duration: string;
  tag?: string;
}

const TRAILERS: Trailer[] = [
  // ── Nintendo ──
  {
    id: "smw",
    youtubeId: "88JL-WM_kV0",
    title: "Super Mario Bros. Wonder",
    publisher: "Nintendo",
    platform: "Nintendo Switch",
    year: "2023",
    duration: "2:56",
    tag: "Nintendo"
  },
  {
    id: "totk",
    youtubeId: "JC4xFWEuTCs",
    title: "The Legend of Zelda: Tears of the Kingdom",
    publisher: "Nintendo",
    platform: "Nintendo Switch",
    year: "2023",
    duration: "3:28",
    tag: "Nintendo"
  },
  {
    id: "mk8d",
    youtubeId: "jsTRUxzEl9U",
    title: "Mario Kart 8 Deluxe",
    publisher: "Nintendo",
    platform: "Nintendo Switch",
    year: "2017",
    duration: "2:40",
    tag: "Nintendo"
  },
  {
    id: "smo",
    youtubeId: "UVsm4zsbaPg",
    title: "Super Mario Odyssey",
    publisher: "Nintendo",
    platform: "Nintendo Switch",
    year: "2017",
    duration: "3:51",
    tag: "Nintendo"
  },
  {
    id: "splatoon3",
    youtubeId: "GUYDXVDLmns",
    title: "Splatoon 3",
    publisher: "Nintendo",
    platform: "Nintendo Switch",
    year: "2022",
    duration: "3:12",
    tag: "Nintendo"
  },
  {
    id: "pokemon",
    youtubeId: "tfQj1aQz8d8",
    title: "Pokémon Scarlet & Violet",
    publisher: "Game Freak",
    platform: "Nintendo Switch",
    year: "2022",
    duration: "3:22",
    tag: "Nintendo"
  },
  {
    id: "kirby",
    youtubeId: "H3LAkr0ANgw",
    title: "Kirby and the Forgotten Land",
    publisher: "HAL Laboratory",
    platform: "Nintendo Switch",
    year: "2022",
    duration: "2:27",
    tag: "Nintendo"
  },
  {
    id: "metroid",
    youtubeId: "AOvefm5U250",
    title: "Metroid Dread",
    publisher: "MercurySteam",
    platform: "Nintendo Switch",
    year: "2021",
    duration: "3:03",
    tag: "Nintendo"
  },
  {
    id: "acnh",
    youtubeId: "xi2A8Z1GUtw",
    title: "Animal Crossing: New Horizons",
    publisher: "Nintendo",
    platform: "Nintendo Switch",
    year: "2020",
    duration: "4:27",
    tag: "Nintendo"
  },
  {
    id: "fe",
    youtubeId: "rAabhT6ARUQ",
    title: "Fire Emblem Engage",
    publisher: "Intelligent Systems",
    platform: "Nintendo Switch",
    year: "2023",
    duration: "4:15",
    tag: "Nintendo"
  },
  {
    id: "xenoblade3",
    youtubeId: "t-iNpDKuYb8",
    title: "Xenoblade Chronicles 3",
    publisher: "Monolith Soft",
    platform: "Nintendo Switch",
    year: "2022",
    duration: "4:09",
    tag: "Nintendo"
  },
  {
    id: "botw",
    youtubeId: "1rPxiXXxftE",
    title: "The Legend of Zelda: Breath of the Wild",
    publisher: "Nintendo",
    platform: "Nintendo Switch / Wii U",
    year: "2017",
    duration: "3:52",
    tag: "Nintendo"
  },
  // ── Xbox ──
  {
    id: "xbox-series-x",
    youtubeId: "ghf-Ee7A6yU",
    title: "Xbox Series X — Lancement Officiel",
    publisher: "Microsoft Xbox",
    platform: "Xbox Series X",
    year: "2020",
    duration: "1:54",
    tag: "Xbox"
  },
  {
    id: "halo-infinite",
    youtubeId: "e4cszcDNyqA",
    title: "Halo Infinite",
    publisher: "343 Industries",
    platform: "Xbox Series X|S / PC",
    year: "2021",
    duration: "3:12",
    tag: "Xbox"
  },
  {
    id: "forza-h5",
    youtubeId: "yj1r_R6MDOE",
    title: "Forza Horizon 5",
    publisher: "Playground Games",
    platform: "Xbox Series X|S / PC",
    year: "2021",
    duration: "4:03",
    tag: "Xbox"
  },
  {
    id: "forza-motorsport",
    youtubeId: "Yd96SmBeAz8",
    title: "Forza Motorsport (2023)",
    publisher: "Turn 10 Studios",
    platform: "Xbox Series X|S / PC",
    year: "2023",
    duration: "3:41",
    tag: "Xbox"
  },
  {
    id: "starfield",
    youtubeId: "qfMjtWnnarw",
    title: "Starfield",
    publisher: "Bethesda Game Studios",
    platform: "Xbox Series X|S / PC",
    year: "2023",
    duration: "3:09",
    tag: "Xbox"
  },
  {
    id: "msfs2024",
    youtubeId: "jwI5VZo-wNc",
    title: "Microsoft Flight Simulator 2024",
    publisher: "Asobo Studio",
    platform: "Xbox Series X|S / PC",
    year: "2024",
    duration: "2:58",
    tag: "Xbox"
  },
  {
    id: "indiana-jones",
    youtubeId: "j4uYe0KYrU8",
    title: "Indiana Jones and the Great Circle",
    publisher: "MachineGames",
    platform: "Xbox Series X|S / PC",
    year: "2024",
    duration: "3:27",
    tag: "Xbox"
  },
  {
    id: "hellblade2",
    youtubeId: "3VYGOkMnGCE",
    title: "Senua's Saga: Hellblade II",
    publisher: "Ninja Theory",
    platform: "Xbox Series X|S / PC",
    year: "2024",
    duration: "4:22",
    tag: "Xbox"
  },
  {
    id: "avowed",
    youtubeId: "4YEKb4i3Pbw",
    title: "Avowed",
    publisher: "Obsidian Entertainment",
    platform: "Xbox Series X|S / PC",
    year: "2025",
    duration: "3:55",
    tag: "Xbox"
  },
  {
    id: "xbox-design",
    youtubeId: "VgwTSi66GaY",
    title: "Xbox Series X — Design & Hardware",
    publisher: "Microsoft Xbox",
    platform: "Xbox Series X",
    year: "2020",
    duration: "1:20",
    tag: "Xbox"
  },
  {
    id: "minecraft-legends",
    youtubeId: "oh2pvWTSJp0",
    title: "Minecraft Legends",
    publisher: "Mojang / Blackbird Interactive",
    platform: "Xbox / PC / Switch / PS",
    year: "2023",
    duration: "2:44",
    tag: "Xbox"
  },
  {
    id: "sea-of-thieves",
    youtubeId: "qP7nrOXvOpY",
    title: "Sea of Thieves",
    publisher: "Rare",
    platform: "Xbox / PC / PS5",
    year: "2018",
    duration: "3:01",
    tag: "Xbox"
  },
  // ── PlayStation ──
  {
    id: "ps5-launch",
    youtubeId: "3-licKh1MrA",
    title: "PlayStation 5 — Lancement Officiel",
    publisher: "Sony PlayStation",
    platform: "PlayStation 5",
    year: "2020",
    duration: "2:01",
    tag: "PlayStation"
  },
  {
    id: "gow-ragnarok",
    youtubeId: "EE-4GvjKcfs",
    title: "God of War: Ragnarök",
    publisher: "Santa Monica Studio",
    platform: "PlayStation 4 / 5",
    year: "2022",
    duration: "3:21",
    tag: "PlayStation"
  },
  {
    id: "spiderman2",
    youtubeId: "43iY_HsA954",
    title: "Marvel's Spider-Man 2",
    publisher: "Insomniac Games",
    platform: "PlayStation 5",
    year: "2023",
    duration: "3:44",
    tag: "PlayStation"
  },
  {
    id: "gt7",
    youtubeId: "oz-O74SmTSQ",
    title: "Gran Turismo 7",
    publisher: "Polyphony Digital",
    platform: "PlayStation 4 / 5",
    year: "2022",
    duration: "3:16",
    tag: "PlayStation"
  },
  {
    id: "horizon-fw",
    youtubeId: "WpgXz5Z9v-U",
    title: "Horizon Forbidden West",
    publisher: "Guerrilla Games",
    platform: "PlayStation 4 / 5",
    year: "2022",
    duration: "4:48",
    tag: "PlayStation"
  },
  {
    id: "ratchet",
    youtubeId: "zW9D2I8Fgmk",
    title: "Ratchet & Clank: Rift Apart",
    publisher: "Insomniac Games",
    platform: "PlayStation 5",
    year: "2021",
    duration: "4:05",
    tag: "PlayStation"
  },
  {
    id: "dualsense",
    youtubeId: "DXF_-yCNV9I",
    title: "DualSense — Manette PS5",
    publisher: "Sony PlayStation",
    platform: "Accessoire PS5",
    year: "2020",
    duration: "1:41",
    tag: "PlayStation"
  },
  {
    id: "ghost",
    youtubeId: "iqysmS4lxwQ",
    title: "Ghost of Tsushima",
    publisher: "Sucker Punch Productions",
    platform: "PlayStation 4 / 5",
    year: "2020",
    duration: "2:39",
    tag: "PlayStation"
  },
  {
    id: "demons-souls",
    youtubeId: "vsaiPgHgqdY",
    title: "Demon's Souls",
    publisher: "Bluepoint Games",
    platform: "PlayStation 5",
    year: "2020",
    duration: "3:03",
    tag: "PlayStation"
  },
  {
    id: "returnal",
    youtubeId: "k4nSLa8a588",
    title: "Returnal",
    publisher: "Housemarque",
    platform: "PlayStation 5",
    year: "2021",
    duration: "3:22",
    tag: "PlayStation"
  },
  {
    id: "astros",
    youtubeId: "lu5VXrEqgco",
    title: "Astro's Playroom",
    publisher: "Team Asobi",
    platform: "PlayStation 5",
    year: "2020",
    duration: "1:26",
    tag: "PlayStation"
  },
  {
    id: "psvr2",
    youtubeId: "_yF306EUQzk",
    title: "PlayStation VR2",
    publisher: "Sony PlayStation",
    platform: "Accessoire PS5",
    year: "2023",
    duration: "2:16",
    tag: "PlayStation"
  },
];

interface VideoModalProps {
  trailer: Trailer;
  onClose: () => void;
}

function VideoModal({ trailer, onClose }: VideoModalProps) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-black rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-gray-900">
          <div>
            <p className="text-white font-bold text-lg">{trailer.title}</p>
            <p className="text-gray-400 text-sm">{trailer.publisher} · {trailer.platform} · {trailer.year}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="aspect-video w-full">
          <iframe
            src={`https://www.youtube.com/embed/${trailer.youtubeId}?autoplay=1&rel=0`}
            title={trailer.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>,
    document.body
  );
}

export function GamingTrailers() {
  const [activeTrailer, setActiveTrailer] = useState<Trailer | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const { data: managedTrailers = [] } = useQuery<Trailer[]>({ queryKey: ["/api/tvii/trailers"], staleTime: 5 * 60_000 });

  const filters = [
    { id: "all", label: "Tous" },
    { id: "Nintendo", label: "🎮 Nintendo" },
    { id: "Xbox", label: "🎮 Xbox" },
    { id: "PlayStation", label: "🎮 PlayStation" },
    { id: "Autres", label: "Autres" },
  ];

  const trailers = useMemo(() => {
    const seen = new Set<string>();
    return [...managedTrailers, ...TRAILERS].filter((trailer) => {
      if (seen.has(trailer.youtubeId)) return false;
      seen.add(trailer.youtubeId);
      return true;
    });
  }, [managedTrailers]);
  const filtered = filter === "all"
    ? trailers
    : trailers.filter((trailer) => getTrailerPlatformGroup(trailer) === filter);

  return (
    <div className="mb-8">
      {activeTrailer && (
        <VideoModal trailer={activeTrailer} onClose={() => setActiveTrailer(null)} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-2xl font-bold text-[#333333]">🎮 Bandes-annonces Gaming</h2>
        <div className="flex flex-wrap justify-end gap-2">
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filter === f.id
                  ? "bg-red-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((trailer) => (
          <Card
            key={trailer.id}
            className="overflow-hidden cursor-pointer group hover:shadow-xl transition-all duration-200 hover:-translate-y-1"
            onClick={() => setActiveTrailer(trailer)}
          >
            <div className="relative aspect-video bg-gray-900">
              <img
                src={`https://img.youtube.com/vi/${trailer.youtubeId}/hqdefault.jpg`}
                alt={trailer.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <Play className="w-7 h-7 text-red-600 ml-1" fill="currentColor" />
                </div>
              </div>
              {trailer.tag && (
                <Badge className="absolute top-2 left-2 bg-red-600 text-white text-xs">
                  {trailer.tag}
                </Badge>
              )}
              <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
                <Clock className="w-3 h-3" />
                {trailer.duration}
              </div>
            </div>
            <div className="p-3">
              <h3 className="font-bold text-[#333333] text-sm leading-tight line-clamp-2">{trailer.title}</h3>
              <p className="text-gray-500 text-xs mt-1">{trailer.publisher} · {trailer.year}</p>
              <p className="text-gray-400 text-xs">{trailer.platform}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
