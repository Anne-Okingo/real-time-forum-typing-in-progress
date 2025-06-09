export function validateUsername(username) {
  // Check if username is empty or just whitespace
  if (!username || username.trim() === "") {
    return "Username cannot be empty";
  }

  const trimmed = username.trim();

  // Length constraints
  if (trimmed.length < 3) {
    console.log("Error1");
    return "Username must be at least 3 characters long";
  }
  if (trimmed.length > 30) {
    console.log("Error2");
    return "Username must be no more than 30 characters long";
  }

  // Ensure it starts with a letter
  if (!/^[a-zA-Z]/.test(trimmed)) {
    console.log("Error3");
    return "Username must start with a letter";
  }

  // Ensure it doesn't end with an underscore
  if (trimmed.endsWith('_')) {
  console.log("Error4");
    return "Username cannot end with an underscore";
  }

  // Allow only letters, numbers, and underscores
  if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
    console.log("Error5");
    return "Username can only contain letters, numbers, and underscores";
  }

  // Avoid consecutive underscores
  if (/__+/.test(trimmed)) {
    console.log("Error6");
    return "Username cannot have consecutive underscores";
  }

  // If all checks pass, return null (no error)
  return null;
}

export function validateEmail(email) {
  //check if email is empty or just whitespaces
  if (!email || email.trim() === ""){
    console.log("Error7");
    return "Email cannot be empty";
  }

  const emailtrim = email.trim();

  //check length constraint
  if (emailtrim.length > 320) {
    console.log("Error8");
    return "Email address is too long";
  }


  
   // Improved regex for email validation
   const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
   if (!emailRegex.test(emailtrim)) {
     console.log("Error9");
     return "Please enter a valid email";
   }
   // Split local and domain parts
   const [localpart, domainpart] = emailtrim.split('@');
 
   // Check for leading/trailing dots in local part
   if (localpart.startsWith('.') || localpart.endsWith('.')) {
     console.log("Error10");
     return "Email address cannot start or end with a dot";
   }
 
   // Check for consecutive dots
   if (localpart.includes('..')) {
     console.log("Error11");
     return "Email cannot include consecutive dots";
   }
 
   // Common domain typos
   const commonDomains = {
     'gmial.com': 'gmail.com',
     'gmai.com': 'gmail.com',
     'yahooo.com': 'yahoo.com',
     'hotmial.com': 'hotmail.com',
     'outlok.com': 'outlook.com'
   };
 
   const suggest = commonDomains[domainpart.toLowerCase()];
   if (suggest) {
     console.log("Error12");
     return `Did you mean ${localpart}@${suggest}?`;
   }
 
   console.log("Doooooone, its a success");
   return null; // No error
 }