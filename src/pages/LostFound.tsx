import Navigation from "@/components/Navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportLostPet } from "@/components/lostfound/ReportLostPet";
import { ReportFoundPet } from "@/components/lostfound/ReportFoundPet";
import { LostPetsList } from "@/components/lostfound/LostPetsList";
import { FoundPetsList } from "@/components/lostfound/FoundPetsList";

const LostFound = () => {
  return (
    <div className="min-h-screen bg-background font-sans">
      <Navigation />
      
      <div className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-12 animate-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-tight">
              Lost & <span className="text-gradient">Found</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Help reunite lost pets with their families using our community-driven alerts.
            </p>
          </div>

          {/* Tabs Section */}
          <Tabs defaultValue="lost" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-12 p-1 bg-muted/50 rounded-xl">
              <TabsTrigger 
                value="lost"
                className="rounded-lg text-base font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
              >
                Lost Pets
              </TabsTrigger>
              <TabsTrigger 
                value="found"
                className="rounded-lg text-base font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
              >
                Found Pets
              </TabsTrigger>
            </TabsList>

            <TabsContent value="lost" className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <ReportLostPet />
              <LostPetsList />
            </TabsContent>

            <TabsContent value="found" className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <ReportFoundPet />
              <FoundPetsList />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default LostFound;