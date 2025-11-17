// ==================== Bootstrap Alert Function ====================
function showAlert(message, type = "success") {
  const alertContainer = document.getElementById("alertContainer");

  const alertDiv = document.createElement("div");
  alertDiv.className = `alert alert-${type} alert-dismissible fade show col-12 col-sm-10 col-md-9 mx-auto`;
  alertDiv.role = "alert";
  alertDiv.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  `;

  alertContainer.appendChild(alertDiv);

  setTimeout(() => {
    alertDiv.classList.remove("show");
    setTimeout(() => alertDiv.remove(), 150);
  }, 5000);
}

// ==================== Modal Functions ====================
function showLoginModal() {
  const modalElement = document.getElementById("loginModal");
  const modal = new bootstrap.Modal(modalElement);
  modal.show();
}

async function showNewPostModal() {
  // تأكد من تحميل المودال أولاً
  await ensureModalExists();

  document.querySelector(".post-modal-title").innerHTML = "New Post";
  document.getElementById("submit-btn").innerHTML = "Post Now";
  document.getElementById("post-id-input").value = "";
  document.getElementById("post-body").value = "";
  document.getElementById("post-title").value = "";
  document.getElementById("post-image").value = "";

  let postModal = new bootstrap.Modal(
    document.getElementById("newPostModal"),
    {}
  );
  postModal.toggle();
}

function hideNewPostModal() {
  const modalElement = document.getElementById("newPostModal");
  const modal = bootstrap.Modal.getInstance(modalElement);

  if (modal) {
    modal.hide();
  }
}

function showRegisterModal() {
  const modalElement = document.getElementById("registerModal");
  const modal = new bootstrap.Modal(modalElement);
  modal.show();
}

function hideLoginModal() {
  const modalElement = document.getElementById("loginModal");
  const modal = bootstrap.Modal.getInstance(modalElement);
  if (modal) {
    modal.hide();
  }

  setTimeout(() => {
    document.body.classList.remove("modal-open");
    const backdrop = document.querySelector(".modal-backdrop");
    if (backdrop) {
      backdrop.remove();
    }
  }, 200);
}

function hideRegisterModal() {
  const modalElement = document.getElementById("registerModal");
  const modal = bootstrap.Modal.getInstance(modalElement);
  if (modal) {
    modal.hide();
  }

  setTimeout(() => {
    document.body.classList.remove("modal-open");
    const backdrop = document.querySelector(".modal-backdrop");
    if (backdrop) {
      backdrop.remove();
    }
  }, 200);
}

// ==================== Update UI After Login ====================
function updateUIAfterLogin(user) {
  const loginBtn = document.getElementById("loginBtn");
  const registerBtn = document.getElementById("registerBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  if (loginBtn) loginBtn.classList.add("d-none");
  if (registerBtn) registerBtn.classList.add("d-none");
  if (logoutBtn) logoutBtn.classList.remove("d-none");

  const addBtn = document.getElementById("add-btn");
  if (addBtn) {
    addBtn.classList.remove("d-none");
  }

  const loggedOutDiv = document.querySelector(".logged-out-div");
  if (loggedOutDiv) {
    loggedOutDiv.classList.remove("d-none");
    loggedOutDiv.classList.add("d-flex");
  }

  const userName = document.querySelector(".user-name");
  if (userName) {
    userName.textContent = user.username;
  }

  const userImage = document.querySelector(".user-img");
  if (userImage) {
    if (user.profile_image && typeof user.profile_image === "string") {
      userImage.src = user.profile_image;
    } else if (user.image && typeof user.image === "string") {
      userImage.src = user.image;
    } else {
      userImage.src = "./pics/profileone.jpg";
    }
  }

  const commentInputGroup = document.querySelector(".input-group");
  if (commentInputGroup) {
    commentInputGroup.classList.remove("d-none");
  }
}

// ==================== Login ====================

async function Login(e) {
  e.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  showLoader(true);
  await axios
    .post(`${mainUrl}/login`, {
      username: username,
      password: password,
    })
    .then((response) => {
      console.log(response.data);
      console.log("logged in");

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      hideLoginModal();
      document.getElementById("loginForm").reset();

      updateUIAfterLogin(response.data.user);

      showAlert(
        "Logged in successfully! Welcome back, " +
          response.data.user.username +
          "!",
        "success"
      );
    })
    .catch((err) => {
      console.error("Login failed:", err.response?.data || err.message);
      showAlert(
        "Login failed! Please check your username and password.",
        "danger"
      );
    })
    .finally(() => {
      showLoader(false);
    });
}

// ==================== Register ====================

async function Register(e) {
  e.preventDefault();

  const name = document.getElementById("register-name").value.trim();
  const username = document.getElementById("register-username").value.trim();
  const password = document.getElementById("register-password").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const imageFile = document.getElementById("register-image").files[0];

  const formData = new FormData();
  formData.append("name", name);
  formData.append("username", username);
  formData.append("password", password);
  formData.append("email", email);

  if (imageFile) {
    formData.append("image", imageFile);
  }
  showLoader(true);
  await axios
    .post(`${mainUrl}/register`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((response) => {
      console.log(response.data);
      console.log("registered");

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      hideRegisterModal();
      document.getElementById("registerForm").reset();

      updateUIAfterLogin(response.data.user);

      showAlert(
        "Account created successfully! Welcome, " +
          response.data.user.username +
          "!",
        "success"
      );
    })
    .catch((err) => {
      console.error("Register failed:", err.response?.data || err.message);

      if (err.response?.data?.errors) {
        const errors = err.response.data.errors;
        let errorMessages = [];

        for (let field in errors) {
          errorMessages.push(
            "<strong>" + field + ":</strong> " + errors[field].join(", ")
          );
        }

        showAlert(
          "Registration failed!<br>" + errorMessages.join("<br>"),
          "danger"
        );
      } else {
        showAlert(
          "Registration failed! Please check your information and try again.",
          "danger"
        );
      }
    })
    .finally(() => {
      showLoader(false);
    });
}

// ==================== Logout ====================

function Logout() {
  const userData = JSON.parse(localStorage.getItem("user"));
  const username = userData ? userData.username : "User";

  localStorage.removeItem("token");
  localStorage.removeItem("user");

  document.getElementById("loginBtn").classList.remove("d-none");
  document.getElementById("registerBtn").classList.remove("d-none");
  document.getElementById("logoutBtn").classList.add("d-none");

  const addBtn = document.getElementById("add-btn");
  if (addBtn) {
    addBtn.classList.add("d-none");
  }

  document.querySelector(".logged-out-div").classList.add("d-none");
  document.querySelector(".logged-out-div").classList.remove("d-flex");

  const commentInputGroup = document.querySelector(".input-group");
  if (commentInputGroup) {
    commentInputGroup.classList.add("d-none");
  }

  showAlert("Goodbye, " + username + "! See you soon.", "info");
}

// ==================== Check Login Status ====================
function checkLoginStatus() {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");
  console.log(token);
  if (token && user) {
    const userData = JSON.parse(user);
    updateUIAfterLogin(userData);
  } else {
    const addBtn = document.getElementById("add-btn");
    if (addBtn) {
      addBtn.classList.add("d-none");
    }

    const commentInputGroup = document.querySelector(".input-group");
    if (commentInputGroup) {
      commentInputGroup.classList.add("d-none");
    }
  }
}

// ==================== Add new post ====================
async function addNewPost(e) {
  e.preventDefault();

  let postId = document.getElementById("post-id-input").value;
  let isCreate = postId == null || postId == "";

  const postTitle = document.getElementById("post-title").value.trim();
  const postBody = document.getElementById("post-body").value.trim();
  const image = document.getElementById("post-image").files[0];

  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("title", postTitle);
  formData.append("body", postBody);
  if (image) formData.append("image", image);

  let URL = ``;
  if (isCreate) {
    URL = `${mainUrl}/posts`;
  } else {
    URL = `${mainUrl}/posts/${postId}`;
    formData.append("_method", "put");
  }
  showLoader(true);
  await axios
    .post(`${URL}`, formData, {
      headers: {
        authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    })
    .then((response) => {
      console.log(response.data);
      console.log("created post successfully");

      hideNewPostModal();

      document.getElementById("newPostForm").reset();
      document.getElementById("post-id-input").value = "";

      if (isCreate) showAlert("Post is created successfully!", "success");
      else showAlert("Post is updated successfully!", "success");

      // Reload posts based on current page
      if (typeof getPostsData === "function") {
        const userId = getUserIdFromURL ? getUserIdFromURL() : null;
        if (userId) {
          getPostsData(true, userId);
        } else {
          getPostsData(true, 1);
        }
      }
    })
    .catch((err) => {
      console.error("Failed:", err.response?.data || err.message);
      if (isCreate) showAlert("Failed to create post!", "danger");
      else showAlert("Failed to update post!", "danger");
    })
    .finally(() => {
      showLoader(false);
    });
}

// ==================== Ensure Modal Exists ====================
async function ensureModalExists() {
  // لو المودال مش موجود، حمّله
  if (!document.getElementById("newPostModal")) {
    await fetchAddNewPostModal();
    // استنى شوية عشان الـ DOM يتحدث
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
}

// ==================== Update the post ==============
async function editPostClicked(postObj) {
  let post = JSON.parse(decodeURIComponent(postObj));
  console.log("Editing post:", post);

  // تأكد من تحميل المودال أولاً
  await ensureModalExists();

  // املأ البيانات
  document.querySelector(".post-modal-title").innerHTML = "Edit Post";
  document.getElementById("submit-btn").innerHTML = "Update";
  document.getElementById("post-body").value = post.body;
  document.getElementById("post-title").value = post.title || "";
  document.getElementById("post-id-input").value = post.id;

  let postModal = new bootstrap.Modal(
    document.getElementById("newPostModal"),
    {}
  );
  postModal.toggle();
}

// ==================== delete button click ===========
async function deletePostClicked(postObj) {
  let post = JSON.parse(decodeURIComponent(postObj));
  console.log(post);

  document.getElementById("del-post-id-input").value = post.id;
  let postModal = new bootstrap.Modal(
    document.getElementById("confirmDeletePostModal"),
    {}
  );
  postModal.toggle();
}

// ==================== Confirm Delete function ========
async function ConfirmDeletePost(e) {
  e.preventDefault();

  let postId = document.getElementById("del-post-id-input").value;
  const token = localStorage.getItem("token");

  await axios
    .delete(`${mainUrl}/posts/${postId}`, {
      headers: {
        authorization: `Bearer ${token}`,
      },
    })
    .then((response) => {
      console.log(response.data);

      showAlert("Post has been deleted successfully", "success");

      // Reload posts based on current page
      if (typeof getPostsData === "function") {
        // Check if we're on profile page or home page
        const userId = getUserIdFromURL ? getUserIdFromURL() : null;
        if (userId) {
          getPostsData(true, userId);
        } else {
          getPostsData(true, 1);
        }
      }
    })
    .catch((err) => {
      console.error("Deletion failed:", err.message);
      showAlert("failed to delete!", "danger");
    });

  let postModal = bootstrap.Modal.getInstance(
    document.getElementById("confirmDeletePostModal")
  );
  postModal.hide();
}

// ================== get current user =========
function getCurrentUser() {
  let user = null;
  const storageUser = localStorage.getItem("user");
  if (storageUser != null) {
    user = JSON.parse(storageUser);
  }
  return user;
}

// ================== Get user ID from URL (for profile page) =========
function getUserIdFromURL() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get("userId");
}

// function to handle profile click
function profileClicked() {
  let user = getCurrentUser();
  if (!user) {
    showAlert("Please login to view your profile", "warning");
    return;
  }
  window.location.href = `profile.html?userId=${user.id}`;
}

// --- handle the loader ---
function showLoader(show = true) {
  if (show) {
    document.getElementById("loader-spinner").style.visibility = "visible";
  } else {
    document.getElementById("loader-spinner").style.visibility = "hidden";
  }
}

// Initialize on page load
checkLoginStatus();

// button scroll to top
document.getElementById("scrol-to-top")?.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Show or hide the scroll to top button based on scroll position
window.addEventListener("scroll", function () {
  const scrollToTopBtn = document.getElementById("scrol-to-top");
  if (window.scrollY > 300) {
    scrollToTopBtn.style.display = "block";
  } else {
    scrollToTopBtn.style.display = "none";
  }
});

// ==================== fetch nav bar ====================
async function fetchNavBar() {
  const response = await fetch("Components/nav.html");
  const data = await response.text();
  document.querySelector(".nav-bar").innerHTML = data;
}

function updateUIAfterReload() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (token && user) {
    updateUIAfterLogin(user);
  }
}

// ================= fetch logout ==================
document.addEventListener("DOMContentLoaded", async () => {
  await fetchNavBar();
  updateUIAfterReload();
  document.getElementById("logoutBtn")?.addEventListener("click", function () {
    Logout();
  });
  console.log("Nav bar loaded");
});

//============= fetch login modal ==================
async function fetchLoginModal() {
  const response = await fetch("Components/LoginModal.html");
  const data = await response.text();
  document.body.insertAdjacentHTML("afterbegin", data);
  document
    .getElementById("loginForm")
    ?.addEventListener("submit", function (e) {
      Login(e);
    });
}
document.addEventListener("DOMContentLoaded", async () => {
  await fetchLoginModal();
});

// ============= fetch register modal ==================
async function fetchRegisterModal() {
  const response = await fetch("Components/RegisterModal.html");
  const data = await response.text();
  document.body.insertAdjacentHTML("afterbegin", data);
  document
    .getElementById("registerForm")
    ?.addEventListener("submit", function (e) {
      Register(e);
    });
}
document.addEventListener("DOMContentLoaded", async () => {
  await fetchRegisterModal();
});

// ============= fetch add new post modal ==================
async function fetchAddNewPostModal() {
  if (document.getElementById("newPostModal")) {
    return;
  }

  const response = await fetch("Components/AddPost.html");
  const data = await response.text();
  document.body.insertAdjacentHTML("afterbegin", data);

  const form = document.getElementById("newPostForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      addNewPost(e);
    });
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  await fetchAddNewPostModal();
});

// ============= fetch confirm delete post modal =============
async function fetchConfirmDeletePostModal() {
  const response = await fetch("Components/DeleteModal.html");
  const data = await response.text();
  document.body.insertAdjacentHTML("afterbegin", data);
}
document.addEventListener("DOMContentLoaded", async () => {
  await fetchConfirmDeletePostModal();
});

//================== fetch the alert html ==================
async function fetchAlertHTML() {
  const response = await fetch("Components/alert.html");
  const data = await response.text();
  document.body.insertAdjacentHTML("beforeend", data);
}
document.addEventListener("DOMContentLoaded", async () => {
  await fetchAlertHTML();
});

//
// ==================== Dark Mode ====================
function toggleDarkMode() {
  const html = document.documentElement;
  const currentTheme = html.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  html.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);

  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  const themeIcon = document.getElementById("themeIcon");
  if (themeIcon) {
    themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  }
}

function initDarkMode() {
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);
}

initDarkMode();

const navbarObserver = new MutationObserver(() => {
  const themeIcon = document.getElementById("themeIcon");
  if (themeIcon) {
    const savedTheme = localStorage.getItem("theme") || "light";
    updateThemeIcon(savedTheme);
    navbarObserver.disconnect();
  }
});

navbarObserver.observe(document.body, { childList: true, subtree: true });
