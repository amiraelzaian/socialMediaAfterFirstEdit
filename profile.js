const mainUrl = "https://tarmeezacademy.com/api/v1";

// ================== Get user ID from URL =========
function getUserIdFromURL() {
  const urlParams = new URLSearchParams(window.location.search);
  const userId = urlParams.get("userId");

  // If no userId in URL, get current logged in user
  if (!userId) {
    const currentUser = getCurrentUser();
    return currentUser ? currentUser.id : null;
  }

  return userId;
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

// ================== Get User Profile =========
async function getUser() {
  const userId = getUserIdFromURL();

  if (!userId) {
    showAlert("User not found!", "danger");
    setTimeout(() => {
      window.location.href = "home.html";
    }, 2000);
    return;
  }
  showLoader(true);
  await axios
    .get(`${mainUrl}/users/${userId}`)
    .then((response) => {
      const user = response.data.data;
      console.log(user);
      document.querySelector(".num-of-posts").innerText = user.posts_count;
      document.querySelector(".num-of-comments").innerText =
        user.comments_count;

      // Handle profile image
      const profileImg =
        user.profile_image && typeof user.profile_image === "string"
          ? user.profile_image
          : "./pics/profileone.jpg";
      document.querySelector(".profile-image").src = profileImg;

      document.querySelector(".fullname").innerText = user.name;
      document.querySelector(".email").innerText =
        user.email || "No email provided";
      document.querySelector(".username").innerText = "@" + user.username;
      document.querySelector(".posts-owner").innerHTML = `${user.name}'s Posts`;
    })
    .catch((error) => {
      console.error("Error fetching user:", error);
      showAlert("Failed to load user profile!", "danger");
    })
    .finally(() => {
      showLoader(false);
    });

  getPostsData(true, userId);
}

getUser();

// ================ renderPosts ======
function renderPosts(reload = true, posts) {
  const postsWrapper = document.querySelector(".profile-posts-wrapper");

  if (reload) {
    postsWrapper.innerHTML = "";
  }

  if (!posts || posts.length === 0) {
    postsWrapper.innerHTML = `
      <div class="card col-12 col-sm-10 col-md-9 mx-auto shadow my-2">
        <div class="card-body text-center">
          <p class="text-muted">No posts yet</p>
        </div>
      </div>
    `;
    return;
  }

  let fragment = document.createDocumentFragment();

  posts.forEach((p) => {
    const profileImage =
      typeof p.author.profile_image === "string"
        ? p.author.profile_image
        : "./pics/profileone.jpg";

    const postImage = typeof p.image === "string" ? p.image : "";
    const title = p.title ? p.title : "unknown";

    let card = document.createElement("div");
    card.className = "card col-12 col-sm-10 col-md-9 mx-auto shadow my-2";

    // Check if this is current user's post
    let currentUser = getCurrentUser();
    let isMyPost = currentUser != null && currentUser.id == p.author.id;

    let dotsDropdown = ``;
    if (isMyPost) {
      dotsDropdown = ` <div class="dropdown">
      <i
        class="bi bi-three-dots-vertical"
        data-bs-toggle="dropdown"
        style="cursor:pointer; font-size:20px;"
      ></i>
      <ul class="dropdown-menu">
      <li id="edit" onclick="editPostClicked('${encodeURIComponent(
        JSON.stringify(p)
      )}')">
      <a class="dropdown-item" href="#">Edit</a>
    </li>

        <li id="del" onclick="deletePostClicked('${encodeURIComponent(
          JSON.stringify(p)
        )}')"><a class="dropdown-item" href="#">Delete</a></li>
      </ul>
</div>`;
    }

    card.innerHTML = `
  <div class="card-header d-flex justify-content-between align-items-center">
    <div>
      <img
        style="width: 40px; height: 40px"
        src="${profileImage}"
        alt="profile"
        loading="lazy"
        class="rounded-circle border border-2"
      />
      <b>${p.author.username}</b>
    </div>

   ${dotsDropdown}

  </div>

  <div class="card-body">
    ${
      postImage
        ? `
          <img
            style="height: 400px; object-fit: cover"
            src="${postImage}"
            alt=""
            loading="lazy"
            class="w-100 rounded-3"
          />
        `
        : ""
    }

    <p class="mt-1" style="color: rgb(190, 189, 189)">
      ${p.created_at}
    </p>

    ${title ? `<h5 class="card-title">${title}</h5>` : ""}
    <p class="card-text">${p.body}</p>
    <hr />

    <div>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        fill="currentColor"
        class="bi bi-pen"
        viewBox="0 0 16 16"
      >
        <path
          d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z"
        />
      </svg>
      <span>(${p.comments_count}) Comments</span>
    </div>
  </div>
`;

    const cardBody = card.querySelector(".card-body");
    cardBody.style.cursor = "pointer";
    cardBody.addEventListener("click", () => {
      window.location.href = `postDetails.html?postId=${p.id}`;
    });

    fragment.appendChild(card);
  });

  postsWrapper.appendChild(fragment);
}

// ================= getPostsData ==========
async function getPostsData(reload = true, userId) {
  showLoader(true);
  await axios
    .get(`${mainUrl}/users/${userId}/posts`)
    .then((response) => {
      const posts = response.data.data;

      console.log("Posts:", posts);
      console.log("Number of posts:", posts.length);

      renderPosts(reload, posts);
    })
    .catch((error) => {
      console.error("Error fetching posts:", error);
      showAlert("Failed to load posts!", "danger");
    })
    .finally(() => {
      showLoader(false);
    });
}
