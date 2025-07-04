import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Footer } from "@/components/layout/footer";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Camera, User, Mail, Calendar, Settings } from "lucide-react";
import { useLocation } from "wouter";

export default function ProfilePage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Rediriger si pas connecté
  if (!user) {
    navigate("/auth");
    return null;
  }

  // Mutation pour mettre à jour la photo de profil
  const updateProfilePictureMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('profilePicture', file);
      
      const res = await fetch('/api/user/profile-picture', {
        method: 'POST',
        body: formData,
      });
      
      if (!res.ok) {
        throw new Error('Erreur lors du téléchargement de la photo');
      }
      
      return res.json();
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["/api/user"], updatedUser);
      toast({
        title: "Photo mise à jour",
        description: "Votre photo de profil a été mise à jour avec succès.",
      });
      setSelectedFile(null);
      setPreviewUrl(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Fichier invalide",
          description: "Veuillez sélectionner une image.",
          variant: "destructive",
        });
        return;
      }
      
      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Fichier trop volumineux",
          description: "La taille de l'image ne doit pas dépasser 5MB.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      
      // Créer un aperçu
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      updateProfilePictureMutation.mutate(selectedFile);
    }
  };

  const getUserInitials = (username: string) => {
    return username.slice(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#f0f0f0]">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Mon Profil</h1>
            <p className="text-gray-600 mt-2">Gérez vos informations personnelles et vos préférences</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Photo de profil */}
            <Card className="md:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Photo de profil
                </CardTitle>
                <CardDescription>
                  Changez votre photo de profil visible sur tous les services home.wiiu.com
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <Avatar className="w-32 h-32 mx-auto">
                  <AvatarImage 
                    src={previewUrl || user.profilePicture || undefined} 
                    alt={user.username} 
                  />
                  <AvatarFallback className="text-2xl bg-primary text-white">
                    {getUserInitials(user.username)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="space-y-2">
                  <Label htmlFor="profile-picture" className="cursor-pointer">
                    <Input
                      id="profile-picture"
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <Button variant="outline" className="w-full">
                      Choisir une photo
                    </Button>
                  </Label>
                  
                  {selectedFile && (
                    <Button 
                      onClick={handleUpload}
                      disabled={updateProfilePictureMutation.isPending}
                      className="w-full bg-primary hover:bg-red-600"
                    >
                      {updateProfilePictureMutation.isPending ? "Téléchargement..." : "Mettre à jour"}
                    </Button>
                  )}
                  
                  <p className="text-xs text-gray-500">
                    Format accepté : JPG, PNG, GIF<br />
                    Taille max : 5MB
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Informations du compte */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Informations du compte
                </CardTitle>
                <CardDescription>
                  Vos informations personnelles pour votre compte home.wiiu.com
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Nom d'utilisateur
                    </Label>
                    <Input value={user.username} disabled />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email
                    </Label>
                    <Input value={user.email || "Non défini"} disabled />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Membre depuis
                  </Label>
                  <Input 
                    value={new Date(user.createdAt).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })} 
                    disabled 
                  />
                </div>

                <div className="pt-4 border-t">
                  <Button 
                    variant="outline" 
                    className="w-full md:w-auto"
                    onClick={() => navigate("/settings")}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Paramètres avancés
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Services liés */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Services connectés</CardTitle>
              <CardDescription>
                Votre compte home.wiiu.com vous donne accès à tous ces services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-red-800">Riiverse</p>
                    <p className="text-sm text-red-600">Miiverse remasterisé</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-blue-800">TVii+</p>
                    <p className="text-sm text-blue-600">Centre de divertissement</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="w-8 h-8 bg-gray-500 rounded-lg flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Plus de services</p>
                    <p className="text-sm text-gray-600">Bientôt disponibles</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}