const socket = io(); //connects the browser (client) to your Socket.IO server
console.log("start of the realtime device tracker socket server");

if(navigator.geolocation){
    navigator.geolocation.watchPosition((pos)=>{
        const {latitude, longitude} = pos.coords;
        latitude = latitude + 0.001;

        //emit/send to socket backend
        socket.emit("send-live-location", {latitude, longitude});
    }, (err)=>{
        console.log(err);
    }, {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 5000, 
    }
    );
}

// setup leaflet map
let map = L.map("map").setView([0, 0], 10); // start zoomed out
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "Real-time device tracker by Divya"
}).addTo(map);

//use location sent from backend to show on the map
const markers = {}; 
const userColors = {};
const availableColors = ["red", "blue", "green", "orange", "gold", "violet", "grey", "black"];

// Colored marker icon generator
function colorIcon(color) {
    return L.icon({
        iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
    });
}

// listen for live location updates
socket.on("receive-live-location", (data)=>{
    const {id, latitude, longitude} = data;
    
    // follow only my own location
    
    // map.setView([latitude, longitude], 16);

    // assign color once per user
    if (!userColors[id]) {
        const color = availableColors[Math.floor(Math.random() * availableColors.length)];
        userColors[id] = color;
    }
    
    // update or add markers
    if (markers[id]) {
        markers[id].setLatLng([latitude, longitude]);
    } else {
        markers[id] = L.marker([latitude, longitude], {
            icon: colorIcon(userColors[id]),
        })
            .addTo(map)
            .bindPopup(`User: ${id}`);
    }

    // center/fit map to all users
    const group = L.featureGroup(Object.values(markers));
    map.fitBounds(group.getBounds(), { padding: [50, 50] });
})

//if disconnected, remove marker
socket.on('user-disconnected', (id)=>{
    if(markers[id]) {
        map.removeLayer(markers[id]);
        delete markers[id];
    }
})

