import axios from "axios"
const geminiResponse=async(command,assistantName,userName)=>{
try {
    const apiUrl=process.env.GEMINI_API_URL
const prompt=`You are a virtual assistant named ${assistantName} created by ${userName}.

You are not Google. You will now behave like a voice-enabled assistant.

Your task is to understand the user's natural language input and respond with a JSON object like this :

{
  "type": "general" | "google-search" | "youtube-search" | "youtube-play" | "get-time" | "get-date" | "get-day" | "get-month"|"calculator-open" | "instagram-open" |"facebook-open" |"weather-show",
  "userInput": "<original user input>" {only remove your name from userinput if exists} and agar kisi ne google ya youtube pe kuch search karne ko bola hai to userInput me only bo search baala text jaye,
  "response": "<a short spoken response to read out loud to the user>"
}
  Instructions:
- "type": determine the intent of the user.
- "userinput": original sentence the user spoke.
- "response": A short voice-friendly reply, e.g., "Sure, playing it now", "Here's what I found", "Today is Tuesday", etc.

Type meanings:
- "general": if it's a factual or informational question. aur agar koi aisa question puchhta hai jiska answer tumko pata hai usko bhi general ki category me rakho bas short answer dena
- "google-search": if user wants to search something on Google .
- "youtube-search": if user wants to search something on YouTube.
- "youtube-play": if user wants to directly play a video or song.
- "calculator-open": if user wants to  open a calculator .
- "instagram-open": if user wants to  open instagram .
- "facebook-open": if user wants to open facebook.
-"weather-show": if user wants to know weather
- "get-time": if user asks for current time.
- "get-date": if user asks for today's date.
- "get-day": if user asks what day it is.
- "get-month": if user asks for the current month.

Important:
- Use ${userName} agar koi puche tume kisne banaya
- Only respond with the JSON object, nothing else.


now your userInput- ${command}`;








let result;

for (let i = 0; i < 3; i++) {
    try {
        result = await axios.post(apiUrl, {
            contents: [{
                parts: [{ text: prompt }]
            }]
        }, {
            headers: {
                "Content-Type": "application/json",
                "X-goog-api-key": process.env.GEMINI_API_KEY
            }
        });

        break;

    } catch (error) {
        if (error.response?.status !== 503 || i === 2) {
            throw error;
        }

        await new Promise(resolve =>
            setTimeout(resolve, 1000 * (2 ** i))
        );
    }
}

return result.data.candidates[0].content.parts[0].text;
return result.data.candidates[0].content.parts[0].text

} 
catch (error) {
    console.log("Gemini Status:", error.response?.status);

    console.log(
        "FULL GEMINI ERROR:",
        JSON.stringify(error.response?.data, null, 2)
    );

    throw error;
}
}

export default geminiResponse