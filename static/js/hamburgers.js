// Event delegation for hamburger buttons
document.body.addEventListener('click', (e) => {
  if (e.target.id === 'left-hamburger') {
    document.querySelector('.sidebar-left').classList.add('active');
    document.querySelector('.sidebar-overlay').classList.add('active');
    document.getElementById('right-hamburger').style.display = 'none';
  } else if (e.target.id === 'right-hamburger') {
    document.querySelector('.sidebar-right').classList.add('active');
    document.querySelector('.sidebar-overlay').classList.add('active');
    document.getElementById('left-hamburger').style.display = 'none';
  } else if (e.target.classList.contains('sidebar-close') || e.target.classList.contains('sidebar-overlay')) {
    closeSidebars();
  }
});

// Close sidebars function remains the same
function closeSidebars() {
  document.querySelectorAll('.sidebar-left, .sidebar-right').forEach(sidebar => {
    sidebar.classList.remove('active');
  });
  document.querySelector('.sidebar-overlay').classList.remove('active');
  document.getElementById('right-hamburger').style.display = 'block';
  document.getElementById('left-hamburger').style.display = 'block';
}

// ESC key listener remains the same
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSidebars();
});