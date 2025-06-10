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