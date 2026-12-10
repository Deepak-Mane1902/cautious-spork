import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import http from 'http';
import {Server} from 'socket.io'
import { connectDB } from './config/db.js';
import authRouter from './routes/auth.route.js';
import userRouter from './routes/user.route.js';
import propertyRouter from './routes/property.route.js';
import inquiryRouter from './routes/inquiry.route.js';
import wishlistRouter from './routes/wishlist.route.js';
import contactRouter from './routes/contact.route.js';
import adminRouter from './routes/admin.route.js';
import chatRouter from './routes/chat.route.js';

 
const app = express();
const port  = process.env.PORT || 5000;


// middlware
const allowedOrigins =[
    "http://localhost:5173"
].filter(Boolean);
app.use(cors({
    origin:function (origin, callback){
        if(!origin || allowedOrigins.includes(origin)){
            callback(null,true);
        }else{
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials:true
}));
app.use(express.json());


// Routes

app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/property',propertyRouter);
app.use('/api/inquiry',inquiryRouter);
app.use('/api/wishlist',wishlistRouter);
app.use('/api/chat',chatRouter);
app.use('/api/contact',contactRouter);
app.use('/api/admin',adminRouter);



app.get('/', (req, res) => {
    res.send('API Working!');
});

// database connection

connectDB();

const server = http.createServer(app);
// Socket.io setup

const io = new Server(server, {
    cors:{
        origin:allowedOrigins,
        methods:["GET","Post"],
    },
});

io.on("Connection", (socket)=>{
    
    socket.on("joinChat", (chatId) =>{
        socket.join(chatId);
    });

    socket.on("sendMessage", (data) => {
        io.to(data.chatId).emit("receiveMessage", data);
    });

    socket.on("disconnect", ()=>{

    });

});


// port listen 
app.listen(port, () => {
     console.log(`Server is running on port: http://localhost:${port}`);
});