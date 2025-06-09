import { logouterror } from "./api.js";

document.addEventListener("DOMContentLoaded", () => { 
    const logoutbtn = document.getElementById("logout-btn");
    if (logoutbtn) {
        logoutbtn.addEventListener("click", logouterror);

        
        console.log("Logout button initialized"); 
    }
});