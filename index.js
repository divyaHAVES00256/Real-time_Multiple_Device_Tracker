const express = require('express');
const app = express();
const http = require('http');
const socketio = require('socket.io');
const path = require('path');

//set up the the socket server
const server = http.createServer(app);
const io = socketio(server);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, "/views"));
app.use(express.static(path.join(__dirname, '/public')));

app.get('/', (req, res)=>{
    res.render('index.ejs');
})

io.on("connection", (socket)=>{
    socket.on("send-live-location", (data)=>{
        //accept loaction and send back to frontend received from socket
         console.log(`Received from ${socket.id}:`, data);
        io.emit("receive-live-location", {id: socket.id, ...data});
    })

    //disconnnected user
    socket.on("disconnect", ()=>{
        io.emit("user-disconnected", socket.id);
    })
    console.log('connected to the socket');
})

server.listen(3000, ()=>{
    console.log('server 3000 is listning');
})