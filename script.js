const usernameInput = document.getElementById("username");
const profileDiv = document.getElementById("profile");
const reposDiv = document.getElementById("repos");
const loading = document.getElementById("loading");
const errorDiv = document.getElementById("error");

// Enter key support
usernameInput.addEventListener("keypress", function(e) {
  if (e.key === "Enter") {
    getUser();
  }
});

async function getUser() {
  const username = usernameInput.value.trim();

  if (!username) return;

  // Reset UI
  profileDiv.classList.add("hidden");
  reposDiv.classList.add("hidden");
  errorDiv.classList.add("hidden");
  loading.classList.remove("hidden");

  try {
    const userRes = await fetch(`https://api.github.com/users/${username}`);

    if (!userRes.ok) {
      throw new Error("User not found. Check the username and try again.");
    }

    const userData = await userRes.json();

    const repoRes = await fetch(userData.repos_url);
    let reposData = await repoRes.json();

    // Sort repos by stars
    reposData.sort((a, b) => b.stargazers_count - a.stargazers_count);

    displayProfile(userData);
    displayRepos(reposData);

  } catch (error) {
    errorDiv.textContent = error.message;
    errorDiv.classList.remove("hidden");
  } finally {
    loading.classList.add("hidden");
  }
}

function displayProfile(user) {
  profileDiv.innerHTML = `
    <img src="${user.avatar_url}" />
    <h2>${user.name || user.login}</h2>
    <p>${user.bio || "No bio available"}</p>
    <p>Followers: ${user.followers} | Following: ${user.following}</p>
    <p>Public Repos: ${user.public_repos}</p>
    <a href="${user.html_url}" target="_blank">View Profile</a>
  `;

  profileDiv.classList.remove("hidden");
}

function displayRepos(repos) {
  reposDiv.innerHTML = "<h3>Top Repositories</h3>";

  repos.slice(0, 8).forEach(repo => {
    const repoEl = document.createElement("div");
    repoEl.classList.add("repo");

    repoEl.innerHTML = `
      <h4>${repo.name}</h4>
      <p>${repo.description || "No description"}</p>
      <p>⭐ ${repo.stargazers_count} | ${repo.language || "N/A"}</p>
      <a href="${repo.html_url}" target="_blank">View Repo</a>
    `;

    reposDiv.appendChild(repoEl);
  });

  reposDiv.classList.remove("hidden");
}