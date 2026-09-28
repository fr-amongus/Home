import { useRef, useState, type ChangeEvent, type InputHTMLAttributes } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AppWindow, CheckCircle2, Eye, FolderUp, ImagePlus, Pencil, RefreshCw, Trash2, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

type AdminApp = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  version: number;
  updatedAt: string;
  entryPath: string;
  fileCount: number;
};

type AppFile = File & { webkitRelativePath?: string };
type AppDetails = {
  entryPath: string;
  files: Array<{ path: string; contentType: string; size: number; previewable: boolean }>;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function AdminAppsManager() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const folderInputRef = useRef<HTMLInputElement>(null);
  const iconInputRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<AdminApp | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<AppFile[]>([]);
  const [icon, setIcon] = useState<File | null>(null);
  const [inspecting, setInspecting] = useState<string | null>(null);
  const detailsQuery = useQuery<AppDetails>({
    queryKey: ["/api/admin/apps/files", inspecting],
    queryFn: async () => {
      const response = await fetch(`/api/admin/apps/${encodeURIComponent(inspecting!)}/files`, { credentials: "include" });
      if (!response.ok) throw new Error("Impossible de charger les fichiers.");
      return response.json();
    },
    enabled: Boolean(inspecting),
  });

  const appsQuery = useQuery<AdminApp[]>({
    queryKey: ["/api/admin/apps"],
    queryFn: async () => {
      const response = await fetch("/api/admin/apps", { credentials: "include" });
      if (!response.ok) throw new Error("Impossible de charger les applications.");
      return response.json();
    },
  });

  const resetForm = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setFiles([]);
    setIcon(null);
    if (folderInputRef.current) folderInputRef.current.value = "";
    if (iconInputRef.current) iconInputRef.current.value = "";
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!name.trim()) throw new Error("Le nom de l'application est requis.");
      if (!editing && files.length === 0) throw new Error("Sélectionnez le dossier de l'application.");

      const form = new FormData();
      form.append("name", name.trim());
      form.append("description", description.trim());
      if (editing) form.append("slug", editing.slug);
      files.forEach((file) => {
        form.append("files", file, file.webkitRelativePath || file.name);
      });
      if (icon) form.append("icon", icon, icon.name);

      const response = await fetch("/api/admin/apps", {
        method: "POST",
        credentials: "include",
        body: form,
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Impossible d'enregistrer l'application.");
      return body;
    },
    onSuccess: (saved: AdminApp) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/apps"] });
      queryClient.invalidateQueries({ queryKey: ["/api/apps"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
      toast({
        title: editing ? "Application mise à jour" : "Application installée",
        description: `${saved.name} est maintenant accessible à tous les utilisateurs.`,
      });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Import impossible", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (slug: string) => {
      const response = await fetch(`/api/admin/apps/${encodeURIComponent(slug)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Impossible de supprimer l'application.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/apps"] });
      queryClient.invalidateQueries({ queryKey: ["/api/apps"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
      toast({ title: "Application supprimée", description: "Elle n'est plus accessible depuis Home." });
    },
    onError: (error: Error) => {
      toast({ title: "Suppression impossible", description: error.message, variant: "destructive" });
    },
  });

  const editApp = (app: AdminApp) => {
    setEditing(app);
    setName(app.name);
    setDescription(app.description || "");
    setFiles([]);
    setIcon(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFolderChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFiles(Array.from(event.target.files || []) as AppFile[]);
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderUp className="h-5 w-5 text-primary" />
            {editing ? "Mettre à jour une application" : "Ajouter une application"}
          </CardTitle>
          <CardDescription>
            Importez le dossier web compilé d'un projet Replit. L'application sera publiée en lecture seule pour les utilisateurs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="admin-app-name" className="text-sm font-medium">Nom affiché</label>
              <Input id="admin-app-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} placeholder="Mon application" />
            </div>
            <div className="space-y-2">
              <label htmlFor="admin-app-description" className="text-sm font-medium">Description (facultatif)</label>
              <Textarea id="admin-app-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} rows={1} placeholder="Une courte description" />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-dashed p-4">
              <div className="flex items-center gap-3">
                <FolderUp className="h-5 w-5 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Dossier de l'application</p>
                  <p className="text-xs text-muted-foreground">
                    {files.length > 0 ? `${files.length} fichier(s) sélectionné(s)` : "index.html ou dist/build/index.html requis"}
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => folderInputRef.current?.click()}>
                  Choisir
                </Button>
              </div>
              <input
                ref={folderInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFolderChange}
                {...({ webkitdirectory: "", directory: "" } as InputHTMLAttributes<HTMLInputElement>)}
              />
            </div>

            <div className="rounded-xl border border-dashed p-4">
              <div className="flex items-center gap-3">
                <ImagePlus className="h-5 w-5 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Icône personnalisée</p>
                  <p className="text-xs text-muted-foreground">{icon ? icon.name : "PNG, JPEG, GIF ou WebP"}</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => iconInputRef.current?.click()}>
                  Choisir
                </Button>
              </div>
              <input
                ref={iconInputRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                className="hidden"
                onChange={(event) => setIcon(event.target.files?.[0] || null)}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="gap-2">
              {saveMutation.isPending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              {saveMutation.isPending ? "Import en cours…" : editing ? "Enregistrer la mise à jour" : "Installer l'application"}
            </Button>
            {editing && <Button variant="ghost" onClick={resetForm} disabled={saveMutation.isPending} className="gap-2"><X className="h-4 w-4" />Annuler</Button>}
          </div>
          <p className="text-xs text-muted-foreground">
            Une mise à jour avec un nouveau dossier crée une nouvelle version. Sans nouveau dossier, seuls le nom, la description ou l'icône sont modifiés.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><AppWindow className="h-5 w-5 text-primary" />Applications installées</CardTitle>
          <CardDescription>{appsQuery.data?.length || 0} application(s) publiée(s) par l'administration.</CardDescription>
        </CardHeader>
        <CardContent>
          {appsQuery.isLoading ? (
            <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><RefreshCw className="h-4 w-4 animate-spin" />Chargement…</div>
          ) : appsQuery.isError ? (
            <p className="py-8 text-sm text-destructive">Impossible de charger les applications installées.</p>
          ) : appsQuery.data?.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {appsQuery.data.map((app) => (
                <div key={app.slug} className="flex items-center gap-3 rounded-xl border p-4">
                  {app.iconUrl ? <img src={app.iconUrl} alt="" className="h-12 w-12 rounded-xl object-cover" /> : <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><AppWindow className="h-6 w-6" /></div>}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{app.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{app.description || "Aucune description"}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <Badge variant="outline">v{app.version}</Badge>
                      <Badge variant="outline">{app.fileCount} fichiers</Badge>
                      <span className="text-[11px] text-muted-foreground">{formatDate(app.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                     <Button
                       variant="ghost"
                       size="icon"
                       title="Voir les fichiers"
                       onClick={() => setInspecting(inspecting === app.slug ? null : app.slug)}
                     >
                       <Eye className="h-4 w-4" />
                     </Button>
                    <Button variant="ghost" size="icon" title="Modifier" onClick={() => editApp(app)}><Pencil className="h-4 w-4" /></Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Supprimer"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      disabled={deleteMutation.isPending}
                      onClick={() => {
                        if (window.confirm(`Supprimer définitivement « ${app.name} » ?`)) deleteMutation.mutate(app.slug);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                   {inspecting === app.slug && (
                     <div className="mt-4 w-full border-t pt-3">
                       <p className="mb-2 text-xs text-muted-foreground">Entrée : <code>{detailsQuery.data?.entryPath || app.entryPath}</code></p>
                       {detailsQuery.isLoading ? <p className="text-sm text-muted-foreground">Chargement des fichiers…</p> : detailsQuery.isError ? <p className="text-sm text-destructive">{detailsQuery.error.message}</p> : (
                         <div className="max-h-56 space-y-1 overflow-y-auto rounded-lg bg-muted/40 p-2">
                           {detailsQuery.data?.files.map((file) => (
                             <div key={file.path} className="flex items-center gap-2 text-xs">
                               <code className="min-w-0 flex-1 truncate">{file.path}</code>
                               <span className="shrink-0 text-muted-foreground">{Math.ceil(file.size / 1024)} Ko</span>
                               {file.previewable && <a className="text-primary hover:underline" href={`/api/admin/apps/${encodeURIComponent(app.slug)}/file/${file.path}`} target="_blank" rel="noreferrer">Voir</a>}
                               <a className="text-primary hover:underline" href={`/api/admin/apps/${encodeURIComponent(app.slug)}/file/${file.path}?download=1`}>Télécharger</a>
                             </div>
                           ))}
                         </div>
                       )}
                     </div>
                   )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-muted-foreground">
              <AppWindow className="mx-auto mb-3 h-10 w-10 opacity-50" />
              Aucune application installée pour l'instant.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}