import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ImagePlus, Loader2, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Props {
  open: boolean;
  onClose: () => void;
  community?: {
    id: number;
    name: string;
    description: string | null;
    imageUrl: string | null;
  } | null;
  onSaved?: () => void;
}

export function CommunityCreateDialog({ open, onClose, community = null, onSaved }: Props) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (open) {
      setName(community?.name ?? "");
      setDescription(community?.description ?? "");
      setImageUrl(community?.imageUrl ?? null);
      setImagePreview(community?.imageUrl ?? null);
    }
  }, [open, community]);

  const reset = () => {
    setName("");
    setDescription("");
    setImageUrl(null);
    setImagePreview(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Fichier trop volumineux", description: "Maximum 5 Mo.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);

    setIsUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form, credentials: "include" });
      if (!res.ok) throw new Error((await res.json()).error || "Erreur d'upload");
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

  const saveMutation = useMutation({
    mutationFn: (data: { name: string; description: string; imageUrl: string | null }) =>
      apiRequest(community ? "PATCH" : "POST", community ? `/api/communities/${community.id}` : "/api/communities", data).then((r) => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/communities"] });
      qc.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
      toast({
        title: community ? "Communauté modifiée !" : "Communauté créée !",
        description: community ? `"${name}" a été mise à jour.` : `"${name}" est maintenant disponible sur Riiverse.`,
      });
      onSaved?.();
      handleClose();
    },
    onError: (e: any) => {
      toast({ title: "Erreur", description: e?.message || "Échec de la création", variant: "destructive" });
    },
  });

  const handleSubmit = () => {
    if (!name.trim()) {
      toast({ title: "Nom requis", description: "Donnez un nom à la communauté.", variant: "destructive" });
      return;
    }
    if (isUploading) {
      toast({ title: "Upload en cours", description: "Attendez la fin de l'upload.", variant: "destructive" });
      return;
    }
    saveMutation.mutate({ name: name.trim(), description: description.trim(), imageUrl });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{community ? "Modifier la communauté" : "Créer une communauté"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Image */}
          <div>
            <Label className="mb-1 block">Image de la communauté</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="hidden"
              onChange={handleImageSelect}
            />
            {imagePreview ? (
              <div className="relative w-full h-36 rounded-lg overflow-hidden border border-gray-200">
                <img src={imagePreview} alt="Aperçu" className="w-full h-full object-cover" />
                {isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                  </div>
                )}
                {!isUploading && (
                  <button
                    onClick={() => { setImagePreview(null); setImageUrl(null); }}
                    className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-0.5 hover:bg-black/80"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-36 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-red-400 hover:text-red-500 transition-colors"
              >
                <ImagePlus className="w-8 h-8" />
                <span className="text-sm">Ajouter une image</span>
              </button>
            )}
          </div>

          {/* Name */}
          <div>
            <Label htmlFor="comm-name" className="mb-1 block">
              Nom <span className="text-red-500">*</span>
            </Label>
            <Input
              id="comm-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex: Super Mario Bros."
              maxLength={60}
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="comm-desc" className="mb-1 block">Description</Label>
            <Textarea
              id="comm-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez cette communauté..."
              rows={3}
              maxLength={200}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose} disabled={saveMutation.isPending}>
            Annuler
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={saveMutation.isPending || isUploading}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {saveMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{community ? "Enregistrement…" : "Création…"}</> : community ? "Enregistrer" : "Créer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
