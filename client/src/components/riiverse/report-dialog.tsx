
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const REPORT_REASONS = {
  inappropriate: "Contenu inapproprié",
  harassment: "Harcèlement",
  spam: "Spam",
  violence: "Violence",
  other: "Autre"
};

interface ReportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  postId: number;
  contentType: 'post' | 'comment';
}

export function ReportDialog({ isOpen, onClose, postId, contentType }: ReportDialogProps) {
  const [reason, setReason] = useState<string>("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();

  const reportMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/reports", {
        postId,
        contentType,
        reason,
        description
      });
    },
    onSuccess: () => {
      toast({
        title: "Signalement envoyé",
        description: "Merci de contribuer à maintenir la communauté saine.",
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer le signalement. Veuillez réessayer.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!reason) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner une raison.",
        variant: "destructive",
      });
      return;
    }
    reportMutation.mutate();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Signaler le contenu</DialogTitle>
          <DialogDescription>
            Veuillez nous indiquer la raison de votre signalement
          </DialogDescription>
        </DialogHeader>
        
        <RadioGroup className="gap-4" value={reason} onValueChange={setReason}>
          {Object.entries(REPORT_REASONS).map(([value, label]) => (
            <div key={value} className="flex items-center space-x-2">
              <RadioGroupItem value={value} id={value} />
              <Label htmlFor={value}>{label}</Label>
            </div>
          ))}
        </RadioGroup>

        <Textarea
          placeholder="Description détaillée (optionnelle)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-4"
        />

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleSubmit} disabled={reportMutation.isPending}>
            {reportMutation.isPending ? "Envoi..." : "Envoyer"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
