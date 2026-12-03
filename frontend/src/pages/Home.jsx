import React, { useContext, useEffect, useState, useRef } from 'react'
import { userDataContext } from "../context/userContext.jsx"
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import aiImg from "../assets/ai.gif"
import { BiMenuAltRight } from "react-icons/bi";
import { RxCross1 } from "react-icons/rx";
import userImg from "../assets/user.gif.gif"

function Home() {

  const { userData, serverUrl, setUserData, getGeminiResponse } = useContext(userDataContext)

  const navigate = useNavigate()

  const [listening, setListening] = useState(false)
  const [userText, setUserText] = useState("")
  const [aiText, setAiText] = useState("")
  const [ham, setHam] = useState(false)

  const isSpeakingRef = useRef(false)
  const recognitionRef = useRef(null)
  const isRecognizingRef = useRef(false)
  const isProcessingRef = useRef(false)
  const restartTimeoutRef = useRef(null)

  const synth = window.speechSynthesis

  const handleLogOut = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true })
      setUserData(null)
      navigate("/signin")
    } catch (error) {
      setUserData(null)
      console.log(error)
    }
  }

  const startRecognition = () => {

    if (
      !isSpeakingRef.current &&
      !isRecognizingRef.current &&
      !isProcessingRef.current
    ) {
      try {
        recognitionRef.current?.start()
      } catch (error) {
        if (error.name !== "InvalidStateError") {
          console.error("Start error:", error)
        }
      }
    }
  }

  const speak = (text) => {

    if (!text) {
      isProcessingRef.current = false
      startRecognition()
      return
    }

    synth.cancel()

    const utterence = new SpeechSynthesisUtterance(text)

    utterence.lang = 'hi-IN'

    const voices = synth.getVoices()
    const hindiVoice = voices.find(v => v.lang === 'hi-IN')

    if (hindiVoice) {
      utterence.voice = hindiVoice
    }

    isSpeakingRef.current = true

    utterence.onend = () => {

      setAiText("")
      setUserText("")

      isSpeakingRef.current = false
      isProcessingRef.current = false

      setTimeout(() => {
        startRecognition()
      }, 500)

    }

    utterence.onerror = () => {

      setAiText("")
      setUserText("")

      isSpeakingRef.current = false
      isProcessingRef.current = false

      setTimeout(() => {
        startRecognition()
      }, 500)

    }

    synth.speak(utterence)

  }

  const handleCommand = (data) => {

    console.log("Gemini Response:", data)

    const { type, userInput, response } = data

    if (response) {
      speak(response)
    }

    if (type === 'google-search') {

      window.open(
        `https://www.google.com/search?q=${encodeURIComponent(userInput)}`,
        '_blank'
      )

    }

    else if (type === 'calculator-open') {

      window.open('https://www.google.com/search?q=calculator', '_blank')

    }

    else if (type === 'instagram-open') {

      window.open('https://www.instagram.com/', '_blank')

    }

    else if (type === 'facebook-open') {

      window.open('https://www.facebook.com/', '_blank')

    }

    else if (type === 'weather-show') {

      window.open('https://www.google.com/search?q=weather', '_blank')

    }

    else if (
      type === 'youtube-search' ||
      type === 'youtube-play' ||
      type === 'youtubesearch'
    ) {

      window.open(
        `https://www.youtube.com/results?search_query=${encodeURIComponent(userInput)}`,
        '_blank'
      )

    }

  }

  useEffect(() => {

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      console.error("Speech Recognition is not supported in this browser")
      return
    }

    const recognition = new SpeechRecognition()

    recognition.continuous = false
    recognition.lang = 'en-US'
    recognition.interimResults = true

    recognitionRef.current = recognition

    let isMounted = true

    const startTimeout = setTimeout(() => {
      startRecognition()
    }, 300)

    recognition.onstart = () => {

      isRecognizingRef.current = true
      setListening(true)

    }

    recognition.onend = () => {

      isRecognizingRef.current = false
      setListening(false)

      if (
        isMounted &&
        !isSpeakingRef.current &&
        !isProcessingRef.current
      ) {

        restartTimeoutRef.current = setTimeout(() => {

          if (isMounted) {
            startRecognition()
          }

        }, 300)

      }

    }

    recognition.onerror = (event) => {

      console.warn("Recognition error:", event.error)

      isRecognizingRef.current = false
      setListening(false)

      if (
        event.error !== "aborted" &&
        isMounted &&
        !isSpeakingRef.current &&
        !isProcessingRef.current
      ) {

        restartTimeoutRef.current = setTimeout(() => {

          if (isMounted) {
            startRecognition()
          }

        }, 1500)

      }

    }

    recognition.onresult = async (e) => {

      if (
        isProcessingRef.current ||
        isSpeakingRef.current
      ) return

      const transcript = e.results[e.results.length - 1][0].transcript.trim()
      if(!e.results[e.results.length-1].isFinal) return

      if (
        userData?.assistantName &&
        transcript.toLowerCase().includes(userData.assistantName.toLowerCase())
      ) {

        isProcessingRef.current = true

        clearTimeout(restartTimeoutRef.current)

        setAiText("")
        setUserText(transcript)

        recognition.stop()

        isRecognizingRef.current = false
        setListening(false)

        try {

          const data = await getGeminiResponse(transcript)

          setUserText("")

          setAiText(data?.response || "")

          if (data) {
            handleCommand(data)
          } else {
            throw new Error("Empty Gemini response")
          }

        } catch (error) {

          console.log("Gemini Error:", error)

          setUserText("")
          setAiText("Something went wrong")

          setTimeout(() => {

            setAiText("")
            isProcessingRef.current = false
            startRecognition()

          }, 1500)

        }

      }

    }


const greeting = new SpeechSynthesisUtterance(`Hello ${
  userData.name}, what can I help you with?`);
  greeting.lang ='hi-IN';
  window.speechSynthesis.speak(greeting);










    return () => {

      isMounted = false

      clearTimeout(startTimeout)
      clearTimeout(restartTimeoutRef.current)

      recognition.stop()

      synth.cancel()

      setListening(false)

      isRecognizingRef.current = false
      isSpeakingRef.current = false
      isProcessingRef.current = false

    }

  }, [])

  return (

    <div className='w-full h-[100vh] bg-gradient-to-t from-[#000000] from-0% via-[#000000] via-22% to-[#0033ff] flex justify-center items-center flex-col gap-[15px] overflow-hidden'>

      <BiMenuAltRight
        className='lg:hidden text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]'
        onClick={() => setHam(true)}
      />

      <div className={`absolute lg:hidden top-0 w-full h-full bg-[#00000053] backdrop-blur-lg p-[20px] flex flex-col gap-[20px] items-start ${ham ? "translate-x-0" : "translate-x-full"} transition-transform`}>

        <RxCross1
          className='text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]'
          onClick={() => setHam(false)}
        />

        <button
          className='min-w-[150px] h-[60px] cursor-pointer bg-white rounded-full text-black font-semibold text-[19px]'
          onClick={handleLogOut}
        >
          Log Out
        </button>

        <button
          className='min-w-[150px] h-[60px] cursor-pointer bg-white rounded-full text-black font-semibold text-[19px] px-[20px] py-[10px]'
          onClick={() => navigate("/customize")}
        >
          Customize your Assistant
        </button>

        <div className='w-full h-[2px] bg-gray-400'></div>

        <h1 className='text-white font-semibold text-[19px]'>History</h1>

        <div className='w-full h-[60%] gap-[20px] overflow-auto flex flex-col'>

          {userData.history?.map((his, index) => (
            <span key={index} className='text-gray-200 text-[18px]'>
              {his}
            </span>
          ))}

        </div>

        <div className='w-[300px] h-[400px] flex justify-center items-center overflow-hidden rounded-4xl shadow-lg'></div>

      </div>

      <button
        className='min-w-[150px] h-[60px] cursor-pointer bg-white rounded-full mt-[30px] text-black font-semibold text-[19px] absolute hidden lg:block top-[20px] right-[20px]'
        onClick={handleLogOut}
      >
        Log Out
      </button>

      <button
        className='min-w-[150px] h-[60px] cursor-pointer bg-white rounded-full mt-[30px] text-black font-semibold text-[19px] absolute hidden lg:block top-[100px] right-[20px] px-[20px] py-[10px]'
        onClick={() => navigate("/customize")}
      >
        Customize your Assistant
      </button>

      <div className='w-[300px] h-[400px] flex justify-center items-center overflow-hidden rounded-4xl shadow-lg'>

        <img
          src={userData?.assistantImage}
          alt=""
          className='h-full object-cover'
        />

      </div>

      <h1 className='text-white text-[20px] font-semibold'>
        I am {userData?.assistantName}
      </h1>

      {!aiText && <img src={userImg} alt="" className='w-[200px]' />}

      {aiText && <img src={aiImg} alt="" className='w-[200px]' />}

      <h1 className='text-white text-[18px] font-semibold text-wrap'>
        {userText ? userText : aiText ? aiText : null}
      </h1>

    </div>

  )

}

export default Home