
const SUPABASE_URL = "https://anfaapdtnvfqsegwdaqw.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFuZmFhcGR0bnZmcXNlZ3dkYXF3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQxMTgwMjEsImV4cCI6MjA2OTY5NDAyMX0.WviGvLUCAFiDNI8fJd9jyMyUqoBXYD2ZEIjPMdh6Ruk";
const client = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let isAdmin = false;

async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) return alert("Login error: " + error.message);
  isAdmin = password === "admin123";
  alert("Logged in!");
  loadData();
  toggleControls(true);
}

async function signup() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const { data, error } = await client.auth.signUp({ email, password });
  if (error) return alert("Signup error: " + error.message);
  alert("Signed up!");
}

async function logout() {
  await client.auth.signOut();
  toggleControls(false);
  document.getElementById("notes").innerHTML = "";
  document.getElementById("videos").innerHTML = "";
}

function toggleControls(loggedIn) {
  const show = loggedIn && isAdmin;
  document.getElementById("note-form").style.display = show ? "block" : "none";
  document.getElementById("video-form").style.display = show ? "block" : "none";
  document.querySelectorAll(".delete-btn").forEach(btn => btn.style.display = show ? "inline" : "none");
}

async function loadData() {
  const { data: notes } = await client.from("notes").select("*").order("id", { ascending: false });
  const { data: videos } = await client.from("videos").select("*").order("id", { ascending: false });

  const notesDiv = document.getElementById("notes");
  const videosDiv = document.getElementById("videos");

  notesDiv.innerHTML = "";
  videosDiv.innerHTML = "";

  notes.forEach(note => {
    const el = document.createElement("div");
    el.innerHTML = `<h3>${note.title}</h3><p>${note.subject}</p><p>${note.content}</p>` +
      (isAdmin ? `<button class="delete-btn" onclick="deleteNote(${note.id})">Delete</button>` : "");
    notesDiv.appendChild(el);
  });

  videos.forEach(video => {
    const el = document.createElement("div");
    el.innerHTML = `<h3>${video.title}</h3><p>${video.subject}</p><a href="${video.url}" target="_blank">Watch</a>` +
      (isAdmin ? `<button class="delete-btn" onclick="deleteVideo(${video.id})">Delete</button>` : "");
    videosDiv.appendChild(el);
  });

  toggleControls(true);
}

async function addNote() {
  const title = document.getElementById("note-title").value;
  const subject = document.getElementById("note-subject").value;
  const content = document.getElementById("note-content").value;
  const { error } = await client.from("notes").insert([{ title, subject, content }]);
  if (error) return alert("Error adding note");
  loadData();
}

async function deleteNote(id) {
  const { error } = await client.from("notes").delete().eq("id", id);
  if (error) return alert("Error deleting note");
  loadData();
}

async function addVideo() {
  const title = document.getElementById("video-title").value;
  const subject = document.getElementById("video-subject").value;
  const url = document.getElementById("video-url").value;
  const duration = document.getElementById("video-duration").value;
  const { error } = await client.from("videos").insert([{ title, subject, url, duration }]);
  if (error) return alert("Error adding video");
  loadData();
}

async function deleteVideo(id) {
  const { error } = await client.from("videos").delete().eq("id", id);
  if (error) return alert("Error deleting video");
  loadData();
}

window.onload = async () => {
  const { data: { session } } = await client.auth.getSession();
  if (session) {
    isAdmin = session.user && session.user.email && session.user.email === "admin@example.com"; // fallback check
    toggleControls(true);
    loadData();
  }
};
