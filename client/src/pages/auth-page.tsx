import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { ChevronLeft, Users, Tv, Home, Eye, EyeOff, MessageCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";

// Schéma de validation pour l'inscription
const registerSchema = z.object({
  username: z.string().min(3, "Minimum 3 caractères").max(20, "Maximum 20 caractères")
    .regex(/^[a-zA-Z0-9_-]+$/, "Lettres, chiffres, tirets et underscores uniquement"),
  email: z.string().email("Adresse email invalide"),
  password: z.string().min(6, "Le mot de passe doit comporter au moins 6 caractères"),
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

export default function AuthPage() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const { t, language, setLanguage } = useLanguage();
  const { user } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const discordError = new URLSearchParams(window.location.search).get("discordError");
    if (discordError) {
      toast({
        title: "Connexion Discord impossible",
        description: discordError,
        variant: "destructive",
      });
    }
  }, [toast]);
  
  // Rediriger si déjà connecté
  if (user) {
    navigate("/");
    return null;
  }
  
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
  
  // Helper pour extraire un message d'erreur lisible
  const parseError = (error: Error): string => {
    try {
      const match = error.message.match(/^\d+: (.+)$/);
      if (match) {
        const parsed = JSON.parse(match[1]);
        return parsed.error || parsed.message || match[1];
      }
    } catch {}
    return error.message;
  };

  // Mutation pour l'inscription
  const registerMutation = useMutation({
    mutationFn: async (data: Omit<RegisterFormValues, "confirmPassword">) => {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, language: "fr" }),
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(`${res.status}: ${JSON.stringify(json)}`);
      return json;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Compte créé !",
        description: `Bienvenue sur home.wiiu.com, ${user.username} !`,
      });
      navigate("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur d'inscription",
        description: parseError(error),
        variant: "destructive",
      });
    }
  });
  
  // Mutation pour la connexion
  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormValues) => {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(`${res.status}: ${JSON.stringify(json)}`);
      return json;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Connexion réussie",
        description: `Bon retour, ${user.username} !`,
      });
      navigate("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur de connexion",
        description: parseError(error),
        variant: "destructive",
      });
    }
  });
  
  // Soumission du formulaire d'inscription
  const onRegisterSubmit = (values: RegisterFormValues) => {
    const { confirmPassword, ...registerData } = values;
    registerMutation.mutate(registerData);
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
              <div className="w-8 h-8 rounded-xl bg-gray-600 flex items-center justify-center mr-2">
                <Home className="text-white h-4 w-4" />
              </div>
              <h1 className="text-xl font-bold">home.wiiu.com</h1>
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
        <div className="max-w-5xl w-full mx-auto grid md:grid-cols-2 gap-8">
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-primary to-secondary text-white rounded-t-lg pb-4">
              <CardTitle className="text-2xl">Compte home.wiiu.com</CardTitle>
              <CardDescription className="text-white opacity-90">
                Un seul compte pour accéder à tous vos services : Riiverse, TVii+ et plus encore.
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
                              <div className="relative">
                                <Input 
                                  type={showPassword ? "text" : "password"} 
                                  placeholder="Entrez votre mot de passe" 
                                  {...field} 
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                  onClick={() => setShowPassword(!showPassword)}
                                >
                                  {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button 
                        type="submit" 
                        className="w-full bg-gradient-to-r from-primary to-secondary hover:from-red-600 hover:to-blue-600"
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
                              <div className="relative">
                                <Input 
                                  type={showPassword ? "text" : "password"} 
                                  placeholder="Choisissez un mot de passe" 
                                  {...field} 
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                  onClick={() => setShowPassword(!showPassword)}
                                >
                                  {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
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
                              <div className="relative">
                                <Input 
                                  type={showConfirmPassword ? "text" : "password"} 
                                  placeholder="Confirmez votre mot de passe" 
                                  {...field} 
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                  {showConfirmPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button 
                        type="submit" 
                        className="w-full bg-gradient-to-r from-primary to-secondary hover:from-red-600 hover:to-blue-600"
                        disabled={registerMutation.isPending}
                      >
                        {registerMutation.isPending ? "Inscription en cours..." : "S'inscrire"}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>

              <div className="mt-6 space-y-3">
                <div className="relative flex items-center">
                  <div className="flex-grow border-t" />
                  <span className="mx-3 shrink-0 text-xs uppercase text-gray-500">ou</span>
                  <div className="flex-grow border-t" />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-[#5865F2] text-[#4752C4] hover:bg-[#5865F2] hover:text-white"
                  onClick={() => {
                    window.location.assign("/api/auth/discord?returnTo=/");
                  }}
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Continuer avec Discord
                </Button>
                <p className="text-center text-xs text-gray-500">
                  Votre compte Discord sera lié à votre compte Home personnel.
                </p>
              </div>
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
              <h2 className="text-3xl font-bold text-gray-800">Vos services home.wiiu.com</h2>
              
              <div className="grid gap-4">
                <Card className="border-l-4 border-l-primary">
                  <CardContent className="p-4 flex items-center">
                    <Users className="h-8 w-8 text-primary mr-3" />
                    <div>
                      <h3 className="font-bold">Riiverse</h3>
                      <p className="text-gray-600 text-sm">Votre Miiverse remasterisé avec dessins Wii U et support 3DS</p>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="border-l-4 border-l-secondary">
                  <CardContent className="p-4 flex items-center">
                    <Tv className="h-8 w-8 text-secondary mr-3" />
                    <div>
                      <h3 className="font-bold">TVii+</h3>
                      <p className="text-gray-600 text-sm">Centre de divertissement avec streaming légal et gratuit</p>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="border-l-4 border-l-green-500">
                  <CardContent className="p-4">
                    <h3 className="font-bold text-green-600">Plus de services à venir</h3>
                    <p className="text-gray-600 text-sm">Discord Wii U et d'autres fonctionnalités seront bientôt disponibles</p>
                  </CardContent>
                </Card>
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-bold text-blue-800 mb-2">Un seul compte, tous vos services</h4>
                <p className="text-blue-700 text-sm">
                  Plus besoin de gérer plusieurs comptes ! Votre compte home.wiiu.com vous donne accès à tous nos services.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}