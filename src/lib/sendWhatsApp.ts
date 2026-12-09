import twilio from "twilio";

interface WhatsAppContactRequest {
  name: string;
  email: string;
  phone: string;
  budget: string;
  message: string;
}

export async function sendWhatsApp({
  name,
  email,
  phone,
  budget,
  message,
}: WhatsAppContactRequest): Promise<void> {
  const accountSid = process.env.TWILIO_SID;
  const authenticationToken = process.env.TWILIO_TOKEN;
  const whatsappSender = process.env.TWILIO_WHATSAPP_FROM;
  const providerWhatsAppRecipient = process.env.PROVIDER_WHATSAPP_TO;

  if (
    !accountSid ||
    !authenticationToken ||
    !whatsappSender ||
    !providerWhatsAppRecipient
  ) {
    const missingEnvironmentVariables = [
      !accountSid && "TWILIO_SID",
      !authenticationToken && "TWILIO_TOKEN",
      !whatsappSender && "TWILIO_WHATSAPP_FROM",
      !providerWhatsAppRecipient && "PROVIDER_WHATSAPP_TO",
    ].filter((variableName): variableName is string => Boolean(variableName));

    throw new Error(
      `Missing required environment variables: ${missingEnvironmentVariables.join(", ")}`,
    );
  }

  if (
    !whatsappSender.startsWith("whatsapp:") ||
    !providerWhatsAppRecipient.startsWith("whatsapp:")
  ) {
    throw new Error(
      "WhatsApp sender and recipient must use Twilio's whatsapp: address format.",
    );
  }

  const twilioClient = twilio(accountSid, authenticationToken);

  const whatsappMessage = [
    "New request!",
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Budget range: ${budget || "Not specified"}`,
    `Message: ${message}`,
  ].join("\n");

  // WhatsApp's 24-hour customer-service window may require an approved message template in production.
  await twilioClient.messages.create({
    body: whatsappMessage,
    from: whatsappSender,
    to: providerWhatsAppRecipient,
  });
}
