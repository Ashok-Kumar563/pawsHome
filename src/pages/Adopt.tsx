import Navigation from "@/components/Navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GivePetForm } from "@/components/adopt/GivePetForm";
import { AdoptPetList } from "@/components/adopt/AdoptPetList";

const Adopt = () => {
  return (
    <div className="min-h-screen bg-background font-sans">
      <Navigation />
      
      <div className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 animate-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-tight">
              Pet <span className="text-gradient">Adoption</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Find your perfect companion or help a pet find their forever home.
            </p>
          </div>

          <Tabs defaultValue="adopt" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-12 p-1 bg-muted/50 rounded-xl">
              <TabsTrigger 
                value="adopt" 
                className="rounded-lg text-base font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
              >
                Adopt a Pet
              </TabsTrigger>
              <TabsTrigger 
                value="give" 
                className="rounded-lg text-base font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
              >
                Give a Pet
              </TabsTrigger>
            </TabsList>

            <TabsContent value="adopt" className="animate-in fade-in zoom-in-95 duration-300">
              <AdoptPetList />
            </TabsContent>

            <TabsContent value="give" className="animate-in fade-in zoom-in-95 duration-300">
              <GivePetForm />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Adopt;