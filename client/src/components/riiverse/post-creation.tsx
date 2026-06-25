import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Image, Gamepad, Smile } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

interface PostCreationProps {
  onPostCreated?: () => void;
}

export function PostCreation({ onPostCreated }: PostCreationProps) {
  const [content, setContent] = useState("");
  const { toast } = useToast();
  const { user } = useAuth();
  
  const createPostMutation = useMutation({
    mutationFn: async (postData: { content: string }) => {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
        credentials: "include",
      });
      if (res.status === 401) {
        // Session expired — reset auth state so the login page shows
        queryClient.setQueryData(["/api/user"], null);
        throw new Error("Session expirée. Veuillez vous reconnecter.");
      }
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text);
      }
      return res.json();
    },
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Publication créée !",
        description: "Votre post a été publié avec succès.",
      });
      if (onPostCreated) {
        onPostCreated();
      }
    },
    onError: (error) => {
      toast({
        title: "Erreur de publication",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!content.trim()) {
      toast({
        title: "Empty post",
        description: "Please write something before posting.",
        variant: "destructive",
      });
      return;
    }
    
    createPostMutation.mutate({ content });
  };

  return (
    <Card className="nintendo-card p-6 mb-8">
      <CardContent className="p-0">
        <h2 className="text-xl font-bold text-[#333333] mb-4">Créer une publication</h2>
        <Textarea 
          className="w-full p-4 border border-gray-300 rounded-lg mb-4" 
          rows={4} 
          placeholder="Qu'avez-vous en tête ? Partagez avec la communauté..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="flex justify-between items-center">
          <div className="flex space-x-3">
            <button className="text-gray-500 hover:text-primary transition-colors" title="Ajouter une image">
              <Image className="text-lg" />
            </button>
            <button className="text-gray-500 hover:text-primary transition-colors" title="Jeu associé">
              <Gamepad className="text-lg" />
            </button>
            <button className="text-gray-500 hover:text-primary transition-colors" title="Emoji">
              <Smile className="text-lg" />
            </button>
          </div>
          <Button 
            className="nintendo-button bg-primary text-white hover:bg-red-600 transition-colors"
            onClick={handleSubmit}
            disabled={createPostMutation.isPending}
          >
            {createPostMutation.isPending ? "Publication..." : "Publier"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
