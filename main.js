const mainUrl = "https://tarmeezacademy.com/api/v1";

// ============= Pagination Variables ====================
let currentPage = 1;
let lastPage = 1;
let isLoading = false;

// ============= Caching Variables ====================
const CACHE_DURATION = 5 * 60 * 1000;

// ============= Scroll Event for Load More ====================
window.addEventListener("scroll", function () {
  const endOfPage =
    window.innerHeight + window.scrollY >= document.body.offsetHeight - 100;

  if (endOfPage && !isLoading) {
    loadMore();
  }
});

function loadMore() {
  if (currentPage >= lastPage) {
    console.log("No more posts to load");
    return;
  }

  currentPage++;
  getPostsData(false, currentPage);
}

// ================== Navigate to user profile =========
function userClicked(userId) {
  window.location.href = `profile.html?userId=${userId}`;
}

// ==================== Get Posts with Caching ====================
async function getPostsData(reload = true, page = 1) {
  const cacheKey = `posts_page_${page}`;

  // ---- Check cache ----
  if (!reload) {
    const cachedString = localStorage.getItem(cacheKey);

    if (cachedString) {
      const cached = JSON.parse(cachedString); // this  is parsing

      // Check if cache still valid
      if (Date.now() < cached.expire) {
        console.log("Loading from LOCAL STORAGE:", cacheKey);

        // Update pagination
        lastPage = cached.meta.last_page;
        currentPage = cached.meta.current_page;

        renderPosts(reload, cached.data);
        return;
      } else {
        console.log("Cache expired. Removing:", cacheKey);
        localStorage.removeItem(cacheKey);
      }
    }
  }

  // ---- Load from API ----
  showLoader(true);
  isLoading = true;

  await axios
    .get(`${mainUrl}/posts?limit=20&page=${page}`)
    .then((response) => {
      const posts = response.data.data;
      const meta = response.data.meta;

      // Save to LOCAL STORAGE cache
      localStorage.setItem(
        cacheKey,
        JSON.stringify({
          data: posts,
          meta: meta,
          expire: Date.now() + CACHE_DURATION,
        })
      );

      console.log("Loading from API:", cacheKey);

      lastPage = meta.last_page;
      currentPage = meta.current_page;

      renderPosts(reload, posts);
    })
    .catch((error) => {
      console.error("Error fetching posts:", error);
      showAlert("Failed to load posts!", "danger");
    })
    .finally(() => {
      isLoading = false;
      showLoader(false);
    });
}

// ==================== Render Posts ====================
function renderPosts(reload, posts) {
  const postsWrapper = document.querySelector(".posts-wrapper");

  if (reload) {
    postsWrapper.innerHTML = "";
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

    // handle if it my post or not
    let user = getCurrentUser();
    let isUserPost = user != null && user.id == p.author.id;
    let dotsDropdown = ``;
    if (isUserPost) {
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
    <div onclick="userClicked('${p.author.id}')" style="cursor:pointer;">
      <img
        style="width: 40px; height: 40px"
        src="${profileImage}"
        alt="profile"
        class="rounded-circle border border-2"
        loading="lazy"
        onerror="this.src='./pics/profileone.jpg'"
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
            alt="Post image"
            class="w-100 rounded-3"
            loading="lazy"
            onerror="this.style.display='none'"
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
      console.log("Navigating to post:", p.id);
      window.location.href = `postDetails.html?postId=${p.id}`;
    });

    fragment.appendChild(card);
  });

  postsWrapper.appendChild(fragment);
}

// ==================== Initialize ====================
getPostsData();
checkLoginStatus();
