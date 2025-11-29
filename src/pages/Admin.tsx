import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CheckCircle, XCircle } from "lucide-react";

const Admin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pendingPets, setPendingPets] = useState<any[]>([]);

  useEffect(() => {
    checkAdminAndLoadPets();
  }, []);

  const checkAdminAndLoadPets = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      navigate("/auth");
      return;
    }

    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) {
      toast.error("You don't have admin access");
      navigate("/");
      return;
    }

    setIsAdmin(true);
    await loadPendingPets();
  };

  const loadPendingPets = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("pets_for_adoption")
      .select("*, profiles(full_name)")
      .eq("is_approved", false)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load pending pets");
    } else {
      setPendingPets(data || []);
    }
    setLoading(false);
  };

  const handleApprove = async (petId: string) => {
    const { error } = await supabase
      .from("pets_for_adoption")
      .update({ is_approved: true, status: "available" })
      .eq("id", petId);

    if (error) {
      toast.error("Failed to approve pet");
    } else {
      toast.success("Pet approved successfully");
      loadPendingPets();
    }
  };

  const handleReject = async (petId: string) => {
    const { error } = await supabase
      .from("pets_for_adoption")
      .delete()
      .eq("id", petId);

    if (error) {
      toast.error("Failed to reject pet");
    } else {
      toast.success("Pet rejected");
      loadPendingPets();
    }
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-8">
            Admin <span className="bg-gradient-hero bg-clip-text text-transparent">Panel</span>
          </h1>

          {loading ? (
            <p>Loading...</p>
          ) : pendingPets.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">No pending pet approvals</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {pendingPets.map((pet) => (
                <Card key={pet.id} className="shadow-soft">
                  <CardHeader>
                    <CardTitle>{pet.pet_name}</CardTitle>
                    <CardDescription>
                      Submitted by {pet.profiles?.full_name} • {pet.pet_species} • {pet.pet_breed}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {pet.main_image_url && (
                      <img
                        src={pet.main_image_url}
                        alt={pet.pet_name}
                        className="w-full h-64 object-cover rounded-lg"
                      />
                    )}
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-semibold">Age:</span> {pet.pet_age || "Unknown"}
                      </div>
                      <div>
                        <span className="font-semibold">Vaccinated:</span> {pet.is_vaccinated ? "Yes" : "No"}
                      </div>
                      <div>
                        <span className="font-semibold">Location:</span> {pet.pet_location}
                      </div>
                      <div>
                        <span className="font-semibold">Amount:</span> {pet.amount ? `$${pet.amount}` : "Free"}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{pet.health_condition}</p>
                    <div className="flex gap-4">
                      <Button
                        onClick={() => handleApprove(pet.id)}
                        className="flex-1 bg-secondary"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleReject(pet.id)}
                        variant="destructive"
                        className="flex-1"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;
