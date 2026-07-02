import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AvatarWithInitials } from "@/components/ui/avatar-with-initials";
import { useAuth } from "@/hooks/use-auth";
import { Send, MessageSquare, Search, Phone, Video, MoreHorizontal, Smile, Paperclip, Circle } from "lucide-react";

interface Message {
  id: string;
  from: string;
  text: string;
  time: string;
  mine: boolean;
}

interface Conversation {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
  messages: Message[];
}

const mockConversations: Conversation[] = [
  {
    id: "conv1",
    name: "NintendoFan64",
    lastMessage: "Tu as vu le nouveau jeu ?",
    time: "14:32",
    unread: 2,
    online: true,
    messages: [
      { id: "m1", from: "NintendoFan64", text: "Salut ! Comment tu vas ?", time: "14:20", mine: false },
      { id: "m2", from: "Moi", text: "Très bien, et toi ?", time: "14:22", mine: true },
      { id: "m3", from: "NintendoFan64", text: "Super ! Tu as vu le nouveau jeu ?", time: "14:32", mine: false },
    ]
  },
  {
    id: "conv2",
    name: "MiiMaster",
    lastMessage: "GG pour la course !",
    time: "12:15",
    unread: 0,
    online: true,
    messages: [
      { id: "m4", from: "MiiMaster", text: "Gg pour la course !", time: "12:15", mine: false },
      { id: "m5", from: "Moi", text: "Merci ! C'était serré 😄", time: "12:16", mine: true },
    ]
  },
  {
    id: "conv3",
    name: "WiiUGamer",
    lastMessage: "À demain pour le tournoi",
    time: "Hier",
    unread: 0,
    online: false,
    messages: [
      { id: "m6", from: "WiiUGamer", text: "On se retrouve demain pour le tournoi ?", time: "Hier", mine: false },
      { id: "m7", from: "Moi", text: "Bien sûr, à demain !", time: "Hier", mine: true },
      { id: "m8", from: "WiiUGamer", text: "À demain pour le tournoi", time: "Hier", mine: false },
    ]
  },
  {
    id: "conv4",
    name: "SuperPlayer",
    lastMessage: "Excellent !",
    time: "Lun",
    unread: 0,
    online: false,
    messages: [
      { id: "m9", from: "SuperPlayer", text: "Excellent !", time: "Lun", mine: false },
    ]
  }
];

export default function HomeChatXPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [selected, setSelected] = useState<Conversation>(mockConversations[0]);
  const [input, setInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConvs = conversations.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  function sendMessage() {
    if (!input.trim()) return;
    const newMsg: Message = {
      id: `m${Date.now()}`,
      from: user?.username || "Moi",
      text: input.trim(),
      time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      mine: true,
    };
    const updated = conversations.map(c => {
      if (c.id !== selected.id) return c;
      return {
        ...c,
        lastMessage: input.trim(),
        time: newMsg.time,
        messages: [...c.messages, newMsg],
      };
    });
    setConversations(updated);
    setSelected(updated.find(c => c.id === selected.id)!);
    setInput("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="min-h-screen bg-[#F0F0F0]">
      <NavigationBar />

      <main className="container mx-auto py-6 px-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow">
            <MessageSquare className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Home Chat X</h1>
            <p className="text-gray-500 text-sm">Messagerie instantanée de l'écosystème</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 rounded-2xl overflow-hidden shadow-lg border border-gray-200" style={{ height: "620px" }}>
          {/* Sidebar conversations */}
          <div className="bg-white border-r border-gray-200 flex flex-col">
            {/* Search */}
            <div className="p-4 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-9 bg-gray-50 border-0 focus-visible:ring-1"
                />
              </div>
            </div>

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto">
              {filteredConvs.map(conv => (
                <div
                  key={conv.id}
                  onClick={() => {
                    setSelected(conv);
                    setConversations(prev => prev.map(c =>
                      c.id === conv.id ? { ...c, unread: 0 } : c
                    ));
                  }}
                  className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50 ${
                    selected.id === conv.id ? "bg-blue-50 border-r-2 border-blue-500" : ""
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <AvatarWithInitials name={conv.name} className="w-10 h-10" fallbackClassName="bg-gradient-to-br from-cyan-500 to-blue-600 text-white" />
                    {conv.online && (
                      <Circle className="absolute bottom-0 right-0 w-3 h-3 text-green-500 fill-green-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm text-gray-900 truncate">{conv.name}</span>
                      <span className="text-xs text-gray-400 ml-1 flex-shrink-0">{conv.time}</span>
                    </div>
                    <p className="text-xs text-gray-500 truncate">{conv.lastMessage}</p>
                  </div>
                  {conv.unread > 0 && (
                    <Badge className="bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded-full flex-shrink-0">
                      {conv.unread}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Chat area */}
          <div className="lg:col-span-2 flex flex-col bg-gray-50">
            {/* Chat header */}
            <div className="bg-white px-5 py-3 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <AvatarWithInitials name={selected.name} className="w-9 h-9" fallbackClassName="bg-gradient-to-br from-cyan-500 to-blue-600 text-white" />
                  {selected.online && (
                    <Circle className="absolute bottom-0 right-0 w-2.5 h-2.5 text-green-500 fill-green-500" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{selected.name}</p>
                  <p className="text-xs text-gray-500">{selected.online ? "En ligne" : "Hors ligne"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" className="text-gray-500">
                  <Phone className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-500">
                  <Video className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-500">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {selected.messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.mine ? "justify-end" : "justify-start"}`}>
                  {!msg.mine && (
                    <AvatarWithInitials name={msg.from} className="w-7 h-7 mr-2 flex-shrink-0 self-end" fallbackClassName="bg-cyan-500 text-white text-xs" />
                  )}
                  <div
                    className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                      msg.mine
                        ? "bg-gradient-to-br from-cyan-500 to-blue-600 text-white rounded-br-sm"
                        : "bg-white text-gray-900 rounded-bl-sm"
                    }`}
                  >
                    <p>{msg.text}</p>
                    <p className={`text-xs mt-1 ${msg.mine ? "text-blue-100" : "text-gray-400"}`}>{msg.time}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="bg-white px-4 py-3 border-t border-gray-200 flex items-center gap-3">
              <Button variant="ghost" size="sm" className="text-gray-400 px-2">
                <Paperclip className="w-5 h-5" />
              </Button>
              <Input
                placeholder="Écrire un message..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-gray-50 border-gray-200 focus-visible:ring-1 focus-visible:ring-blue-500"
              />
              <Button variant="ghost" size="sm" className="text-gray-400 px-2">
                <Smile className="w-5 h-5" />
              </Button>
              <Button
                size="sm"
                onClick={sendMessage}
                disabled={!input.trim()}
                className="bg-gradient-to-br from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white px-3"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
