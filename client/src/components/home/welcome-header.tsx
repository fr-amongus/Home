import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { ArrowRightIcon } from "lucide-react";

export function WelcomeHeader() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setCurrentDate(now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }));
    };

    updateDateTime();
    const timer = setInterval(updateDateTime, 60000);
    
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <Card className="nintendo-card p-6 mb-8">
        <CardContent className="p-0">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-[#333333] mb-2">Bienvenue, {user?.username} !</h1>
              <p className="text-gray-600">Que souhaitez-vous faire aujourd'hui ?</p>
            </div>
            <div className="mt-4 md:mt-0 text-right">
              <p className="text-xl font-medium text-[#333333]">{currentTime}</p>
              <p className="text-gray-500">{currentDate}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section explicative */}
      <div className="mb-8 bg-white rounded-xl p-6">
        <h2 className="text-2xl font-bold mb-4">Nos services</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center mr-3">
                <span className="text-white font-bold">R</span>
              </div>
              <h3 className="text-xl font-bold">Riiverse</h3>
            </div>
            <p className="text-gray-700 mb-2">
              Riiverse est notre réseau social dédié aux joueurs. Partagez vos expériences de jeu, publiez des captures d'écran, et connectez-vous avec d'autres joueurs du monde entier.
            </p>
            <p className="text-gray-700 mb-2">
              <strong>Caractéristiques :</strong> Partage de captures d'écran, publications de messages, communautés de jeux
            </p>
            <Link href="/riiverse" className="text-primary font-medium flex items-center hover:underline">
              En savoir plus <ArrowRightIcon className="ml-1 h-4 w-4" />
            </Link>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center mr-3">
                <span className="text-white font-bold">T</span>
              </div>
              <h3 className="text-xl font-bold">TVii+</h3>
            </div>
            <p className="text-gray-700 mb-2">
              TVii+ est votre centre de divertissement personnalisé. Regardez des émissions de télévision, des films et du contenu en streaming en un seul endroit avec des recommandations personnalisées.
            </p>
            <p className="text-gray-700 mb-2">
              <strong>Caractéristiques :</strong> Contenu en streaming, programmation TV, recommandations personnalisées
            </p>
            <Link href="/tvii" className="text-secondary font-medium flex items-center hover:underline">
              En savoir plus <ArrowRightIcon className="ml-1 h-4 w-4" />
            </Link>
          </div>
        </div>
        
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <div className="w-10 h-10 rounded-lg bg-discord-purple flex items-center justify-center mr-3">
              <span className="text-white font-bold">D</span>
            </div>
            <h3 className="text-xl font-bold">Discord pour Wii U</h3>
          </div>
          <p className="text-gray-700 mb-2">
            Notre version de Discord compatible avec la Wii U vous permet de rester connecté avec vos amis sur toutes les plateformes. Utilisez le GamePad ou les manettes Wii U pour chatter avec vos amis sur PC, mobile ou autres consoles.
          </p>
          <p className="text-gray-700 mb-2">
            <strong>Caractéristiques :</strong> Chat textuel et vocal cross-platform, support complet du GamePad, compatibilité avec tous les appareils Discord
          </p>
          <Link href="/discord" className="text-discord-purple font-medium flex items-center hover:underline">
            En savoir plus <ArrowRightIcon className="ml-1 h-4 w-4" />
          </Link>
        </div>
      </div>
      
      {/* Note importante sur les mots de passe */}
      <div className="mb-8 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <h3 className="text-lg font-bold text-yellow-800 mb-2">Note importante sur la sécurité</h3>
        <p className="text-yellow-700 mb-2">
          Chaque service (Riiverse, TVii+ et Discord) utilise des systèmes d'authentification distincts. Pour votre sécurité, vous devrez créer des comptes séparés avec des mots de passe différents pour chaque service.
        </p>
        <p className="text-yellow-700">
          Nous vous recommandons d'utiliser des mots de passe uniques et sécurisés pour chaque application.
        </p>
      </div>
    </>
  );
}
