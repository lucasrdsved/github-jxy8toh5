import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Camera, Upload, X, Calendar } from "lucide-react";

interface Photo {
  id: string;
  url: string;
  date: string;
  type: "front" | "side" | "back";
}

const mockPhotos: Photo[] = [
  {
    id: "1",
    url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=400&fit=crop",
    date: "2024-01-01",
    type: "front"
  },
  {
    id: "2", 
    url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=400&fit=crop",
    date: "2024-02-01",
    type: "front"
  }
];

export const PhotoUpload = () => {
  const [photos] = useState(mockPhotos);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Fotos de Evolução</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Camera className="w-4 h-4" />
              Nova Foto
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adicionar Foto de Evolução</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Camera className="w-6 h-6" />
                  <span className="text-xs">Frente</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Camera className="w-6 h-6" />
                  <span className="text-xs">Lateral</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Camera className="w-6 h-6" />
                  <span className="text-xs">Costas</span>
                </Button>
              </div>
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                  Arraste uma foto ou clique para selecionar
                </p>
                <Button variant="outline" size="sm">
                  Selecionar Arquivo
                </Button>
              </div>
              <Button className="w-full">Salvar Foto</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {photos.map((photo) => (
          <Card 
            key={photo.id} 
            className="p-2 cursor-pointer hover-lift"
            onClick={() => setSelectedPhoto(photo)}
          >
            <div className="aspect-[3/4] rounded-lg overflow-hidden mb-2">
              <img 
                src={photo.url} 
                alt="Foto de evolução"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              <span>{new Date(photo.date).toLocaleDateString('pt-BR')}</span>
            </div>
          </Card>
        ))}
        
        {/* Add new photo placeholder */}
        <Dialog>
          <DialogTrigger asChild>
            <Card className="p-2 cursor-pointer hover-lift border-dashed">
              <div className="aspect-[3/4] rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center">
                <div className="text-center">
                  <Camera className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">Adicionar Foto</p>
                </div>
              </div>
            </Card>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adicionar Foto de Evolução</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                  Arraste uma foto ou clique para selecionar
                </p>
                <Button variant="outline" size="sm">
                  Selecionar Arquivo
                </Button>
              </div>
              <Button className="w-full">Salvar Foto</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Photo viewer */}
      <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>Foto de Evolução</DialogTitle>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setSelectedPhoto(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </DialogHeader>
          {selectedPhoto && (
            <div className="space-y-4">
              <div className="aspect-[3/4] rounded-lg overflow-hidden">
                <img 
                  src={selectedPhoto.url} 
                  alt="Foto de evolução"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {new Date(selectedPhoto.date).toLocaleDateString('pt-BR')}
                </span>
                <Button variant="destructive" size="sm">
                  Excluir Foto
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};