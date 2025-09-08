import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Mail, Inbox, Send, Star, Archive, Trash2, Plus, Search, Paperclip, Download } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface Email {
  id: number;
  from: string;
  to: string;
  subject: string;
  content: string;
  date: string;
  read: boolean;
  starred: boolean;
  attachments?: string[];
}

const mockEmails: Email[] = [
  {
    id: 1,
    from: "notification@nintendo.com",
    to: "user@home.general.com",
    subject: "Nouvelle mise à jour système disponible",
    content: "Une nouvelle mise à jour système est disponible pour votre console Wii U. Cette mise à jour inclut des améliorations de stabilité et de nouvelles fonctionnalités...",
    date: "2025-01-08 10:30",
    read: false,
    starred: true
  },
  {
    id: 2,
    from: "riiverse@home.general.com",
    to: "user@home.general.com", 
    subject: "Votre post a reçu 15 Yeahs !",
    content: "Félicitations ! Votre post sur Riiverse a été très apprécié par la communauté et a reçu 15 Yeahs...",
    date: "2025-01-08 09:15",
    read: true,
    starred: false
  },
  {
    id: 3,
    from: "tvii@home.general.com",
    to: "user@home.general.com",
    subject: "Nouvelles émissions recommandées",
    content: "Découvrez les nouvelles émissions ajoutées cette semaine sur TVii+. Nous avons sélectionné ces contenus selon vos préférences...",
    date: "2025-01-07 16:45",
    read: true,
    starred: false,
    attachments: ["recommendations.pdf"]
  }
];

