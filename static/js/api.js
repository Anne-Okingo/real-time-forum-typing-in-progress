async function FetchFromAPI(url, data){
  try {

    const response = await fetch(url,
      {
        method: "POST",
        header: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(data),
      }
    );
  
    const jsonResponse = await response.json();
  
    if (!response.ok){
      throw new Error(
        jsonResponse.message || `Http ERROR! status: ${response.status}`
      );
    }
    return jsonResponse
  }catch(error){
    console.error("API error")
  }
}
