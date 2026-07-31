import { useRef, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Image, Gamepad, Smile, X, Loader2, ChevronDown } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

interface Community {
  id: number;
  name: string;
  imageUrl: string | null;
}

interface PostCreationProps {
  onPostCreated?: () => void;
  communities?: Community[];
}

export function PostCreation({ onPostCreated, communities = [] }: PostCreationProps) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedCommunity, setSelectedCommunity] = useState<string>("");
  const [showCommunityMenu, setShowCommunityMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Fichier trop volumineux", description: "Maximum 5 Mo.", variant: "destructive" });
      return;
    }

    // Show local preview immediately
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);

    // Upload to App Storage
    setIsUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: form,
        credentials: "include",
      });
      if (res.status === 401) {
        queryClient.setQueryData(["/api/user"], null);
        toast({ title: "Session expirée", description: "Reconnectez-vous pour envoyer des images.", variant: "destructive" });
        setImagePreview(null);
        setImageUrl(null);
        setTimeout(() => setLocation("/auth"), 1200);
        return;
      }
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erreur d'upload");
      }
      const { url } = await res.json();
      setImageUrl(url);
    } catch (err: any) {
      toast({ title: "Erreur d'upload", description: err.message, variant: "destructive" });
      setImagePreview(null);
      setImageUrl(null);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const createPostMutation = useMutation({
    mutationFn: async (postData: { content: string; imageUrl?: string | null; community?: string }) => {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
        credentials: "include",
      });
      if (res.status === 401) {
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
      setImageUrl(null);
      setImagePreview(null);
      setSelectedCommunity("");
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({ title: "Publication créée !", description: "Votre post a été publié avec succès." });
      if (onPostCreated) onPostCreated();
    },
    onError: (error) => {
      toast({ title: "Erreur de publication", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = () => {
    if (!content.trim()) {
      toast({ title: "Post vide", description: "Écrivez quelque chose avant de publier.", variant: "destructive" });
      return;
    }
    if (isUploading) {
      toast({ title: "Upload en cours", description: "Attendez la fin de l'upload.", variant: "destructive" });
      return;
    }
    createPostMutation.mutate({ content, imageUrl, community: selectedCommunity || undefined });
  };

  return (
    <Card className="nintendo-card p-6 mb-8">
      <CardContent className="p-0">
        <h2 className="text-xl font-bold text-[#333333] mb-4">Créer une publication</h2>
        <Textarea
          className="w-full p-4 border border-gray-300 rounded-lg mb-3"
          rows={4}
          placeholder="Qu'avez-vous en tête ? Partagez avec la communauté..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        {/* Image preview */}
        {imagePreview && (
          <div className="relative mb-3 inline-block">
            <img
              src={imagePreview}
              alt="Aperçu"
              className="max-h-48 rounded-lg border border-gray-200 object-cover"
            />
            {isUploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
                <Loader2 className="w-8 h-8 text-white animate-spin" />
              </div>
            )}
            {!isUploading && (
              <button
                onClick={removeImage}
                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 hover:bg-black/80"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            {imageUrl && !isUploading && (
              <span className="absolute bottom-1 left-1 bg-green-600/80 text-white text-xs px-2 py-0.5 rounded-full">
                ✓ Uploadée
              </span>
            )}
          </div>
        )}

        {/* Community selector */}
        {communities.length > 0 && (
          <div className="relative mb-3">
            <button
              type="button"
              onClick={() => setShowCommunityMenu((v) => !v)}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary border border-gray-200 rounded-lg px-3 py-1.5 bg-white transition-colors"
            >
              {selectedCommunity ? (
                <>
                  {communities.find((c) => c.name === selectedCommunity)?.imageUrl ? (
                    <img
                      src={communities.find((c) => c.name === selectedCommunity)!.imageUrl!}
                      alt=""
                      className="w-4 h-4 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-[10px] font-bold">
                      {selectedCommunity[0]?.toUpperCase()}
                    </span>
                  )}
                  <span className="font-medium">{selectedCommunity}</span>
                </>
              ) : (
                <>
                  <Gamepad className="w-4 h-4" />
                  <span>Choisir une communauté</span>
                </>
              )}
              <ChevronDown className="w-3 h-3 ml-1 text-gray-400" />
            </button>

            {showCommunityMenu && (
              <div className="absolute z-10 top-full left-0 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg py-1">
                <button
                  className="w-full text-left px-3 py-2 text-sm text-gray-500 hover:bg-gray-50"
                  onClick={() => { setSelectedCommunity(""); setShowCommunityMenu(false); }}
                >
                  Aucune communauté
                </button>
                {communities.map((c) => (
                  <button
                    key={c.id}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2"
                    onClick={() => { setSelectedCommunity(c.name); setShowCommunityMenu(false); }}
                  >
                    {c.imageUrl ? (
                      <img src={c.imageUrl} alt="" className="w-5 h-5 rounded-full object-cover shrink-0" />
                    ) : (
                      <span className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-[10px] font-bold shrink-0">
                        {c.name[0]?.toUpperCase()}
                      </span>
                    )}
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between items-center">
          <div className="flex space-x-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="hidden"
              onChange={handleImageSelect}
            />
            <button
              className="text-gray-500 hover:text-primary transition-colors"
              title="Ajouter une image"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              {isUploading ? (
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
              ) : (
                <Image className="text-lg" />
              )}
            </button>
            <button className="text-gray-500 hover:text-primary transition-colors" title="Emoji">
              <Smile className="text-lg" />
            </button>
          </div>
          <Button
            className="nintendo-button bg-primary text-white hover:bg-red-600 transition-colors"
            onClick={handleSubmit}
            disabled={createPostMutation.isPending || isUploading}
          >
            {createPostMutation.isPending ? "Publication..." : "Publier"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
