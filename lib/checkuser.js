import { currentUser } from "@clerk/nextjs/server"
import { db, withDbRetry } from "./prisma";

export const checkUser = async () => {
    const user = await currentUser();
    if(!user){
        return null;
    }
    
    try{
        const loggedInUser = await withDbRetry(() => db.user.findUnique({
            where:{
                clerkUserId: user.id,
            }
        }));

        if (loggedInUser){
            return loggedInUser;
        }
    
        // Check if user exists by email to prevent unique constraint failures
        const email = user.emailAddresses[0].emailAddress;
        const userByEmail = await withDbRetry(() => db.user.findUnique({
            where: { email }
        }));

        if (userByEmail) {
            const updatedUser = await withDbRetry(() => db.user.update({
                where: { id: userByEmail.id },
                data: { clerkUserId: user.id }
            }));
            return updatedUser;
        }

        const name = `${user.firstName || ""} ${user.lastName || ""}`.trim() || null;

        const newUser = await withDbRetry(() => db.user.create({
            data:{
                clerkUserId: user.id,
                name,
                imageUrl: user.imageUrl,
                email
            }  
        }));

        return newUser;
    
    } catch(error){
        console.error("Error in checkUser:", error);
        return null;
    }
}