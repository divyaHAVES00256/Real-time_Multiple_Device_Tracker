const socket = io();
console.log("start of the realtime device tracker socket server");

// setup leaflet map
let map = L.map("map"); // don't set view yet
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "Real-time device tracker by Divya"
}).addTo(map);

let firstLocation = false;
const markers = {}; 

// watch my location
if (navigator.geolocation) {
  navigator.geolocation.watchPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      socket.emit("send-live-location", { latitude, longitude });
    },
    (err) => console.log(err),
    { enableHighAccuracy: true, maximumAge: 0, timeout: 4000 }
  );
}

// listen for live location updates from all users
socket.on("receive-live-location", (data) => {
  const { id, latitude, longitude } = data;

  if (markers[id]) {
    markers[id].setLatLng([latitude, longitude]);
  } else {
    markers[id] = L.marker([latitude, longitude]).addTo(map);
    // Center the map the first time *any* marker is added
    if (!firstLocation) {
      map.setView([latitude, longitude], 15);
      firstLocation = true;
    }
  }

  // Adjust view so all devices are visible
  fitToAllMarkers();
});

// remove disconnected user's marker
socket.on("user-disconnected", (id) => {
  if (markers[id]) {
    map.removeLayer(markers[id]);
    delete markers[id];
    fitToAllMarkers();
  }
});

// helper: fit map to all markers
function fitToAllMarkers() {
  const allMarkers = Object.values(markers);
  if (allMarkers.length > 0) {
    const group = L.featureGroup(allMarkers);
    map.fitBounds(group.getBounds().pad(0.2));
  }
}






// const socket = io(); //connects the browser (client) to your Socket.IO server
// console.log("start of the realtime device tracker socket server");

// if(navigator.geolocation){
//     navigator.geolocation.watchPosition(
//     (pos)=>{
//         const {latitude, longitude} = pos.coords;
    
//         //emit/send to socket backend
//         socket.emit("send-live-location", {latitude, longitude});

//         if (!firstLocation) {
//             map.setView([latitude, longitude], 15); // center only once
//             firstLocation = true;
//         }
//     }, 
//     (err)=>{
//         console.log(err);
//     }, {
//         enableHighAccuracy: true,
//         maximumAge: 0,
//         timeout: 4000, 
//     }
//     );
// }

// // setup leaflet map
// let map = L.map("map").setView([0, 0], 16); // start zoomed out
// L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
//   attribution: "Real-time device tracker by Divya"
// }).addTo(map);

// //use location sent from backend to show on the map
// const markers = {}; 

// // listen for live location updates
// socket.on("receive-live-location", (data)=>{
//     const {id, latitude, longitude} = data;
    
//     // follow only my own location
//     // map.setView([latitude, longitude], 15);

 
//     //update or add markers
//     if (markers[id]) {
//         markers[id].setLatLng([latitude, longitude]);
//     } else {
//         markers[id] = L.marker([latitude, longitude]).addTo(map);
//     }

//     // Only follow *my* location
//     if (id === socket.id) {
//         map.setView([latitude, longitude], 15);
//     }

//     fitToAllMarkers();
// })

// //if disconnected, remove marker
// socket.on('user-disconnected', (id)=>{
//     if(markers[id]) {
//         map.removeLayer(markers[id]);
//         delete markers[id];
//     }
// })