export default function HomeMailPage() {
  const { user } = useAuth();
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [currentView, setCurrentView] = useState<'inbox' | 'starred' | 'sent' | 'compose'>('inbox');
  const [searchQuery, setSearchQuery] = useState("");
  const [emails, setEmails] = useState(mockEmails);

  // Données de composition d'email
  const [composeData, setComposeData] = useState({
    to: "",
    subject: "",
    content: ""
  });

  const handleEmailClick = (email: Email) => {
    setSelectedEmail(email);
    // Marquer comme lu
    setEmails(prev => prev.map(e => 
      e.id === email.id ? { ...e, read: true } : e
    ));
  };

  const handleStarToggle = (emailId: number) => {
    setEmails(prev => prev.map(e => 
      e.id === emailId ? { ...e, starred: !e.starred } : e
    ));
  };

  const handleSendEmail = () => {
    if (composeData.to && composeData.subject && composeData.content) {
      // Ici on ajouterait la logique d'envoi
      alert("Email envoyé avec succès !");
      setComposeData({ to: "", subject: "", content: "" });
      setCurrentView('inbox');
    }
  };

  const filteredEmails = emails.filter(email => {
    const matchesSearch = email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         email.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         email.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    switch (currentView) {
      case 'starred':
        return email.starred && matchesSearch;
      case 'sent':
        return email.from.includes(user?.email || 'user@home.general.com') && matchesSearch;
      default:
        return matchesSearch;
    }
  });

  const unreadCount = emails.filter(e => !e.read).length;

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-blue-600 flex items-center justify-center">
              <Mail className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Home Mail</h1>
              <p className="text-gray-600">Client email intégré pour Wii U</p>
            </div>
          </div>
          
          {user && (
            <p className="text-sm text-gray-500">
              Connecté en tant que: {user.email}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <Button 
                  onClick={() => setCurrentView('compose')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau message
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button
                    variant={currentView === 'inbox' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setCurrentView('inbox')}
                  >
                    <Inbox className="w-4 h-4 mr-2" />
                    Boîte de réception
                    {unreadCount > 0 && (
                      <Badge variant="destructive" className="ml-auto">
                        {unreadCount}
                      </Badge>
                    )}
                  </Button>
                  
                  <Button
                    variant={currentView === 'starred' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setCurrentView('starred')}
                  >
                    <Star className="w-4 h-4 mr-2" />
                    Favoris
                  </Button>
                  
                  <Button
                    variant={currentView === 'sent' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setCurrentView('sent')}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Envoyés
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contenu principal */}
          <div className="lg:col-span-9">
            {currentView === 'compose' ? (
              /* Composition d'email */
              <Card>
                <CardHeader>
                  <CardTitle>Nouveau message</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">À:</label>
                      <Input
                        value={composeData.to}
                        onChange={(e) => setComposeData(prev => ({ ...prev, to: e.target.value }))}
                        placeholder="destinataire@email.com"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium">Objet:</label>
                      <Input
                        value={composeData.subject}
                        onChange={(e) => setComposeData(prev => ({ ...prev, subject: e.target.value }))}
                        placeholder="Objet du message"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium">Message:</label>
                      <Textarea
                        value={composeData.content}
                        onChange={(e) => setComposeData(prev => ({ ...prev, content: e.target.value }))}
                        placeholder="Votre message..."
                        rows={8}
                      />
                    </div>
                    
                    <div className="flex gap-2">
                      <Button onClick={handleSendEmail} className="bg-blue-600 hover:bg-blue-700">
                        <Send className="w-4 h-4 mr-2" />
                        Envoyer
                      </Button>
                      <Button variant="outline">
                        <Paperclip className="w-4 h-4 mr-2" />
                        Joindre
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {/* Barre de recherche */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Rechercher dans les emails..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Liste des emails ou vue détaillée */}
                {selectedEmail ? (
                  /* Vue détaillée d'un email */
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <Button 
                          variant="outline" 
                          onClick={() => setSelectedEmail(null)}
                        >
                          ← Retour
                        </Button>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStarToggle(selectedEmail.id)}
                          >
                            <Star className={`w-4 h-4 ${selectedEmail.starred ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Archive className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <h2 className="text-xl font-bold">{selectedEmail.subject}</h2>
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <div>
                            <span className="font-medium">De: {selectedEmail.from}</span>
                            <br />
                            <span>À: {selectedEmail.to}</span>
                          </div>
                          <span>{selectedEmail.date}</span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="prose max-w-none">
                        {selectedEmail.content.split('\n').map((paragraph, index) => (
                          <p key={index} className="mb-3">{paragraph}</p>
                        ))}
                      </div>
                      
                      {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
                        <div className="mt-6 pt-4 border-t">
                          <h4 className="font-medium mb-2">Pièces jointes:</h4>
                          <div className="space-y-2">
                            {selectedEmail.attachments.map((attachment, index) => (
                              <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                                <Paperclip className="w-4 h-4" />
                                <span className="flex-1">{attachment}</span>
                                <Button size="sm" variant="outline">
                                  <Download className="w-4 h-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="mt-6 pt-4 border-t flex gap-2">
                        <Button>Répondre</Button>
                        <Button variant="outline">Transférer</Button>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  /* Liste des emails */
                  <Card>
                    <CardHeader>
                      <CardTitle className="capitalize">
                        {currentView === 'inbox' && 'Boîte de réception'}
                        {currentView === 'starred' && 'Messages favoris'}
                        {currentView === 'sent' && 'Messages envoyés'}
                      </CardTitle>
                      <CardDescription>
                        {filteredEmails.length} message(s)
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {filteredEmails.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                          <p>Aucun email trouvé</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {filteredEmails.map((email) => (
                            <div
                              key={email.id}
                              className={`p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${
                                !email.read ? 'bg-blue-50 border-blue-200' : 'bg-white'
                              }`}
                              onClick={() => handleEmailClick(email)}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className={`font-medium truncate ${!email.read ? 'font-bold' : ''}`}>
                                      {email.from}
                                    </span>
                                    {!email.read && (
                                      <Badge variant="destructive" className="text-xs">Nouveau</Badge>
                                    )}
                                    {email.starred && (
                                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    )}
                                  </div>
                                  <p className={`truncate ${!email.read ? 'font-semibold' : 'text-gray-600'}`}>
                                    {email.subject}
                                  </p>
                                  <p className="text-sm text-gray-500 truncate mt-1">
                                    {email.content.substring(0, 100)}...
                                  </p>
                                </div>
                                <div className="text-sm text-gray-500 ml-4">
                                  {email.date.split(' ')[1]}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Fonctionnalités spéciales Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Fonctionnalités Wii U</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <Mail className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">GamePad intégré</h4>
                <p className="text-sm text-gray-600">Lisez vos emails directement sur le GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <Send className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Clavier tactile</h4>
                <p className="text-sm text-gray-600">Saisie rapide avec le clavier du GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-purple-100 rounded-full flex items-center justify-center">
                  <Star className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-medium mb-1">Synchronisation</h4>
                <p className="text-sm text-gray-600">Sync avec vos autres appareils home.general.com</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}