import { logouterr } from "./api.js";

document.addEventListener("DOMContentLoaded", () => { 
    const logoutbtn = document.getElementById("logout-btn");
    if (logoutbtn) {
        logoutbtn.addEventListener("click", logouterr);

        
        console.log("Logout button initialized"); 
    }
});