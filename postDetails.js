const mainUrl = "https://tarmeezacademy.com/api/v1";

// ==================== Get Post ID from URL ====================
function getPostId() {
  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get("postId");
  console.log("Getting postId from URL:", postId);
  return postId;
}

// ==================== Get Post Details ====================
async function getPostDetails() {
  const postId = getPostId();

  if (!postId) {
    console.error("Post ID not found in URL");
    showAlert("Post ID not found!", "danger");
    return;
  }
  showLoader(true);
  await axios
    .get(`${mainUrl}/posts/${postId}`)
    .then((response) => {
      const post = response.data.data;
      console.log("Post details:", post);
      renderPostDetails(post);
      renderComments(post.comments);
    })
    .catch((error) => {
      console.error("Error fetching post details:", error);
      showAlert("Failed to load post details!", "danger");
    })
    .finally(() => {
      showLoader(false);
    });
}

// ==================== Render Post Details ====================
function renderPostDetails(post) {
  const postDetailsWrapper = document.querySelector(".post-details-wrapper");

  const profileImage =
    typeof post.author.profile_image === "string"
      ? post.author.profile_image
      : "./pics/profileone.jpg";

  const postImage = typeof post.image === "string" ? post.image : "";
  const title = post.title ? post.title : "Unknown";

  postDetailsWrapper.innerHTML = `
    <div class="card col-12 col-sm-10 col-md-9 mx-auto shadow my-2">
      <div class="card-header d-flex justify-content-between align-items-center">
       <div onclick="userClicked('${post.author.id}')" style="cursor:pointer;">
            <img
              style="width: 40px; height: 40px"
              src="${profileImage}"
              alt="profile"
              class="rounded-circle border border-2"
            />
            <b>${post.author.username}</b>
        </div>
      </div>
      <div class="card-body">
        ${
          postImage
            ? `
          <img
            style="height: 400px; object-fit: cover"
            src="${postImage}"
            alt=""
            class="w-100 rounded-3"
          />
        `
            : ""
        }
        <p class="mt-1" style="color: rgb(190, 189, 189)">${post.created_at}</p>
        ${title ? `<h5 class="card-title">${title}</h5>` : ""}
        <p class="card-text">${post.body}</p>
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
          <span>(${post.comments_count}) Comments</span>
        </div>
      </div>
    </div>
  `;
}

// ==================== Render Comments ====================
function renderComments(comments) {
  const commentsContainer = document.getElementById("comments-container");

  if (!comments || comments.length === 0) {
    commentsContainer.innerHTML = `
      <p class="text-muted">No comments yet. Be the first to comment!</p>
    `;
    return;
  }

  commentsContainer.innerHTML = "";

  comments.forEach((comment) => {
    const profileImage =
      typeof comment.author.profile_image === "string"
        ? comment.author.profile_image
        : "./pics/profileone.jpg";

    const commentDiv = document.createElement("div");
    commentDiv.className = "d-flex gap-2 mb-3 p-2 border-bottom";
    commentDiv.innerHTML = `
      <img
        style="width: 40px; height: 40px"
        src="${profileImage}"
        alt="profile"
        class="rounded-circle border border-2"
      />
      <div class="flex-grow-1">
        <div class="d-flex justify-content-between">
          <b>${comment.author.username}</b>
        </div>
        <p class="mb-0">${comment.body}</p>
      </div>
    `;

    commentsContainer.appendChild(commentDiv);
  });
}

// ==================== Add New Comment ====================
function addNewComment() {
  let commentBody = document.getElementById("comment-input").value;
  let postId = getPostId();

  const token = localStorage.getItem("token");
  if (!token) {
    showAlert("Please login to add a comment", "warning");
    showLoginModal();
    return;
  }

  if (!commentBody.trim()) {
    showAlert("Please write a comment", "warning");
    return;
  }

  axios
    .post(
      `${mainUrl}/posts/${postId}/comments`,
      {
        body: commentBody,
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
        },
      }
    )
    .then((res) => {
      console.log(res.data);
      showAlert("Comment added successfully", "success");
      document.getElementById("comment-input").value = "";
      getPostDetails();
    })
    .catch((err) => {
      console.error("Failed to add comment:", err);
      showAlert("Failed to add comment", "danger");
    });
}

// ==================== Initialize ====================
getPostDetails();
