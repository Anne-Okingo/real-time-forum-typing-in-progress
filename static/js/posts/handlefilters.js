

function getFilteredPosts(posts, filterType) {
  const loggedInUser = getUserData().username;
  if (!posts || !posts.length) return [];

  switch (filterType) {
    case "all":
      return posts;
    case "created":
      return posts.filter((post) => post.username === loggedInUser);
    case "liked":
      return posts.filter((post) => post.is_liked);
    default:
      if (filterType.startsWith("category-")) {
        const categoryName = filterType.replace("category-", "");
        return posts.filter((post) =>
          post.categories.some(
            (category) =>
              category.name.toLowerCase() === categoryName.toLowerCase()
          )
        );
      }
      return posts;
  }
}

export function setupSidebarEventListener(leftSidebar, posts, mainContent) {
  leftSidebar.addEventListener("click", (e) => {
    if (e.target.classList.contains("filter-link")) {
      e.preventDefault();
      const allFilters = document.querySelectorAll(".filter-link");
      allFilters.forEach((filter) => filter.classList.remove("active"));

      // Add active class to clicked filter
      e.target.classList.add("active");

      // Get the new filter parameter
      const newFilter = e.target.dataset.filter;
      console.log(newFilter);
      handleFilterChange(newFilter, posts, mainContent);
    }
  });
}