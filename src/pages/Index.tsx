import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Heart, Search, Home, ArrowRight, Star, ShieldCheck } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background font-sans overflow-x-hidden">
      <Navigation />
      
      {/* --- HERO SECTION --- */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-4">
        {/* Background Blobs */}
        <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] -z-10" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[100px] -z-10" />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Text */}
          <div className="space-y-8 text-center lg:text-left animate-in slide-in-from-bottom-10 duration-700">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-100 shadow-sm text-sm font-medium text-primary">
              <Star size={16} className="fill-primary" />
              #1 Rated Pet Community
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1]">
              Find your new <br />
              <span className="text-gradient">best friend.</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0">
              Don't shop, adopt. Connect with shelters and fosters to save a life today. Your new companion is waiting.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <Button 
                size="lg" 
                onClick={() => navigate("/adopt")}
                className="h-14 px-8 rounded-full text-lg bg-primary hover:bg-primary/90 shadow-xl shadow-primary/25 hover:-translate-y-1 transition-all"
              >
                Start Adopting
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                onClick={() => navigate("/lost-found")}
                className="h-14 px-8 rounded-full text-lg border-2 hover:bg-gray-50"
              >
                Report Lost Pet
              </Button>
            </div>
          </div>

          {/* Right: Floating 3D Image */}
          <div className="relative animate-float hidden lg:block">
            <div className="relative z-10 transform rotate-3 hover:rotate-0 transition-transform duration-500">
              
              {/* UPDATED IMAGE SOURCE (Pexels) */}
              <img 
                src="https://images.pexels.com/photos/320014/pexels-photo-320014.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1" 
                alt="Dog and Cat" 
                className="rounded-[3rem] shadow-2xl border-8 border-white w-full max-w-lg mx-auto object-cover"
              />
              
              {/* Floating Card 1 */}
              <div className="absolute -left-8 top-20 bg-white p-4 rounded-2xl shadow-lg flex items-center gap-3 animate-bounce-slow">
                <div className="bg-green-100 p-2 rounded-full">
                  <ShieldCheck className="text-green-600" />
                </div>
                <div>
                  <p className="font-bold">Verified</p>
                  <p className="text-xs text-gray-500">Health Checks</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- STEPS SECTION --- */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">How it works</h2>
            <p className="text-muted-foreground text-lg">Simple steps to bring joy to your home</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Search, color: "text-blue-500", bg: "bg-blue-50", title: "1. Search", desc: "Filter by breed, age, and location." },
              { icon: Heart, color: "text-red-500", bg: "bg-red-50", title: "2. Connect", desc: "Chat with owners and shelters." },
              { icon: Home, color: "text-green-500", bg: "bg-green-50", title: "3. Adopt", desc: "Bring your new family member home." }
            ].map((step, i) => (
              <div key={i} className="group p-8 rounded-3xl border border-gray-100 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 cursor-pointer">
                <div className={`w-16 h-16 ${step.bg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <step.icon className={`w-8 h-8 ${step.color}`} />
                </div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FEATURED PETS PREVIEW --- */}
      <section className="py-24 bg-secondary/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <h2 className="text-3xl font-bold">Featured Pets</h2>
            <Button variant="link" onClick={() => navigate("/adopt")} className="text-primary font-semibold">
              View all <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              "https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=600",
              "https://images.pexels.com/photos/45201/kitty-cat-kitten-pet-45201.jpeg?auto=compress&cs=tinysrgb&w=600",
              "https://images.pexels.com/photos/1805164/pexels-photo-1805164.jpeg?auto=compress&cs=tinysrgb&w=600",
              "https://images.pexels.com/photos/2071873/pexels-photo-2071873.jpeg?auto=compress&cs=tinysrgb&w=600"
            ].map((img, i) => (
              <div key={i} className="group relative rounded-3xl overflow-hidden aspect-[4/5] cursor-pointer">
                <img src={img} alt="Pet" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                  <p className="text-white font-bold text-xl translate-y-4 group-hover:translate-y-0 transition-transform">Adopt Me!</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;