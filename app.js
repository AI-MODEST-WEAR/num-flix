// ===================================
// NUM FLIX - Movie Website
// ===================================

const movieGrid = document.getElementById("movieGrid");
const movieCount = document.getElementById("movieCount");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const emptyMessage = document.getElementById("emptyMessage");

const adminModal = document.getElementById("adminModal");
const playerModal = document.getElementById("playerModal");

const movieForm = document.getElementById("movieForm");
const moviePlayer = document.getElementById("moviePlayer");


// ===================================
// SAMPLE MOVIES
// Replace these with authorised movies
// ===================================

const defaultMovies = [
  {
    id: 1,
    title: "The Adventure",
    category: "Action",
    year: 2025,
    poster: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600",
    video: "",
    description: "An exciting adventure movie."
  },
  {
    id: 2,
    title: "The Journey",
    category: "Drama",
    year: 2024,
    poster: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600",
    video: "",
    description: "A story about life and determination."
  },
  {
    id: 3,
    title: "Love Story",
    category: "Romance",
    year: 2025,
    poster: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600",
    video: "",
    description: "A romantic movie."
  },
  {
    id: 4,
    title: "The Mystery",
    category: "Other",
    year: 2023,
    poster: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=600",
    video: "",
    description: "A mysterious story."
  }
];


// ===================================
// LOAD MOVIES
// ===================================

function getMovies() {
  const saved = localStorage.getItem("numFlixMovies");

  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error("Could not load saved movies:", error);
    }
  }

  return defaultMovies;
}

let movies = getMovies();

function saveMovies() {
  localStorage.setItem("numFlixMovies", JSON.stringify(movies));
}


// ===================================
// DISPLAY MOVIES
// ===================================

function displayMovies(list = movies) {
  movieGrid.innerHTML = "";

  movieCount.textContent =
    list.length + (list.length === 1 ? " Movie" : " Movies");

  emptyMessage.style.display =
    list.length === 0 ? "block" : "none";

  list.forEach(movie => {
    const card = document.createElement("article");
    card.className = "movie-card";

    const image = document.createElement("img");
    image.src = movie.poster || "";
    image.alt = movie.title;
    image.loading = "lazy";

    image.onerror = function () {
      this.src =
        "https://placehold.co/600x800/151515/d5ad62?text=NUM+FLIX";
    };

    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const details = document.createElement("p");
    details.textContent =
      `${movie.category} • ${movie.year || "Year unknown"}`;

    const actions = document.createElement("div");
    actions.className = "movie-actions";

    const watchButton = document.createElement("button");
    watchButton.className = "watch-btn";
    watchButton.textContent = "Watch";
    watchButton.addEventListener("click", () => openPlayer(movie.id));

    actions.appendChild(watchButton);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      deleteMovie(movie.id);
    });

    actions.appendChild(deleteButton);

    info.appendChild(title);
    info.appendChild(details);
    info.appendChild(actions);

    card.appendChild(image);
    card.appendChild(info);

    movieGrid.appendChild(card);
  });
}


// ===================================
// SEARCH MOVIES
// ===================================

function filterMovies() {
  const searchText = searchInput.value.toLowerCase().trim();
  const selectedCategory = categoryFilter.value;

  const filtered = movies.filter(movie => {
    const matchesTitle =
      movie.title.toLowerCase().includes(searchText);

    const matchesCategory =
      selectedCategory === "All" ||
      movie.category === selectedCategory;

    return matchesTitle && matchesCategory;
  });

  displayMovies(filtered);
}

searchInput.addEventListener("input", filterMovies);
categoryFilter.addEventListener("change", filterMovies);


// ===================================
// ADMIN PANEL
// ===================================

document.getElementById("adminOpen").addEventListener("click", () => {
  adminModal.classList.add("show");
});

document.getElementById("adminClose").addEventListener("click", () => {
  adminModal.classList.remove("show");
});


// ===================================
// ADD MOVIE
// ===================================

movieForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = document.getElementById("movieTitle").value.trim();
  const category = document.getElementById("movieCategory").value;
  const year = document.getElementById("movieYear").value;
  const poster = document.getElementById("moviePoster").value.trim();
  const video = document.getElementById("movieVideo").value.trim();
  const description =
    document.getElementById("movieDescription").value.trim();

  if (!title || !video) {
    alert("Please enter the movie title and video URL.");
    return;
  }

  const newMovie = {
    id: Date.now(),
    title,
    category,
    year,
    poster,
    video,
    description
  };

  movies.unshift(newMovie);

  try {
    saveMovies();
  } catch (error) {
    movies.shift();
    alert("Could not save this movie. Browser storage may be full.");
    return;
  }

  displayMovies();
  movieForm.reset();
  adminModal.classList.remove("show");

  alert("Movie added successfully!");
});


// ===================================
// DELETE MOVIE
// ===================================

function deleteMovie(id) {
  const confirmDelete = confirm(
    "Are you sure you want to delete this movie?"
  );

  if (!confirmDelete) return;

  movies = movies.filter(movie => movie.id !== id);

  saveMovies();
  filterMovies();
}


// ===================================
// PLAY MOVIE
// ===================================

function openPlayer(id) {
  const movie = movies.find(item => item.id === id);

  if (!movie) return;

  if (!movie.video) {
    alert("A video has not been added to this movie yet.");
    return;
  }

  document.getElementById("playerTitle").textContent = movie.title;

  document.getElementById("playerDescription").textContent =
    movie.description || "";

  moviePlayer.src = movie.video;

  playerModal.classList.add("show");

  moviePlayer.play().catch(() => {
    // The visitor can press Play manually.
  });
}


// ===================================
// CLOSE VIDEO PLAYER
// ===================================

document.getElementById("playerClose").addEventListener("click", closePlayer);

function closePlayer() {
  moviePlayer.pause();
  moviePlayer.removeAttribute("src");
  moviePlayer.load();

  playerModal.classList.remove("show");
}


// ===================================
// CLOSE MODALS WHEN OUTSIDE IS CLICKED
// ===================================

window.addEventListener("click", function (event) {
  if (event.target === adminModal) {
    adminModal.classList.remove("show");
  }

  if (event.target === playerModal) {
    closePlayer();
  }
});


// ===================================
// CURRENT YEAR
// ===================================

document.getElementById("year").textContent =
  new Date().getFullYear();


// ===================================
// START WEBSITE
// ===================================

displayMovies();

console.log("NUM FLIX website is ready!");
