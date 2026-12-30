import { io } from "socket.io-client";

// Tek bir bağlantı; odaya girerken elle bağlanılır
export const socket = io({ autoConnect: false });
