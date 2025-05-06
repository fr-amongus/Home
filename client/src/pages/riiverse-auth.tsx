import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Footer } from "@/components/layout/footer";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import { Users, ChevronLeft } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Schéma de validation pour l'inscription
const registerSchema = z.object({
  username: z.string().min(3, "Le nom d'utilisateur doit comporter au moins 3 caractères").max(20, "Le nom d'utilisateur ne peut pas dépasser 20 caractères"),
  email: z.string().email("Veuillez entrer une adresse email valide"),
  password: z.string().min(8, "Le mot de passe doit comporter au moins 8 caractères"),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"]
});

// Schéma de validation pour la connexion
const loginSchema = z.object({
  username: z.string().min(1, "Veuillez entrer votre nom d'utilisateur"),
  password: z.string().min(1, "Veuillez entrer votre mot de passe")
});

type RegisterFormValues = z.infer<typeof registerSchema>;
type LoginFormValues = z.infer<typeof loginSchema>;

export default function RiiverseAuthPage() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const { t, language, setLanguage } = useLanguage();
  
  // Langues disponibles
  const languages = [
    { code: "fr", name: "Français" },
    { code: "en", name: "English" },
    { code: "es", name: "Español" },
    { code: "de", name: "Deutsch" },
    { code: "ja", name: "日本語" }
  ];
  
  // Formulaire d'inscription
  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: ""
    }
  });
  
  // Formulaire de connexion
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: ""
    }
  });
  
  // Mutation pour l'inscription
  const registerMutation = useMutation({
    mutationFn: async (data: Omit<RegisterFormValues, "confirmPassword">) => {
      const { confirmPassword, ...registerData } = data as any;
      const res = await apiRequest("POST", "/api/riiverse/register", registerData);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Compte créé",
        description: "Votre compte Riiverse a été créé avec succès. Vous pouvez maintenant vous connecter.",
      });
      registerForm.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur d'inscription",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Mutation pour la connexion
  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormValues) => {
      const res = await apiRequest("POST", "/api/riiverse/login", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Connexion réussie",
        description: "Vous êtes maintenant connecté à Riiverse.",
      });
      navigate("/riiverse");
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur de connexion",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Soumission du formulaire d'inscription
  const onRegisterSubmit = (values: RegisterFormValues) => {
    const { confirmPassword, ...registerData } = values;
    registerMutation.mutate(registerData as any);
  };
  
  // Soumission du formulaire de connexion
  const onLoginSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values);
  };
  
  return (
    <div className="min-h-screen flex flex-col bg-[#f0f0f0]">
      <header className="bg-white py-4 shadow-sm">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate("/")}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center mr-2">
                <Users className="text-white h-4 w-4" />
              </div>
              <h1 className="text-xl font-bold">Riiverse</h1>
            </div>
          </div>
          
          <div className="flex items-center">
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Langue" />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    {lang.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto py-12 px-4 flex-grow flex flex-col items-center justify-center">
        <div className="max-w-4xl w-full mx-auto grid md:grid-cols-2 gap-8">
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-primary text-white rounded-t-lg pb-4">
              <CardTitle className="text-2xl">Bienvenue sur Riiverse</CardTitle>
              <CardDescription className="text-white opacity-90">
                Riiverse est une recréation de Miiverse, plus fonctionnelle et sécurisée. Créez un compte ou connectez-vous pour rejoindre notre communauté de joueurs.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-6">
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login">Connexion</TabsTrigger>
                  <TabsTrigger value="register">Inscription</TabsTrigger>
                </TabsList>
                
                <TabsContent value="login">
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                      <FormField
                        control={loginForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nom d'utilisateur</FormLabel>
                            <FormControl>
                              <Input placeholder="Entrez votre nom d'utilisateur" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mot de passe</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="Entrez votre mot de passe" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button 
                        type="submit" 
                        className="w-full bg-primary hover:bg-red-600"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? "Connexion en cours..." : "Se connecter"}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
                
                <TabsContent value="register">
                  <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                      <FormField
                        control={registerForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nom d'utilisateur</FormLabel>
                            <FormControl>
                              <Input placeholder="Choisissez un nom d'utilisateur" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={registerForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="Entrez votre adresse email" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={registerForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mot de passe</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="Choisissez un mot de passe" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={registerForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirmer le mot de passe</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="Confirmez votre mot de passe" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button 
                        type="submit" 
                        className="w-full bg-primary hover:bg-red-600"
                        disabled={registerMutation.isPending}
                      >
                        {registerMutation.isPending ? "Inscription en cours..." : "S'inscrire"}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>
            </CardContent>
            
            <CardFooter className="flex flex-col space-y-4 pt-0">
              <div className="w-full border-t my-2"></div>
              <p className="text-sm text-gray-500 text-center">
                En vous inscrivant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
              </p>
            </CardFooter>
          </Card>
          
          <div className="hidden md:flex flex-col justify-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-gray-800">Pourquoi rejoindre Riiverse ?</h2>
              
              <div className="grid gap-4">
                <Card className="border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <h3 className="font-bold">Partagez vos dessins et moments de jeu</h3>
                    <p className="text-gray-600">Utilisez le GamePad Wii U pour créer des dessins et publiez des captures d'écran pour partager vos expériences.</p>
                  </CardContent>
                </Card>
                
                <Card className="border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <h3 className="font-bold">Compatible avec Wii U et 3DS</h3>
                    <p className="text-gray-600">Profitez de Riiverse sur votre Wii U et votre Nintendo 3DS, avec une intégration parfaite sur les deux plateformes.</p>
                  </CardContent>
                </Card>
                
                <Card className="border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <h3 className="font-bold">Restez connecté sur tous vos appareils</h3>
                    <p className="text-gray-600">Accédez à Riiverse depuis n'importe quel appareil : Wii U, 3DS, smartphone, tablette ou ordinateur.</p>
                  </CardContent>
                </Card>
              </div>
              
              <div className="flex justify-center mt-6">
                <Button 
                  variant="outline" 
                  className="border-primary text-primary"
                  onClick={() => window.open("https://riiverse.wiiu.com/download", "_blank")}
                >
                  Télécharger l'application Riiverse
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}