import Message from "../models/Message.js";
import { getWorkspaceRole, roleSatisfies } from "../utils/workspaceAccess.js";

export default function registerChatSocket(io, socket) {
    console.log(`${socket.user.name} connected`);

    socket.on("joinWorkspace", (workspaceId) => {
        socket.join(workspaceId);
        console.log(`${socket.user.name} joined workspace ${workspaceId}`);

        socket.to(workspaceId).emit("userJoined", {
            userId: socket.user._id,
            name: socket.user.name,
        });
    });

    socket.on("leaveWorkspace", (workspaceId) => {
        socket.leave(workspaceId);

        socket.to(workspaceId).emit("userLeft", {
            userId: socket.user._id,
            name: socket.user.name,
        });
    });

    socket.on("sendMessage", async ({ workspaceId, message }) => {
        try {
            const role = await getWorkspaceRole(workspaceId, socket.user._id);
            if (!roleSatisfies(role, "editor")) {
                socket.emit("error", { message: "Viewers can't send messages in this workspace" });
                return;
            }

            const savedMessage = await Message.create({
                workspaceId,
                sender: socket.user._id,
                message,
            });

            const populatedMessage = await Message.findById(savedMessage._id).populate(
                "sender",
                "name email profilePicture"
            );

            io.to(workspaceId).emit("receiveMessage", populatedMessage);
        } catch (error) {
            console.error(error);
            socket.emit("error", { message: "Unable to send message" });
        }
    });

    socket.on("typing", ({ workspaceId }) => {
        socket.to(workspaceId).emit("typing", {
            userId: socket.user._id,
            name: socket.user.name,
        });
    });

    socket.on("stopTyping", ({ workspaceId }) => {
        socket.to(workspaceId).emit("stopTyping", {
            userId: socket.user._id,
        });
    });

    socket.on("disconnect", () => {
        console.log(`${socket.user.name} disconnected`);
    });
}
