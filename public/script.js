const socket = io();

const localVideo = document.getElementById("local");
const remoteVideo = document.getElementById("remote");
const msgInput = document.getElementById("msg");
const messages = document.getElementById("messages");

let pc;
let localStream;

async function start() {
  localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  localVideo.srcObject = localStream;

  pc = new RTCPeerConnection();

  localStream.getTracks().forEach(track => pc.addTrack(track, localStream));

  pc.ontrack = e => remoteVideo.srcObject = e.streams[0];

  pc.onicecandidate = e => {
    if (e.candidate) socket.emit("signal", e.candidate);
  };

  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  socket.emit("signal", offer);
}

socket.on("signal", async data => {
  if (data.type === "offer") {
    await pc.setRemoteDescription(data);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit("signal", answer);
  } 
  else if (data.type === "answer") {
    await pc.setRemoteDescription(data);
  } 
  else {
    await pc.addIceCandidate(data);
  }
});

socket.on("chat", msg => {
  messages.innerHTML += `<div>Peer: ${msg}</div>`;
});

function sendMsg() {
  const text = msgInput.value;
  messages.innerHTML += `<div>Me: ${text}</div>`;
  socket.emit("chat", text);
  msgInput.value = "";
}

start();
