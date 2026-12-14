
import { io } from "socket.io-client";

let socket = null;

export const initializeSocketConnection = () => {

    // Prevent duplicate connections
    if (socket?.connected) {
        return socket;
    }

    // Create connection only once
    if (!socket) {
        // socket = io("http://localhost:3000", {
        //     withCredentials: true,
        // });
        socket = io(import.meta.env.PROD ? undefined : "http://localhost:3000", {
    withCredentials: true,
})

        socket.on("connect", () => {
            console.log("Connected to Socket.IO:", socket.id);
        });

        socket.on("disconnect", (reason) => {
            console.log("Socket disconnected:", reason);
        });
    }

    return socket;
};
