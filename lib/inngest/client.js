import { Inngest } from "inngest";

// Create a client to send and receive events
export const inngest = new Inngest({ 
    id: "spike",    
    name: "Spike",
    isDev: process.env.NODE_ENV !== "production",
    baseUrl: process.env.NODE_ENV !== "production" ? "http://localhost:8288" : undefined,
});