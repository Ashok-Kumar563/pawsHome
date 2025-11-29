import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";
import { Resend } from "npm:resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  ownerEmail: string;
  ownerName: string;
  petName: string;
  petType: string;
  interestedUserName: string;
  interestedUserEmail: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { ownerEmail, ownerName, petName, petType, interestedUserName, interestedUserEmail }: NotificationRequest = await req.json();

    console.log(`Sending notification to ${ownerEmail} about interest in ${petName}`);

    const emailResponse = await resend.emails.send({
      from: "PetConnect <onboarding@resend.dev>",
      to: [ownerEmail],
      subject: `Someone is interested in ${petName}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333;">Great News, ${ownerName}!</h1>
          <p style="font-size: 16px; color: #555;">
            Someone has expressed interest in your ${petType} <strong>${petName}</strong>.
          </p>
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Interested Party Details:</h3>
            <p><strong>Name:</strong> ${interestedUserName}</p>
            <p><strong>Email:</strong> ${interestedUserEmail}</p>
          </div>
          <p style="font-size: 16px; color: #555;">
            You can now communicate with them through the messaging system on our platform.
          </p>
          <p style="color: #888; font-size: 14px; margin-top: 30px;">
            Best regards,<br>
            The PetConnect Team
          </p>
        </div>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending notification:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
