import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { 
  MapPin, 
  Search, 
  Filter, 
  Heart, 
  Dog, 
  Cat, 
  DollarSign,
  Loader2
} from "lucide-react";

// --- Types ---
// defining types explicitly helps prevent runtime errors
interface Pet {
  id: string;
  pet_name: string;
  pet_species: string;
  pet_breed: string;
  pet_location: string;
  amount: number;
  main_image_url: string;
  health_condition: string;
  owner_id: string;
  profiles?: {
    full_name: string;
    id: string;
  };
}

interface FilterState {
  search: string;
  location: string;
  minPrice: string;
  maxPrice: string;
}

export const AdoptPetList = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [filteredPets, setFilteredPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    location: "",
    minPrice: "",
    maxPrice: "",
  });

  useEffect(() => {
    loadPets();
  }, []);

  const loadPets = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("pets_for_adoption")
        .select("*, profiles!pets_for_adoption_owner_id_fkey(full_name, id)")
        .eq("is_approved", true)
        .eq("is_adopted", false);

      if (error) throw error;

      setPets(data || []);
      setFilteredPets(data || []);
    } catch (error) {
      console.error("Error loading pets:", error);
      toast.error("Could not load pets. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // Filter Logic
  useEffect(() => {
    let result = [...pets];

    // Combine Species and Breed into one "Search" for better UX
    if (filters.search) {
      const query = filters.search.toLowerCase();
      result = result.filter(
        (pet) =>
          pet.pet_species.toLowerCase().includes(query) ||
          pet.pet_breed.toLowerCase().includes(query) ||
          pet.pet_name.toLowerCase().includes(query)
      );
    }

    if (filters.location) {
      result = result.filter((pet) =>
        pet.pet_location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.minPrice) {
      result = result.filter((pet) => pet.amount >= parseFloat(filters.minPrice));
    }
    if (filters.maxPrice) {
      result = result.filter((pet) => pet.amount <= parseFloat(filters.maxPrice));
    }

    setFilteredPets(result);
  }, [filters, pets]);

  const handleInterest = async (pet: Pet) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) { 
      toast.error("Please log in to contact the owner"); 
      return; 
    }

    // UI Optimistic Update: set loading state for specific button
    setSubmittingId(pet.id);

    try {
      const { error } = await supabase
        .from("adoption_interests")
        .insert({ pet_id: pet.id, interested_user_id: user.id });

      if (error) {
        // Check for duplicate interest (Postgres unique constraint)
        if (error.code === '23505') {
            toast.info("You have already expressed interest in this pet!");
            return;
        }
        throw error;
      }

      // NOTE: Ideally, sending the email should happen entirely in a 
      // Supabase Database Trigger or Edge Function to keep the client fast 
      // and secure. We are invoking it here as per your original logic.
      
      // Fetch current user profile
      const { data: interestedProfile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();

      // Call Edge Function
      await supabase.functions.invoke("send-interest-notification", {
        body: {
          // Ideally, don't pass ownerEmail from client (security risk). 
          // Pass the pet_id and let the server look up the owner.
          // Kept compatible with your current backend logic:
          ownerId: pet.owner_id, 
          petName: pet.pet_name,
          petType: pet.pet_species,
          interestedUserName: interestedProfile?.full_name || "A user",
          interestedUserEmail: user.email,
        },
      });

      toast.success(`Interest sent to ${pet.profiles?.full_name || 'the owner'}!`);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmittingId(null);
    }
  };

  // Helper for currency
  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD', // Change to your local currency
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* --- Header Section --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-primary">Find Your New Friend</h2>
          <p className="text-muted-foreground mt-1">
            Browse pets available for adoption near you.
          </p>
        </div>
        <Button variant="outline" onClick={() => loadPets()} disabled={loading}>
          Refresh List
        </Button>
      </div>

      {/* --- Filter Bar --- */}
      <Card className="p-4 bg-background/50 backdrop-blur-sm border-muted">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Smart Search Input */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search species, breed..."
              className="pl-9"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>

          {/* Location Input */}
          <div className="relative">
            <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Location"
              className="pl-9"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            />
          </div>

          {/* Price Range Group */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="number"
                placeholder="Min"
                className="pl-9"
                value={filters.minPrice}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              />
            </div>
            <div className="relative flex-1">
              <Input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              />
            </div>
          </div>

          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            onClick={() => setFilters({ search: "", location: "", minPrice: "", maxPrice: "" })}
          >
            <Filter className="mr-2 h-4 w-4" />
            Reset Filters
          </Button>
        </div>
      </Card>

      {/* --- Content Grid --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          // Render Skeletons while loading
          Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="overflow-hidden h-full">
              <Skeleton className="h-48 w-full" />
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-10 w-full mt-4" />
              </CardContent>
            </Card>
          ))
        ) : filteredPets.length === 0 ? (
          // Empty State
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-center space-y-4">
            <div className="bg-muted p-4 rounded-full">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">No pets found</h3>
            <p className="text-muted-foreground max-w-xs">
              We couldn't find any pets matching your current filters. Try adjusting your search.
            </p>
            <Button 
              variant="link" 
              onClick={() => setFilters({ search: "", location: "", minPrice: "", maxPrice: "" })}
            >
              Clear all filters
            </Button>
          </div>
        ) : (
          // Pet Cards
          filteredPets.map((pet) => (
            <PetCard 
              key={pet.id} 
              pet={pet} 
              onInterest={handleInterest} 
              isSubmitting={submittingId === pet.id}
              formatPrice={formatPrice}
            />
          ))
        )}
      </div>
    </div>
  );
};

// --- Sub-Component for cleaner code ---
const PetCard = ({ 
  pet, 
  onInterest, 
  isSubmitting,
  formatPrice 
}: { 
  pet: Pet; 
  onInterest: (p: Pet) => void; 
  isSubmitting: boolean;
  formatPrice: (n: number) => string;
}) => {
  return (
    <Card className="group overflow-hidden border-muted/60 hover:border-primary/50 transition-all duration-300 hover:shadow-lg flex flex-col h-full">
      {/* Image Container */}
      <div className="relative h-52 overflow-hidden bg-muted">
        <img 
          src={pet.main_image_url} 
          alt={pet.pet_name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            // Fallback if image fails
            (e.target as HTMLImageElement).src = "https://placehold.co/600x400?text=No+Image";
          }}
        />
        <div className="absolute top-3 right-3">
            <Badge variant="secondary" className="backdrop-blur-md bg-white/90 text-black font-semibold shadow-sm">
                {formatPrice(pet.amount)}
            </Badge>
        </div>
      </div>

      <CardHeader className="p-4 pb-2">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold text-lg leading-tight line-clamp-1">{pet.pet_name}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
               {pet.pet_species === 'Dog' ? <Dog className="h-3 w-3" /> : <Cat className="h-3 w-3" />}
               <span>{pet.pet_breed}</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 pt-0 flex-grow">
        <div className="flex items-center text-sm text-muted-foreground mb-3">
          <MapPin className="h-3 w-3 mr-1" />
          {pet.pet_location}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 bg-muted/30 p-2 rounded-md">
            {pet.health_condition}
        </p>
      </CardContent>

      <CardFooter className="p-4 pt-0 mt-auto">
        <Button 
            onClick={() => onInterest(pet)} 
            className="w-full gap-2 font-medium transition-all active:scale-95"
            disabled={isSubmitting}
        >
            {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <Heart className="h-4 w-4 fill-current" />
            )}
            {isSubmitting ? "Sending..." : "I'm Interested"}
        </Button>
      </CardFooter>
    </Card>
  );
};